import {motorRoads} from './cabRoads.js'
import {journeyLane} from './cabs.js'
import {path} from './routes.js'
import {nearCrossing} from '../rail/crossings.js'
import {mph} from './transmission.js'

const {abs,atan2,cos,hypot,max,min,sin,sqrt}=Math
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const steeringLock=speed=>.601/(1+.009*speed*speed)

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
export function chauffeur(car,{route,length},clearArc){
  const {wheelbase:base,drive}=car.spec
  let at=0,turn=0,back=0,waiting=0,mark=0
  const controls={pedal:0,wheel:0,brake:false}
  function guide(speed,dt,column){
    const here=route.at(at)
    const along=(car.x-here.x)*sin(here.heading)+(car.z-here.z)*cos(here.heading)
    at=min(length,at+max(0,min(3,along)))
    const remaining=length-at,v=abs(speed)
    const look=base+.9+v*.54
    const aim=route.at(at+look)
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

    // Slow before a bend, including the turn just beyond a junction.
    let pace=min(18*mph,drive.top*.85,sqrt(5*remaining))
    for(let d=2;d<min(remaining,18);d+=2){
      const bend=1-cos(route.at(at+d).heading-here.heading)
      if(bend>.012)pace=min(pace,sqrt(1.9/sqrt(bend)+4*max(0,d-look)))
    }
    if(turn)pace=min(pace,1.45)

    // Try easing round an obstruction before stopping. The physics step
    // still tests each short movement against live traffic and the ground.
    let reach=min(remaining,3+v*v/5)
    let room=clearArc(wheel*lock,reach)
    if(room<reach&&!turn){
      const original=wheel
      for(const change of [.36,-.36,.72,-.72]){
        const trial=max(-1,min(1,original+change))
        const free=clearArc(trial*lock,reach)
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
