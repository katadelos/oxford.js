import {bridgePoint} from '../../survey/backStream.js'
import {east,west,water} from './castleMillPlan.js'
import {millPoint,eastRace} from './castleMillRace.js'
import {millBridges,bankStation,castleMillLanding,castleMillDeck} from './castleMillBridgeLevels.js'

// Parallel cuts through the two margins. Each station carries both
// edges of the walking surface, in survey metres and absolute levels.
// POX0582104, OS 25-inch city sheet, POX0102665 (1900). Retain the
// interrupted bank between the two inns. Widths below the lettering,
// crossfalls and the heights between the bridge landings are inferred.
const cut=([x,z],y,[u,v],rise=.032)=>[[x,y,z],[u,y+rise,v]]
const breaks=new Map()
function landing(index,bank,side,width){
  const {x,z,c,t,edge}=millBridges[index],v=edge*side
  const u=bankStation(millBridges[index],bank,v)
  const p=q=>[x+q*c-v*t,castleMillLanding(index,q),z+q*t+v*c]
  const end=u+(bank===west?-width:width)
  const flat=Math.sign(u)*millBridges[index].flat
  const a=p(u)
  if((flat-u)*(flat-end)<0)breaks.set(a,p(flat))
  return [a,p(end)]
}
const w=(i,y,x,z)=>cut(west[i],y,[x,z])
const e=(i,y,x,z)=>cut(east[i],y,[x,z])

// Minn POX0110051, May 1922. The steps rise against the bridge
// cheek. Use the same eight treads for the walk and the stonework.
// Extend the cheek slightly to clear the last cottage (POX0102671).
const lip=landing(1,west,-1,2.42)
const stairs=[]
for(let i=0;i<=8;i++){
  const run=(8-i)*.293
  stairs.push(lip.map(([x,y,z])=>[x-.311*run,y-.153*(8-i),z-.95*run]))
}

// The irregular paving at the outer corner is conspicuous in Minn
// POX0555520. It turns in behind the mill, not along the water (Taunt,
// July 1907, POX0102438). Set out the loading apron from its actual wall.
export const margins=[
  {kind:'upper',rows:[
    w(0,-7.025,-265,86.3),w(1,-6.29,-236.7,102.8),w(2,-6.2,-210,124.7),
    w(3,-5.54,-193.9,140.9),landing(0,west,-1,3.82)
  ]},
  {kind:'island',rows:[
    e(0,-6.47,-251.5,64.2),e(1,-6.42,-221.8,81.5),e(2,-6.32,-192.2,105.4),
    e(3,-5.99,-171.75,124.54),landing(0,east,-1,3.19)
  ]},
  {kind:'middle',rows:[
    landing(0,west,1,3.34),w(5,-6.36,-174.4,186.3),w(6,-6.51,-165.02,214.04),stairs[0]
  ]},
  ...stairs.slice(1).map((row,i)=>({kind:'tread',rows:[
    stairs[i].map(([x,,z],j)=>[x,row[j][1],z]),row
  ]})),
  {kind:'wharf',rows:[
    landing(0,east,1,2.9),e(5,-6.04,-155.65,180.51),e(6,-6.25,-146.8,208.52),landing(1,east,-1,2.5)
  ]},
  // Carry the setts beneath the individual doorstones on Lower Fisher
  // Row. The five brick cottages, white pair and high store step back
  // from the river at different angles. Use the same face for their sills.
  {kind:'lower',rows:[
    landing(1,west,1,3.2),w(8,-5.36,-157.98,242.4),w(9,-6.04,-157.67,255),
    w(10,-6.19,-154.69,272.94),w(11,-6.12,-152.46,284.5),
    w(12,-6.15,-145.64,296.4),w(13,-6.13,-135.51,311.23),w(14,-6.12,-125.87,324.6),
    w(15,-6.03,-118.44,335.91),landing(2,west,-1,4.27)
  ]},
  {kind:'malthouse',rows:[
    landing(1,east,1,3.13),e(8,-5.38,-141.42,241.64),e(9,-6.13,-140.4,253.16),
    e(10,-6.32,-137.68,269.19),e(11,-6.35,-134.48,277.4),e(12,-6.33,-128.38,287.7),
    e(13,-6.27,-118.33,302.6),e(14,-6.24,-109.4,315.7),e(15,-6.07,-100.53,327.98),
    landing(2,east,-1,3.65)
  ]},
  {kind:'lock',rows:[landing(2,east,1,2.32),e(17,-5.78,-86.2,356.8)]},
  {kind:'mill',rows:[
    landing(2,west,1,4.85),w(17,-5.74,-103.28,361.9),
    cut([-97.45,372],-5.82,[-104.6,373.2]),cut(millPoint(-13.75,-7),-5.86,[-105.7,378.6]),
    cut(millPoint(-13.75,0),-5.9,[-102.46,387.32]),
    cut(millPoint(-4,0),-5.9,[-97.45,390.7]),w(19,-6.04,-93.2,392.7),
    w(20,-5.73,-87.44,399.84),landing(3,west,-1,5.33)
  ]},
  {kind:'orchard',rows:[e(20,-6.36,-71.8,397.48),landing(3,east,-1,3.29)]},
  {kind:'yard',rows:[
    landing(3,west,1,5.56),w(22,-6.37,-79.74,428.9),w(23,-6.52,-77.6,454.9),
    w(24,-6.46,-77.4,477.1),w(25,-6.6,-77,495.3)
  ]},
  {kind:'garden',rows:[
    landing(3,east,1,2.33),e(22,-6.25,-63.6,428.8),e(23,-6.4,-64.6,455.1),
    e(24,-6.45,-64.5,476.82),e(25,-6.54,-63.55,494.75)
  ]}
]

