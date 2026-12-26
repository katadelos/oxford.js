import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,sides} from '../architecture/range.js'
import {stoneLight} from '../architecture/stoneRange.js'
import {gothicOrder} from '../architecture/gothic/orders.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {portals} from '../architecture/portal.js'
import {gableFace} from '../architecture/gable.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {roofStack} from '../architecture/roofs/assembly.js'
import {facingDepth} from '../core/facade.js'

const wall=material('weatheredAshlar','#c6ae88'),trim='#e2cda7',cover='#796f62'
const h=10.44,rise=3.71
// RCHME Oxford, Wadham plan (also POX0066128). Read from west to east:
// two groups of three-light chambers on each side of the central stair,
// narrow lights either side of the partitions. The passage, at the east
// end, is an extra bay. The NW apartment replaces the westernmost set.
// NLS north plate gives different depths, and the passages line up.
const court=[[-15.7,3],[-11.6,1],[-9.7,1],[-5.6,3],[-1,0],[3.8,3],[7.8,1],[9.7,1],[14,3]]
const outside=[[-18,1],[-13.7,2],[-11.6,1],[-9.8,1],[-7.8,2],[-3.6,2],[-1,2],[1.4,2],
  [5.6,2],[7.6,1],[9.4,1],[11.4,2],[15.9,2]]
const levels=[1.94,5.19,8.54],heights=[1.56,1.76,1.53]
function string(f){
  // Carry the quirk and weathered upper arris into the short returns
  // beside the passage. The impost and jamb set the stopping stations.
  f.moulding({y:1,colour:trim,profile:[[-.072,-.0715],[.163,-.0715],[.163,.038],[.102,.0715],[-.072,.0715]]})
  f.moulding({y:1,colour:'#a08b6e',profile:[[-.048,-.1365],[.114,-.1365],[.114,-.0715],[-.048,-.0715]]})
  for(const y of [3.41,6.76,10.29]){
    f.course({y,height:.143,depth:.235,z:.045,material:trim})
    f.course({y:y-.104,height:.065,depth:.162,z:.033,material:'#a08b6e'})
  }
}
function parapet(f){
  f.box(0,10.61,-.18,f.w,.46,.43,wall)
  f.box(0,10.85,-.18,f.w,.105,.53,trim)
  for(let i=0;i<27;i++){
    const x=f.w*((i+.5)/27-.5)
    f.box(x,11.12,-.18,.8,.53,.43,wall)
    f.box(x,11.417,-.18,.876,.106,.51,trim)
  }
}
// POX0066307 and POX0076110, seen from beyond the chapel. The broad
// stacks descend between gables to the string, well off the main ridge.
// Use the valley of the two planes to trim each cross roof.
function roof(front,rear,d,north){
  const wings=[{width:front.w,depth:d,z:-d/2,y:h,rise}]
  const centres=north?[-14.75,-4.9,4.95,14.8]:[-14.8,-4.95,4.9,14.75]
  for(const [i,x] of centres.entries()){
    const width=8.23,depth=d/2+.22
    const g=face(rear,x,.22)
    gableFace(g,{width,base:h,eaves:h,rise,wall})
    const attic=rear.elevation('gable-'+i,g,{width,base:h,top:h+rise,wall})
    stoneLight(attic,'garret',0,11.72,1.79,1.28,3,0)
    for(const k of sides)g.beam(k*width/2,h,.044,0,h+rise+.082,.044,.196,trim)
    wings.push({x:-x,y:h,z:-d/2-depth/2,width:depth,depth:width,yaw:Math.PI/2,rise})
    if(i){
      const u=x-4.925
      roofStack(rear,{x:u,z:-.27,width:1.58,depth:1.03,flues:4,base:9.98,shoulder:11,sill:13.52,top:15.05})
      rear.part('breast-'+i,{kind:'chimney',x:u,y:12.515,width:1.58,height:5.07})
    }
  }
  roofPlanes(front,{wings,colour:cover,thickness:.084})
  front.box(0,h+rise,-d/2,front.w,.15,.21,cover)
  for(const k of sides)front.gable(k*(front.w/2-.09),h,-d/2,.18,rise,d,wall.tint)
}

