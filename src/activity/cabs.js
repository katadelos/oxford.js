import {MathUtils} from 'three'
import {world} from '../survey/southRoads.js'
import {path} from './routes.js'
import {cabRoads} from './cabRoads.js'
import {clearStart} from './vehicleSpacing.js'
import {cabTypes} from './cart.js'

const {clamp,smoothstep}=MathUtils
const length=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const ranks=[
  ['Oxford station',-503,187],['Magdalen Bridge',1133,411],['St Giles',178,-280],
  ['Folly Bridge',414,890],['Carfax',333,323]
].map(([name,a,b])=>{const [x,z]=world(a,b);return {name,x,z}})

// Keep left, tapering to the centre on narrow streets. The last few
// metres carry the horse beyond the rear axle's stopping point.
function drive(line,origin){
  const points=[]
  let distance=0
  for(let i=0;i<line.length;i++){
    const [x,z,width]=line[i],[a,b]=line[Math.max(0,i-1)],[c,d]=line[Math.min(line.length-1,i+1)]
    if(i)distance+=Math.hypot(x-a,z-b)
    const shift=clamp(width*.5-1.63,0,1.82)/Math.max(.01,Math.hypot(c-a,d-b))
    points.push([x+(d-b)*shift,z-(c-a)*shift])
  }
  if(distance<5)return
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

export function cabService(carts,models,elevation){
  let source,roads,state='idle',end=0,view=false,goal,regular,scheduled
  const vehicle={active:false}
  const at=d=>vehicle.route.at((vehicle.start+d)%vehicle.route.length)
  function pose(){
    const rear=at(vehicle.travel),horse=at(vehicle.travel+2.91)
    rear.heading=Math.atan2(horse.x-rear.x,horse.z-rear.z)
    rear.y=elevation(rear.x,rear.z)
    rear.grade=Math.atan2(elevation(horse.x,horse.z)-rear.y,2.91)
    return rear
  }
  function rank(eye,kind){
    let best=14,found
    for(const c of carts){
      if(!c.parked||!c.body||c.away||kind&&kind!==c.kind)continue
      const d=Math.min(length(c.body.rear,eye),length(c.body.horse,eye))
      if(d<best){best=d;found=c}
    }
    return found
  }
  function passing(eye,kind,night){
    let best=29,car
    carts.forEach((c,i)=>{
      if(!c.body||c.home||c.parked||!c.kind||c===vehicle||c.away||night&&i%3||kind&&kind!==c.kind)return
      const d=c.start+c.travel,p=c.route.at(d%c.route.length)
      if(length(p,eye)>30)return
      for(let run=1;run<=24;run++){
        const q=c.route.at((d+run)%c.route.length)
        const score=length(q,eye)+run*.19
        if(score<best&&length(q,eye)<12){best=score;car={c,run}}
      }
    })
    return car
  }
  function pickup(eye){
    roads??=cabRoads()
    return roads.nearest(eye.x,eye.z,true)
  }
  function hail(eye,kind,night){
    const parked=rank(eye,kind)
    const stop=pickup(eye)??(rank(eye)&&roads.nearest(eye.x,eye.z))
    if(!stop)return false
    const nearby=parked?{c:parked,run:0}:passing(eye,kind,night)
    scheduled=null
    if(nearby){
      const {c,run}=nearby
      source=c
      Object.assign(vehicle,{kind:c.kind,route:c.route,start:c.start+c.travel,travel:0,pace:c.pace})
      end=run
      regular=parked?null:{route:c.route,start:vehicle.start+run,name:c.name,length:c.route.length}
    }else{
      // Offer a clear kerbside stop, working back from the caller.
      const rank=ranks.find(r=>length(r,stop)>220)
      const from=roads.nearest(rank.x,rank.z)
      const route=drive(roads.trip(from,stop))
      if(!route)return false
      Object.assign(vehicle,{kind:kind||'hansom',route,travel:0,pace:0,start:route.length-5})
      end=0
      while(!clearStart(carts,vehicle,eye)){
        if(vehicle.start<2)return false
        vehicle.start-=2
      }
      // Borrow an off-stage service slot of the same type. Each returning
      // cab can finish its own journey while the next hire starts.
      source=carts.find(c=>c!==vehicle&&c.kind===vehicle.kind&&!c.parked&&!c.home&&
        (!c.body||length(c.body,eye)>160))
      if(!source)return false
      regular=null
    }
    vehicle.odometer=source.odometer
    source.away=true
    Object.assign(vehicle,{active:true,speed:3.6,pieces:models[vehicle.kind]})
    vehicle.body=null
    state=end?'coming':'waiting'
    return true
  }
  function plan(point){
    const start=at(end),front=at(end+2.91)
    start.heading=Math.atan2(front.x-start.x,front.z-start.z)
    const from=roads.nearest(start.x,start.z),to=roads.nearest(point.x,point.z)
    const points=roads.trip(from,to)
    const route=drive(points,start)
    if(!route)return null
    const walk=Math.round(length(to,point))
    return {name:point.name,route,length:route.length-5,start:0,walk,points}
  }
  function board(){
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
  function arrive(){
    if(vehicle.travel<end)return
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
      if(parked&&vehicle.travel<3){
        // A fare cancelled just as the horse stepped out: back the few
        // paces along the same trace rather than turning across the street.
        Object.assign(source,{route:vehicle.route,start:vehicle.travel,travel:0,
          speed:.7,pace:0,parked:false,backing:true})
      }else{
        const p=pose(),stop=source.route.at((source.start+source.travel)%source.route.length)
        const u=Math.sin(stop.heading),v=Math.cos(stop.heading)
        const from=roads.nearest(p.x,p.z),to=roads.nearest(stop.x-9*u,stop.z-9*v)
        const approach=drive(roads.trip(from,to),p)
        const line=[[p.x,p.z],[p.x+2.91*Math.sin(p.heading),p.z+2.91*Math.cos(p.heading)]]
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
    source.body=null
    state='idle'
    vehicle.active=false
    vehicle.body=null
    vehicle.pace=0
    scheduled=goal=regular=null
    view=false
  }
  return {vehicle,pickup,rank,hail,arrive,leave,pose,plan,book,
    get name(){return cabTypes[vehicle.kind].name},
    get seat(){return cabTypes[vehicle.kind].seat},
    get state(){return state},get busy(){return state!=='idle'},
    get riding(){return state==='riding'||state==='arrived'},
    get moving(){return state==='coming'||state==='riding'},
    get remaining(){return end-vehicle.travel},
    get covered(){return vehicle.active&&vehicle.kind!=='victoria'},
    get inside(){return this.riding&&!view&&this.covered},
    get outside(){return view},toggle(){view=!view},
    get destination(){return scheduled??goal},
    get routeName(){return regular?.name??'Cross-town route'}
  }
}
