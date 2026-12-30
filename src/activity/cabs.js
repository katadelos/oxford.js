import {MathUtils} from 'three'
import {drivingLine} from './carriageways.js'
import {queueDelay} from './cabRoads.js'
import {world} from '../survey/southRoads.js'
import {crossings,crossingLocal} from '../rail/crossings.js'
import {path} from './routes.js'
import {atGate,body,clearStart,gateLane,track} from './vehicleSpacing.js'
import {cabTypes,carriagePose} from './cabSeats.js'

const {clamp,smoothstep}=MathUtils
const length=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const ranks=[
  ['Oxford station',-503,187],['Magdalen Bridge',1133,411],['St Giles',178,-280],
  ['Folly Bridge',414,890],['Carfax',333,323]
].map(([name,a,b])=>{const [x,z]=world(a,b);return {name,x,z}})
export {ranks as cabRanks}

const lanes=crossings.filter(p=>!p.foot)

// Use the same available width as the local rounds. Approach the
// caller's kerb and preserve the actual departure point on wide streets.
export function journeyLane(line,clear,origin,destination,seed){
  const points=drivingLine(line,clear,origin,destination,seed)
  // Follow the planks from post to post even when the graph rounds a
  // bend over the rails. Retain the original pickup and destination.
  for(const p of lanes){
    const end=p.reach+2.5
    const inside=([x,z])=>{
      if(Math.abs(x-p.x)>end+6||Math.abs(z-p.z)>end+6)return false
      const [along,across]=crossingLocal(p,x,z)
      return Math.abs(along)<end&&Math.abs(across)<p.width/2+1
    }
    const i=points.findIndex(inside)
    if(i<=0)continue
    let j=i+1
    while(j<points.length&&inside(points[j]))j++
    if(j===points.length)continue
    const [from]=crossingLocal(p,...points[i-1]),[to]=crossingLocal(p,...points[j])
    if(from*to>=0)continue
    const side=Math.sign(to),offset=gateLane(p)
    const post=d=>[p.x+side*(d*p.c+offset*p.s),p.z+side*(d*p.s-offset*p.c)]
    points.splice(i,j-i,post(-end),post(end))
  }
  return points
}

function drive(line,clear,origin,destination,seed){
  if(path(line).length<5)return
  const points=journeyLane(line,clear,origin,destination,seed)
  const route=path(points)
  // Blend the driver's departure into the new lane. If the fare is
  // behind us, turn around the horse in a broad arc across the road.
  const first=route.at(0)
  if(origin){
    const s=Math.sin(origin.heading),c=Math.cos(origin.heading)
    const reverse=Math.cos(origin.heading-first.heading)<-.45
    // The first axle-to-horse span must retain the heading at pickup.
    const x0=origin.x+s*2.91,z0=origin.z+c*2.91
    const start=[[origin.x,origin.z],[x0,z0]]
    if(reverse){
      // Swing all the way into the outbound lane from a kerbside rank.
      const radius=clamp(((first.z-origin.z)*s-(first.x-origin.x)*c)/2,1.88,5)
      for(let j=1;j<=10;j++){
        const a=j*Math.PI/10,u=2.1*Math.sin(a),v=radius*(1-Math.cos(a))
        start.push([x0+s*u-c*v,z0+c*u+s*v])
      }
    }
    for(let i=3;i<route.length;i+=1.5){
      const p=route.at(i),t=smoothstep(i,0,8)
      const [x,z]=start[reverse?11:0]
      const sign=reverse?-1:1
      start.push([(x+sign*s*i)*(1-t)+p.x*t,(z+sign*c*i)*(1-t)+p.z*t])
    }
    points.splice(0,points.length,...start,points.at(-1))
  }
  const [x,z]=points.at(-1),[a,b]=points.at(-2),scale=5/Math.hypot(x-a,z-b)
  points.push([x+(x-a)*scale,z+(z-b)*scale])
  return path(points)
}

