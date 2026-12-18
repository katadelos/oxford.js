import {MathUtils} from 'three'
import {world} from '../survey/southRoads.js'
import {path} from './routes.js'
import {cabRoads} from './cabRoads.js'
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
    const start=[[origin.x,origin.z]]
    if(reverse){
      for(let j=1;j<=10;j++){
        const a=j*Math.PI/10,u=2.1*Math.sin(a),v=1.88*(1-Math.cos(a))
        start.push([origin.x+s*u-c*v,origin.z+c*u+s*v])
      }
    }else start.push([origin.x+1.9*s,origin.z+1.9*c])
    for(let i=3;i<route.length;i+=1.5){
      const p=route.at(i),t=smoothstep(i,0,8)
      const [x,z]=start[reverse?10:0]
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
  let roads,state='idle',end=0,view=false,goal,regular,scheduled
  const vehicle={active:false}
  const at=d=>vehicle.route.at((vehicle.start+d)%vehicle.route.length)
  function pose(){
    const rear=at(vehicle.travel),horse=at(vehicle.travel+2.91)
    rear.heading=Math.atan2(horse.x-rear.x,horse.z-rear.z)
    rear.y=elevation(rear.x,rear.z)
    rear.grade=Math.atan2(elevation(horse.x,horse.z)-rear.y,2.91)
    return rear
  }
  function passing(eye,kind,night){
    let best=29,car
    carts.forEach((c,i)=>{
      if(!c.kind||c===vehicle||c.away||night&&i%3||kind&&kind!==c.kind)return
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
    const stop=pickup(eye)
    if(!stop)return false
    const nearby=passing(eye,kind,night)
    scheduled=null
    if(nearby){
      const {c,run}=nearby
      c.away=true
      Object.assign(vehicle,{kind:c.kind,route:c.route,start:c.start+c.travel,travel:0,pace:c.pace})
      end=run
      regular={route:c.route,start:vehicle.start+run,name:c.name,length:c.route.length}
    }else{
      // A rank cab enters from the street and draws up at the kerb.
      const rank=ranks.find(r=>length(r,stop)>220)
      const from=roads.nearest(rank.x,rank.z)
      const route=drive(roads.trip(from,stop))
      if(!route)return false
      end=Math.min(18,route.length-5)
      Object.assign(vehicle,{kind:kind||'hansom',route,start:route.length-5-end,travel:0,pace:3.2})
      regular=null
    }
    Object.assign(vehicle,{active:true,speed:3.6,pieces:models[vehicle.kind]})
    state='coming'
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
  function advance(dt){
    vehicle.beat=false
    if(state!=='coming'&&state!=='riding')return
    const before=vehicle.travel,remaining=end-before
    const target=Math.min(vehicle.speed,Math.sqrt(3.6*remaining))
    vehicle.pace=Math.min(target,vehicle.pace+dt*1.16)
    vehicle.travel=Math.min(end,before+dt*vehicle.pace)
    vehicle.beat=Math.floor(before/.535)!==Math.floor(vehicle.travel/.535)
    if(remaining<.01||vehicle.travel>=end){
      vehicle.travel=end
      vehicle.pace=0
      if(state==='riding')state='arrived'
      else if(scheduled)board()
      else state='waiting'
    }
  }
  function leave(){
    if(state==='idle')return
    state='idle'
    vehicle.pace=0
    vehicle.beat=false
    scheduled=goal=regular=null
    view=false
  }
  return {vehicle,pickup,hail,advance,leave,pose,plan,book,
    get name(){return cabTypes[vehicle.kind].name},
    get seat(){return cabTypes[vehicle.kind].seat},
    get state(){return state},get busy(){return state!=='idle'},
    get riding(){return state==='riding'||state==='arrived'},
    get remaining(){return Math.ceil(end-vehicle.travel)},
    get covered(){return vehicle.active&&vehicle.kind!=='victoria'},
    get inside(){return this.riding&&!view&&this.covered},
    get outside(){return view},toggle(){view=!view},
    get destination(){return scheduled??goal},
    get routeName(){return regular?.name??'Cross-town route'}
  }
}
