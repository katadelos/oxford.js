import {crossings,onCrossing} from './crossings.js'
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
    const [front,rear]=trainEnds(train.kind,dir)
    const enter=train.phase+timeAt(leg,middle-dir*(front+clearance))
    const leave=train.phase+timeAt(leg,middle+dir*(rear+clearance))
    events.push({enter,span:leave-enter,period:train.period,destination:trip.calls.at(-1).name})
  }
  return events
}

const swing=4,release=1.5
export function gatekeeper(){
  for(const p of crossings){
    p.events=movements(p)
    p.warning=p.foot?13:Math.ceil((2*p.reach+2)/1.1)+9
    p.progress=0
    p.due=Infinity
  }
  return (clock,dt,walker,jump)=>{
    // Keep the timetable together if a road user is still in the way.
    // Street time and the gate mechanisms continue while the train waits.
    if(!jump&&!crossings.some(p=>p.stopping&&p.due>0&&p.due<7&&p.progress<1))clock+=dt
    for(const p of crossings){
      let due=Infinity,shut=false
      for(const event of p.events){
        const {period,enter,span}=event
        const ahead=((enter-clock)%period+period)%period
        const t=ahead-period
        const active=t+span+release>0
        const when=active?t:ahead
        if(when<due){
          due=when
          p.destination=event.destination
          p.passed=when+span<=0
        }
        // Hold through consecutive movements until the last tail clears.
        if(active||ahead<=p.warning)shut=true
      }
      const occupied=p.walkBusy||p.cartBusy||walker&&onCrossing(p,walker.x,walker.z)
      if(jump){
        p.jump++
        p.progress=shut?1:0
      }else if(!shut)p.progress=Math.max(0,p.progress-dt/swing)
      // Give traffic one complete update with admission stopped before
      // swinging the leaves. Let any team already past its post clear.
      else if(p.stopping&&!occupied)p.progress=Math.min(1,p.progress+dt/swing)
      p.opening=!shut&&p.progress>0
      p.due=due
      p.stopping=shut||p.progress>0
      p.closed=p.progress>0
      p.amount=p.progress*p.progress*(3-2*p.progress)
      p.cartBusy=p.walkBusy=false
    }
    return clock
  }
}
