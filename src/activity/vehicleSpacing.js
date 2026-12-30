import {broadShelter} from '../survey/castleSurvey.js'
import {world} from '../survey/southRoads.js'
import {crossings,crossingLocal} from '../rail/crossings.js'
import {cabTypes,isPair,rearAxle} from './cabSeats.js'

// The rank occupies the centre of the carriageway. Use the same clear
// lane for a booked cab and a scheduled cart. Include the approach where
// the horse enters that lane before either axle reaches the stand.
const [east,south]=world(broadShelter.a,broadShelter.b)
export function atRank(x,z){
  return (x-east)**2+(z-south)**2<42**2
}

// The rigid model looks from the carriage origin to the horse, even on a bend.
// Cover the two wheels, shafts and horse separately so opposing horses
// can pass in a narrower gap than the coachwork.
function envelope(kind){
  const axle=rearAxle(kind),pair=isPair(kind)
  // Keep the rear corners of the four-wheelers inside the rear disc
  // even on the short wheelbase. A pair fills the track up to the bits.
  const rear=axle?Math.min(-.59,axle):-.48
  return {back:axle?1.8:1.54,pair,
    offsets:[rear,axle?(rear+1.38)/2:.5,1.38,2.36,3.25,pair?3.78:4.08],
    radii:[axle?1.09:1.07,1.09,1.06,pair?1.08:.75,pair?1.09:.68,pair?.92:.56]}
}
const freight=envelope(),coaches=Object.fromEntries(Object.keys(cabTypes).map(kind=>[kind,envelope(kind)]))

// Follow the same lateral curve with both axles and the horse. Oxford
// keeps left, so the offside lies along the right normal (-v,u).
export function track(cart,advance=0,out){
  const {route,start,travel,overtake}=cart
  const at=cart.backing?start-travel-advance:start+travel+advance
  const p=route.at((at+route.length)%route.length,out)
  if(overtake){
    const d=travel+advance-overtake.start
    const t=Math.max(0,Math.min(1,(d-2.91)/overtake.pullOut,(overtake.span-d)/overtake.pullIn))
    const offset=overtake.shift*t*t*(3-2*t)
    p.x-=overtake.v*offset
    p.z+=overtake.u*offset
  }
  return p
}

export function body(cart,advance=0,out={}){
  // A motor's two contact stations straddle the same traffic datum as
  // the team. Long-wheelbase cars therefore keep the same broad phase.
  const motor=cart.motor
  const rear=out.rear=track(cart,advance+(motor?1.45-motor.wheelbase/2:0),out.rear)
  // When backing into the rank, travel reverses but the shafts still
  // point forward along the route the cab just drove out on.
  const horse=out.horse=track(cart,advance+(motor?1.45+motor.wheelbase/2:cart.backing?-2.91:2.91),out.horse)
  const dx=horse.x-rear.x,dz=horse.z-rear.z,l=Math.hypot(dx,dz)
  out.u=dx/l;out.v=dz/l
  out.x=motor?rear.x+dx*.5-1.45*out.u:rear.x
  out.z=motor?rear.z+dz*.5-1.45*out.v:rear.z
  out.envelope=motor?motor.envelope:cart.kind?coaches[cart.kind]:freight
  if(cart.duty)out.unhitched=!cart.attached
  return out
}

// A team can be queried by several drivers and by pedestrians before it
// moves. Reuse the sampled poses until any input to body() changes.
// The probes never alias the live body or the driver's scratch pose.
export function forecast(cart){
  const {route,start,travel,backing,overtake,kind}=cart
  const f=cart.prediction??={braking:[],crossing:[]}
  if(f.travel!==travel||f.route!==route||f.start!==start||f.backing!==backing||f.overtake!==overtake||f.kind!==kind){
    f.route=route;f.start=start;f.travel=travel;f.backing=backing;f.overtake=overtake;f.kind=kind
    f.brakes=f.crossings=0
  }
  return f
}
export function brakeSample(cart,f,i,d){
  if(i>=f.brakes){
    f.braking[i]=body(cart,d,f.braking[i])
    f.brakes=i+1
  }
  return f.braking[i]
}
function crossingSample(cart,f,i,d){
  if(i>=f.crossings){
    f.crossing[i]=body(cart,d,f.crossing[i])
    f.crossings=i+1
  }
  return f.crossing[i]
}

