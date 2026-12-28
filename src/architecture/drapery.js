import {Color} from 'three'
import {mouldings,patch} from './nearby.js'
import {samples,loft,revolve} from './geometry/surfaces.js'
import {pi,sides,oak} from './range.js'

const show=ornament=>({ornament})
const wood=show(oak),cord=new Color('#bc995d'),linen=new Color('#e3d7b9')
const felt=['#24201f','#9a7349','#303032','#c2a071','#493c34']
const fabrics=['#723530','#a37e64','#293b4c','#b89f70','#364f48','#775364']
const range=95

export function hat(f,x,y,n){
  const style=n%4,straw=style===1,tall=!style,z=.355,stand=[.14,.29,.212,.062][style]
  const base=y+stand,c=new Color(felt[n%felt.length])
  const band=new Color(straw?'#66342e':n%3?'#17161a':'#534336')
  revolve(f,new Color(oak),[[y,.075],[y+.009,.077],[y+.018,.052],[y+.023,.017],
    [base-.027,.012],[base-.013,.038],[base,.06]],{x,z,steps:10,range,caps:true})
  // Oval opening, more brim at the front. Roll up the sides of the
  // bowler, leave the straw boater dead level at the bound edge.
  const ring=(u,v,h,turn=0)=>samples(20,t=>{
    const a=t*2*pi,s=Math.sin(a)
    return [x+s*u,base+h+s*s*turn,z+v*Math.cos(a)]
  },true)
  const w=straw?.172:.145,d=straw?.182:.164,curl=straw?0:tall?.026:.035
  loft(f,c,[ring(.086,.104,0),ring(w-.008,d-.008,-.015,curl),
    ring(w,d,-.012,curl),ring(w-.003,d-.003,-.004,curl),ring(.09,.109,.009)],{range})
  const crown=tall?[[.092,.109,0],[.089,.107,.092],[.099,.116,.168],[.097,.113,.174]]:
    straw?[[.101,.117,0],[.097,.112,.084],[.094,.11,.088]]:
    [[.094,.11,0],[.094,.109,.058],[.084,.1,.091],[.055,.075,.121],[.021,.034,.131]]
  loft(f,c,crown.map(([u,v,h])=>ring(u,v,h)),{caps:true,range})
  const [u,v]=crown[0]
  loft(f,band,[ring(u+.002,v+.002,.011),ring(u+.001,v+.001,straw?.05:.042)],{range})
  f.box(x-.084,base+.028,z+.058,.053,.028,.016,show(band),-.81)
  f.box(x-.084,base+.028,z+.061,.011,.03,.021,show(band),-.81)
}

export function coat(f,x,y,n){
  const fabric=new Color(['#2b3a4c','#625047','#37353b','#3c5048'][n%4])
  const lining=fabric.clone().multiplyScalar(1.48),button=show(cord)
  const h=.862-.079*(n%3),top=y+h+.196,z=.349
  f.box(x,y+.021,z,.265,.042,.178,wood)
  f.cyl(x,y+.134,z,.015,.022,.204,button,8)
  const ring=(a,b,u,v,d)=>samples(14,t=>[x+u+Math.sin(2*pi*t)*a,top+v,z+d+Math.cos(2*pi*t)*b],true)
  loft(f,fabric,[ring(.188,.121,0,-h,0),ring(.176,.117,0,-h*.71,0),ring(.146,.106,0,-h*.52,0),
    ring(.181,.126,0,-.194,0),ring(.209,.102,0,-.058,0),ring(.103,.093,0,0,0)],{range,caps:true})
  f.cyl(x,top+.021,z,.066,.077,.058,show(linen),12)
  const draw=mouldings(f,range)
  const p=(u,v,d)=>[x+u,top+v,z+d]
  draw(linen,p(-.07,.006,.087),p(.07,.006,.087),p(0,-.276,.133))
  for(const k of sides){
    const sleeve=(a,u,v,d)=>ring(a,a*1.16,k*u,v,d)
    loft(f,fabric,[sleeve(.046,.215,-h*.78,.064),sleeve(.053,.231,-h*.48,.021),
      sleeve(.068,.196,-.113,.004),sleeve(.055,.184,-.059,0),sleeve(.028,.162,-.032,0)],{range,caps:true})
    loft(f,linen,[sleeve(.04,.215,-h*.78-.019,.065),sleeve(.04,.215,-h*.78,.064)],{range,caps:true})
    draw(lining,p(k*.057,.01,.095),p(k*.132,-.063,.112),p(k*.084,-.081,.134))
    draw(lining,p(k*.057,.01,.095),p(k*.14,-.087,.117),p(0,-.312,.137))
    f.box(x+.087*k,top-h*.61,z+.097,.096,.019,.02,show(lining),k*.31)
  }
  const tie=new Color('#662724')
  draw(tie,p(-.021,0,.101),p(.021,0,.101),p(0,-.047,.125))
  draw(tie,p(0,-.026,.121),p(.014,-.092,.128),p(0,-.206,.143),p(-.014,-.092,.128))
  for(let j=0;j<3;j++)f.cyl(x+.01,top-.305-j*.079,z+(j?.114:.125),.01,.01,.012,button,8,0,pi/2)
}

// Lay a soft U fold over the two selvages. One side of the stack
// shows an unbroken roll and the other a pair of shadowed lips.
export function parcels(f,x,y,n,robes=false,depth=.29,z=.358){
  const count=robes?4:3+n%3,skin=patch(f,range),draw=mouldings(f,range)
  let base=y
  for(let i=0;i<count;i++){
    const w=.432-.019*i,h=(robes?.058:.072)+.007*((n+i)%3)
    const a=x-w/2,b=x+w/2,front=z+depth/2-.003*(i%2),rear=z-depth/2+.005*i
    const c=new Color(robes?(i===2&&n%3===0?'#722c2c':'#2c292b'):fabrics[(i+n)%6])
    const dark=c.clone().multiplyScalar(.5)
    const trace=[[rear,0],[front-.02,0],[front-.003,.11],[front,.31],[front-.009,.48],
      [front-.026,.51],[front-.014,.59],[front-.009,.8],[front-.023,.95],[front-.047,1],[rear,1]]
    const edge=u=>trace.map(([d,v])=>[u,base+h*v,d])
    const l=edge(a),r=edge(b)
    skin(c,[l,r])
    for(const end of [l,r]){
      const centre=[end[0][0],base+h*.5,z]
      for(let j=0;j<end.length;j++)draw(dark,centre,end[j],end[(j+1)%end.length])
    }
    if(!robes&&(i+n)%2===0)for(const k of [2,6]){
      const t=v=>[v,base+h*trace[k][1],trace[k][0]+.001]
      draw(linen,t(a),t(b),[b,base+h*trace[k][1]+.004,trace[k][0]+.002],[a,base+h*trace[k][1]+.004,trace[k][0]+.002])
    }
    base+=h
  }
  if(!robes&&n%3===0){
    f.box(x-.067,y+(base-y)/2,z+depth/2,.012,base-y,.005,show(cord))
    f.box(x-.067,base+.002,z,.012,.005,depth,show(cord))
  }
}
