import {maryStone as tone} from './maryStone.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {panelledBattlement} from '../../architecture/gothic/battlement.js'
import {carving} from '../../architecture/ornament/relief.js'
import {Color} from 'three'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'
import {compoundPier} from '../../architecture/masonry/compoundPier.js'
import {profile,course} from '../../architecture/geometry/moulding.js'
import {revolve,loft} from '../../architecture/geometry/surfaces.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {material} from '../../architecture/materials.js'

const stone=new Color(tone.dress),cap=new Color(tone.edge)
const foot=material('weatheredAshlar',tone.foot)
const bed=material('weatheredAshlar',tone.bed)
const string=profile(-.012).projection(.07).cavetto(.07,.081).fillet(.047).weather(.128,.078).points
const coping=[[-.29,0],[.04,0],[.085,.05],[.085,.113],[-.1,.16],[-.29,.12]]

export const parapetDepth=.27

export function buttress(f,x,h,projection=.78,base=-.69){
  const plan=(r,d)=>[[x-r,-.04],[x-r,d-.085],[x-r+.085,d],[x+r-.085,d],[x+r,d-.085],[x+r,-.04]]
  const mid=base+(h-base)*.54
  compoundPier(f,{range:1000,colour:stone,stages:[
    {y:base,plan:plan(.406,projection+.09)},{y:base+.94,colour:tone.foot},
    {y:base+1.13,plan:plan(.353,projection)},{y:mid-.25},{y:mid,colour:tone.bed},
    {y:mid+.27,plan:plan(.324,projection*.77)},{y:h-.81},{y:h-.6,colour:tone.bed},
    {y:h-.36,plan:plan(.295,projection*.52)},{y:h}],
    courses:[base+.8,mid-.12,h-.25].map(y=>({y,section:string,colour:tone.bed}))})
  if(base<=0)f.obstacle(x,projection/2,.8,projection+.16)
  return {x,y:h,z:(projection*.52-.04)/2}
}

// Carry the clerestory finials down to the aisle roof on engaged shafts.
export function standard(f,x,base,top){
  const plan=[[x-.237,-.16],[x-.237,.167],[x-.18,.224],[x+.18,.224],[x+.237,.167],[x+.237,-.16]]
  compoundPier(f,{range:1000,plan,colour:stone,stages:[{y:base},{y:top}],courses:[
    {y:base+.153,section:string},{y:top-.21,section:string}]})
  return {x,y:top,z:.032}
}

function spike(g,h){
  const shape=[[0,.426],[.17,.426],[.25,.354],[.43,.354],[.5,.416],[.59,.416],[.66,.326],
    [h-.52,.08],[h-.49,.126],[h-.41,.126],[h-.36,.074],[h-.27,.182],[h-.2,.17],[h-.11,.075],[h,.018]]
  revolve(g,stone,shape,{start:Math.PI/4,steps:4,faceted:true,caps:true,range:1000})
  // Curled stone buds along each hip, tapering towards the fleuron.
  for(let j=0;j<5;j++){
    const t=(j+.32)/5,y=.66+t*(h-1.18),r=.326-.246*t
    for(let i=0;i<4;i++){
      const a=(i+.5)*Math.PI/2,c=Math.cos(a),s=Math.sin(a)
      const rings=[[r-.07,0,.06],[r+.08,.057,.079],[r+.111,.145,.051],[r+.062,.173,.022]]
        .map(([d,v,w])=>[[-w,0],[0,w],[w,0],[0,-w]].map(([u,b])=>[c*(d+b)-s*u,y+v,s*(d+b)+c*u]))
      loft(g,cap,rings,{range:1000})
    }
  }
}
// A weathered square abacus belongs to the bearing, not the spire.
// The bottom of every pinnacle shares its actual support's centre and bed.
export function pinnacles(f,seats,h){
  repeatRelief(f,seats,g=>{
    revolve(g,stone,[[-.092,.333],[-.028,.462],[.012,.462],[.047,.416]],
      {start:Math.PI/4,steps:4,faceted:true,caps:true,range:1000})
    spike(g,h)
  })
  seats.forEach(({x,y,z},i)=>f.part('finial-'+i,{kind:'pinnacle',x,y:y+h/2,z,width:.66,height:h}))
}

