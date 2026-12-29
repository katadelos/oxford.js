import {Color} from 'three'
import {mouldings,patch} from './nearby.js'
import {tradePrint} from './tradePrint.js'
import {material} from './materials.js'
import {placed,retain} from '../core/placement.js'
import {samples,loft,revolve,sweep} from './geometry/surfaces.js'
import {pi,sides,oak} from './range.js'

const show=ornament=>({ornament})
const wood=show(oak),cord=new Color('#bc995d'),linen=new Color('#e3d7b9')
const felt=['#24201f','#9a7349','#303032','#c2a071','#493c34']
const fabrics=['#723530','#a37e64','#293b4c','#b89f70','#364f48','#775364']
const range=95

export function hat(f,x,y,n){
  const style=n%4,straw=style===1,tall=!style,z=.355,stand=[.14,.29,.212,.062][style]
  const base=y+stand,c=new Color(straw?'#d8b667':felt[n%felt.length])
  const band=new Color(straw?'#66342e':n%3?'#17161a':'#534336')
  const mahogany=material('wood','#73452e')
  revolve(f,mahogany,[[y,.075],[y+.009,.077],[y+.014,.073],[y+.018,.052],[y+.023,.017],
    [base-.027,.012],[base-.013,.038],[base,.06]],{x,z,steps:20,range,caps:true})
  const brass=material('brass','#bd975a')
  if(stand>.083)for(const v of [y+.034,base-.037])
    revolve(f,brass,[[v-.009,.016],[v-.006,.021],[v+.004,.021],[v+.01,.016]],
      {x,z,range,steps:14,caps:true})
  // Oval opening, more brim at the front. Roll up the sides of the
  // bowler, leave the straw boater dead level at the bound edge.
  const ring=(u,v,h,turn=0)=>samples(32,t=>{
    const a=t*2*pi,s=Math.sin(a)
    return [x+s*u,base+h+s*s*turn,z+v*Math.cos(a)]
  },true)
  const w=straw?.172:.145,d=straw?.182:.164,curl=straw?0:tall?.026:.035
  loft(f,c,[ring(.086,.104,0),ring(w-.008,d-.008,-.015,curl),
    ring(w,d,-.012,curl),ring(w-.003,d-.003,-.004,curl),ring(.09,.109,.009)],{range})
  const crown=tall?[[.092,.109,0],[.089,.107,.092],[.099,.116,.168],[.097,.113,.174]]:
    straw?[[.101,.117,0],[.097,.112,.084],[.094,.11,.088]]:
    [[.094,.11,0],[.094,.109,.054],[.091,.106,.072],[.084,.1,.091],
      [.073,.091,.107],[.055,.075,.121],[.038,.052,.128],[.021,.034,.131]]
  loft(f,c,crown.map(([u,v,h])=>ring(u,v,h)),{caps:true,range})
  const [u,v]=crown[0]
  loft(f,band,[ring(u+.002,v+.002,.011),ring(u+.001,v+.001,straw?.05:.042)],{range})
  // Separate courses of sennit and a bound edge on the boater.
  const braid=straw?new Color('#b48f45'):band
  loft(f,braid,[ring(w+.001,d+.001,-.012,curl),ring(w-.002,d-.002,-.003,curl)],{range})
  if(straw){
    for(let j=0;j<5;j++){
      const h=.055+j*.006
      loft(f,braid,[ring(.099,.115,h),ring(.099,.115,h+.002)],{range})
    }
    // Concentric braid follows the rolled straw over the top and brim.
    for(let j=0;j<8;j++){
      const d=.013+j*.01
      loft(f,braid,[ring(d,d*1.17,.089),ring(d+.002,d*1.17+.002,.089)],{range})
    }
  }
  const ribbon=band.clone().lerp(c,.3)
  for(const h of [.014,straw?.046:.038])
    loft(f,ribbon,[ring(u+.003,v+.003,h),ring(u+.003,v+.003,h+.002)],{range})
  const fold=mouldings(f,range)
  for(const side of sides){
    const p=(t,v,d)=>[x-.078+.72*t+d,base+.028+v,z+.074+.68*t-d]
    const loop=samples(9,t=>{
      const a=(.043-.043*Math.cos(2*pi*t))*.5,b=.007+.29*a
      const d=.009*Math.sin(2*pi*t)-.004
      return [p(a*side,b,d),p(a*side,-b,d)]
    })
    patch(f,range)(band,loop)
    fold(ribbon,p(-.004*side,.006,-.004),p(.031*side,.002,-.014),p(.038*side,-.008,-.006))
  }
  f.box(x-.083,base+.028,z+.08,.011,.03,.021,show(band),-.81)
}

