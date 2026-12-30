import {inscription} from '../../architecture/ornament/sculpture.js'
import {Color} from 'three'
import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {sweep,samples,loft} from '../../architecture/geometry/surfaces.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {carving,flower,blade} from '../../architecture/ornament/relief.js'
import {scroll} from '../../architecture/ornament/heraldry.js'
import {column} from '../../architecture/classical/orders.js'

const {sin,cos}=Math
export const ash=material('ashlar','#d6bc91'),stone=material('ashlar','#d9c49f')
export const trim=reliefColour('#e0cba7','ashlar'),honey=reliefColour('#d3b88c','ashlar')
export const iron=material('iron','#393c3c'),lead=material('lead','#5c6061')
const came=reliefColour('#424546','lead'),glass=new Color('#708488')
const oak=material('wood','#533525'),dark=reliefColour('#37251c','wood')
export const cornice=profile(-.051,0).projection(.117).fillet(.034).ovolo(.041,.05)
  .projection(.027).fillet(.016).cavetto(.039,.045).projection(.025)
  .drip(.021,.009).projection(.035).fillet(.055).weather(.189,.042).points
export const lip=profile(-.043,0).projection(.061).fillet(.016).ovolo(.031,.026)
  .fillet(.013).projection(.054).drip(.012,.005).projection(.026)
  .fillet(.031).weather(.089,.024).points
const surround=[[-.016,-.121],[-.016,-.055],[-.011,-.047],[-.003,-.044],
  [.005,-.033],[.005,-.023],[.021,-.011],[.027,.005],[.036,.011],[.089,.011],
  [.089,.021],[.105,.033],[.111,.043],[.135,.043],[.139,.032],[.149,.027],[.149,-.121]]
const bar=[[-.059,-.137],[-.059,-.089],[-.053,-.079],[-.053,-.071],
  [-.048,-.068],[-.042,-.037],[-.038,-.036],[-.036,-.021],[-.027,-.009],
  [-.027,.003],[.027,.003],[.027,-.009],[.036,-.021],[.038,-.036],[.042,-.037],
  [.048,-.068],[.053,-.071],[.053,-.079],[.059,-.089],[.059,-.137]]
const frame=[[-.013,-.018],[-.013,0],[-.007,.004],[.004,.004],[.009,.01],[.016,.01],[.016,-.018]]

export function ledge(f,x,y,w,section=lip,z=0,c=trim){
  course(f,c,[[x-w/2,y,z],[x+w/2,y,z]],section)
}
export function rim(f,path,section=surround,colour=trim,loop=false){
  sweep(f,colour,path,section.map(([u,v])=>[-u,v]),{up:[0,0,1],closed:true,caps:!loop,loop})
}
export function rect(x,b,w,h,z){
  return [[x-w/2,b,z],[x-w/2,b+h,z],[x+w/2,b+h,z],[x+w/2,b,z]]
}
function light(f,x,b,w,h,z,cols=3,rows=Math.round(h/.231)){
  const y=b+h/2,outline=rect(x,b,w,h,z-.116)
  glassFaces(f,800)(glass,...outline)
  rim(f,outline,frame,came,true)
  for(let i=1;i<cols;i++)f.box(x+w*(i/cols-.5),y,z-.112,.008,h,.009,lead)
  for(let i=1;i<rows;i++)f.box(x,b+h*i/rows,z-.11,w,.008,.01,lead)
  // The iron opening lights are set inside the rebate, with two pintles.
  if(h<.74)return
  for(const k of sides){
    const a=x-w/2+.013,p=y+k*.31*h
    f.box(a-.014,p,z-.124,.087,.028,.046,iron)
    f.box(a+.016,p,z-.101,.049,.034,.009,iron)
    f.cyl(a,p,z-.093,.009,.009,.065,iron,8)
    f.ball(a+.033,p,z-.095,.006,.006,.005,iron)
  }
}

