import {crossings} from './crossings.js'
import {timetable} from './timetable.js'
import {trainEnds} from './dimensions.js'

// Invert the actual acceleration and braking curve once per movement.
// In particular, a train standing at Eynsham can be within 50 m of
// the gates for its whole stop without occupying the road.
function timeAt(leg,s){
  let a=0,b=leg.end-leg.depart
  for(let i=0;i<24;i++){
    const t=(a+b)/2
    if(leg.dir*(leg.at(t).s-s)<0)a=t
    else b=t
  }
  return leg.depart+b
}
function movements(p){
  const events=[]
  for(const train of timetable)for(const trip of [train.outTrip,train.backTrip]){
    const {road,dir}=trip
    const s=road.nearest(p.a,p.b),q=road.sample(s)
    if(Math.hypot(q.x-p.x,q.z-p.z)>2.6)continue
    const leg=train.schedule.find(l=>l.trip===trip&&dir*(s-l.stop.s)>=0&&dir*(l.next.s-s)>0)
    if(!leg)continue
    // Project the road edges and the overhanging corners of the stock
    // onto each running line, allowing for skew and double track.
    const r=road.sample(s+1),dx=r.x-q.x,dz=r.z-q.z
    const side=dx*p.c+dz*p.s,along=dz*p.c-dx*p.s
    const middle=s-((q.z-p.z)*p.c-(q.x-p.x)*p.s)/along
    const clearance=(p.width/2+.65+1.55*Math.abs(side))/Math.abs(along)
    const [front,rear]=trainEnds(train,dir)
    const enter=train.phase+timeAt(leg,middle-dir*(front+clearance))
    const leave=train.phase+timeAt(leg,middle+dir*(rear+clearance))
    events.push({enter,span:leave-enter,period:train.period,destination:trip.calls.at(-1).name})
  }
  return events
}

// Export the warning windows alongside the crossings in the city archive.
export function gatekeeper(){
  for(const p of crossings){
    p.events=movements(p)
    p.warning=p.foot?13:Math.ceil((2*p.reach+2)/1.1)+9
  }
}
