import {motorRoads} from './cabRoads.js'
import {journeyLane} from './cabs.js'
import {path} from './routes.js'
import {nearCrossing} from '../rail/crossings.js'
import {spatialIndex} from '../core/spatial.js'
import {eachOutline,outlineCount} from '../survey/plan.js'
import {world} from '../survey/southRoads.js'
import {mph} from './transmission.js'

const {abs,atan2,cos,hypot,max,min,sin,sqrt}=Math
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const steeringLock=speed=>.601/(1+.009*speed*speed)

const [carfaxX,carfaxZ]=world(336,326)
const town=18*mph,interval=4
const buildings=spatialIndex(64)
let indexed=0

// Use the map's footprints to pick up roadside houses and villages
// beyond Oxford. Leave a short approach on either side of each plot.
function indexBuildings(){
  if(indexed===outlineCount())return
  eachOutline(polygon=>{
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
    for(const [x,z] of polygon){
      left=min(left,x-40);right=max(right,x+40)
      top=min(top,z-40);bottom=max(bottom,z+40)
    }
    buildings.add({left,right,top,bottom},left,top,right,bottom)
  },indexed)
  indexed=outlineCount()
}

function openRoad(x,z,width){
  if(hypot(x-carfaxX,z-carfaxZ)<2400)return 0
  const plots=buildings.at(x,z)
  if(plots)for(const p of plots)
    if(x>=p.left&&x<=p.right&&z>=p.top&&z<=p.bottom)return 0
  // Single-track lanes stay at town pace. Allow full speed once
  // there's a clear three-metre lane in each direction.
  return min(1,max(0,(width-4.8)/1.2))
}

// Work backwards from the stop so even a fast tourer can brake for
// the next village or bend. At 2.5 m/s² each metre allows another
// 5 m²/s² of squared speed on the approach.
function drivingPlan(route,length,top){
  indexBuildings()
  const roads=motorRoads(),slow=min(town,top*.85)
  const limits=new Float64Array(Math.ceil(length/interval)+1)
  const crown=new Float64Array(limits.length)
  let next=slow*slow
  limits[limits.length-1]=next
  for(let i=limits.length-2;i>=0;i--){
    const d=i*interval,{x,z,heading}=route.at(d)
    const junction=roads.junction(x,z)
    const road=roads.nearest(x,z,true,junction?heading:undefined)
    const clear=road&&!nearCrossing(x,z)
    const cruise=clear?slow+(top-slow)*openRoad(x,z,road.width):slow
    // Compare the two chords through the bend. A short survey facet
    // can point well away from the direction of the road as a whole.
    const a=route.at(d-24),b=route.at(d+24)
    const bend=abs(atan2((x-a.x)*(b.z-z)-(z-a.z)*(b.x-x),
      (x-a.x)*(b.x-x)+(z-a.z)*(b.z-z)))
    // Allow 4 m/s² across a sweep, then limit yaw on tighter turns.
    const corner=min(4*24/bend,(4.5/bend)**2)
    // Measure from the ordinary left-hand lane to the surveyed crown.
    // Keep left through junctions. The live braking probe checks for
    // crossing traffic when the car is close enough to meet it.
    if(clear&&!junction&&road.width<10&&bend<.45&&i){
      const left=(x-road.x)*cos(heading)-(z-road.z)*sin(heading)
      crown[i]=min(.75,max(0,left-.75),crown[i+1]+.14)
    }
    // Keep the lower limit over the whole interval at a village edge
    // or a narrowing, whichever direction we're travelling.
    const limit=min(cruise*cruise,corner)
    limits[i]=min(limit,next,limits[i+1]+5*interval)
    next=limit
  }
  for(let i=1;i<crown.length;i++)crown[i]=min(crown[i],crown[i-1]+.14)
  return {limits,crown}
}

// Map points can be in a field or a court. End the journey on the
// approach to the address, outside the junction or crossing itself.
export function planDrive(car,point,carts){
  const roads=motorRoads()
  const from=roads.nearest(car.x,car.z),to=roads.nearest(point.x,point.z)
  if(gap(car,from)>max(14,from.width)||gap(point,to)>500)return
  const line=roads.trip(from,to,carts.fleet)
  if(!line||path(line).length<5)return
  const points=journeyLane(line,carts.cabs.drivable,car,point,0)
  const route=path(points)
  let length=route.length
  // At an acute fork (e.g. Yarnton) the pin can project onto the
  // far arm. Brake on the approach if the last few metres would
  // require doubling back almost on the spot.
  const end=route.at(length)
  for(let d=1;d<=12&&length-d>5;d++){
    const p=route.at(length-d)
    if(cos(p.heading-end.heading)<-.5&&gap(p,point)<10){
      length-=d
      break
    }
  }
  while(length>5){
    const {x,z}=route.at(length)
    if(!nearCrossing(x,z)&&!roads.junction(x,z))break
    length--
  }
  if(length<=5)return
  const stop=route.at(length)
  return {name:point.name,route,points,length,walk:Math.round(gap(stop,point))}
}

