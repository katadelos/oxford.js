import {broadShelter} from '../survey/castleSurvey.js'
import {world} from '../survey/southRoads.js'
import {crossings,crossingLocal} from '../rail/crossings.js'

// The rank occupies the centre of the carriageway. Use the same clear
// lane for a booked cab and a scheduled cart. Include the approach where
// the horse enters that lane before either axle reaches the stand.
const [east,south]=world(broadShelter.a,broadShelter.b)
export function atRank(x,z){
  return (x-east)**2+(z-south)**2<42**2
}

// The rigid model looks from the rear axle to the horse, even on a bend.
// Cover the two wheels, shafts and horse separately so opposing horses
// can pass in a narrower gap than the coachwork.
const offsets=[-.48,.5,1.38,2.36,3.25,4.08]
const radii=[1.12,1.17,1.08,.75,.68,.56]

// Follow the same lateral curve with both axles and the horse. Oxford
// keeps left, so the offside lies along the right normal (-v,u).
export function track(cart,advance=0,out){
  const {route,start,travel,overtake}=cart
  const at=cart.backing?start-travel-advance:start+travel+advance
  const p=route.at((at+route.length)%route.length,out)
  if(overtake){
    const d=travel+advance-overtake.start
    const t=Math.max(0,Math.min(1,(d-2.91)/7,(overtake.span-d)/9))
    const offset=overtake.shift*t*t*(3-2*t)
    p.x-=overtake.v*offset
    p.z+=overtake.u*offset
  }
  return p
}

export function body(cart,advance=0,out={}){
  const rear=out.rear=track(cart,advance,out.rear)
  const horse=out.horse=track(cart,advance+2.91,out.horse)
  const dx=horse.x-rear.x,dz=horse.z-rear.z,l=Math.hypot(dx,dz)
  out.x=rear.x;out.z=rear.z
  out.u=dx/l;out.v=dz/l
  return out
}

function overlap(a,b){
  const dx=a.x-b.x,dz=a.z-b.z
  // Each of the six discs fits inside 3.15 m about the team centre.
  // Most probes are a carriage length apart or in parallel lanes.
  const cx=dx+1.55*(a.u-b.u),cz=dz+1.55*(a.v-b.v)
  if(cx*cx+cz*cz>6.3*6.3)return false
  const side=dx*a.v-dz*a.u,turn=b.u*a.v-b.v*a.u
  if(Math.abs(side-1.8*turn)>2.34+2.28*Math.abs(turn))return false
  for(let i=0;i<offsets.length;i++){
    const x=dx+offsets[i]*a.u,z=dz+offsets[i]*a.v
    for(let j=0;j<offsets.length;j++){
      const r=radii[i]+radii[j]
      if((x-offsets[j]*b.u)**2+(z-offsets[j]*b.v)**2<r*r)return true
    }
  }
  return false
}

function occupied(team,others){
  for(let i=0;i<others.length;i++)if(overlap(team,others[i]))return true
  return false
}

export function clearOfCab(b,x,z){
  const dx=x-b.x,dz=z-b.z
  const along=dx*b.u+dz*b.v,side=Math.abs(dx*b.v-dz*b.u)
  return along<=-1.54||along>=4.7||side>=(along<1.94?1.29:.72)
}

const roadGates=crossings.filter(p=>!p.foot)
// Leave 0.8 m beyond the widest wheel for the footway by the posts.
export const gateLane=p=>Math.min(1.58,p.width/2-1.97)
// The carriage extends 1.6 m behind the axle, the horse 4.7 m ahead.
// Centre the clearance check between them, including for a backing cab.
function gateGap(p,b){
  const [along,across]=crossingLocal(p,b.x+1.55*b.u,b.z+1.55*b.v)
  return Math.max(Math.abs(along)-p.reach-3.2,Math.abs(across)-p.width/2-1.25)
}
export function atGate(b){
  for(const p of roadGates){
    if(Math.abs(p.x-b.x)>p.reach+10||Math.abs(p.z-b.z)>p.reach+10)continue
    if(gateGap(p,b)<1.2)return p
  }
}

