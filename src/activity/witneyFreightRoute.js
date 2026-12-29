import {witneyRoads} from '../survey/witney.js'
import {mitres} from '../survey/streetProfile.js'
import {millDoors,millPoint} from '../survey/witneyMill.js'
import {world} from '../survey/southRoads.js'

// Witney Goods was the old terminus, not the passenger station at
// the Leys. OS SP3508 and the road elevation of witney-goods/shed.
const angle=Math.atan2(11.6,11),c=Math.cos(angle),s=Math.sin(angle)
export const dockPoint=(x,z)=>[-15194.5+c*x-s*z,-2518.2+s*x+c*z]
export const loading=millPoint(millDoors[2].x,2.6),unloading=dockPoint(4.12,3.4)

// OS SP3510/09/08. Left-hand traffic round the market island.
// Interpolate steering on the actual surveyed bends. Yard turns and
// the choice of a particular through route are inferred.
function streets(){
  const [,exchange]=witneyRoads
  const road=(x,z)=>witneyRoads.find(([[[a,b]]])=>a===x&&b===z)[0]
  const mill=road(-15248.61,-3673.43)
  const station=road(-15355,-2805)
  const reach=witneyRoads.find(([line])=>line.at(-1)[0]===-15698)[0]
  return [...reach.slice(0,11).reverse(),...mill.slice(1,mill.findIndex(p=>p[1]===-3142)),
    ...exchange[0],...station.slice(1,7)]
}
function verge(line){
  const normals=mitres(line)
  return line.map(([a,b],i)=>[a-1.34*normals[i][0],b-1.34*normals[i][1]])
}

const gate=[-15548.425,-3812.65]
const throat=[[-15547.09,-3818.18],gate,[-15549.45,-3808.36],[-15547.8,-3805.39]]
const millExit=[loading,millPoint(32,2.6),millPoint(40.5,2.9),...throat]
const millEntry=[...throat.slice().reverse(),millPoint(40.8,6.35),millPoint(26.1,6.29),
  millPoint(22,10.85),millPoint(16.5,10.5),millPoint(13.8,7.5),millPoint(15,3),
  millPoint(19,2.6),loading]
const shedEntry=[[-15263,-2548],[-15247,-2539],[-15230,-2528],[-15217,-2526],
  dockPoint(-12,3.4),dockPoint(-3,3.4),unloading]
const shedExit=[unloading,dockPoint(12,3.4),dockPoint(17,5),dockPoint(18,12),dockPoint(12,16),
  dockPoint(-5,16),[-15224,-2520],[-15241,-2528],[-15253,-2530],[-15266,-2548]]
export const freightYards=[millExit,millEntry,shedEntry,shedExit]

// Round a corner by cutting equal distances off both adjoining
// segments. Limit the cut at the yard gate to retain a straight throat.
export function round(points,radius=9){
  const path=[points[0]]
  for(let i=1;i<points.length-1;i++){
    const [a,b]=points[i-1],[x,z]=points[i],[u,v]=points[i+1]
    const l=Math.hypot(x-a,z-b),r=Math.hypot(u-x,v-z)
    const cut=Math.min(l*.48,r*.48,radius)
    for(let j=0;j<=8;j++){
      const t=j/8,p=cut*(1-t)**2/l,q=cut*t*t/r
      path.push([x+(a-x)*p+(u-x)*q,z+(b-z)*p+(v-z)*q])
    }
  }
  path.push(points.at(-1))
  return path
}
export function freightLines(){
  const road=streets()
  return [round([...millExit,...verge(road),...shedEntry]),
    round([...shedExit,...verge(road.reverse()),...millEntry])]
}

