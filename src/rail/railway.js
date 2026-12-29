import {timetable,position,until,enginePosition} from './timetable.js'
import {gatekeeper} from './gatekeeper.js'
import {coachCount,coachLength,bogieOffset,locomotiveDimensions,motorDimensions,trainEnds} from './dimensions.js'

// Each body rides the chord between its bogie pivots, including on
// crests and bridge approaches. The motor's passenger datum sits off
// centre and moves along the sloping chord with the saloon.
function align(body,road,s){
  const d=s+body.offset,p=road.sample(d-body.pivot),q=road.sample(d+body.pivot)
  const dx=q.x-p.x,dz=q.z-p.z
  body.pitch=-Math.atan2(q.y-p.y,Math.hypot(dx,dz))
  body.yaw=Math.atan2(dx,dz)
  body.cos=Math.cos(body.yaw)
  body.sin=Math.sin(body.yaw)
  const along=body.datum*Math.cos(body.pitch)
  body.x=(p.x+q.x)/2-along*body.sin
  body.y=(p.y+q.y)/2+body.datum*Math.sin(body.pitch)
  body.z=(p.z+q.z)/2-along*body.cos
}

// A distant working needs its timetable position for signals and
// crossings. Resolve individual vehicles only when a view or clearance
// query needs them. Reuse the stationary rake during a run-round.
function working(service){
  const {kind}=service,motor=kind==='motor',count=coachCount(kind)
  const {length:engineLength,pivot:enginePivot}=locomotiveDimensions(kind)
  const size=motorDimensions(service.number)
  const cars=Array.from({length:count},(_,i)=>motor?
    {offset:size.datum,...size}:
    {offset:(i+.5-count/2)*coachLength,length:coachLength,pivot:bogieOffset,datum:0})
  const engine=motor?null:{offset:0,length:engineLength,pivot:enginePivot,datum:0}
  const bodies=motor?cars:[...cars,engine]
  const powerOffset=(count*coachLength+engineLength)/2
  const reach=trainEnds(service,1)[0]+2
  let state,power,point,radius,placed,locomotive
  function advance(clock){
    state=position(service,clock)
    power=motor?state:enginePosition(state,powerOffset)
    point=state.road.sample(state.s)
    radius=reach
    if(state.since<state.leg.turn){
      // The detached tank can be well beyond the station platform.
      const p=power.road.sample(power.s)
      radius=Math.max(radius,Math.hypot(p.x-point.x,p.y-point.y,p.z-point.z)+engineLength/2+2)
    }
  }
  function resolve(){
    if(state.s!==placed?.s||state.road!==placed.road){
      for(const car of cars)align(car,state.road,state.s)
      placed=state
    }
    if(engine&&(power.s!==locomotive?.s||power.road!==locomotive.road)){
      align(engine,power.road,power.s)
      locomotive=power
    }
    return bodies
  }
  function clear(x,z,elevation){
    if(Math.abs(point.x-x)>radius||Math.abs(point.z-z)>radius)return true
    for(const body of resolve()){
      const dx=x-body.x,dz=z-body.z
      if(Math.abs(body.cos*dx-body.sin*dz)<1.59&&
        Math.abs(body.sin*dx+body.cos*dz-body.datum)<body.length/2&&
        Math.abs(elevation(x,z)-body.y)<3.9)return false
    }
    return true
  }
  return {service,advance,resolve,clear,get state(){return state},get power(){return power},
    get point(){return point},get radius(){return radius}}
}

// The gatekeeper advances every service on the same clock. A jump
// snaps the gates to the requested instant, even when no time elapses.
export function railway(elevation){
  const fleet=timetable.map(working),protect=gatekeeper()
  let clock=2
  function advance(dt,walker,hold,skip){
    clock=protect(clock+(skip??0),hold?0:dt,walker,skip!==undefined)
    for(const train of fleet)train.advance(clock)
  }
  function clear(x,z){
    for(const train of fleet)if(!train.clear(x,z,elevation))return false
    return true
  }
  return {fleet,advance,clear,get clock(){return clock},due:({train,leg})=>until(train,leg,clock)}
}
