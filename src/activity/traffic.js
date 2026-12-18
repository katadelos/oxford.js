import * as T from 'three'
import {tradeCart,cabTypes} from './cart.js'
import {marketRoads} from '../survey/marketSurvey.js'
import {northRoads,broadCarriageway,castleRoads} from '../survey/castleSurvey.js'
import {thomasRoads} from '../survey/thomasSurvey.js'
import {waterRoads} from '../survey/canalSurvey.js'
import {aldatesLine} from '../survey/southRoads.js'
import {upperHigh,lowerHigh} from '../survey/eastSurvey.js'
import {cowley} from '../survey/plainSurvey.js'
import {gilesAvenue,woodstock} from '../survey/gilesSurvey.js'
import {abingdonRoads} from '../districts/west/abingdon.js'
import {cabService} from './cabs.js'
import {lane,path} from './routes.js'

// Illustrative delivery rounds on the surveyed carriageways. Join the
// left-hand lanes with half circles where the street opens out.
function round(line,width){
  const out=lane(line,width),back=lane(line,-width).reverse()
  function turn(points){
    const [x,z]=points.at(-1),[u,v]=points.at(-2)
    const angle=Math.atan2(z-v,x-u),arc=[]
    for(let i=1;i<12;i++){
      const t=angle+i*Math.PI/12
      arc.push([x+width*(Math.sin(t)-Math.sin(angle)),z-width*(Math.cos(t)-Math.cos(angle))])
    }
    return arc
  }
  return path([...out,...turn(out),...back,...turn(back),out[0]])
}

// Retain the same instance batches as the pedestrians and their moving
// shadows. Only the joint transforms change between frames.
function model(batches,colour,coat,kind){
  const pieces=[]
  let joint=0
  const axis=new T.Vector3(0,1,0),q=new T.Quaternion()
  function shape(type,x,y,z,w,h,d,tint){
    const matrix=new T.Matrix4().compose(new T.Vector3(x,y,z),q,new T.Vector3(w,h,d))
    pieces.push({batch:batches[type],matrix,colour:new T.Color(tint),joint,size:Math.max(w,h,d)})
    q.identity()
  }
  tradeCart({
    box(x,y,z,w,h,d,tint,ry=0,rz=0,rx=0){
      q.setFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
      shape(3,x,y,z,w,h,d,tint)
    },
    ball:(...args)=>shape(0,...args),
    cyl(x,y,z,r,R,h,tint,n,rz=0,rx=0){
      q.setFromEuler(new T.Euler(rx,0,rz))
      shape(1,x,y,z,r,h,R,tint)
    },
    beam(x,y,z,u,v,w,size,tint){
      const dir=new T.Vector3(u-x,v-y,w-z),l=dir.length()
      q.setFromUnitVectors(axis,dir.normalize())
      shape(3,(x+u)/2,(y+v)/2,(z+w)/2,size,l,size,tint)
    }
  },i=>joint=i,colour,coat,!kind,kind)
  return pieces
}

const tau=Math.PI*2
const bones=Array.from({length:12},()=>new T.Matrix4()),matrix=new T.Matrix4()
function pivot(m,x,y,r){
  m.makeRotationZ(r)
  return m.setPosition(x-x*Math.cos(r)+y*Math.sin(r),y-x*Math.sin(r)-y*Math.cos(r),0)
}
function draw(cart,x,y,z,yaw,grade,d,small){
  const {travel,pieces}=cart
  const phase=travel*tau/2.14,weight=cart.pace/cart.speed
  const root=bones[0].makeRotationY(yaw).multiply(matrix.makeRotationZ(grade)).setPosition(x,y,z)
  pivot(bones[1],0,.73,-travel/.73).premultiply(root)
  pivot(bones[11],1.38,.47,-travel/.47).premultiply(root)
  // Four-beat walk. The hooves fold up on the return stroke.
  for(let i=2;i<=8;i+=2){
    const hind=i===2||i===6,hip=hind?2.29:3.45
    const t=phase+(i>=6?Math.PI:0)+(hind?0:Math.PI/2)
    const lift=Math.max(0,Math.cos(t))
    pivot(bones[i],hip,1.08,weight*(-.31*Math.sin(t)+.27*lift)).premultiply(root)
    pivot(bones[i+1],hip+(hind?-.19:.04),.58,-.63*lift*weight).premultiply(bones[i])
  }
  pivot(bones[10],3.61,1.67,.062*Math.sin(2*phase)).premultiply(root)
  for(const {batch,matrix:local,colour,joint,size} of pieces){
    if(size*800<d)continue
    const mesh=batch.small&&size<small?batch.small.mesh:batch.mesh
    const i=mesh.count++
    mesh.setMatrixAt(i,matrix.multiplyMatrices(bones[joint],local))
    mesh.setColorAt(i,colour)
  }
}