// Each 12-team round lasts 24 minutes with a half-minute at either
// end. Parameterise by distance, slowing to a walk at each terminal.
export function freightLeg(points){
  let length=0,duration=0
  const stops=[]
  for(const [a,b] of points){
    const [x,z]=world(a,b),last=stops.at(-1)
    const span=last?Math.hypot(x-last.x,z-last.z):0
    if(last&&span<.001)continue
    length+=span
    const pace=a< -15539||b> -2546?1.38:b< -3648&&a> -15278||b> -3155&&b< -3136?1.8:2.46
    duration+=span/pace
    stops.push({x,z,at:length,time:duration})
  }
  function sample(key,t){
    let lo=0,hi=stops.length-1
    while(hi-lo>1){
      const i=(lo+hi)>>1
      if(stops[i][key]<t)lo=i
      else hi=i
    }
    return [stops[lo],stops[hi]]
  }
  function position(distance,p){
    const [a,b]=sample('at',distance),t=(distance-a.at)/(b.at-a.at)
    p.x=a.x+(b.x-a.x)*t
    p.z=a.z+(b.z-a.z)*t
  }
  function distance(t){
    // Integral of linear three-second acceleration and braking ramps.
    const time=(t<3?t*t/6:t>687?687-(690-t)**2/6:t-1.5)*duration/687
    const [a,b]=sample('time',time)
    return a.at+(b.at-a.at)*(time-a.time)/(b.time-a.time)
  }
  return {length,position,distance}
}

// Follow both axle centres through a bend. The forecarriage pivots
// under the footboard and the horse follows the line of the shafts.
export function locate(d,legs,time,eye,elevation){
  const home=time>=720,leg=legs[+home],clock=time%720
  const t=Math.max(0,clock-30),travel=leg.distance(t)
  d.loading=!home&&clock<30
  d.unloading=home&&clock<30
  d.bales=home?Math.max(0,5-Math.floor(clock/5)):Math.min(6,Math.floor(clock/5))
  d.pace=d.speed=t===0?0:(travel-leg.distance(Math.max(0,t-.04)))/.04
  d.odometer=d.travel=travel+(home?legs[0].length:0)
  leg.position(travel,d)
  const dx=d.x-eye.x,dz=d.z-eye.z
  d.visible=dx*dx+dz*dz<165*165
  if(!d.visible)return
  const {axle,front,horse}=d
  leg.position(travel-1.26,axle)
  leg.position(travel+1.26,front)
  leg.position(travel+4.17,horse)
  d.x=(axle.x+front.x)/2;d.z=(axle.z+front.z)/2
  d.yaw=Math.atan2(axle.z-front.z,front.x-axle.x)
  const yaw=Math.atan2(front.z-horse.z,horse.x-front.x)
  d.steer=Math.atan2(Math.sin(yaw-d.yaw),Math.cos(yaw-d.yaw))
  drayPose(d,elevation)
}

export function drayPose(d,elevation){
  const {axle,front,body,horse,rear}=d
  const yaw=d.yaw+d.steer
  body.u=Math.cos(yaw);body.v=-Math.sin(yaw)
  rear.x=front.x;rear.z=front.z
  horse.x=d.horseX=front.x+2.91*body.u
  horse.z=d.horseZ=front.z+2.91*body.v
  // The rear wheels follow the bed, the forward pair the pivot.
  const u=.9*Math.cos(d.yaw),v=.9*Math.sin(d.yaw)
  const l=elevation(axle.x-v,axle.z-u),r=elevation(axle.x+v,axle.z+u)
  const L=elevation(front.x+.9*body.v,front.z-.9*body.u)
  const R=elevation(front.x-.9*body.v,front.z+.9*body.u)
  const a=(l+r)/2,b=(L+R)/2
  d.roll=Math.atan2(l-r,1.8)
  d.foreRoll=Math.atan2(L-R,1.8)
  d.y=(a+b)/2
  d.slope=Math.atan2(b-a,2.52)
  const c=elevation(horse.x-.62*body.u,horse.z-.62*body.v)
  const e=elevation(horse.x+.54*body.u,horse.z+.54*body.v)
  d.h=(c+e)/2
  d.pitch=Math.atan2(e-c,1.16)
}

// Body, shafts and horse occupy different angles around a bend.
export function clearDrays(teams,x,z){
  for(const d of teams){
    if(!d.visible)continue
    const dx=x-d.x,dz=z-d.z
    if(dx*dx+dz*dz>49)continue
    const c=Math.cos(d.yaw),s=Math.sin(d.yaw)
    if(Math.abs(dx*c-dz*s)<2.27&&Math.abs(dx*s+dz*c)<1.28)return false
    const {u,v}=d.body,a=x-d.front.x,b=z-d.front.z
    const t=a*u+b*v
    if(t>0&&t<4.62&&Math.abs(b*u-a*v)<.8)return false
  }
  return true
}
