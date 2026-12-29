import {material,reliefColour} from '../../architecture/materials.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {openingContour} from '../../architecture/masonry/deepOpening.js'
import {glazedLight} from '../../architecture/windows/lights.js'
import {archPath,section} from '../../architecture/profiles.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {samples} from '../../architecture/geometry/surfaces.js'
import {carving,blade,flower} from '../../architecture/ornament/relief.js'
import {sides,pi} from '../../architecture/range.js'

export const ash=material('ashlar','#d0bc9a'),trim=material('ashlar','#dfcfae')
export const base=material('ashlar','#beaa8d'),iron=material('iron','#303737')
export const slate=material('slate','#79776a'),tile=material('tile','#974f39')
const came=reliefColour('#343c3c','lead')
const bead=reliefColour(trim),lining=reliefColour(base),frame=reliefColour('#544839','iron')
export const rect=(x,y,w,h)=>[[x-w/2,y],[x-w/2,y+h],[x+w/2,y+h],[x+w/2,y]]
export const cornice=profile(-.023,-.116).projection(.071).fillet(.022).astragal(.012)
  .cymaReversa(.062,.069).projection(.01).drip(.022,.009).projection(.036)
  .fillet(.061).weather(.12,.04).points
export const string=profile(-.012,-.058).projection(.046).ovolo(.056,.053)
  .projection(.013).fillet(.034).weather(.075,.026).points
export function band(f,x,y,w,z=0,rule=string,stone=trim){
  course(f,reliefColour(stone),[[x-w/2,y,z],[x+w/2,y,z]],rule)
}
export function dress(f,path,sectionPoints,colour=trim){
  const quad=mouldings(f,640)
  section(path,sectionPoints,(...corners)=>quad(colour,...corners))
}
export function architrave(f,x,y,r,h,z=0,s=1){
  const rule=[[-.008,-.016],[0,.038],[.032,.038],[.044,.029],[.073,.029],[.08,.048],
    [.11,.071],[.115,.091],[.132,.091],[.14,.072],[.166,.089],[.167,.12],[.21,.12],[.216,-.012]]
  dress(f,archPath(x,y,r,h),rule.map(([u,v])=>[u*s,z+v*s]))
}
export function foliage(f,places,size){
  repeatRelief(f,places,g=>{
    const leaf=carving(g,{colour:trim,size})
    for(const k of sides){
      blade(leaf.child(.065*k,.02,0,.91,-.82*k),{veins:false})
      blade(leaf.child(.08*k,.04,0,.78,-1.51*k),{veins:false,curl:.29})
    }
    blade(leaf,{veins:false,curl:.3})
    flower(leaf.child(0,.07,.06,.57),5)
  })
}

// The two outer lights spring lower, leaving enough stone between their
// little round heads and the outer arch. The glass, rebate, came ends and
// exposed sides of each mullion all come from that particular hole.
function glazedOrder(g,w,h,lights,rise){
  const draw=mouldings(g,900),trace=stoneTrace(draw)
  const border=rect(0,0,w,h),holes=lights.map(({x,b,t,a=0,l})=>
    openingContour({x,width:l,sill:b,head:t,rise:a,steps:a?8:1}))
  trace.plane(bead,-.038,border,holes)
  if(rise){
    const r=w/2-.13,y=h-rise-.13
    const mouth=[[-r,0],...archPath(0,y,r,rise),[r,0]]
    trace.plane(lining,0,[...border,...mouth.reverse()])
    dress(g,archPath(0,y,r,rise),[[-.019,-.038],[0,0],[.023,.013],[.058,.013],[.066,0]])
  }
  for(const [i,hole] of holes.entries()){
    const {x,b,t,a=0,l,cols=3}=lights[i]
    const inner=insetContour(hole,.028),ironEdge=insetContour(hole,.042)
    trace.bevel(bead,hole,-.038,insetContour(hole,.006),-.046)
    trace.bevel(lining,insetContour(hole,.006),-.046,inner,-.075)
    trace.bevel(lining,inner,-.075,inner,-.129)
    trace.bevel(frame,inner,-.129,ironEdge,-.123)
    trace.bevel(frame,ironEdge,-.123,ironEdge,-.141)
    const spring=t-a,rows=Math.max(2,Math.round((spring-b)/.216))
    const columns=Array.from({length:cols-1},(_,j)=>(j+1)/cols)
    const rail=a?(spring-b-.042)/(t-b-.084):1
    const cuts=Array.from({length:rows-(a?0:1)},(_,j)=>(j+1)*rail/rows)
    glazedLight(g,ironEdge,-.14,{glass:'#485256',grid:{columns,rows:cuts,gauge:.011}},900)
    if(a>.119){
      for(let j=0;j<cols;j++){
        const u=x+l*((j+.5)/cols-.5)
        const path=archPath(u,spring,l/(2*cols),a*(j===1?.79:.52),false,5)
        section(path,[[-.006,-.134],[.006,-.134]],(...q)=>draw(came,...q))
      }
    }
  }
}

// Return the hole schedule with its elevation so repeated orders can
// share their actual mesh, including each run of lead.
export function glazing(){
  const groups=new Map()
  function cut(f,id,x,y,width,height,lights,rise=0){
    f.opening({id,x,y:y+height/2,width,height,kind:rise?'segmental':'square',
      rise,lights:new Set(lights.map(p=>p.x)).size,bars:0,trim,glass:material('glass','#485256')},o=>{
      const key=JSON.stringify([width,height,lights,rise])
      if(!groups.has(key))groups.set(key,{width,height,lights,rise,places:[]})
      groups.get(key).places.push({x,y})
      o.reveal=.14
    })
  }
  function finish(f){
    for(const {width,height,lights,rise,places} of groups.values())
      repeatRelief(f,places,g=>glazedOrder(g,width,height,lights,rise))
  }
  return {cut,finish}
}

// Ground tier. Proud blocks interrupt the rings, including a deeper key.
// St Aldate's, Google Street View 2026-07, camera 364.0264,393.6113.
export function crossLights(f,windows,id,x,w,h,sill,outer){
  const r=w/2-.13,rise=r,y=sill+h-rise-.13,mid=y-.168-sill
  const lights=[],pitch=(w-.24)/4
  for(let i=0;i<4;i++){
    const u=(i-1.5)*pitch,l=pitch-.102
    const t=y-sill+Math.sqrt(r*r-(Math.abs(u)+l*.31)**2)-.097
    lights.push({x:u,l,b:.069,t:mid-.066},{x:u,l,b:mid+.066,t,a:Math.min(l*.5,t-mid-.1)})
  }
  windows.cut(f,id,x,sill,w,h,lights,rise)
  architrave(f,x,y,r,rise,0,.91)
  for(const k of sides)band(f,x+k*(r+.045),y,.315,0,string)
  const carve=carving(f,{x,y,colour:ash,range:380})
  for(let j=-3;j<=3;j++){
    const cut=samples(3,t=>(j+t*.17-.085)*pi/8)
    const fan=r=>cut.map(a=>[r*Math.sin(a),r*Math.cos(a)])
    carve.slab([...fan(r-.018),...fan(r+(j===0?.26:.211)).reverse()],-.008,.162,.009)
  }
  if(outer)return
  for(const k of sides)for(let i=0;i<2;i++){
    const u=x+k*(r-.18-i*.205)
    f.box(u,sill-.18,.013,.069,.25,.072,base)
  }
}