export function cabService(carts,elevation,roads,drivable){
  let source,state='idle',blocked=0,end=0,view=false,goal,regular,scheduled
  const vehicle={active:false}
  const trip=(from,to,driver=vehicle)=>roads.trip(from,to,carts,driver)
  const at=d=>vehicle.route.at((vehicle.start+d)%vehicle.route.length)
  function pose(){
    const picture={body:body(vehicle),kind:vehicle.kind}
    carriagePose(picture,elevation)
    const {rear,u,v}=picture.body
    rear.heading=Math.atan2(u,v)
    rear.y=picture.y
    rear.roll=picture.roll
    rear.grade=Math.atan2(picture.h-picture.y,2.91)
    rear.facing=cabTypes[vehicle.kind].facing??0
    return rear
  }
  function rank(eye,kind){
    let best=14,found
    for(const c of carts){
      if(!c.parked||!c.body||c.duty||c.away||kind&&kind!==c.kind)continue
      const d=Math.min(length(c.body.rear,eye),length(c.body.horse,eye))
      if(d<best){best=d;found=c}
    }
    return found
  }
  // Look for the closest safe point *before* the horse reaches a caller
  // standing in its path. The spacing solver stops the axle five metres back.
  function drawUp(route,start,run,eye){
    let best=Infinity,stop
    for(let i=0;i<=run;i++){
      const p=route.at((start+i)%route.length)
      const dx=eye.x-p.x,dz=eye.z-p.z,d=Math.hypot(dx,dz)
      if(d>13)continue
      const horse=route.at((start+i+2.91)%route.length)
      const heading=Math.atan2(horse.x-p.x,horse.z-p.z)
      const u=Math.sin(heading),v=Math.cos(heading)
      if(Math.abs(dx*v-dz*u)<1.45&&dx*u+dz*v>0&&d<5.8)break
      if(atGate(body({route,start,travel:i})))continue
      const score=d+.07*i
      if(score<best){best=score;stop={run:i,score}}
    }
    return stop
  }
  function passing(fleet,eye){
    let best
    for(const c of fleet){
      if(!c.body||c.parked||length(c.body,eye)>72||atGate(c.body)?.stopping)continue
      const stop=drawUp(c.route,c.start+c.travel,72,eye)
      if(!stop||stop.run<1&&c.pace>.1||best&&best.score<=stop.score)continue
      best={c,...stop}
    }
    return best
  }
  // For a street without a passing service, bring an off-stage cab
  // towards the caller on their side of the street or from a rank.
  // The whole team must be outside the camera or beyond the draw range.
  function dispatch(fleet,eye,stop,visible){
    const c=fleet.find(c=>!c.parked&&(!c.body||length(c.body,eye)>160))
    if(!c)return
    let best
    const u=Math.sin(stop.heading),v=Math.cos(stop.heading)
    const reach=(eye.x-stop.x)*v-(eye.z-stop.z)*u<0?170:-170
    const approach={x:stop.x+reach*u,z:stop.z+reach*v}
    for(const rank of [approach,...ranks]){
      if(length(rank,stop)<90)continue
      const from=roads.nearest(rank.x,rank.z)
      const route=drive(trip(from,stop),drivable,null,eye,c.driver.id)
      if(!route)continue
      const last=route.length-5
      for(let run=30;run<=last&&(!best||run<best.run);run+=4){
        const start=last-run,p=route.at(start),d=length(p,eye)
        if(d<26||d<150&&visible(p.x,elevation(p.x,p.z)+1,p.z))continue
        if(!clearStart(carts,{route,start,travel:0,kind:c.kind},eye))continue
        const approach=drawUp(route,start,run,eye)
        if(!approach)continue
        best={c,route,start,run:approach.run}
        break
      }
      if(best&&best.run<=30)break
    }
    return best
  }
  function pickup(eye){
    return roads.nearest(eye.x,eye.z,true)
  }
  function hail(eye,kind,visible){
    const parked=rank(eye,kind)
    const stop=pickup(eye)??(rank(eye)&&roads.nearest(eye.x,eye.z))
    if(!stop)return false
    const fleet=carts.filter(c=>c!==vehicle&&c.kind&&!c.duty&&(!kind||kind===c.kind)&&!c.away&&!c.home&&!c.overtake)
    const offer=parked?{c:parked,run:0}:passing(fleet,eye)??dispatch(fleet,eye,stop,visible)
    if(!offer)return false
    const {c,run,route=c.route,start=c.start+c.travel}=offer
    source=c
    source.away=true
    scheduled=null
    blocked=0
    end=run
    regular=parked||offer.route?null:{route,start:start+run,name:c.name,length:route.length}
    Object.assign(vehicle,{kind:c.kind,driver:c.driver,route,start,travel:0,pace:run?c.pace:0,odometer:c.odometer,
      active:true,speed:3.6,body:null,overtake:null,motorStop:false})
    state=run?'coming':'waiting'
    return true
  }
  // Draw up short of a crossing when the requested address would
  // leave the waiting cab or its horse within the sweep of the gates.
  function safeEnd(route){
    let travel=route.length-5
    while(travel>0&&atGate(body({route,start:0,travel})))travel-=.5
    return Math.max(0,travel)
  }
  function plan(point){
    const start=at(end),front=at(end+2.91)
    start.heading=Math.atan2(front.x-start.x,front.z-start.z)
    const from=roads.nearest(start.x,start.z),to=roads.nearest(point.x,point.z)
    const points=trip(from,to)
    const route=drive(points,drivable,start,point,vehicle.driver.id)
    if(!route)return null
    const stop=safeEnd(route)
    if(!stop)return null
    const walk=Math.round(length(route.at(stop),point))
    return {name:point.name,route,length:stop,start:0,walk,points,to,point}
  }
  // Look for queues a few streets ahead. Each slow team counts once,
  // and traffic in the opposite lane does not delay the journey.
  function delay(driver,point,range){
    let cost=0
    const samples=[]
    for(const c of carts){
      if(!c.body||c===driver||c.away||c.parked||c.pace>1.7||length(driver.body,c.body)>160)continue
      if(!samples.length)for(let d=9;d<Math.min(155,range);d+=3)samples.push(point(d))
      const {x,z,u,v}=c.body
      if(samples.some(p=>(p.x-x)**2+(p.z-z)**2<2.6**2&&u*Math.sin(p.heading)+v*Math.cos(p.heading)>.7))
        cost+=queueDelay(c)
    }
    return cost
  }
  function reconsider(c){
    if(!c.body||!c.kind||c.duty||c.home||c.parked||c.away||c.overtake)return
    const hired=c===vehicle
    const remaining=hired?end-c.travel:Infinity
    const rejoin=!(hired&&goal.to)
    const range=rejoin?Math.min(240,remaining-10):remaining
    if(range<45)return
    const ahead=d=>track(c,d)
    const cost=delay(c,ahead,range)
    if(cost<12)return
    const p=ahead(0),target=ahead(range)
    p.heading=Math.atan2(c.body.u,c.body.v)
    const from=roads.nearest(p.x,p.z),to=rejoin?roads.nearest(target.x,target.z):goal.to
    const points=trip(from,to,c)
    let route=drive(points,drivable,p,rejoin?target:goal.point,c.driver.id)
    if(!route||route.length-5+delay(c,route.at,route.length-5)+8>=range+cost)return
    // A diversion must branch ahead, with no U-turn or sideways jump.
    for(const d of [4,7,10])if(length(route.at(d),ahead(d))>1)return
    if(rejoin){
      // Meet the existing round on the same side of the same street,
      // easing out the difference in surveyed lane offsets over ten metres.
      const stop=route.length-5
      if(stop<30||length(route.at(stop-10),ahead(range-10))>1.8||length(route.at(stop),target)>1.8)return
      const line=[]
      for(let i=0;i<stop-.1;i+=1.5){
        const q=route.at(i),r=i<stop-10?q:ahead(range-stop+i),t=smoothstep(i,stop-10,stop)
        line.push([q.x+(r.x-q.x)*t,q.z+(r.z-q.z)*t])
      }
      for(const i of [0,2.91,5]){
        const q=ahead(range+i)
        line.push([q.x,q.z])
      }
      route=path(line)
      const resume={route:c.route,start:c.start,travel:c.travel+range,speed:c.speed}
      if(hired){
        goal.resume={...resume,end}
        end=route.length-5
      }else c.home=resume
    }else{
      goal.points=points
      goal.route=route
      end=goal.length=safeEnd(route)
    }
    c.route=route
    c.start=c.travel=0
  }
  let nextCheck=0,roundCheck=0,index=0
  // Stagger the regular rounds and skip graph searches unless the current
  // route has a queue. Time-based checks also catch teams held in a queue.
  function diversions(dt){
    roundCheck-=dt
    if(roundCheck<=0){
      roundCheck=.05
      if(index>=carts.length)index=0
      const c=carts[index++]
      if(c!==vehicle)reconsider(c)
    }
    if(state!=='riding'||goal.resume)return
    nextCheck-=dt
    if(nextCheck<=0){
      nextCheck=4
      reconsider(vehicle)
    }
  }
  function board(){
    nextCheck=4
    goal=scheduled
    scheduled=null
    state='riding'
    end=goal.length
    vehicle.route=goal.route
    vehicle.start=goal.start
    vehicle.travel=vehicle.pace=0
    view=false
  }
  function book(destination){
    scheduled=destination??regular??plan(ranks.find(r=>length(r,at(end))>500))
    if(state==='waiting')board()
  }
  function arrive(dt,eye){
    diversions(dt)
    // A parked motor can occupy the last few yards of either leg.
    // Keep a diversion's rejoin point fixed until its lane clears.
    const short=vehicle.motorStop&&vehicle.pace<.1&&vehicle.body&&!atGate(vehicle.body)
    if(short&&state==='riding'&&!goal.resume)end=vehicle.travel
    // A caller can also step into the approach. Start the booked
    // journey from the actual stopping point in either case.
    if(state==='coming'&&vehicle.travel<end){
      const near=vehicle.body&&length(vehicle.body,eye)<10
      blocked=near&&vehicle.pace<.1&&!vehicle.overtake&&!atGate(vehicle.body)?blocked+dt:0
      if(!short&&blocked<.75)return
      end=vehicle.travel
      if(regular)regular.start=vehicle.start+end
      if(scheduled?.point)scheduled=plan(scheduled.point)
    }
    if(vehicle.travel<end)return
    if(state==='riding'&&goal.resume){
      const resume=goal.resume
      vehicle.route=resume.route
      vehicle.travel=resume.travel
      vehicle.start=resume.start
      end=resume.end
      goal.resume=null
      vehicle.body=body(vehicle)
      return
    }
    vehicle.pace=0
    if(state==='riding')state='arrived'
    else if(state==='coming'){
      if(scheduled)board()
      else state='waiting'
    }
  }
  function leave(){
    if(state==='idle')return
    // Resume an interrupted round in place. A cab which turned off its
    // original route instead drives back to its own rank or delivery lane.
    const driven=vehicle.odometer-source.odometer
    source.odometer=vehicle.odometer
    source.away=false
    if(vehicle.route===source.route){
      if(!source.parked){
        source.travel=vehicle.start+vehicle.travel-source.start
        source.pace=vehicle.pace
      }
    }else{
      const {route,start,travel,speed,parked}=source
      source.home={route,start,travel,speed,parked}
      if(parked&&driven<3){
        // A fare cancelled just as the horse stepped out: back the few
        // paces along the same trace rather than turning across the street.
        Object.assign(source,{route:vehicle.route,start:vehicle.travel,travel:0,
          speed:.7,pace:0,parked:false,backing:true})
      }else{
        // Complete a pass before the empty cab turns home. Keep the
        // original lane and lateral offset until both wheels are back.
        const pass=vehicle.overtake
        const finish=pass?pass.start+pass.span-vehicle.travel+3:0
        const p=finish?at(vehicle.travel+finish):pose()
        const stop=source.route.at((source.start+source.travel)%source.route.length)
        const u=Math.sin(stop.heading),v=Math.cos(stop.heading)
        const from=roads.nearest(p.x,p.z),to=roads.nearest(stop.x-9*u,stop.z-9*v)
        const approach=drive(trip(from,to),drivable,p,stop,source.driver.id)
        const line=[]
        for(let d=0;d<finish;d+=.5){
          const q=at(vehicle.travel+d)
          line.push([q.x,q.z])
        }
        line.push([p.x,p.z],[p.x+2.91*Math.sin(p.heading),p.z+2.91*Math.cos(p.heading)])
        if(approach){
          for(let i=3;i<approach.length-5;i+=1.5){
            const q=approach.at(i)
            line.push([q.x,q.z])
          }
        }
        line.push([stop.x-3*u,stop.z-3*v],[stop.x,stop.z],[stop.x+5*u,stop.z+5*v])
        Object.assign(source,{route:path(line),start:0,travel:0,speed:3,pace:vehicle.pace,parked:false})
      }
    }
    if(vehicle.overtake){
      source.overtake=vehicle.overtake
      source.overtake.start+=source.travel-vehicle.travel
      vehicle.overtake=null
    }
    // An interrupted ride already between the gates must finish
    // crossing as an empty cab instead of joining as a new arrival.
    source.body=vehicle.body&&atGate(vehicle.body)?body(source):null
    state='idle'
    vehicle.active=false
    vehicle.body=null
    vehicle.pace=0
    scheduled=goal=regular=null
    view=false
  }
  return {vehicle,drivable,pickup,junction:roads.junction,rank,hail,arrive,leave,pose,plan,book,
    get name(){return cabTypes[vehicle.kind].name},
    get seat(){return cabTypes[vehicle.kind].seat},
    get look(){return cabTypes[vehicle.kind].look},
    get state(){return state},get busy(){return state!=='idle'},
    get riding(){return state==='riding'||state==='arrived'},
    get moving(){return state==='coming'||state==='riding'},
    get remaining(){return vehicle.active?end-vehicle.travel:0},
    get distanceLeft(){return this.remaining+(goal?.resume?goal.resume.end-goal.resume.travel:0)},
    get covered(){return vehicle.active&&!!cabTypes[vehicle.kind].covered},
    get inside(){return this.riding&&!view&&this.covered},
    get outside(){return view},toggle(){view=!view},
    get destination(){return scheduled??goal},
    get routeName(){return regular?.name??'Cross-town route'}
  }
}