// Steer the actual car. Route distance is measured from the car each
// time, so waiting for a horse or a loading street never skips ground.
export function chauffeur(car,{route,length},clearArc,emptyRoad){
  const {wheelbase:base,drive}=car.spec
  const {limits,crown}=drivingPlan(route,length,drive.top)
  let at=0,turn=0,back=0,waiting=0,mark=0
  let centre=0
  // Steering and the long braking probe must follow the same line.
  function lane(d){
    const p=route.at(d)
    if(centre&&d<length){
      const f=d/interval,i=Math.floor(f)
      const shift=centre*(crown[i]+(crown[i+1]-crown[i])*(f-i))
      p.x-=cos(p.heading)*shift
      p.z+=sin(p.heading)*shift
    }
    return p
  }
  const controls={pedal:0,wheel:0,brake:false}
  function guide(speed,dt,column){
    const last=route.at(at),v=abs(speed)
    const along=(car.x-last.x)*sin(last.heading)+(car.z-last.z)*cos(last.heading)
    at=min(length,at+max(0,min(max(3,v*dt+1),along)))
    const here=route.at(at),remaining=length-at
    const look=base+.9+v*.54
    // Give an approaching team time to pass. Drift out more slowly
    // than we return to the left and stay there when manoeuvring.
    const empty=!turn&&!back&&speed>0&&emptyRoad(22+v*2.5)
    centre=empty?min(1,centre+dt*.45):max(0,centre-dt*1.3)
    const aim=lane(at+look)
    const x=aim.x-car.x,z=aim.z-car.z
    const side=x*car.c+z*car.s,forward=x*car.s-z*car.c
    const alignment=car.s*sin(here.heading)-car.c*cos(here.heading)
    const lock=steeringLock(speed)
    // Aim from the rear axle. The wheel follows the chord to a point
    // further up the lane as speed rises.
    const steer=atan2(2*base*side,side*side+(forward+base/2)**2)
    let wheel=max(-1,min(1,steer/lock))
    if(forward<0&&!turn)turn=side<0?-1:1
    if(forward>1&&alignment>.55&&!back)turn=0
    if(turn)wheel=turn

    // Keep the near view for sharp turns, including a turn just
    // beyond a junction. The speed plan covers the longer approach.
    const i=Math.floor(at/interval),next=(i+1)*interval
    let pace=sqrt(min(limits[i],(limits[i+1]??0)+5*(next-at),5*remaining))
    for(let d=2;d<min(remaining,18);d+=2){
      const bend=1-cos(route.at(at+d).heading-here.heading)
      // Reserve walking pace for genuinely tight corners. Fade out
      // this close-range constraint continuously on gentler bends.
      if(bend>.02){
        const through=max(1.9/sqrt(bend),(.7/bend)**2)
        pace=min(pace,sqrt(through+4*max(0,d-look)))
      }
    }
    if(turn)pace=min(pace,1.45)

    // Ease past an obstruction on a straight. At a fork, keep the booked
    // turn and brake so a passing walker cannot divert us onto the island.
    let reach=min(remaining,3+v*v/5)
    let room=clearArc(wheel*lock,reach,lane,at)
    if(room<reach&&!turn&&v<=town&&!motorRoads().junction(car.x,car.z)){
      const original=wheel
      for(const change of [.36,-.36,.72,-.72]){
        const trial=max(-1,min(1,original+change))
        const free=clearArc(trial*lock,reach,lane,at)
        if(free>room+.25){room=free;wheel=trial}
        if(room===reach)break
      }
    }
    // If facing the wrong way, leave room for the nose to swing as
    // we reverse. Once broadside we can come closer to the kerb.
    let margin=.65
    if(turn){
      margin=alignment<-.5?min(2.6,1.2*base):.4
      if(!back&&room<=margin&&v<.1)back=1.75*base
    }
    if(back){
      margin=.27
      wheel=-turn
      reach=min(2,back)
      room=clearArc(wheel*lock,-reach)
      pace=min(1.2,sqrt(4*back))
      back-=max(0,-speed)*dt
      if(room<=margin||back<.15){back=0;pace=0}
    }
    if(room<reach)pace=min(pace,sqrt(5*max(0,room-margin)))
    // Wind the lock over before moving off in the opposite direction.
    if(turn&&v<.1&&abs(column-wheel*lock)>.08)pace=0
    if(remaining<.35)pace=0
    controls.brake=!pace||v>pace+.25
    controls.pedal=back?-pace*drive.reverse/(drive.top*drive.gears.at(-1)):pace/drive.top
    controls.wheel=wheel
    // Repeated shunts with no net progress count as a blocked road.
    if(at-mark>.5||nearCrossing(car.x,car.z)?.stopping){
      waiting=0
      mark=at
    }else waiting+=dt
    if(!v&&remaining<.35)controls.done='Arrived'
    else if(waiting>(turn?24:12))controls.done='Road blocked'
    return controls
  }
  return {guide,get remaining(){return length-at}}
}