function overlap(a,b,margin=0){
  const dx=a.x-b.x,dz=a.z-b.z
  // Each of the six discs fits inside 3.25 m about the team centre.
  // Most probes are a carriage length apart or in parallel lanes.
  const cx=dx+1.45*(a.u-b.u),cz=dz+1.45*(a.v-b.v)
  if(cx*cx+cz*cz>(6.5+margin)**2)return false
  const side=dx*a.v-dz*a.u,turn=b.u*a.v-b.v*a.u
  if(Math.abs(side-1.7*turn)>2.18+margin+2.38*Math.abs(turn))return false
  const {offsets,radii}=a.envelope,other=b.envelope
  for(let i=0;i<offsets.length;i++){
    const x=dx+offsets[i]*a.u,z=dz+offsets[i]*a.v
    // Reject the whole row of disc tests against the second team's
    // centreline and its longitudinal extent, including both end caps.
    const along=x*b.u+z*b.v,radius=radii[i]+margin
    if(along< -1.77-radius||along>4.7+radius||Math.abs(x*b.v-z*b.u)>1.09+radius)continue
    for(let j=0;j<other.offsets.length;j++){
      const r=radius+other.radii[j]
      if((x-other.offsets[j]*b.u)**2+(z-other.offsets[j]*b.v)**2<r*r)return true
    }
  }
  return false
}

function occupied(team,others,people){
  if(people)for(const p of people)if(!clearOfCab(team,p.x,p.z))return true
  for(let i=0;i<others.length;i++)if(overlap(team,others[i]))return true
  return false
}

// Signed clearance for a pedestrian, including their shoulder. The
// shafts and single horse have a narrower envelope than the wheels and step.
// Keep that distinction behind the shoulder of a turning horse too.
export function cabGap(b,x,z){
  const dx=x-b.x,dz=z-b.z
  const along=dx*b.u+dz*b.v,side=Math.abs(dx*b.v-dz*b.u)
  if(b.envelope.motor)return Math.max(Math.abs(along-1.45)-b.envelope.halfLength,side-b.envelope.halfWidth)
  if(b.envelope.pair)return Math.max(Math.abs(along-1.45)-3.25,side-1.32)
  return Math.min(Math.max(-along-b.envelope.back,along-1.94,side-1.29),
    Math.max(1.9-along,along-(b.unhitched?3.64:4.7),side-.72))
}
export const clearOfCab=(b,x,z)=>cabGap(b,x,z)>=0

// The same acceleration, braking and free running speed govern both
// actual travel and the prediction a pedestrian sees before crossing.
export function driverPace(pace,target,room,dt){
  return Math.min(Math.max(target,pace-dt*1.8),pace+dt*1.16,Math.sqrt(3.6*room))
}