// Keep the whole team behind the posts. Once a horse has entered,
// the keeper waits for its cart to clear both gates. Before entering
// look through to the exit so a queue cannot strand us on the rails.
function crossingRoom(c,active){
  const b=c.body
  for(const p of roadGates){
    if(Math.abs(p.x-b.x)>p.reach+17||Math.abs(p.z-b.z)>p.reach+17)continue
    const gap=gateGap(p,b)
    if(gap<1.2||gap>9)continue
    const room=gap-1.4
    if(gateGap(p,body(c,1))>=gap)continue
    if(p.stopping)return Math.max(0,room)
    const clear=room+2*p.reach+9
    for(const other of active){
      if(other===c)continue
      const q=other.body
      if(Math.abs(q.x-p.x)>p.reach+12||Math.abs(q.z-p.z)>p.reach+12)continue
      for(let d=Math.max(0,room);d<=clear;d+=1)
        if(overlap(body(c,d),q))return Math.max(0,room)
    }
  }
  return Infinity
}

export function clearStart(carts,cart,eye){
  const entry=body(cart)
  if(atGate(entry)?.stopping)return false
  if(eye&&!clearOfCab(entry,eye.x,eye.z))return false
  return !carts.some(c=>c!==cart&&c.body&&!c.away&&overlap(entry,c.body))
}

// Only pass a slower team on a straight where we can see all the way
// back into our own lane. Include acceleration and the lead horse's
// maximum pace, even if it is momentarily slowed by traffic.
function tryPass(c,lead,gap,active,cabs,eye,remaining){
  const {x,z,u,v}=c.body
  const speed=Math.min(4.3,c.speed+1.35)
  const delay=(speed-c.pace)**2/(2*1.16)
  const seconds=(gap+7+delay)/(speed-lead.speed)+9/speed
  const span=Math.ceil(seconds*speed-delay)
  if(span>72||span+6>remaining)return
  const shift=3.15+(lead.body.z-z)*u-(lead.body.x-x)*v
  const side=(a,b)=>(b-z)*u-(a-x)*v
  const ahead=(a,b)=>(a-x)*u+(b-z)*v
  // Check both kerbs, including pinch points, and reject bends or a
  // side turning where the surveyed carriageway changes direction.
  for(let d=0;d<=span+5;d+=3){
    const p=track(c,d),road=cabs.pickup(p)
    if(!road||Math.abs(side(p.x,p.z))>1.1||Math.abs(u*Math.sin(road.heading)+v*Math.cos(road.heading))<.97)return
    if(atRank(p.x,p.z)||atGate(body(c,d)))return
    const across=side(road.x,road.z)-side(p.x,p.z)
    if(Math.max(across,shift-across)+1.3>road.width/2)return
  }
  if(eye&&ahead(eye.x,eye.z)>0&&ahead(eye.x,eye.z)<span+7&&Math.abs(side(eye.x,eye.z))<shift+2)return
  // Sweep oncoming and crossing traffic for the whole manoeuvre plus
  // a guard interval. Leave the merge space vacant as well.
  for(const other of active){
    if(other===c||other===lead)continue
    const b=other.body,reach=(seconds+2)*(other.overtake?.speed??other.speed)
    const a=ahead(b.x,b.z),s=side(b.x,b.z)
    if(a< -reach-6||a>span+reach+8||s< -reach-3||s>shift+reach+3)continue
    const alignment=u*b.u+v*b.v
    if(a< -7&&alignment>.9&&!other.overtake)continue
    // A team ahead leaving room for the merge can continue on its
    // round. Allow for a slower pace before counting on that space.
    if(alignment>.98&&a>gap+9&&a+seconds*other.pace*.75>span+9&&
        other.route===c.route&&!other.overtake)continue
    for(let d=0;d<=reach;d+=2){
      const p=track(other,d),f=ahead(p.x,p.z),l=side(p.x,p.z)
      if(f> -6&&f<span+8&&l> -2.8&&l<shift+2.8)return
    }
  }
  c.overtake={start:c.travel,span,shift,u,v,speed}
}

