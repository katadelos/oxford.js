import {MathUtils} from 'three'
import {spatialIndex} from '../core/spatial.js'
import {journey,path} from './routes.js'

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

export function visits(free,elevation){
  const nearby=spatialIndex(5),active=new Set()
  function add(doors){
    for(const door of doors)nearby.add(door,door.x-4,door.z-4,door.x+4,door.z+4)
  }

  // Reserve the entrance for one visitor. Match the approach and departure
  // to points either side of the door on the walker's own pavement.
  function start(p,time,eye,people,flyer){
    if(!p.route?.onFootway||!p.onPaving||p.party||p.passing||p.visit||p.gait<.85||
      p.distance>48||time<p.nextVisit)return
    for(const d of nearby.at(p.x,p.z)??[]){
      if(flyer&&(d.x-flyer.x)**2+(d.z-flyer.z)**2<5**2)continue
      if(d.busy||time<d.nextVisit||Math.abs(d.y-p.y)>.45)continue
      const dx=d.x-p.x,dz=d.z-p.z
      if(Math.abs(p.sin*d.nx+p.cos*d.nz)>.23)continue
      const ahead=dx*p.sin+dz*p.cos
      if(ahead<.7||ahead>.98)continue
      // Vary the destination between people and successive trips.
      const seed=Math.imul(p.id+1,73856093)^Math.imul(Math.round(d.x*8),19349663)^
        Math.imul(Math.round(d.z*8),83492791)^(p.trips??0)
      if((seed>>>0)%5>1)continue
      const resume=time-p.delay+2*ahead/p.pace
      const end=journey(p,resume,eye)
      if(end.gait<.95||!p.route.onFootway(end.x,end.z))continue
      const enter=approach(d,p,free),leave=approach(d,end,free)
      if(!enter||!leave)continue
      if(people.some(q=>q!==p&&(q.x-d.x)**2+(q.z-d.z)**2<.8**2))continue
      d.busy=true
      p.visit={d,enter,leave,resume,end,step:p.step,elapsed:0,stay:14+(seed>>>8)%37}
      p.trips=(p.trips??0)+1
      active.add(p)
      break
    }
  }

  // Visits keep their own clock, even after the camera leaves the street.
  // Resume the original journey at the exit point without advancing through
  // the street while the person was inside.
  function update(time,dt,eye,people,wet,flyer){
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
        d.open(0)
        d.busy=false;d.nextVisit=time+5
        p.nextVisit=time+35+p.id%45
        p.delay=time-resume
        p.shift=0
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
  return {update,add}
}
