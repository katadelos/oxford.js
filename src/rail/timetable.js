import {services} from './network.js'

// Illustrative GWR summer service, 1912. GWR Magazine, March 1908
// (Culham Ticket Office, Lost stations and halts), records two Oxford
// steam cars, serving the northern and Wycombe branches. Restricted
// here to the surveyed stops. One train holds each single line.
// All movements, including skipping a wait, share one railway clock.
const mod=(t,n)=>t-n*Math.floor(t/n)
const dwell=22
// Compute the speed profile in both directions once. Limit the
// transverse acceleration on tight curves and pointwork. Work forward
// under traction and backward from each stop under braking, accounting
// for the component of gravity along each chord.
function profile(service,road,stop,next){
  const distance=next.s-stop.s,n=Math.ceil(Math.abs(distance)/10)
  const step=distance/n,d=Math.abs(step),power=service.kind==='motor'?.48:.38
  const speeds=new Float64Array(n+1),times=new Float64Array(n+1)
  const slope=new Float64Array(n+1)
  let p=road.sample(stop.s),q=road.sample(stop.s+step)
  for(let i=1;i<=n;i++){
    const r=road.sample(stop.s+(i+1)*step)
    const bend=Math.hypot(r.x+p.x-2*q.x,r.z+p.z-2*q.z)
    slope[i]=9.81*(q.y-p.y)/d
    if(i<n)speeds[i]=Math.min(service.speed,Math.sqrt(.75*d*d/bend),
      Math.sqrt(speeds[i-1]**2+2*d*(power-slope[i])))
    p=q;q=r
  }
  for(let i=n-1;i>0;i--)
    speeds[i]=Math.min(speeds[i],Math.sqrt(speeds[i+1]**2+2*d*(.62+slope[i+1])))
  for(let i=1;i<=n;i++)times[i]=times[i-1]+2*d/(speeds[i-1]+speeds[i])
  function at(t){
    let i=0,j=n
    while(j-i>1){
      const mid=(i+j)>>1
      if(times[mid]<=t)i=mid
      else j=mid
    }
    const dt=t-times[i],v=speeds[i],a=(speeds[j]-v)/(times[j]-times[i])
    const dir=Math.sign(step)
    return {s:stop.s+i*step+dir*dt*(v+.5*a*dt),speed:dir*(v+a*dt)}
  }
  return {at,duration:times[n]}
}
function working(service){
  const schedule=[]
  let time=0
  for(const trip of [service.outTrip,service.backTrip]){
    const {calls,dir}=trip
    for(let i=0;i<calls.length-1;i++){
      const stop=calls[i],next=calls[i+1]
      const loop=i===0&&trip.loop,turn=loop?loop.clear+loop.pass+loop.couple:0
      const start=time,depart=start+(i?dwell:turn?turn+6:34)
      const {at,duration}=profile(service,trip.road,stop,next)
      time=depart+duration
      const via=calls.slice(i+1,-1).map(p=>p.name).join(' · ')
      schedule.push({trip,stop,next,via,dir,start,depart,end:time,at,turn})
    }
  }
  return {...service,schedule,duration:time}
}
export const timetable=services.map(working)
// Allocate each train its departure slot and absorb spare time at
// the far end of the run. All times and phases are in seconds.
function schedule(train,period,phase){
  const extra=period-train.duration
  let returning=false
  for(const leg of train.schedule){
    if(returning)leg.start+=extra
    if(leg.dir<0)returning=true
    if(returning){leg.depart+=extra;leg.end+=extra}
  }
  train.period=period
  train.phase=phase
}
// Distinct paths through the Oxford throat, repeating after twelve intervals.
const [woodstock,handborough,witney,horsepath,radley,abingdon]=timetable
const interval=Math.ceil(Math.max(woodstock.duration/3,handborough.duration/2,witney.duration/4)/10)*10
schedule(woodstock,interval*3,0)
schedule(handborough,interval*2,interval/3)
schedule(witney,interval*4,interval*5/3)
const southern=Math.ceil(Math.max(horsepath.duration,radley.duration)/10)*10
schedule(horsepath,southern,90)
schedule(radley,southern,90+southern/2)
// Culham Ticket Office, The Abingdon branch. Model the railmotor trial
// as a bay shuttle. Hold it for the Oxford train at Radley in both
// directions. The stock, timings and date of this working are inferred.
const meet=radley.schedule.find(leg=>leg.stop.name==='Radley')
schedule(abingdon,southern/2,radley.phase+meet.start-8)

export function position(train,clock){
  const t=mod(clock-train.phase,train.period)
  const leg=train.schedule.find(leg=>leg.end>t)??train.schedule[0]
  const {dir,depart,end,stop,trip}=leg
  const elapsed=t-depart,remaining=end-t
  const {s,speed}=elapsed>0?leg.at(elapsed):{s:stop.s,speed:0}
  const wait=Math.max(0,-elapsed),since=t-leg.start
  const opening=Math.max(0,Math.min(1,since*1.25,(wait-.25)*1.25))
  return {leg,road:trip.road,dir,s,speed,since,remaining,wait,opening}
}
export function until(train,leg,clock){
  return mod(train.phase+leg.start-clock,train.period)
}

// Light engine runs clear of the points, comes back past the standing
// rake on the loop and eases onto the other end, always facing the
// same way. Both the frame and wheel motion follow the travelled path.
export function enginePosition(state,offset){
  const {s,road,leg,dir,since}=state
  if(since>=leg.turn)return {road,s:s+dir*offset,speed:state.speed}
  const {route,low,high,clear,pass,couple}=leg.trip.loop
  const [start,end]=dir>0?[low,high]:[high,low]
  function move(road,from,to,t,duration){
    t/=duration
    return {road,s:from+(to-from)*t*t*(3-2*t),speed:(to-from)*6*t*(1-t)/duration}
  }
  if(since<clear)return move(road,s-dir*offset,s+start,since,clear)
  if(since<clear+pass)return move(route,dir>0?0:route.length,dir>0?route.length:0,since-clear,pass)
  return move(road,s+end,s+dir*offset,since-clear-pass,couple)
}
