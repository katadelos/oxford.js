import {sides,groundLevel,gradedSill} from '../../architecture/range.js'
import {studdedGable} from '../../architecture/craft/studdedGable.js'
import {weatheredSill} from '../../architecture/masonry/terraceMasonry.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {material} from '../../architecture/materials.js'
import {retain} from '../../core/placement.js'
import {doorstep} from '../../architecture/terraceDetails.js'

// Crawley POX0105608 looking west, checked from the opposite direction
// on St Thomas Street (Street View March 2026 at -131.65 and -141.50).
// Three separate roofs with two short valleys exposing the rafter feet.
// In both views the smaller gable is set over the two-light window.
const green='#33483d',cream='#ded2b6'
const stone=material('ashlar','#c9b494')
const heads=[[-2.891,2.654,1.357,5],[0,1.646,.891,3],[2.891,2.654,1.357,5]]
export function tapRoof(s,{width,depth,eaves,rise,colour}){
  // Set the ridge and valleys from the underside at the wall plate.
  // The verge projects beyond the rake. Stop the cheek inside the
  // main pitch so the actual plane intersection sets its lead line.
  const faces=[],out=.358,throwOut=.201,thickness=.084
  const pitch=rise/(depth/2),bed=eaves+thickness-throwOut*pitch
  let edge=-width/2
  function gutter(a,b){
    const u=(a+b)/2
    eavesGutter(s,b-a,bed-.051,.248,u)
    for(const k of (b-a>.51?[-1,0,1]:[0]))s.box(u+.258*(b-a)*k,bed-.115,.093,.063,.095,.281,'#66422c')
    const pipe=Math.abs(u)>4?Math.sign(u)*(width/2-.079):u
    // Two short drops feed the lead gutter behind the fascia.
    // Only the outside pipes reach the pavement (Crawley, 1968).
    fallPipe(s,pipe,bed-.051,Math.abs(u)>4?groundLevel(s,pipe):3.706,.248,.087)
  }
  for(const [x,w,h,studs] of heads){
    gutter(edge,x-w/2)
    edge=x+w/2
    const slope=h/(w/2),radius=w/2+throwOut*pitch/slope
    studdedGable(s,{x,y:eaves,width:w,rise:h,studs,infill:'#e2d2b3',paint:green,out:out-.092})
    const back=-h/pitch-.055,crest=eaves+h+thickness
    for(const k of sides)faces.push({points:[[x+k*radius,bed,out],[x+k*radius,bed,back],
      [x,crest,back],[x,crest,out]]})
  }
  gutter(edge,width/2)
  roofPlanes(s,{wings:[{y:bed,z:-depth/2,width:width+.17,depth:depth+2*throwOut,rise:rise+throwOut*pitch}],
    faces,colour,thickness,lining:'#493529',valleyWidth:.124})
}

// Each broad plate has a small four-pane hopper above it. Keep a
// single transom right through the mullions and a slim fillet underneath.
function lights(p,id,x,bottom,width,bar,top,n){
  const j=retain(p,id+'-frame'),leaf=width/n
  for(const [name,a,b,cols,rows] of [['plate',bottom,bar,n,1],['hopper',bar,top,2*n,2]]){
    p.opening({id:id+'-'+name,x,y:(a+b)/2,width,height:b-a,kind:'fixed',trim:green,lights:cols,rows,sill:false})
  }
  j.box(x,bar,-.008,width,.081,.119,green)
  j.box(x,bar-.034,.054,width,.016,.019,'#546250')
  for(let i=1;i<n;i++){
    const u=x-width/2+i*leaf
    j.box(u,(bottom+top)/2,-.017,.059,top-bottom,.12,green)
    j.box(u,(bottom+top)/2,.044,.037,top-bottom,.014,green)
  }
  for(let i=0;i<n;i++){
    const u=x-width/2+(i+.5)*leaf
    for(const k of sides){
      j.box(u+k*leaf*.291,top-.044,.016,.068,.036,.032,'#252e28')
      j.box(u+k*leaf*.291,top-.058,.035,.079,.012,.013,'#887953')
    }
    j.box(u,bar+.05,.013,.082,.028,.042,'#755c39')
    j.box(u,bar+.047,.036,.039,.011,.017,'#ab9459')
  }
  weatheredSill(p,x,bottom,width,stone,{bed:.071,horn:.058})
}
const cornice=stockSection('tap-fascia-crown',[
  [-.5,-.5],[.028,-.5],[.028,-.361],[.124,-.361],[.144,-.194],
  [.297,-.072],[.386,-.065],[.386,.086],[.5,.091],[.5,.36],[-.5,.5]
])(material('paint',green))

export function tapFront(p){
  for(const [i,[x]] of heads.entries()){
    const n=i===1?2:4
    lights(p,'upper-'+i,x,4.178,n*.547,5.336,5.884,n)
  }
  // The door at the right of each case has its own brick jambs.
  // Four plates then six, counting west from the yard gate.
  for(const [i,x,w,n,u] of [[0,-2.971,2.154,4,-1.137],[1,1.235,2.951,6,3.565]]){
    lights(p,'bar-'+i,x,.918,w,2.343,2.967,n)
    const sill=gradedSill(p,u,.983,.141)
    p.door({id:'bar-door-'+i,x:u,width:.983,height:2.356-sill,sill,
      kind:'panelled',fanlight:'square',fanHeight:.611,paint:green,trim:green})
    for(const k of sides)p.box(u+k*.143,2.663,.011,.022,.527,.038,green)
    p.box(u,2.658,.011,.911,.023,.038,green)
    doorstep(p,u,sill,.983,-1,true)
  }
  const w=p.w-.415
  p.box(0,3.328,.051,w,.645,.133,green)
  p.box(0,3.68,.108,w+.151,.177,.258,cornice)
  p.box(0,3.76,.112,w+.17,.015,.271,'#625d53',0,0,.046)
  p.box(0,3.021,.102,w+.066,.104,.219,cornice)
  p.sign('THE   MARLBOROUGH   ARMS',0,3.328,.128,w-.145,.453,cream,'#453228')
  for(const k of sides){
    p.box(0,3.328+k*.221,.134,w-.152,.012,.013,'#9b8555')
    p.box(k*(w/2-.049),3.328,.135,.091,.575,.136,green)
  }
}
