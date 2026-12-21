import {buildingDoors} from '../src/activity/doors.js'
import {gatekeeper} from '../src/rail/gatekeeper.js'
import {crossings} from '../src/rail/crossings.js'

// Wait for a metre of net movement. A horse repeatedly backing and
// advancing by a few centimetres is still holding up the street.
function progress(grid,limit){
  const actors=new Map()
  let peak=0
  function sample(actor,x,z,time,dt){
    const id=actor.driver?.id??actor.id
    let a=actors.get(id)
    if(!a){
      a={id,x,z,since:time,last:time,worst:0,moved:0}
      actors.set(id,a)
    }
    const continuous=time-a.last<=dt+.00001
    if(!continuous||(x-a.x)**2+(z-a.z)**2>=1){
      if(continuous)a.moved++
      a.x=x;a.z=z;a.since=time
    }
    a.last=time
    const wait=time-a.since
    if(wait>=15&&wait>a.worst){
      if(a.event?.start!==a.since){
        a.event={id,at:grid(x,z).map(Math.round),start:a.since,route:actor.name,
          party:actor.party?.id,passing:actor.passing?.other.id,yieldTo:actor.yieldTo?.driver.id}
      }
      a.worst=wait
    }
    return wait>=15
  }
  function count(n){peak=Math.max(peak,n)}
  function result(){
    const all=[...actors.values()],long=all.filter(a=>a.event).sort((a,b)=>b.worst-a.worst)
    return {seen:all.length,moving:all.filter(a=>a.moved).length,peakHeld:peak,
      held:long.length,longest:long.slice(0,limit).map(a=>({...a.event,
        start:+a.event.start.toFixed(2),seconds:+a.worst.toFixed(2)}))}
  }
  return {sample,count,result}
}

export function simulate(city,life,{at,seconds,step,walkers,openRoads,limit}){
  const start=performance.now()
  const {T,world,grid,elevation,streetClear,air,footways,pavement,kerb}=city
  const [x,z]=world(...at),eye=new T.Vector3(x,elevation(x,z)+1.65,z)
  city.doors??=buildingDoors(new T.Group())
  const doors=city.doors.map(d=>({...d,open(){}}))
  let seed=1897
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  for(const gate of crossings)gate.stopping=gate.closed=gate.cartBusy=gate.walkBusy=false
  const protect=gatekeeper()
  let clock=2
  const {carts,walk,meetTraffic,interactionRange:radius,advanceCrossingWalkers}=life(new T.Group(),elevation,streetClear,
    openRoads?()=>true:streetClear,air,footways,openRoads?()=>false:pavement,kerb,false,doors)
  const traffic=progress(grid,limit),people=progress(grid,limit)
  const ready=performance.now()
  let yields=0
  for(let i=0;i*step<seconds;i++){
    const dt=Math.min(step,seconds-i*step),time=i*step+dt
    if(!openRoads)clock=protect(clock,dt)
    if(walkers)advanceCrossingWalkers(dt)
    carts.advance(dt,eye,false,false)
    let held=0
    for(const c of carts.fleet){
      const b=c.body
      if(!b||c.parked||(b.x-x)**2+(b.z-z)**2>radius**2)continue
      if(traffic.sample(c,b.x,b.z,time,step))held++
    }
    traffic.count(held)
    if(!walkers)continue
    walk(dt,eye,false)
    held=0
    for(const p of meetTraffic(eye)){
      if(p.yielding)yields++
      if(people.sample(p,p.x,p.z,time,step))held++
    }
    people.count(held)
  }
  return {at,seconds,step,openRoads,radius,traffic:traffic.result(),
    pedestrians:walkers?{...people.result(),yieldTicks:yields}:null,
    phases:{populationMs:Math.round(ready-start),simulationMs:Math.round(performance.now()-ready)}}
}