export function traffic(batches,elevation){
  const freight=model(batches,'#294539','#683f29')
  const models={
    hansom:model(batches,'#1b3436','#683f29','hansom'),
    victoria:model(batches,'#6c2327','#342727','victoria'),
    brougham:model(batches,'#243952','#936444','brougham')
  }
  const types=Object.keys(cabTypes)
  // Space for the hired vehicle, which can be dispatched from a rank.
  for(const parts of Object.values(models))for(const piece of parts)piece.batch.count++
  const carts=[]
  function service(route,count,speed,name){
    const first=carts.length
    for(let i=0;i<count;i++){
      const kind=i%4===0?null:types[(i-1)%types.length]
      const pieces=kind?models[kind]:freight
      for(const piece of pieces)piece.batch.count++
      const next=first+(i+1)%count
      carts.push({route,pieces,kind,name,speed,pace:speed,next,start:(i+.18)*route.length/count,travel:0})
    }
  }
  service(round([...northRoads[1][0].slice(0,-1),...northRoads[3][0].slice(0,-1),
    ...marketRoads[0][0],...aldatesLine.slice(0,11)],2.17),40,2.3,'Hythe Bridge to St Aldate’s')
  service(round([[280,75.7],[298,73.5],[317,70.4],...broadCarriageway[0]],2.81),10,2.1,'Broad Street')
  // Turn short of Carfax on either side so the north-south round has
  // a clear crossing. The High continues over Magdalen Bridge to the Plain.
  service(round([...marketRoads[2][0].slice(1,-1),...upperHigh[0].slice(0,-1),
    ...lowerHigh[0],...cowley[0]],2.15),42,2.5,'The High to Cowley Road')
  service(round([...waterRoads[6][0].slice(0,-1).reverse(),...thomasRoads[4][0].slice(1).reverse(),
    ...castleRoads[0][0].slice(0,-1),...castleRoads[1][0].slice(0,-1),
    ...marketRoads[8][0].slice(1).reverse()],1.7),32,2.2,'Oxford station to Queen Street')
  service(round([...northRoads[14][0].slice(2),...northRoads[20][0].slice(0,-1),
    ...gilesAvenue[0].slice(0,-1),...woodstock[0]],2.3),32,2.6,'St Giles to Woodstock Road')
  service(round([...aldatesLine.slice(11,-1),...abingdonRoads[0][0].slice(0,-1),
    ...abingdonRoads[1][0]],2.05),24,2.5,'Folly Bridge to New Hinksey')
  const cabs=cabService(carts,models,elevation)
  carts.push(cabs.vehicle)
  const bounds=new T.Sphere(new T.Vector3(),3.8)
  const nearby=[]
  // Sweep the vehicle from its tail past the horse, following bends
  // along the actual route. Include the hired cab and allow for a
  // stationary cart pulling away while a walker is outside the kerb.
  function clear(x,z,seconds){
    for(const cart of nearby){
      const reach=5+cart.speed*seconds
      if((x-cart.rear.x)**2+(z-cart.rear.z)**2>(reach+2)**2)continue
      const {route,start,travel}=cart
      for(let d=-2;d<=reach;d+=.8){
        const at=route.at((start+travel+d+route.length)%route.length)
        if((at.x-x)**2+(at.z-z)**2<1.52**2)return false
      }
    }
    return true
  }
  function disturbance(x,y,z){
    for(let i=0;i<nearby.length;i++){
      const c=nearby[i]
      if((x-c.rear.x)**2+(y-c.y)**2+(z-c.rear.z)**2<4.5**2||
         (x-c.horse.x)**2+(y-c.h)**2+(z-c.horse.z)**2<4.5**2)return true
    }
    return false
  }
  function render(dt,eye,view,street,night,walking,shade,lamps,casters,people,hidden,smallRadius){
    const unlit=[]
    nearby.length=0
    for(let i=0;i<carts.length;i++){
      const cart=carts[i]
      const hired=cart===cabs.vehicle
      if(hired&&!cart.active)continue
      const {route,speed,start,travel}=cart
      const far=eye.x<route.left-150||eye.x>route.right+150||eye.z<route.top-150||eye.z>route.bottom+150
      const rear=far?null:route.at((start+travel)%route.length)
      if(!rear||(eye.x-rear.x)**2+(eye.z-rear.z)**2>150**2){
        if(hired)continue
        cart.pace=speed
        cart.travel+=dt*speed
        if(cart.away&&!cabs.busy)cart.away=false
        continue
      }
      if(!hired&&(cart.away||night&&i%3)){
        cart.travel+=dt*speed
        continue
      }
      const horse=route.at((start+travel+2.91)%route.length)
      const yaw=Math.atan2(rear.z-horse.z,horse.x-rear.x)
      const c=Math.cos(yaw),s=Math.sin(yaw)
      const y=elevation(rear.x,rear.z),h=elevation(horse.x,horse.z)
      if(!hired){
        const dx=eye.x-rear.x,dz=eye.z-rear.z
        const ahead=dx*c-dz*s
        const blocked=walking&&Math.abs(eye.y-y)<3&&ahead>3&&ahead<7&&Math.abs(dx*s+dz*c)<1.24
        const lead=carts[cart.next]
        const gap=(lead.start+lead.travel-start-travel+route.length)%route.length
        const stop=blocked||!lead.away&&gap<8&&(!night||cart.next%3===0)
        cart.pace=T.MathUtils.damp(cart.pace,stop?0:speed,stop?5:1.7,dt)
        cart.travel+=dt*cart.pace
      }
      const beat=hired?cart.beat:Math.floor(travel/.535)!==Math.floor(cart.travel/.535)
      bounds.center.set(horse.x,h+1,horse.z)
      const d=eye.distanceTo(bounds.center)
      if(d<88){
        cart.rear=rear;cart.horse=horse;cart.y=y;cart.h=h
        nearby.push(cart)
      }
      // People approaching from the side wait at the kerb until the
      // back wheel passes. Anyone already in the lane keeps crossing.
      if(d<44)for(const p of people){
        if(!p.route||Math.abs(p.y-y)>1)continue
        const u=p.x-rear.x,v=p.z-rear.z
        const along=u*c-v*s,across=u*s+v*c
        if(along> -2&&along<8&&Math.abs(across)>1.34&&Math.abs(across)<2.5&&Math.cos(p.heading-yaw)*across<-.77)
          p.yielding=true
      }
      if(d<50&&cart.pace>.1)street?.cart(horse.x,horse.z,d,beat,cart.pace)
      // The horse leads the vehicle. Include the rear wheel and the
      // elevated driver's seat in the wall, frustum and lamplight tests.
      bounds.center.set(rear.x+1.5*c,(y+h)/2+1.5,rear.z-1.5*s)
      const casting=lamps.some(lamp=>lamp.distanceToSquared(bounds.center)<(12+bounds.radius)**2)
      if(casting)casters.push(new T.Vector3(horse.x,h+1,horse.z),new T.Vector3(rear.x,y+1,rear.z))
      if(hired||d<140&&(casting||view.intersectsSphere(bounds)&&!(hidden&&hidden(bounds)))){
        const small=casting?0:smallRadius(bounds,eye.distanceTo(bounds.center))
        const paint=()=>draw(cart,rear.x,y,rear.z,yaw,Math.atan2(h-y,2.91),d,small)
        if(casting||!lamps.length)paint()
        else unlit.push(paint)
        if(d<70){
          shade(rear.x,y,rear.z,1.87,1.46,yaw)
          shade(horse.x,h,horse.z,1.71,.79,yaw)
        }
      }
    }
    return unlit
  }
  return {render,cabs,count:carts.length,disturbance,clear}
}
