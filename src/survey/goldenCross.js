import {partitionPlan} from './partitionPlan.js'
import {hotelFloor,bedFloor} from './goldenNorth.js'

// Pantin figs 15–16. Stations from the Cornmarket threshold, metres.
// Preserve the tapered court, the narrow passage over the stable entry
// and the passage between pairs of rooms in the east wing.
const c=Math.cos(.3),t=Math.sin(.3)
export const crossPoint=(x,z)=>[327+c*x+t*z,278.5-t*x+c*z]
export const crossLocal=(a,b)=>[c*(a-327)-t*(b-278.5),t*(a-327)+c*(b-278.5)]
// Register the east return separately. Fig.16, scale bar 719px / 100ft.
// Anchor at (947,406), the inside angle of the two ranges. Fig.15,
// 650px / 100ft, (915,377) to (1080,578) gives (42.74,4.29).
// The wall at the south-east corner is thick and skew. Keep the two
// observations distinct from the inferred 1907 chamber door positions.
export const eastFoot=3.91
export const westFace=z=>35+Math.max(0,z+5.14)*.67/(eastFoot+5.14)
export const gardenFace=z=>44.45-(z+11.25)*1.47/(eastFoot+11.25)
function partition(plan,at,reverse=false){
  return partitionPlan(plan,{openings:at===undefined?[]:[{at,reverse,width:1.104,head:2.19}]})
}
// The fine bow in front of 60D makes a landing off the blind turn.
// Keep the short dogleg into 60B opposite the door of 60C.
const bow=Array.from({length:33},(_,i)=>{
  const a=Math.PI*i/32
  return [36.785-1.515*Math.cos(a),-4.93-1.133*Math.sin(a)]
})
export const partitions=[
  partition([[31.5,-9.71],[35,-9.71]],2.43),
  partition([...bow,[38.52,-1.59]],1.445+bow.slice(1).reduce((d,[x,z],i)=>
    d+Math.hypot(x-bow[i][0],z-bow[i][1]),0)),
  partition([[35.5,-1.36],[38.52,-1.59],[38.56,-.59]]),
  partition([[38.56,-.59],[39.75,-.59]],.591),
  partition([[39.75,-.59],[40.98,-.59]],.619),
  partition([[39.75,-.59],[39.94,3.71]]),
  partitionPlan([[39.56,-10.97],[39.4,-5.20],[39.62,-1.77],[40.98,-1.77],[40.98,-.59]],
    {openings:[3.23,Math.hypot(.16,5.77)+1.96].map(at=>({at,reverse:true,width:1.104,head:2.19}))}),
  partition([[39.4,-5.20],[43.63,-5.09]]),
  partition([[40.98,-.59],[43.18,-.47]])
]
// Bed centre, direction in half turns, side of locker. Washstands
// face into the room, outside the door swing and chimney return.
export const beds=[
  [32.33,-7.98,0,1],[40.35,-9.54,0,1],[36.03,-3.20,1,1],
  [41.86,-4.00,0,-1],[36.64,2.38,1,1],[41.92,2.32,1,-1]
]
export const basins=[[34.45,-6.37,-1],[40.11,-6.05,1],[37.98,-2.17,-1],
  [42.44,-1.28,-1],[36.1,-.58,1],[40.216,1.737,1]]

// Backs of the hanging presses, yaw, and whether to leave a hat box.
export const presses=[[34.674,-7.798,-Math.PI/2,1],[40.29,-5.085,0,0],
  [39.736,1.472,-Math.PI/2-.044,1],[42.32,-5.328,Math.PI,0]]

// The two arrows east of 18 and 58 locate the stair. The two turns,
// nosings and framing of the well are conjectural. Square winders meet
// a 140 mm post. Use the polygon itself for the walkable tread.
export const well={west:36.23,east:37.89,north:-10.91,south:-7.364}
export const stairRise=(bedFloor-hotelFloor)/18
export function eastSection(t,d){
  const {west,east,south,north}=well
  if(t<=4)return [west+(t-4)*.24,north+d]
  const u=west+1.18,v=south-1.11
  if(t<=7){
    const a=(t-4)*Math.PI/6,c=Math.cos(a),s=Math.sin(a),r=(1.11-d)/Math.max(c,s)
    return [west+s*r,north+1.11-c*r]
  }
  if(t<=13)return [west+1.11-d,v+(t-13)*.221]
  if(t<=16){
    const a=(t-13)*Math.PI/6,c=Math.cos(a),s=Math.sin(a),r=(.07+d)/Math.max(c,s)
    return [u-c*r,v+s*r]
  }
  return [east+(t-18)*.24,south-1.04+d]
}
export const eastTreads=Array.from({length:18},(_,i)=>{
  const a=i===5||i===14?[i,i+.5,i+1]:[i,i+1]
  const ring=[...a.map(t=>eastSection(t,0)),...a.slice().reverse().map(t=>eastSection(t,1.04))]
  return {i,ring,y:hotelFloor+(i+1)*stairRise}
})
function contains(points,x,z){
  let inside=false
  for(let i=0;i<points.length;i++){
    const [a,b]=points[i],[u,v]=points.at(i-1)
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))inside=!inside
  }
  return inside
}
export function eastLevel(x,z,y){
  const {west,east,north,south}=well
  const at=h=>Math.abs(h-y)<.29?h:null
  if(x>=35.27&&x<east&&z>=north&&z<south){
    for(const {ring,y:h} of eastTreads)if(contains(ring,x,z)&&Math.abs(y-h)<.29)return h
    if(x>=west||y<bedFloor-.29)return null
  }
  if(y<.49)return
  if(z< -10.69||z>eastFoot-.56||x>gardenFace(z)-.57)return null
  if(x<35.54&&Math.abs(x-35)<.24&&Math.abs(z+10.32)>.31)return null
  if(x<35&&z> -5.67||x>=35&&z> -5.14&&x<westFace(z)+.54)return null
  if(x>west-.22&&x<east+.22&&z>north-.22&&z<south+.22&&
    !(x>east-.11&&Math.abs(z-south+.52)<.31))return null
  for(const p of partitions)if(p.blocks(x,z,.215))return null
  for(const [u,v,k,l] of beds){
    if(Math.abs(x-u)<.77&&Math.abs(z-v)<1.26)return null
    if(Math.abs(x-u-l*.865)<.46&&Math.abs(z-v-(k?.625:-.625))<.46)return null
  }
  for(const [u,v] of basins)if(Math.abs(x-u)<.5&&Math.abs(z-v)<.648)return null
  for(const [u,v,a] of presses){
    const dx=x-u,dz=z-v
    if(Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<.741&&Math.abs(dx*Math.sin(a)+dz*Math.cos(a)-.244)<.485)return null
  }
  for(const {cuts} of partitions)for(const {x:u,z:v,yaw,reverse} of cuts){
    const a=(x-u)*Math.cos(yaw)-(z-v)*Math.sin(yaw),b=(x-u)*Math.sin(yaw)+(z-v)*Math.cos(yaw)
    const k=reverse?-1:1
    if(Math.abs(a-.465*k)<.257&&Math.abs(b-.533*k)<.684)return null
  }
  if(Math.abs(x-39.325)<.844&&z>2.91)return null
  for(const v of [-7.36,-3.24,1.08])if(Math.abs(z-v)<.794&&x>gardenFace(z)-1.15)return null
  return at(bedFloor)
}