// Two pairs share a broad middle post. The thin Ionic member set on it
// runs past the head of the lights and dies under the carved pendant.
export function stile(f,x,b,h,z){
  const g=face(f,x,z)
  g.box(0,b+h/2,.018,.258,h,.16,ash)
  g.box(0,b+.146,.068,.302,.364,.139,stone)
  g.box(0,b+.593,.051,.238,.55,.134,stone)
  for(const u of [.307,.832,h-.427])ledge(g,0,b+u,.282,lip.map(([d,y])=>[d*.45,y*.612]),.106)
  g.box(0,b+h-.215,.069,.224,.419,.128,stone)
  const a=carving(g,{y:b+h-.384,z:.133,colour:honey})
  for(const k of sides)scroll(a.child(.091*k,0,0,.263,k*.19),{side:k})
  a.block(0,.057,0,.29,.028,.065,.004)
}

export function windowGroup(f,id,x,b,w,h,{lights=2,levels=[],z=0,paired=false,hood=true}={}){
  f.opening({id,x,y:b+h/2,width:w,height:h,lights,rows:levels.length+1,kind:'square',trim:stone},()=>{
    const g=face(f,x,z)
    rim(g,rect(0,b,w,h,0),surround,trim,true)
    const gw=paired?(w-.326)/2:w,count=paired?lights/2:lights
    if(paired)stile(g,0,b,h,0)
    for(const mid of paired?[-(gw+.326)/2,(gw+.326)/2]:[0]){
      const l=mid-gw/2,unit=(gw+.084)/count
      for(let i=1;i<count;i++){
        const p=l+unit*i-.042
        rim(g,[[p,b,0],[p,b+h,0]],bar)
      }
      for(const t of levels)rim(g,[[l,t,0],[l+gw,t,0]],bar)
      const row=[b-.044,...levels,b+h+.044]
      for(let i=0;i<count;i++)for(let j=1;j<row.length;j++)
        light(g,l+unit*(i+.5)-.042,row[j-1]+.057,unit-.114,row[j]-row[j-1]-.114,0)
    }
    ledge(g,0,b-.228,w+.466)
    if(hood)ledge(g,0,b+h+.121,w+.395)
  })
}

// Cartouche, flanking tassels and fruit cut on the same stone. The
// rolled edges of the cloth are quite distinct from the grapes beneath.
export function pendant(f,x,y,z,size=1,width=.88){
  const g=carving(f,{x,y,z,size,colour:honey})
  g.oval(0,0,.064,.159,.214,.119,16)
  for(const k of sides){
    const roll=samples(19,t=>[k*(.102+.156*sin(1.72*t)),t*.493-.263,.081+.033*t])
    g.tube(roll,.045,{steps:8})
    for(let i=0;i<5;i++){
      const [u,v,d]=roll[2+i*3]
      g.oval(u,v,d+.036,.023,.027,.021,7)
    }
    for(const [u,v,r] of [[.213,.191,.346],[.092,-.282,.314],[.097,.294,.295],[width,.268,.395]])
      scroll(g.child(k*u,v,.061,r,k*.53),{side:k})
    const path=t=>[k*(.25+(width-.25)*t),.211-.157*sin(pi*t),.074+.047*sin(pi*t)]
    for(const n of [0,1,2]){
      g.tube(samples(13,t=>{
        const [u,v,d]=path(t)
        return [u,v-.035*n*sin(pi*t),d-.007*n]
      }),.028-.004*n)
    }
    g.tube(samples(9,t=>[k*(width-.031*sin(pi*t)),.219-.32*t,.072]),.032)
    for(const j of [0,1,2,3]){
      const [u,v,d]=path(.186+j*.208)
      const a=g.child(u,v-.128,d,.135)
      if(j===1)flower(a,7)
      else blade(a.child(0,-.043,.009,1,k*.63),{veins:false})
      for(let n=0;n<3;n++)a.oval(n*.32-.34,-.335+.149*Math.abs(1-n),.184,.228,.289,.262,7)
    }
    flower(g.child(k*width,-.106,.082,.143),6)
    blade(g.child(k*.042,-.456,.033,.153,k*.573),{veins:false})
  }
  flower(g.child(0,.327,.082,.152),7)
  g.oval(0,-.346,.093,.046,.066,.047)
}