const homeDistance=c=>(c.backing?c.start:c.route.length-5)-c.travel

// Each team checks a 16 m square in traffic order. Keep a wider
// neighbourhood while both centres stay within 8 m of the last survey.
// Rebuild on departures and arrivals, including changes of priority.
function indexTraffic(active){
  // Register each team at the four corners of its 64 m cell. The
  // closest corner must include every other centre within 32 m.
  const groups=new Map()
  for(const c of active){
    const {x,z}=c.body
    c.originX=x;c.originZ=z
    const key=Math.floor(x/64)+65536*Math.floor(z/64)
    for(let j=0;j<=65536;j+=65536)for(let i=0;i<=1;i++){
      const k=key+i+j
      let bucket=groups.get(k)
      if(!bucket)groups.set(k,bucket=[])
      bucket.push(c)
    }
  }
  for(const c of active)
    c.neighbours=groups.get(Math.round(c.originX/64)+65536*Math.round(c.originZ/64))
}
function moved(c){
  return Math.abs(c.body.x-c.originX)>8||Math.abs(c.body.z-c.originZ)>8
}

// Check every active round, including vehicles outside the camera radius.
// A queue must still exist when the viewer turns or the hired cab catches up.
export function advanceTraffic(carts,cabs,dt,eye,night,walking){
  const active=[],joining=[]
  for(let i=0;i<carts.length;i++){
    const c=carts[i]
    const hired=c===cabs.vehicle
    if(c.home&&homeDistance(c)<=.0001){
      Object.assign(c,c.home)
      c.home=null
      c.backing=false
      c.body=null
      c.pace=0
    }
    if(hired?!c.active:c.away||!c.parked&&!c.home&&night&&i%3){
      c.body=null
      c.overtake=null
      if(!hired&&!c.away)c.travel+=dt*c.speed
      continue
    }
    if(c.body)active.push(c)
    else if(hired||c.parked||c.home)joining.unshift(c)
    else joining.push(c)
  }
  // Daylight can bring a whole round back into view. Only rejoin in a
  // clear space, giving the standing rank and the hired cab first claim.
  for(const c of joining){
    if(clearStart(active,c,walking?eye:null)){
      c.body=body(c)
      active.push(c)
    }else if(c!==cabs.vehicle&&!c.home)c.travel+=dt*c.speed
  }
  if(carts.indexed?.length!==active.length||active.some((c,i)=>carts.indexed[i]!==c||moved(c))){
    carts.indexed=active
    indexTraffic(active)
  }

  // Reserve the stretch the hired driver needs to cross a junction.
  // Let traffic already in the box finish crossing before it pulls in.
  const reservations=[]
  for(const c of active){
    const hired=c===cabs.vehicle
    if(hired?!cabs.moving:!c.home)continue
    const ahead=[]
    const remaining=hired?cabs.remaining:homeDistance(c)
    const reach=c.travel<12?14:9
    for(let i=.5;i<=Math.min(reach,remaining);i+=.5)ahead.push(body(c,i))
    reservations.push({driver:c,ahead})
  }
  const nearby=[]
  for(const c of active){
    const hired=c===cabs.vehicle
    if(c.parked||hired&&!cabs.moving)continue
    const {x,z,u,v}=c.body
    c.passWait=Math.max(0,(c.passWait??0)-dt)
    nearby.length=0
    for(const other of c.neighbours){
      if(other===c)continue
      const b=other.body
      if(Math.abs(b.x-x)>16||Math.abs(b.z-z)>16)continue
      nearby.push(b)
      if(c.overtake||c.passWait||c.backing||!c.kind||c.pace<1.5||other.overtake||
          other.parked||c.speed-other.speed<.32||u*b.u+v*b.v<.985)continue
      const gap=(b.x-x)*u+(b.z-z)*v
      if(gap<7.25||gap>15||Math.abs((b.z-z)*u-(b.x-x)*v)>.8)continue
      c.passWait=.7
      tryPass(c,other,gap,active,cabs,walking?eye:null,hired?cabs.remaining:c.home?homeDistance(c):Infinity)
    }
    // Do not swing into the path of a team already crossing our turn.
    if(hired||c.home){
      const {ahead}=reservations.find(r=>r.driver===c)
      for(const other of active){
        const b=other.body
        if(c===other||other.parked||u*b.u+v*b.v>.8||Math.abs(b.x-x)>18||Math.abs(b.z-z)>18)continue
        if(!ahead.some(p=>overlap(p,b)))continue
        const crossing=[]
        for(let d=.6;d<=8;d+=.6)crossing.push(body(other,d))
        if(!crossing.some(p=>overlap(p,c.body)))nearby.push(...crossing)
      }
    }
    if(!hired)for(const {driver,ahead} of reservations){
      if(c===driver)break
      if(Math.abs(driver.body.x-x)<25&&Math.abs(driver.body.z-z)<25&&
          !ahead.some(b=>overlap(c.body,b)))nearby.push(...ahead)
    }
    let room=Math.min(crossingRoom(c,active),hired?cabs.remaining:c.home?homeDistance(c):Infinity)
    if(walking){
      const dx=eye.x-x,dz=eye.z-z,ahead=dx*u+dz*v
      if(Math.abs(dx*v-dz*u)<1.24){
        if(c.backing&&ahead<0&&ahead> -5)room=Math.min(room,Math.max(0,-ahead-1.8))
        if(!c.backing&&ahead>3&&ahead<9)room=Math.min(room,Math.max(0,ahead-5))
      }
    }
    // Look along the route rather than comparing start indices. Brake
    // for a queue or a broadside crossing and never step into occupied space.
    // Only the accepted pose has to survive this sweep. Keep a second
    // pose per cart so look-ahead never moves the actual horse or wheels.
    const probe=c.probe??={}
    if(nearby.length)for(let d=.6;d<=Math.min(5,room);d+=.6){
      if(occupied(body(c,d,probe),nearby)){
        room=d-.6
        break
      }
    }
    const target=c.overtake?.speed??c.speed
    c.pace=Math.min(Math.max(target,c.pace-dt*1.8),c.pace+dt*1.16,Math.sqrt(3.6*room))
    const step=Math.min(room,c.pace*dt)
    if(!step)continue
    const next=body(c,step,probe)
    if((walking&&!clearOfCab(next,eye.x,eye.z))||occupied(next,nearby))c.pace=0
    else{
      c.travel+=step
      if(c.overtake&&c.travel>=c.overtake.start+c.overtake.span)c.overtake=null
      c.odometer+=step
      c.probe=c.body
      c.body=next
      if(moved(c))indexTraffic(active)
    }
  }
  for(const p of roadGates){
    const skipped=p.jump!==p.cartJump
    p.cartJump=p.jump
    if(!p.stopping)continue
    for(const c of active){
      if(Math.abs(c.body.x-p.x)>p.reach+10||Math.abs(c.body.z-p.z)>p.reach+10||gateGap(p,c.body)>=1.2)continue
      // Skipping a train journey can omit the entire warning. Finish
      // the crossing along the same road, without skipping the queue.
      if(skipped&&p.closed){
        const end=c===cabs.vehicle?cabs.remaining:c.home?homeDistance(c):Infinity
        for(let d=.5;d<=Math.min(end,2*p.reach+18);d+=.5){
          const next=body(c,d)
          if(active.some(o=>o!==c&&overlap(next,o.body))||walking&&!clearOfCab(next,eye.x,eye.z))break
          if(gateGap(p,next)<1.4)continue
          c.travel+=d
          c.odometer+=d
          c.body=next
          break
        }
      }
      if(gateGap(p,c.body)<1.2)p.cartBusy=true
    }
  }
  cabs.arrive(dt,eye)
}