export function coat(f,x,y,n){
  const fabric=new Color(['#2b3a4c','#625047','#37353b','#3c5048'][n%4])
  const lining=fabric.clone().multiplyScalar(1.48),button=show(cord)
  const h=.862-.079*(n%3),top=y+h+.196,z=.349
  f.box(x,y+.021,z,.265,.042,.178,wood)
  f.cyl(x,y+.134,z,.015,.022,.204,button,8)
  const ring=(a,b,u,v,d)=>samples(22,t=>[x+u+Math.sin(2*pi*t)*a,top+v,z+d+Math.cos(2*pi*t)*b],true)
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
    loft(f,lining,[sleeve(.046,.215,-h*.78,.064),sleeve(.049,.217,-h*.78+.027,.061)],{range})
    for(const u of [.016,.034])f.cyl(x+k*.241,top-h*.78+u,z+.108,.006,.006,.009,button,8,0,pi/2)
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
    const edge=t=>trace.map(([d,v])=>[a+w*t,base+h*v,d-.006*(2*t-1)**4])
    const [l,m,r]=[edge(0),edge(.5),edge(1)]
    skin(c,[l,edge(.12),m,edge(.88),r])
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
  if(!robes&&n%3!==0){
    // Fold one end forward. The sample has a return over the top and a
    // stitched hem. Its ends stop short of the curved glazed returns.
    const width=.201,height=.173,u=x+(n%2?.042:-.043),front=z+depth/2+.004
    const leaves=show(linen)
    f.box(u,base+.002,front-.066,width,.004,.132,leaves)
    f.box(u,base-height/2,front,width,height,.004,leaves)
    tradePrint(f,'textile',u,base+.005,front-.066,width,.132,n,{pitch:-pi/2})
    tradePrint(f,'textile',u,base-height/2,front+.003,width,height,n)
    f.box(u,base-height+.002,front+.004,width,.005,.003,leaves)
  }
  if(!robes&&n%3===0){
    f.box(x-.067,y+(base-y)/2,z+depth/2,.012,base-y,.005,show(cord))
    f.box(x-.067,base+.002,z,.012,.005,depth,show(cord))
  }
}

// POX0103632, Bellamy 1900, Buckingham at 114 High. Two ranks of
// handles and a dark band of tightly furled cloth. NT 603340, 1900–10,
// gives 990 × 800 mm with a bamboo grip, silk canopy and brass fittings.
// The crooks and ferrules are interpretations. No maker's marks.
export function umbrellas(frame,x,y,n){
  const f=retain(frame,'umbrella-rack'),brass=material('brass','#bb9254')
  const ash=material('wood','#9e7040'),dark=material('wood','#543a24')
  f.box(x,y+.03,.35,.498,.06,.362,dark)
  for(const k of sides){
    f.box(x+k*.231,y+.294,.35,.036,.506,.282,dark)
    f.box(x,y+.534,.35+k*.135,.483,.031,.022,brass)
  }
  f.box(x,y+.534,.35,.483,.026,.023,dark)
  for(let i=0;i<5;i++){
    const front=i>2,j=n+i,z=front?.417:.286,u=x+(front?i-3.5:i-1)*.142
    const h=front?0:.178,bamboo=j%3===0
    const stick=placed(f,u,z,.22*(j%4-2),y+.06+h)
    if(h>.02)f.box(u,y+.06+h/2,z,.139,h,.129,dark)
    stick.cyl(0,.393,0,.01,.007,.786,ash,8)
    stick.cyl(0,.039,0,.008,.005,.078,brass,8)
    const colour=new Color(['#282327','#24303b','#39272a','#2b362f'][j%4])
    // Eight folded gores twist under the strap, free at the tips.
    loft(stick,colour,[[.136,.011],[.249,.026],[.372,.036],[.555,.04],[.596,.035],[.703,.051],[.765,.052]]
      .map(([v,r])=>samples(16,(t,k)=>{
        const a=t*2*pi+v*1.5,d=k%2?r*.69:r
        return [d*Math.sin(a),v-(k%2&&v>.76?.027:0),d*Math.cos(a)]
      },true)),{smooth:false,caps:true,range})
    stick.cyl(0,.595,0,.038,.038,.021,material('paint','#4d4440'),12)
    stick.ball(0,.595,.037,.005,.005,.003,brass)
    stick.cyl(0,.768,0,.016,.016,.022,brass,10)
    if(bamboo){
      stick.cyl(0,.878,0,.017,.012,.207,ash,10)
      for(const v of [.814,.872,.94])stick.cyl(0,v,0,.017,.017,.007,dark,10)
      stick.cyl(0,.985,0,.018,.018,.01,brass,10)
    }else{
      const bend=samples(10,t=>[.041*(1-Math.cos(t*pi)),.91+.041*Math.sin(t*pi),0])
      sweep(stick,j%2?dark:ash,[[0,.772,0],...bend,[.082,.872,0]],
        samples(8,t=>[.012*Math.cos(t*2*pi),.012*Math.sin(t*2*pi)],true),
        {range,closed:true,caps:true,up:[0,0,1]})
      stick.cyl(.082,.874,0,.012,.013,.013,brass,10)
    }
  }
}