const roadGates=crossings.filter(p=>!p.foot)
// Leave 0.8 m beyond the widest wheel for the footway by the posts.
export const gateLane=p=>Math.min(1.58,p.width/2-1.97)
// The carriage extends up to 1.8 m behind the origin, the horse 4.7 m ahead.
// Centre the clearance check between them, including for a backing cab.
function gateGap(p,b){
  const [along,across]=crossingLocal(p,b.x+1.45*b.u,b.z+1.45*b.v)
  return Math.max(Math.abs(along)-p.reach-3.3,Math.abs(across)-p.width/2-1.25)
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
    if(gap<1.2||gap>(c.motor?14:9))continue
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

export function clearStart(carts,cart,eye,people=carts.walkers,motor=carts.motor){
  const entry=body(cart)
  if(motor&&!motor.misses(entry))return false
  if(atGate(entry)?.stopping)return false
  if(eye&&!clearOfCab(entry,eye.x,eye.z))return false
  if(people?.some(p=>!clearOfCab(entry,p.x,p.z)))return false
  const rolling=cart.speed&&!cart.parked&&!cart.home&&!cart.active
  return !carts.some(c=>{
    if(c===cart||!c.body||c.away)return false
    if(rolling&&(entry.x-c.body.x)**2+(entry.z-c.body.z)**2<7**2)return true
    return overlap(entry,c.body)
  })
}

// A following team can run alongside. For traffic crossing or coming
// towards us, check every position it could reach, from a halt through
// full pace. Leave two seconds in hand to get back to the left.
// Allow for the wheels closing up between samples on a bend.
const passMargin=2,passSpeed=4.3,passClearance=.25
// Leave a full team length beyond the obstruction for the horse to
// swing out, even when the motor is broadside across the usual track.
const turnRoom=16,queueRoom=12
const standing=c=>c.parked||c.held>4&&c.pace<.35
function passBlocked(p,other,u,v,seconds,future,requestGap){
  const b=other.body,dot=u*b.u+v*b.v,crossing=dot<.65
  if(other.parked||!crossing&&standing(other))return overlap(p,b,passClearance)
  let run=crossing?(seconds+passMargin)*Math.max(other.pace,other.overtake?.speed??other.speed):seconds*other.pace
  // After a sustained wait, a distant oncoming driver can make a gap.
  // Leave a second to react, full braking distance and two metres spare.
  // A turning or already committed team must finish its own manoeuvre.
  if(requestGap&&dot<-.85&&!other.overtake&&!other.active&&!other.home)
    run=Math.min(run,other.pace+other.pace**2/3.6+2)
  if(Math.abs(b.x-p.x)>run+9||Math.abs(b.z-p.z)>run+9)return false
  for(let at=crossing?0:Math.max(0,run-1);at<run;at++)
    if(overlap(p,body(other,at,future),passClearance))return true
  return overlap(p,body(other,run,future),passClearance)
}

// A car tight to the kerb may already be outside the wheel tracks.
// Test the unaltered round, including any curve beside the parked car.
function parkedGap(c,motor,remaining){
  if(!motor?.parked||c.backing||c.overtake)return
  const {x,z,u,v}=c.body,dx=motor.x-x,dz=motor.z-z
  if(dx*dx+dz*dz>23**2)return
  const gap=dx*u+dz*v
  if(gap<2||gap>21)return
  const probe=c.probe??={}
  for(let d=Math.max(0,gap-7);d<=Math.min(remaining,gap+4);d+=.6)
    if(!motor.misses(body(c,d,probe)))return gap
}

// At Broad Street the next driver stands 11 m ahead, inside the 12 m
// queue allowance. A fare can turn out of the file well before reaching
// him. Follow the reserved turn and check the rest of the team beyond it.
function blocksDeparture(c,b,gap,remaining,reservations){
  const {ahead}=reservations.find(r=>r.driver===c)
  const end=Math.min(remaining,gap+6),probe=c.probe??={}
  for(let i=0,d=.5;d<end;i++,d+=.5)
    if(overlap(ahead[i]??body(c,d,probe),b,passClearance))return true
  return overlap(body(c,end,probe),b,passClearance)
}

// Don't aim to rejoin the lane in a gap between two stationary carts.
// Find the head of the line, keeping the first cart as the point at
// which the horse must already be clear. Check the full sweep below.
function queueEnd(c,gap,active){
  const {x,z,u,v}=c.body
  const line=[]
  for(const other of active){
    if(other===c||!standing(other))continue
    const b=other.body,dx=b.x-x,dz=b.z-z
    const ahead=dx*u+dz*v
    if(ahead>gap&&ahead<70&&Math.abs(dx*v-dz*u)<2.2&&u*b.u+v*b.v>.8)line.push(ahead)
  }
  for(const d of line.sort((a,b)=>a-b)){
    if(d-gap>14)break
    gap=d
  }
  return gap
}

// Try a swept path, not an empty rectangle around the entire queue.
// A parallel team can be alongside during a pass. On a broad street a
// driver boxed in on the right can also go round on the kerb side.
function tryPass(c,lead,gap,active,cabs,eye,motor,remaining){
  const {x,z,u,v}=c.body
  const car=lead===motor,stopped=car||standing(lead)
  const requestGap=stopped&&c.held>6
  const speed=stopped||c.motor?c.speed:Math.min(passSpeed,c.speed+1.28)
  const slower=stopped?0:lead.speed
  if(speed<=slower)return
  const delay=(speed-c.pace)**2/(2*1.16)
  const span=car?Math.min(Math.ceil(gap+14),Math.floor(remaining)):
    stopped?Math.ceil(queueEnd(c,gap,active)+17):
    Math.ceil((gap+8+delay)*speed/(speed-slower)+9)
  if(!car&&(span>72||span+6>remaining))return
  // Clear the wing with the smallest useful deviation. Start the
  // turn more promptly if the driver has only just drawn up.
  const pullOut=stopped?Math.min(10.5,Math.max(3,gap-6.5)):7
  const pullIn=car?Math.min(9,span-gap-4):9
  const across=car?0:(lead.body.z-z)*u-(lead.body.x-x)*v
  // A diagonal car may extend all the way to the crown. Search both
  // sides out to the far lane and test the actual body at each pose.
  const first=car?.5:stopped?2.5:3.12,last=car?6:stopped?3.5:first
  const step=stopped?.5:1,end=Math.min(span+3,remaining)
  const horizon=(span+3+delay)/speed+passMargin
  const traffic=active.filter(o=>{
    const range=span+12+horizon*Math.max(o.pace,o.overtake?.speed??o.speed)
    return o!==c&&Math.abs(o.body.x-x)<range&&Math.abs(o.body.z-z)<range
  })
  const probe={},future={}
  for(let width=first;width<=last;width+=.25)for(const side of [1,-1]){
    const shift=across+side*width
    if(Math.abs(shift)>(stopped?6:4.6))continue
    c.overtake={start:c.travel,span,shift,u,v,speed,pullOut,pullIn}
    if(car&&!motor.misses(body(c,gap,probe),passClearance)){
      c.overtake=null
      continue
    }
    let valid=true
    for(let d=step;valid&&d<=end;d+=step){
      const p=body(c,d,probe),road=cabs.pickup(p)
      // On a 4.8 m street the usual line is only 1.08 m from the
      // kerb. Keep the tyre inside it as the team leaves and returns.
      // Measure steering against the route at this point. Otherwise a
      // turn into the High rules out every pass on the approach to Carfax.
      const tangent=p.rear.heading
      if(!road||d<span&&Math.sin(tangent)*p.u+Math.cos(tangent)*p.v<.72||
        atGate(p)||eye&&!clearOfCab(p,eye.x,eye.z)||motor&&!motor.misses(p,passClearance)||
        Math.hypot(road.x-p.x,road.z-p.z)+(car?1.05:1.25)>road.width/2||
        !cabs.drivable(p.x,p.z)||!cabs.drivable(p.x-p.v,p.z+p.u)||!cabs.drivable(p.x+p.v,p.z-p.u)){
        valid=false
        break
      }
      const seconds=(d+delay)/speed
      for(const o of traffic)if(passBlocked(p,o,u,v,seconds,future,requestGap)){
        valid=false
        break
      }
    }
    if(valid)return
    c.overtake=null
  }
}

function turningBack(c){
  const {heading}=track(c,-6,c.previous??={})
  return Math.sin(heading)*c.body.u+Math.cos(heading)*c.body.v<0
}

// At a terminus the horse can be broadside to its own queue. Test the
// axle's incoming track before deciding whether to reverse into that queue.
function followsBend(lead,rear){
  const p=lead.body,q=rear.body
  if(p.u*q.u+p.v*q.v>.75)return false
  const dx=p.x-q.x,dz=p.z-q.z
  if(dx*q.u+dz*q.v<3||Math.abs(dx*q.v-dz*q.u)>1.7)return false
  const prev=track(lead,-6,lead.previous??={})
  return Math.sin(prev.heading)*q.u+Math.cos(prev.heading)*q.v>.93&&
    (prev.x-q.x)**2+(prev.z-q.z)**2<4**2
}

// Compare both drivers on the same axis. In a merge each horse can
// see the other as being ahead when measured on its own heading.
function yields(a,b){
  if(followsBend(a,b))return false
  if(followsBend(b,a))return true
  if(a.yieldTo===b)return true
  if(b.yieldTo===a)return false
  const p=a.body,q=b.body
  // On a tight half-circle the lead horse ends up facing its follower.
  // Give the turning carriage room to finish swinging its rear axle clear.
  if(p.u*q.u+p.v*q.v<-.5){
    const first=turningBack(a),second=turningBack(b)
    if(first!==second)return second
  }
  if(p.u*q.u+p.v*q.v>.65){
    const lead=(q.x-p.x)*(p.u+q.u)+(q.z-p.z)*(p.v+q.v)
    if(Math.abs(lead)>.2)return lead>0
  }
  return a.driver.id>b.driver.id
}

// Resolve a crossing before the two horses meet. If one team already
// occupies the other's path, let it clear first. Otherwise agree a
// stable priority for the pair, including turns across opposing traffic.
function giveWay(c,other,nearby){
  const a=c.body,b=other.body,dx=b.x-a.x,dz=b.z-a.z
  const along=dx*a.u+dz*a.v
  // A driver backing away has relinquished the crossing. Their actual
  // wheels and horse still block movement until they are clear.
  if(other.yieldTo===c||along< -4||dx*b.u+dz*b.v>5||followsBend(c,other))return
  if(c.overtake&&(standing(other)||a.u*b.u+a.v*b.v<-.85))return
  const p=forecast(c),q=forecast(other)
  // The tail of a queue must not reserve the junction ahead of its
  // leader. Otherwise a crossing cart can end up waiting for both.
  if(other.waited>.6){
    const next=brakeSample(other,q,0,.6)
    if(other.neighbours.some(o=>o!==c&&o!==other&&overlap(next,o.body)))return
  }
  let blocked=false
  for(let i=0,d=.8;d<=11;d+=.8,i++){
    if(c.yieldTo!==other&&overlap(crossingSample(other,q,i,d),a))return
    if(!blocked&&overlap(crossingSample(c,p,i,d),b))blocked=true
  }
  if(!blocked&&!yields(c,other))return
  for(let i=0,d=.8;i<13;i++,d+=.8)nearby.push(crossingSample(other,q,i,d))
}

function backUp(c,eye,dt,motor,limit=5){
  if(c.duty&&c.travel<dt*.75||c.retreat>=limit)return false
  const step=Math.min(dt*.75,limit-(c.retreat??0)),next=body(c,-step,c.probe??={})
  if(atGate(next)||motor&&!motor.misses(next)||eye&&!clearOfCab(next,eye.x,eye.z)||occupied(next,[],c.people)||
    c.neighbours.some(q=>q!==c&&overlap(next,q.body)))return false
  c.travel-=step
  c.retreat=(c.retreat??0)+step
  c.odometer+=c.backing?step:-step
  c.probe=c.body
  c.body=next
  return true
}

// Let an outside team draw past a stalled overtaker. Try the road first,
// then allow the nearside wheels up on the flags. Keep the centre over
// the kerbstone at most, checking the pair and shafts through the return.
function drawAside(c,other,cabs,eye,motor,people,remaining,active){
  const a=c.body,b=other.body
  const gap=(b.x-a.x)*a.u+(b.z-a.z)*a.v
  const span=Math.ceil(Math.max(14,gap+11))
  if(span>remaining||gap>13||gap< -4||c.motor||c.backing||c.duty||c.passWait||
     Math.abs((b.x-a.x)*a.v-(b.z-a.z)*a.u)>4)return false
  const probe=c.probe??={}
  // A pass on an adjacent street needn't pull a queue onto the flags.
  let blocked=false
  for(let d=.6;d<span&&!blocked;d+=.6)blocked=overlap(body(c,d,probe),b)
  if(!blocked)return false
  c.passWait=.9
  const traffic=active.filter(q=>q!==c&&Math.hypot(q.body.x-a.x,q.body.z-a.z)<span+10)
  const walkers=people?.filter(p=>Math.hypot(p.x-a.x,p.z-a.z)<span+7)
  for(let width=.3;width<=2.01;width+=.2){
    c.overtake={start:c.travel,span,shift:-width,u:a.u,v:a.v,speed:1.42,pullOut:3.5,pullIn:5,aside:true}
    let valid=true
    for(let d=.3;valid&&d<span+.3;d+=.3){
      const p=body(c,d,probe)
      if(atGate(p)||
        motor&&!motor.misses(p)||eye&&cabGap(p,eye.x,eye.z)<.4||
        walkers?.some(w=>cabGap(p,w.x,w.z)<.4)||traffic.some(q=>overlap(p,q.body))){
        valid=false
        break
      }
      for(let i=0;i<p.envelope.offsets.length&&valid;i++){
        const s=p.envelope.offsets[i],r=p.envelope.radii[i]
        const x=p.x+s*p.u,z=p.z+s*p.v,road=cabs.pickup({x,z})
        const room=road?road.width/2-Math.hypot(road.x-x,road.z-z):-1
        if(room<-(s>2?.65:.19)){valid=false;break}
        for(let j=-2;j<=2;j++){
          const u=x+j*.5*r*p.v,v=z-j*.5*r*p.u
          if(!cabs.kerbClear(u,v)||Math.abs(j*.5*r)>room&&!cabs.paved(u,v)&&
            Math.abs((u-road.x)*Math.cos(road.heading)-(v-road.z)*Math.sin(road.heading))>road.width/2){
            valid=false
            break
          }
        }
      }
    }
    if(valid)return true
    c.overtake=null
  }
  return false
}

// Two teams may already be committed when the street fills or a cab
// pulls out. Back the yielding team just far enough to open the crossing.
// Keep the horse, axle and clock on the same curve throughout.
function makeRoom(c,eye,dt,motor,cabs,people,remaining,active){
  const a=c.body,probe=c.probe??={}
  if(c.home||atGate(a))return false
  for(const other of c.neighbours){
    const b=other.body
    if(other===c||other.parked||other.pace>.05||(b.x-a.x)**2+(b.z-a.z)**2>16**2)continue
    const dx=b.x-a.x,dz=b.z-a.z,along=dx*a.u+dz*a.v
    if(other.overtake&&!other.overtake.aside&&other.waited>1&&
      drawAside(c,other,cabs,eye,motor,people,remaining,active))return true
    if(along< -1)continue
    // When the driver in front needs to reverse, let the queue give
    // ground in turn. Each driver still checks their own space behind.
    const following=other.retreat&&along>3&&a.u*b.u+a.v*b.v>.7&&
      overlap(body(other,-.6,probe),a)
    if(!following&&!yields(c,other)&&!other.overtake)continue
    let blocks=following
    const path=forecast(other)
    for(let i=0,d=.6;!blocks&&d<7;i++,d+=.6)blocks=overlap(brakeSample(other,path,i,d),a)
    if(!blocks)continue
    if(!backUp(c,eye,dt,motor,following?turnRoom:5)){
      if(!following&&c.yieldTo===other){
        c.yieldTo=null
        other.yieldTo=c
      }
      return false
    }
    // Continue to give this team room while it starts moving, instead
    // of immediately advancing back into the space we just vacated.
    c.yieldTo=other
    return true
  }
  return false
}

// Keep reversing while the turn is blocked. Advancing into the few
// inches just vacated would keep resetting both drivers' wait clocks.
function abandonPass(c,eye,dt,motor){
  const pass=c.overtake,run=c.travel-pass.start
  if(run>0&&!backUp(c,eye,dt,motor,(c.retreat??0)+run))return false
  pass.withdrawing=true
  if(c.travel-pass.start<.001){
    c.overtake=null
    c.passWait=5
  }
  return true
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

// Keep the callbacks that capture a driver off the ordinary round.
// Most ticks have no hired cab or passing manoeuvre reserving a lane.
function checkReservations(c,cabs,active,reservations,nearby){
  const hired=c===cabs.vehicle
  const {x,z,u,v}=c.body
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
  if(!hired)for(const {driver,ahead,pass} of reservations){
    if(c===driver)break
    if(pass&&c.overtake?.aside)continue
    // Hold opposing traffic short of the single usable lane only
    // while the driver asking for the gap still needs it.
    if(pass&&!driver.home&&driver!==cabs.vehicle&&u*pass.u+v*pass.v>-.85)continue
    const reach=pass?pass.span+20:25
    if(Math.abs(driver.body.x-x)<reach&&Math.abs(driver.body.z-z)<reach&&
        !ahead.some(b=>overlap(c.body,b)))nearby.push(...ahead)
  }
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
      // A diversion meets its regular round axle-for-axle. Keep the
      // occupied place in the queue, even if the next cart is close.
      if(c.body)body(c,0,c.body)
      if(c.parked)c.pace=0
    }
    if(hired?!c.active:c.away||!c.duty&&!c.parked&&!c.home&&night&&i%3){
      c.body=null
      c.overtake=null
      if(!hired&&!c.away)c.travel+=dt*c.speed
      continue
    }
    // Alighting, a diversion or the night clock may have advanced a
    // round beyond its start. Stay on it until the next actual turn.
    if(c.renew&&!c.home&&!c.overtake&&c.start+c.travel>=c.route.length)
      c.travel=(c.start+c.travel)%c.route.length-c.start
    if(c.body)active.push(c)
    else if(hired||c.duty||c.parked||c.home)joining.unshift(c)
    else joining.push(c)
  }
  // Daylight can bring a whole round back into view. Only rejoin in a
  // clear space, giving the standing rank and the hired cab first claim.
  for(const c of joining){
    if(clearStart(active,c,walking?eye:null,carts.walkers,carts.motor)){
      c.body=body(c)
      active.push(c)
    }else if(c!==cabs.vehicle&&!c.home&&!c.duty)c.travel+=dt*c.speed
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
    const pass=c.overtake?.aside?null:c.overtake
    if(!pass&&(hired?!cabs.moving:!c.home))continue
    const ahead=[]
    const reach=pass?pass.span+pass.start-c.travel:
      Math.min(c.travel<12?14:9,hired?cabs.remaining:homeDistance(c))
    // Anchor passing samples to the turn-in point. Creeping backwards
    // mustn't change which half-metres the oncoming driver checks.
    const first=pass?reach%0.5||.5:.5
    for(let i=first;i<=reach;i+=.5)ahead.push(body(c,i))
    reservations.push({driver:c,ahead,pass})
  }
  const nearby=[]
  for(const c of active){
    const hired=c===cabs.vehicle
    if(c.parked||hired&&!cabs.moving)continue
    // A shuffling queue can repeatedly start, stop and back up without
    // gaining a metre. Don't forecast free-running speed for its members.
    if(c.progress===undefined||Math.abs(c.odometer-c.progress)>=1){
      c.progress=c.odometer
      c.held=0
    }else c.held+=dt
    const {x,z,u,v}=c.body
    c.passWait=Math.max(0,(c.passWait??0)-dt)
    const remaining=hired?cabs.remaining:c.home?homeDistance(c):c.duty?Math.max(0,c.stopAt-c.travel):Infinity
    let room=Math.min(crossingRoom(c,active),remaining)
    const carGap=parkedGap(c,carts.motor,remaining)
    c.motorStop=false
    if(carGap&&remaining<carGap+8){
      // A new route cannot back up beyond its first point. Draw up
      // within hailing distance but leave a full turn past the wing.
      const stop=Math.max(0,carGap-13)
      room=Math.min(room,stop)
      c.motorStop=stop<.1
    }else if(carGap){
      if(carGap>=8.5&&!c.passWait&&c.yieldWalker==null){
        c.passWait=.85
        tryPass(c,carts.motor,carGap,active,cabs,walking?eye:null,carts.motor,remaining)
      }
      // While opposing traffic clears, leave room for the horse
      // to steer away before its shoulder reaches the rear wing.
      if(!c.overtake)room=Math.min(room,Math.max(0,carGap-turnRoom))
    }
    let lead,nearest=17
    nearby.length=0
    for(let i=0;i<c.neighbours.length;i++){
      const other=c.neighbours[i]
      if(other===c)continue
      const b=other.body
      if(Math.abs(b.x-x)>16||Math.abs(b.z-z)>16)continue
      nearby.push(b)
      // Hold until our return to the left clears the yielding team.
      // Distance alone can leave both drivers backing up indefinitely.
      if(c.overtake&&!c.overtake.aside&&!other.overtake&&other.yieldTo===c&&u*b.u+v*b.v<-.75&&
        (b.x-x)*u+(b.z-z)*v>0&&reservations.find(r=>r.driver===c)?.ahead.some(p=>overlap(p,b)))room=0
      // The way out of the yard curves round the other standings.
      // Still test the swept wheels against them, without joining a
      // road queue or trying to overtake on the stable apron.
      if(c.duty&&other.duty&&c.stage==='out'&&c.travel<c.clearOfGate&&other.parked)continue
      if(!hired&&!c.home&&!other.parked&&other!==cabs.vehicle&&!other.home)giveWay(c,other,nearby)
      if(carGap||c.overtake||c.backing||c.yieldWalker!=null||!other.parked&&u*b.u+v*b.v<.91)continue
      const gap=(b.x-x)*u+(b.z-z)*v
      if(gap<4||gap>=nearest||Math.abs((b.z-z)*u-(b.x-x)*v)>1.65)continue
      if(other.parked&&(hired||c.home)&&!blocksDeparture(c,b,gap,remaining,reservations))continue
      lead=other
      nearest=gap
    }
    const queued=lead&&standing(lead)&&!lead.overtake&&nearest+23<remaining
    if(lead&&!lead.overtake&&!c.passWait&&nearest>=7&&(queued||c.speed-lead.speed>=.25)){
      c.passWait=.85
      tryPass(c,lead,nearest,active,cabs,walking?eye:null,carts.motor,remaining)
    }
    if(queued&&!c.overtake)room=Math.min(room,Math.max(0,nearest-queueRoom))
    if(reservations.length)checkReservations(c,cabs,active,reservations,nearby)
    if(walking){
      const dx=eye.x-x,dz=eye.z-z,ahead=dx*u+dz*v
      if(Math.abs(dx*v-dz*u)<1.32){
        if(c.backing&&ahead<0&&ahead> -5)room=Math.min(room,Math.max(0,-ahead-2))
        if(!c.backing&&ahead>3&&ahead<9)room=Math.min(room,Math.max(0,ahead-5))
      }
    }
    // Look along the route rather than comparing start indices. Brake
    // for a queue or a broadside crossing and never step into occupied space.
    // Only the accepted pose has to survive this sweep. Keep a second
    // pose per cart so look-ahead never moves the actual horse or wheels.
    const probe=c.probe??={}
    const path=forecast(c)
    const reach=c.motor?Math.max(5,c.pace*c.pace/3.6+1):5
    const motor=carts.motor&&Math.abs(x-carts.motor.x)<reach+8&&Math.abs(z-carts.motor.z)<reach+8?carts.motor:null
    const observer=walking&&(eye.x-x)**2+(eye.z-z)**2<(reach+5)**2
    if(nearby.length||observer||motor)for(let i=0,d=.6;d<=Math.min(reach,room);i++,d+=.6){
      const trial=brakeSample(c,path,i,d)
      if(motor&&!motor.misses(trial)||observer&&!clearOfCab(trial,eye.x,eye.z)||occupied(trial,nearby)){
        room=d-.6
        break
      }
    }
    if(c.overtake?.withdrawing){
      const path=reservations.find(r=>r.driver===c)?.ahead
      const blocked=path&&active.some(q=>q!==c&&!q.overtake?.aside&&u*q.body.u+v*q.body.v<-.75&&path.some(p=>overlap(p,q.body)))
      if((room<reach||blocked)&&abandonPass(c,walking?eye:null,dt,carts.motor)){
        if(moved(c))indexTraffic(active)
        continue
      }
      c.overtake.withdrawing=false
    }
    // Do not reserve a walker's present position metres into the future.
    // Their crossing plan limits our pace and stopping point. The next
    // actual step must still be clear of every foot, even in an emergency.
    c.roadRoom=room
    room=Math.min(room,c.stopForWalker??Infinity)
    let target=Math.min(c.overtake?.speed??c.speed,c.walkerPace??Infinity)
    if(c.motor){
      // Ease down ahead of the bend. Sample each axle on the same
      // shifted line used for passing, even when the turn spans a seam.
      for(const d of [3,7,12]){
        const q=body(c,d,probe)
        const turn=Math.acos(Math.max(-1,Math.min(1,u*q.u+v*q.v)))
        if(turn>.05)target=Math.min(target,Math.sqrt(1.65*d/turn+Math.max(0,d-4)*1.8))
      }
    }
    c.pace=driverPace(c.pace,target,room,dt)
    const step=Math.min(room,c.pace*dt)
    const next=step&&body(c,step,probe)
    if(!step||motor&&!motor.misses(next)||walking&&!clearOfCab(next,eye.x,eye.z)||occupied(next,nearby,c.people)||
      c.overtake?.aside&&(walking&&cabGap(next,eye.x,eye.z)<.4||c.people?.some(p=>cabGap(next,p.x,p.z)<.4))){
      // A turn can clip a wheel between the 60 cm braking samples.
      // Count that as a halt too, so the driver can give way and back up.
      c.pace=0
      c.waited=(c.waited??0)+dt
      if(c.yieldWalker==null&&c.waited>1.5){
        // A car can park just as the team draws level. Back up only
        // until the horse can turn, and stay on the booked approach.
        const tight=carGap<turnRoom-.1||queued&&nearest<queueRoom-.1
        const reverse=tight&&c.stopForWalker!==0&&!c.motorStop&&!c.overtake&&!atGate(c.body)&&
          (!(hired||c.home)||c.start+c.travel>=dt*.75)
        const retreated=c.overtake?c.held>6&&c.stopForWalker!==0&&abandonPass(c,walking?eye:null,dt,motor):
          reverse?backUp(c,walking?eye:null,dt,motor,turnRoom):
          !hired&&makeRoom(c,walking?eye:null,dt,motor,cabs,carts.walkers,remaining,active)
        if(retreated&&moved(c))indexTraffic(active)
      }
    }else{
      c.waited=0
      c.roadRoom-=step
      c.travel+=step
      if(c.retreat){
        c.retreat=Math.max(0,c.retreat-step)
      }
      if(c.yieldTo&&!c.retreat)c.yieldTo=null
      if(c.overtake&&c.travel>=c.overtake.start+c.overtake.span)c.overtake=null
      // Wheels and hooves retrace their travel on a cancelled fare.
      c.odometer+=c.backing?-step:step
      c.probe=c.body
      c.body=next
      if(c.renew&&!c.home&&!c.overtake&&c.start+c.travel>=c.route.length){
        const route=c.renew(),start=c.start+c.travel-c.route.length
        const entry=body({route,start,travel:0,kind:c.kind})
        if(Math.hypot(entry.x-next.x,entry.z-next.z)<.15&&
          Math.hypot(entry.horse.x-next.horse.x,entry.horse.z-next.horse.z)<.25&&
          (!motor||motor.misses(entry))&&!occupied(entry,nearby,c.people)&&(!walking||clearOfCab(entry,eye.x,eye.z))){
          c.route=route
          c.start=start
          c.travel=0
          c.body=entry
        }
      }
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
          if(carts.motor&&!carts.motor.misses(next)||occupied(next,[],c.people)||
            active.some(o=>o!==c&&overlap(next,o.body))||walking&&!clearOfCab(next,eye.x,eye.z))break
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