// The projecting masks sit below the low pairs on the two High Street courses.
function rainHead(g){
  const face=carving(g,{colour:tone.drip,range:130})
  face.block(0,0,.014,.252,.184,.21,.028)
  face.oval(0,-.057,.228,.121,.135,.111,7)
  for(const k of [-1,1]){
    face.oval(k*.092,.017,.254,.076,.053,.074,6)
    face.oval(k*.054,-.022,.307,.022,.029,.027,6)
    face.tube([[k*.113,.014,.213],[k*.112,-.078,.262],[k*.047,-.161,.29]],.029,{steps:5})
  }
  face.oval(0,-.061,.337,.041,.047,.042,6)
  face.child(0,-.117,.328,1,0,.42).oval(0,0,0,.044,.024,.019,6)
}

export function parapet(f,y,count,lower=false,piers=[]){
  const w=f.w,a=w/2
  const band=(base,shape)=>course(f,stone,[[-a,base,0],[a,base,0]],shape,{range:1000})
  course(f,new Color(tone.drip),[[-a,y-.19,0],[a,y-.19,0]],string,{range:1000})
  if(!count){
    f.box(0,y+.34,-.125,w,.68,.25,bed)
    band(y+.655,coping)
    return
  }
  const high=lower?1.36:1.19
  const positions=panelledBattlement(f,{y,count,depth:parapetDepth,colour:tone.dress,trim:tone.edge,recess:tone.reveal,low:lower?.53:.64,high,fraction:lower?.45:.48})
  band(y-.026,[[-.27,0],[.083,0],[.096,.038],[.057,.061],[-.27,.061]])
  const masks=positions.slice(1).map(({x})=>({x:x-w/(2*count),y:y-.113}))
    .filter(({x})=>piers.every(u=>Math.abs(u-x)>.46))
  repeatRelief(f,masks,rainHead)
  f.part('parapet',{kind:'battlement',x:0,y:y+high/2,z:0,width:w,height:high})
}

export function footing(f){
  for(const [y,height,depth] of [[.35,.94,.21],[.86,.16,.31],[1.06,.23,.11],[1.215,.084,.19],[1.79,.106,.16]])
    f.course({y,height,z:depth/2-.015,depth,material:y<.8?foot:bed})
}

// One triangle per end, sloping from the nave wall to the outer parapet.
export function leanEnd(f,k,h,rise,d,setback){
  const trace=stoneTrace(mouldings(f,1200))
  const r=d/2,outline=[[-r,h],[r,h],[r*k,h+rise]]
  trace.plane(stone,-setback,outline)
  trace.bevel(stone,outline,-setback,outline,-setback-.21)
}

// High Street's east leaf has broad raised panels under a shallow arch.
// The rear door of the porch sits in a deeper, double rolled order.
const leaves={
  'porch-door':{kind:'panelled',paired:true,columns:2,rows:[.25,.16,.39,.2],hardware:'brass',
    projection:.18,profile:[[-.015,-.119],[-.015,.013],[.028,.075],[.062,.075],[.084,.046],
      [.114,.065],[.14,.147],[.167,.147],[.189,.096],[.221,.18],[.248,.18],[.273,-.008]]},
  'east-door':{kind:'panelled',paired:true,columns:1,rows:[.19,.34,.29,.18],hardware:'brass'},
  'west-door':{kind:'boarded',paired:true,boards:9,hardware:'scroll'},
  'chapel-door':{kind:'boarded',boards:10,hardware:'strap'},
  'catte-door':{kind:'boarded',boards:9,hardware:'scroll',head:'segmental'}
}
export function portal(f,id,x,sill,width,height){
  const r=width/2,top=sill+height
  historicDoor(f,{id,x,sill,width,height,paint:'#463326',trim:tone.dress,
    rise:width*(id==='catte-door'?.2:.36),...leaves[id]})
  if(id!=='porch-door'){
    const head=top+.21
    course(f,stone,[[x-r-.31,head,0],[x+r+.31,head,0]],string)
  }
}
