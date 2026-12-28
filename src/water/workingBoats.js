import * as T from 'three'
import {world,grid,angle} from '../survey/southRoads.js'
import {tow as jerichoTow,hayfieldTow} from '../survey/canalSurvey.js'
import {towpath} from '../survey/canalBanks.js'
import {workingLock} from './canalLocks.js'
import {canalTraffic} from './canalRoutes.js'
import {narrowboat,boatman} from './narrowboat.js'
import {towHorse} from './towHorse.js'

// Project the leader onto the surveyed horse road. Unhitch for a
// bridge hole, a lock, or a bend where the line crosses the bank.
const paths=[towpath,jerichoTow,hayfieldTow]
function lead(p){
  const c=Math.cos(p.angle),s=Math.sin(p.angle)
  const a=p.a+35*c,b=p.b+35*s
  if(b< -3330||b> -195)return
  let best=100,horse
  for(const line of paths)for(let i=1;i<line.length;i++){
    const [u,v]=line[i-1],[U,V]=line[i],dx=U-u,dz=V-v
    const t=((a-u)*dx+(b-v)*dz)/(dx*dx+dz*dz)
    if(t<0||t>1)continue
    const x=u+dx*t,z=v+dz*t,d=(a-x)**2+(b-z)**2
    const dot=(c*dx+s*dz)/Math.hypot(dx,dz)
    if(d>=best||d<23||Math.abs(dot)<.95)continue
    best=d
    horse={x,z,heading:Math.atan2(dz,dx)+(dot<0?Math.PI:0)}
  }
  return horse
}
const rope=new T.LineBasicMaterial({color:0xa48b63})
function tow(scene,elevation){
  const horse=towHorse()
  const positions=new T.BufferAttribute(new Float32Array(27),3)
  const line=new T.Line(new T.BufferGeometry().setAttribute('position',positions),rope)
  line.frustumCulled=false
  scene.add(horse.group,line)
  const from=new T.Vector3(),to=new T.Vector3()
  return (vessel,h,dt,speed)=>{
    horse.group.visible=line.visible=!!h
    if(!h)return
    const [x,z]=world(h.x,h.z)
    const yaw=-angle-h.heading,c=.65*Math.cos(yaw),s=.65*Math.sin(yaw)
    const pitch=Math.atan2(elevation(x+c,z-s)-elevation(x-c,z+s),1.3)
    horse.group.position.set(x,elevation(x,z),z)
    horse.group.rotation.set(0,yaw,pitch,'YXZ')
    horse.step(dt,speed,elevation)
    horse.group.updateMatrixWorld(true)
    horse.group.localToWorld(to.copy(horse.eye))
    vessel.localToWorld(from.set(5.749,1.617,0))
    for(let i=0;i<=8;i++){
      const t=i/8
      positions.setXYZ(i,from.x+(to.x-from.x)*t,from.y+(to.y-from.y)*t-1.17*t*(1-t),from.z+(to.z-from.z)*t)
    }
    positions.needsUpdate=true
  }
}
const colours=['#275848','#973e30','#324c66','#653839']
export function workingBoats(scene,material,elevation){
  const {routes,locks,advance,nextBoat}=canalTraffic()
  const gates=locks.map(l=>workingLock(scene,l,material))
  const fleet=routes.flatMap(route=>route.boats.map((boat,i)=>{
    const group=new T.Group()
    group.visible=false
    scene.add(group)
    return {group,boat,route,i}
  }))
  function pose(ship,camera,eye){
    const {route,boat}=ship
    if(eye&&!route.near(boat,eye[0],eye[1],750))return
    const p=route.position(boat),[x,z]=world(p.a,p.b)
    const distance=camera?(x-camera.x)**2+(z-camera.z)**2:0
    if(distance>=750*750)return
    const {group,i}=ship
    if(!group.children.length){
      narrowboat(group,colours[i%4],i%3!==1,true)
      boatman(group,true)
    }
    group.visible=true
    group.position.set(x,p.y,z)
    group.rotation.y=-angle-p.angle
    group.updateMatrixWorld(true)
    if(camera&&distance<230*230&&boat.speed>.05)return lead(p)
  }
  function present(dt,camera){
    const eye=camera&&grid(camera.x,camera.z)
    for(const render of gates)render()
    for(const ship of fleet){
      ship.group.visible=false
      const horse=pose(ship,camera,eye)
      if(horse)ship.tow??=tow(scene,elevation)
      ship.tow?.(ship.group,horse,dt,ship.boat.speed)
    }
  }
  function frame(dt,camera){
    advance(dt)
    present(dt,camera)
  }
  // Static source inspections can render any chamber before the first
  // animation frame. Packaged viewers have an eye at first presentation.
  if(!import.meta.packed)frame(0)
  return {locks,frame,nextBoat}
}
