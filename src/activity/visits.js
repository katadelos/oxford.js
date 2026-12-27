import {MathUtils} from 'three'
import {spatialIndex} from '../core/spatial.js'
import {path} from './routes.js'

const {smoothstep}=MathUtils
const swing=.62

// The bend starts tangent to the pavement and ends square to the door.
// Keep the last part straight so shoulders clear both jambs.
function approach(door,at,free){
  const {x,z,nx,nz}=door
  const depth=(at.x-x)*nx+(at.z-z)*nz
  if(depth<.38||depth>3.4)return
  const points=[]
  for(let i=0;i<=10;i++){
    const t=i/10,u=1-t
    const a=x+u*u*(at.x-x)+2*t*u*depth*nx
    const b=z+u*u*(at.z-z)+2*t*u*depth*nz
    if((1-t*t)*depth>.38&&!free(a,b))return
    points.push([a,b])
  }
  points.push([x-nx*door.depth,z-nz*door.depth])
  return path(points)
}

export function visits(free,elevation,air){
  const nearby=spatialIndex(5),active=new Set()
  const thresholds=new Set()
  function add(doors){
    for(const door of doors){
      if(door.walkThrough)thresholds.add(door)
      else nearby.add(door,door.x-4,door.z-4,door.x+4,door.z+4)
    }
  }

  function remove(doors){
    for(const door of doors){
      if(door.walkThrough)thresholds.delete(door)
      else nearby.remove(door,door.x-4,door.z-4,door.x+4,door.z+4)
    }
  }

  // Pick the next call a frontage or two ahead. The door design is a
  // hint about its use, not a directory of occupants. Keep the booking
  // private until the visitor actually reaches the threshold.
  const point={}
  function plan(p,time){
    if(p.intent==='lecture')return
    const shopping=p.intent==='meal'||p.intent==='shopping'
    const service=p.intent==='service'||p.intent==='errand'
    const preferred=shopping?'glazed':service?'boarded':'panelled'
    const chance=air.night.value?1:shopping?7:service||p.casework?5:2
    let best=Infinity
    p.call=null
    p.planAt=time+3
    for(let d=1;d<24;d+=4){
      const along=p.along+p.direction*d
      if(along<0||along>p.route.length)break
      p.route.guide(along,point)
      const s=Math.sin(point.heading)*p.direction,c=Math.cos(point.heading)*p.direction
      for(const door of nearby.at(point.x,point.z)??[]){
        if(door===p.lastDoor||door.busy||time<door.nextVisit)continue
        const dx=door.x-point.x,dz=door.z-point.z
        const depth=-dx*door.nx-dz*door.nz,ahead=dx*s+dz*c
        if(depth<.38||depth>3.4||Math.abs(ahead)>2.2||Math.abs(s*door.nx+c*door.nz)>.36||d+ahead<.6)continue
        const seed=(Math.imul(p.id+1,73856093)^Math.imul(Math.round(door.x*8),19349663)^
          Math.imul(Math.round(door.z*8),83492791)^(p.trips??0))>>>0
        if(door!==p.route.door&&seed%10>=chance)continue
        const score=d+ahead+(door.kind===preferred?0:7)-(door===p.route.door?30:0)
        if(score<best){
          best=score
          p.call={door,seed,shopping,service,dir:p.direction,until:time+6+2*d/p.pace}
        }
      }
    }
  }

  // Reserve the entrance for one visitor. Match the approach and departure
  // to points either side of the door on the walker's own pavement.
  function start(p,time,eye,people,flyer){
    p.windowLook=0
    if(!p.route?.onFootway||!p.onPaving||p.party||p.passing||p.visit||p.friend||p.meeting||
      p.distance>48||time<p.nextVisit||p.release!==undefined)return
    const destination=p.route.door
    const arrived=p.restUntil&&destination&&p.lastDoor!==destination
    if(arrived){
      p.call={door:destination,seed:p.seed>>>0,shopping:destination.kind==='glazed',
        service:destination.kind==='boarded',dir:p.direction,until:p.restUntil}
    }
    if(p.call&&(p.call.dir!==p.direction||time>p.call.until))p.call=null
    if(!p.call&&!(time<p.planAt))plan(p,time)
    if(!p.call)return
    const {door:d,seed,shopping,service}=p.call
    if(flyer&&(d.x-flyer.x)**2+(d.z-flyer.z)**2<5**2)return
    if(d.draw===null){p.call=null;return}
    if(d.busy||time<d.nextVisit||Math.abs(d.y-p.y)>.45)return
    const dx=d.x-p.x,dz=d.z-p.z
    if(!arrived&&Math.abs(p.sin*d.nx+p.cos*d.nz)>.23)return
    const ahead=dx*p.sin+dz*p.cos
    if(!arrived&&ahead<.65){p.call=null;return}
    if(dx*dx+dz*dz>4.5**2)return
    p.windowLook=Math.atan2(dx*p.cos-dz*p.sin,ahead)*.79
    if(!arrived&&(ahead>1.05||p.gait<.72)){
      if(shopping&&ahead<1.9&&!(time<p.nextBrowse)){
        p.browseUntil=time+1.6+(seed>>>12)%3
        p.nextBrowse=time+38
        p.browsed=(p.browsed??0)+1
      }
      return
    }
    const resume=arrived?p.route.length:Math.min(p.route.length,p.along+2*ahead)
    const end=p.route.at(resume)
    end.phase=p.step
    if(!p.route.onFootway(end.x,end.z))return
    const enter=approach(d,p,free),leave=approach(d,end,free)
    if(!enter||!leave)return
    if(people.some(q=>q!==p&&(q.x-d.x)**2+(q.z-d.z)**2<.8**2))return
    d.busy=true
    const stay=p.intent==='meal'?90+seed%60:p.casework?10+(seed>>>8)%14:service?50+(seed>>>8)%70:22+(seed>>>8)%44
    p.visit={d,enter,leave,resume,end,step:p.step,elapsed:0,stay}
    p.lastDoor=d
    p.trips=(p.trips??0)+1
    active.add(p)
    p.call=null
  }

  // Visits keep their own clock, even after the camera leaves the street.
  // Resume the original journey at the exit point without advancing through
  // the street while the person was inside.
  function update(time,dt,eye,people,wet,flyer){
    // Open from either side. Keep the leaf against its jamb until the
    // visitor has passed its full swing, including when backing out.
    for(const d of thresholds){
      const x=eye.x-d.x,z=eye.z-d.z
      const near=Math.abs(x*d.nz-z*d.nx)<.79&&Math.abs(eye.y-d.y-1.65)<.75
      d.open(near?1-smoothstep(Math.abs(x*d.nx+z*d.nz),1.16,1.94):0)
    }
    for(const p of people)if(!wet||!p.umbrella)start(p,time,eye,people,flyer)
    for(const p of active){
      const v=p.visit,{enter,leave,d,resume,end}=v
      v.elapsed+=dt
      const arrival=enter.length/p.pace,departure=arrival+2*swing+v.stay
      if(v.elapsed>=departure-swing&&v.elapsed<departure-swing+dt){
        const busy=q=>(q.x-end.x)**2+(q.z-end.z)**2<1.35**2||
          (q.x-d.x)**2+(q.z-d.z)**2<1.15**2
        if(busy(eye)||people.some(busy)||flyer&&(d.x-flyer.x)**2+(d.z-flyer.z)**2<5**2){v.stay+=.8;continue}
      }
      const exiting=v.elapsed>=departure
      const route=exiting?leave:enter,t=exiting?v.elapsed-departure:v.elapsed
      const distance=exiting?route.length-t*p.pace:t*p.pace
      if(exiting&&distance<=0){
        d.busy=false;d.nextVisit=time+5
        d.open(0)
        p.nextVisit=time+(p.purpose==='shopping'?9:35)+p.id%27
        p.along=resume
        p.x=end.x;p.z=end.z;p.heading=end.heading;p.seenAt=time
        p.vxLast=p.vzLast=undefined
        p.visit=null
        active.delete(p)
        continue
      }
      if(!exiting&&v.elapsed>arrival){
        // Keep the person behind the leaf until it has shut. Bring them
        // back into the recess before the first glimpse through the gap.
        const opening=v.elapsed>departure-swing
        const amount=opening?smoothstep(v.elapsed,departure-swing,departure):
          1-smoothstep(v.elapsed,arrival,arrival+swing)
        if(amount||v.state)d.open(amount)
        if(!amount)v.state=null
        else{
          const at=opening?leave.at(leave.length):enter.at(enter.length)
          at.y=d.y;at.gait=0
          if(opening)at.heading+=Math.PI
          v.state=at
        }
        continue
      }
      const at=route.at(distance)
      const depth=route.length-d.depth-distance
      d.open(1-smoothstep(depth,.19,Math.min(1.28,route.length-d.depth)))
      at.y=elevation(at.x,at.z)
      at.y+=(d.y-at.y)*(1-smoothstep(depth,.02,.55))
      if(exiting)at.heading+=Math.PI
      at.phase=exiting?end.phase-distance*Math.PI/.62:v.step+distance*Math.PI/.62
      at.gait=1
      v.state=at
    }
  }
  return {update,add,remove}
}