// Short water stairs between standards. X runs down the frontage
// and positive depth is out into the stream.
export const waterStairs=[['middle',2,.46],['lower',4,.59],['lower',7,.59]].map(([kind,i,from])=>{
  const lower=margins.find(m=>m.kind===kind).rows
  const [a]=lower[i-1],[b]=lower[i],length=Math.hypot(b[0]-a[0],b[2]-a[2])
  const yaw=Math.atan2(a[2]-b[2],b[0]-a[0]),c=Math.cos(yaw),s=Math.sin(yaw)
  const width=1.28,to=from+width/length
  const [x,y,z]=a.map((v,j)=>v+(b[j]-v)*(from+to)/2)
  const count=Math.round((y-water-.16)/.16),run=.264*count
  const step=j=>y-(y-water-.16)*(j+1)/count
  function local(u,v){return [(u-x)*c-(v-z)*s,(x-u)*s+(z-v)*c]}
  return {kind,i,x,y,z,yaw,c,s,width,from,to,count,run,step,local}
})

export const yardEdge=[[-111.37,-6.23,353.96],[-108,-5.75,362.34],[-110.17,-5.86,373.87],
    [-108.72,-5.91,379.76],[-105.1,-5.89,388.3],[-99.5,-5.94,392.97],
    [-95.18,-5.92,395.83],[-91.2,-5.76,397.77],[-89.82,-6.82,399.43]]

// Carry the ramp break to the edge of the flags even on the acute
// corners. Each surface and its walking lookup use the same triangles.
export function panels(a,b,c,d){
  const p=breaks.get(a),q=breaks.get(c)
  return [...(p?[[a,p,c],[p,b,c]]:[[a,b,c]]),...(q?[[b,d,q],[b,q,c]]:[[b,d,c]])]
}
const yard=margins.find(m=>m.kind==='mill').rows.map(([,p],i)=>[p,yardEdge[i]])
// Minn POX0146891: the setts run out in front of the half-door.
// The balustrade turns across the headrace to meet the bench end.
const [bridge,house]=margins.find(m=>m.kind==='mill').rows
const corner=bridge[0].map((v,i)=>v+.455*(house[0][i]-v))
const ledge=([x,z])=>[x,-5.723,z]
export const doorstep=[corner,ledge(millPoint(.14,-24.21)),ledge(millPoint(.14,-21.4)),house[0]]
const plane=(h,...points)=>points.map(([x,z])=>[x,h,z])
const aprons=[
  plane(-6.413,bridgePoint(-5.405,-1.92),bridgePoint(5.405,-1.92),
    bridgePoint(5.405,1.92),bridgePoint(-5.405,1.92)),
  plane(-5.888,millPoint(-4,0),millPoint(2.15,0),millPoint(2.15,4.2),millPoint(-4,4.2)),
  plane(-5.93,millPoint(-4,0),millPoint(-4,4.2),west[19]),
  plane(-5.83,west[17],[-97.45,372],millPoint(-13.75,-7),millPoint(-5,-7)),
  plane(-5.88,eastRace[0],eastRace[1],[-76,360],[-86.2,356.8]),
  plane(-5.88,eastRace[1],eastRace[2],[-72,368],[-76,360])
]

// Bucket by southing to keep unrelated streets out of this lookup.
const bands=new Map()
function add(tri){
    const z=tri.map(p=>p[2])
    for(let j=Math.floor(Math.min(...z)/8);j<=Math.floor(Math.max(...z)/8);j++){
      if(!bands.has(j))bands.set(j,[])
      bands.get(j).push(tri)
    }
}
export function millTriangles(emit){
  for(const {rows} of [...margins,{rows:yard}])for(let i=1;i<rows.length;i++)
    for(const tri of panels(...rows[i-1],...rows[i]))emit(tri)
  emit([doorstep[0],doorstep[1],doorstep[2]])
  emit([doorstep[0],doorstep[2],doorstep[3]])
  for(const [a,b,c,d] of aprons){
    emit([a,b,c])
    if(d)emit([a,c,d])
  }
}
millTriangles(add)
export function castleMillFloor(x,z){
  const road=castleMillDeck(x,z)
  if(road!==null)return road
  if(z>192&&z<325)for(const stair of waterStairs){
    const [u,v]=stair.local(x,z)
    if(Math.abs(u)<=stair.width/2&&v>=0&&v<=stair.run)
      return stair.step(Math.min(stair.count-1,Math.floor(v/.264)))
  }
  const triangles=bands.get(Math.floor(z/8))
  if(triangles)for(const [[a,h,b],[u,y,v],[p,H,q]] of triangles){
    const area=(u-a)*(q-b)-(p-a)*(v-b)
    const s=((x-a)*(q-b)-(p-a)*(z-b))/area
    if(s<0||s>1)continue
    const t=((u-a)*(z-b)-(x-a)*(v-b))/area
    if(t>=0&&s+t<=1)return h+s*(y-h)+t*(H-h)
  }
  return null
}