// Broad Street, five equal oriels. Each has three flat lights and a
// quarter-circle of GLASS on either side, continued round the soffit.
// A cylinder cut by the wall face would lose the narrow rear rebate.
const half=.932,R=.531,centre=.081
function path(y,r=R){
  return sides.flatMap(k=>samples(13,t=>{
    const a=(t+(k===-1?-1:0))*pi/2
    return [k*half+r*sin(a),y,centre+r*cos(a)]
  }))
}
function quadrants(f,b,top){
  for(const k of sides){
    const point=(r,y,t)=>[k*(half+r*sin(t*pi/2)),y,centre+r*cos(t*pi/2)]
    function strip(y,r=R-.113){
      return samples(12,t=>point(r,y,t))
    }
    const pane=glassFaces(f,800),low=strip(b),high=strip(top)
    for(let i=1;i<low.length;i++)
      pane(glass,...(k===1?[low[i-1],high[i-1],high[i],low[i]]:[low[i],high[i],high[i-1],low[i-1]]))
    for(let i=1;i<4;i++){
      const [x,,z]=point(R-.109,0,i/4)
      f.cyl(x,(b+top)/2,z,.005,.005,top-b,lead,7)
    }
    const n=Math.round((top-b)/.218)
    for(let i=1;i<n;i++)
      sweep(f,came,strip(b+(top-b)*i/n,R-.105),[[-.005,-.004],[.005,-.004],[.005,.004],[-.005,.004]],
        {closed:true,range:185})
    const x=half+R-.056
    f.box(k*x,(b+top)/2,.052,.142,top-b,.187,stone)
  }
}
export function oriel(f,index,x){
  const b=6.646,top=9.861,z=centre+R
  f.opening({id:'oriel-'+index,x,y:(b+top)/2,width:2*half+.091,height:top-b,lights:5,rows:3,kind:'square'},()=>{
    const g=face(f,x,0)
    // A curved corbel growing from almost nothing above the lintel.
    const rows=[[.032,4.958],[.078,5.035],[.144,5.082],[.274,5.243],[.372,5.341],
      [.428,5.452],[.457,5.581],[.469,5.71],[.474,6.288]]
    loft(g,honey,rows.map(([r,y])=>path(y,r)),{smooth:true})
    g.box(0,5.686,.057,half*2,.999,.238,ash)
    for(const [y,section,r] of [[4.934,lip,.061],[5.635,cornice,.426],[6.431,lip,.498],[9.869,cornice,.492]]){
      course(g,trim,path(y,r),section)
    }
    const skirt=[[6.431,.514],[6.358,.484],[6.27,.466],[6.152,.472],[6.013,.507],[5.861,.523]]
    loft(g,honey,skirt.map(([y,r])=>path(y,r)),{smooth:true})
    for(const [a,h] of [[6.566,.154],[9.814,.186],[10.057,.196]]){
      const p=path(a)
      loft(g,trim,[p,p.map(([u,y,v])=>[u,y+h,v])],{closed:true,caps:true,smooth:false})
    }
    course(g,trim,path(10.162,.517),lip)
    const l=[b,7.791,8.967,top],dx=2*half/3
    for(let i=0;i<=3;i++){
      const u=(i-1.5)*dx
      rim(g,[[u,b,z],[u,top,z]],bar)
    }
    for(const y of l){
      const section=bar.map(([u,v])=>[v,u])
      course(g,trim,path(y),section)
      if(y!==b&&y!==top)course(g,trim,path(y-.043),lip.map(([d,v])=>[d*.4,v*.611]))
    }
    for(let j=1;j<l.length;j++){
      const a=l[j-1]+.056,h=l[j]-.056-a
      for(let i=-1;i<=1;i++)light(g,i*dx,a,dx-.113,h,z)
      quadrants(g,a,a+h)
    }
    if(index)pendant(g,0,5.249,.446,1.092)
  })
}