export function courtReturn(site,north){
  const dir=north?1:-1,d=north?9:7.5,w=41.1
  const f=face(site,-.55,north?-16.5:20.6,north?0:Math.PI)
  const id=north?'wadham/north':'wadham/south'
  const b=building(f,{id,period:1904,width:w,depth:d,eaves:h,wall,roof:{rise,cover},
    source:'OS 25-inch north, RCHME Oxford Wadham plan, Taunt POX0099467, Minn POX0066307',
    inferred:'Upper lights and outer stack spacing, south gables after restoration, levels from west range.'})
  const portal=portals({stone:wall.tint,trim})
  const order=gothicOrder(f,{stone:wall.tint,trim,edge:'#a08b6e'})
  function room(a,x,n,i,j){
    const height=heights[j],width=[0,.56,1.18,1.86][n]
    order.window(a,{id:'set-'+i+'-'+j,x,sill:levels[j]-height/2,width,height,
      rise:.109,jamb:.08,mullion:.11,pitch:.23,design:{lights:Array(n).fill({rise:.177})}})
  }
  const gate=dir*(18.16+.55),clear=2.57,head=2.94
  for(const k of sides){
    const span=w/2-k*gate-clear/2,x=k*(w-span)/2
    // The 1885–86 organ works reopened the NW chapel door into
    // the passage. Recess the east cheek around it at z=-22.
    if(north&&k===1){
      for(const [a,b] of [[facingDepth,4.37],[6.63,d-facingDepth]]){
        f.box(x,.65,-(a+b)/2,span,4.14,b-a,wall)
        f.block(x,-(a+b)/2,span,b-a)
      }
      f.box(x,(h+2.72)/2,-d/2,span,h-2.72,d-2*facingDepth,wall)
      continue
    }
    f.box(x,h/2-.71,-d/2,span,h+1.42,d-2*facingDepth,wall)
    f.block(x,-d/2,span,d)
  }
  f.box(gate,(h+head)/2,-d/2,clear,h-head,d-2*facingDepth,wall)
  const front=b.elevation('front',f,{base:-1.42,skin:true})
  const rear=b.elevation('rear',face(f,0,-d,Math.PI),{base:-1.42,skin:true})
  for(const [a,x] of [[front,gate],[rear,-gate]]){
    a.box(x,head+.428,.08,clear+1.06,.11,.26,trim)
    for(const k of sides)a.box(x+k*(clear/2+.47),head+.29,.081,.12,.32,.25,trim)
    for(let j=1;j<3;j++)room(a,x,2,'passage',j)
  }
  portal(front,{id:north?'garden':'back-quad',x:gate,width:clear,height:head,depth:d,spring:2.19,cut:true,rear})
  for(const [i,[u,n]] of court.entries()){
    const x=dir*(u+.55)
    for(let j=0;j<3;j++){
      if(!j&&(!n||u===9.7||(!north&&u===-11.6))){
        portal(front,{id:'stair-'+i,x,width:1.18,height:2.41,spring:2.03,cut:true})
        front.box(x,2.84,.088,2.09,.118,.29,trim)
        front.box(x,.07,.226,1.66,.14,.468,'#9c917e')
      }else room(front,x,n||2,i,j)
    }
  }
  for(const [i,[u,n]] of outside.entries()){
    for(let j=0;j<3;j++)room(rear,-dir*(u+.55),n,i,j)
  }
  order.finish()
  for(const u of [-7.61,5.9]){
    const x=dir*(u+.55)
    downpipe(front,{path:[[x,9.86,.174],[x,9.21,.174],[x,8.96,.234],[x,.31,.234],[x,.12,.373]]})
  }
  string(front)
  string(rear)
  parapet(front)
  roof(front,rear,d,north)
}