export function arch(f,b,r,spring,z,rear,c=trim){
  const arc=samples(36,t=>[-r*cos(pi*t),spring+r*sin(pi*t),z])
  const g=carving(f,{z:rear,colour:c,range:480})
  for(const k of sides){
    const half=k<0?arc.slice(0,19):arc.slice(18)
    g.slab([...half.map(([u,v])=>[u,v]),[k*r,spring+r]],0,z-rear)
  }
  rim(f,[[ -r,b,z],...arc,[r,b,z]],surround,c)
  return arc
}

export function entrance(f,x){
  const r=1.024,spring=3.021,b=.159,top=spring+r,g=face(f,x,0)
  f.aperture({x,base:.054,top,width:2*r,part:'portal'})
  f.part('portal',{kind:'door',x,y:(b+top)/2,width:2*r,height:top-b})
  arch(g,b,r,spring,0,-.39)
  const fan=carving(g,{z:-.341,colour:dark})
  fan.slab(samples(32,t=>[-r*cos(pi*t),spring+r*sin(pi*t)]),0,.074)
  const trimOak=reliefColour('#67432c','wood')
  const ring=[[-.04,-.035],[-.04,0],[-.026,.009],[-.019,.019],[.026,.019],[.029,.011],[.044,0],[.044,-.034]]
  rim(g,samples(26,t=>[-.944*cos(pi*t),spring+.944*sin(pi*t),-.236]),ring,trimOak)
  for(let i=1;i<=5;i++){
    const a=pi*i/6
    rim(g,[[0,spring,-.236],[.94*cos(a),spring+.94*sin(a),-.236]],ring,trimOak)
  }
  g.box(0,spring,-.278,r*2,.196,.21,oak)
  // The present glass doors are later. Solid paired leaves inferred
  // from the dark recessed opening on the early views.
  for(const k of sides){
    const u=k*.512
    g.box(u,1.535,-.319,1.019,2.786,.118,oak)
    for(const [y,h] of [[.399,.765],[1.351,1.395]]){
      rim(g,rect(u,y,.743,h,-.231),ring,trimOak,true)
      g.box(u,y+h/2,-.25,.641,h-.119,.057,oak)
    }
    g.box(k*.105,1.204,-.207,.082,.316,.018,iron)
    g.cyl(k*.105,1.204,-.154,.019,.017,.225,iron,10)
    for(const n of sides)g.ball(k*.105,1.204+n*.115,-.175,.024,.024,.041,iron)
    for(const n of sides){
      const y=1.478+n*.941
      g.box(k*.942,y,-.254,.159,.082,.048,iron)
      g.cyl(k*.971,y,-.215,.024,.024,.235,iron,8)
      g.box(k*1.018,y,-.221,.083,.069,.041,iron)
      for(const j of sides)g.ball(k*.899,y+j*.021,-.229,.009,.009,.007,iron)
    }
    const p=k*1.35
    g.box(p,.246,.214,.601,.666,.617,ash)
    g.box(p,.883,.212,.546,.734,.554,ash)
    ledge(g,p,1.133,.58,lip,.395)
    g.box(p,1.193,.264,.592,.102,.598,stone)
    column(g,{x:p,z:.264,y:1.244,height:2.882,order:'ionic',radius:.191,drums:3,colour:honey,trim})
    g.obstacle(p,.201,.605,.61)
  }
  g.box(0,.068,.023,2.12,.182,.813,stone)
  g.box(0,4.346,.286,3.381,.456,.708,ash)
  ledge(g,0,4.113,3.433,lip,.619)
  ledge(g,0,4.525,3.524,cornice,.627)
  inscription(g,{text:'INDIAN INSTITUTE',height:.134,advance:1.041,y:4.306,z:.639,colour:'#907758'})
  const a=carving(g,{y:5.043,z:.626,colour:trim})
  a.oval(0,0,.073,.324,.227,.076,16)
  for(const k of sides){
    scroll(a.child(k*.31,.059,.044,.356,k*1.2),{side:k})
    a.tube(samples(16,t=>[k*(.323+.497*t),.112-.157*sin(t*pi)-.114*t,.032-.211*t]),.036)
    flower(a.child(k*.812,-.043,-.165,.157),6)
  }
  flower(a.child(0,.233,.025,.288),9)
}
