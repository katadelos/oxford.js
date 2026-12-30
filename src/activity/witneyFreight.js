import * as T from 'three'
import {dockPoint} from './witneyFreightRoute.js'
import {landingHeight,landingZ,receivingX,receivingTravel,receivingHand} from './witneyPorters.js'
import {cord} from './witneyDray.js'
import {millDoors,millFloor,millWorld,millYaw} from '../survey/witneyMill.js'
import {world,angle} from '../survey/southRoads.js'
import {part} from '../rail/engine.js'
import {blanketBale} from '../architecture/freight.js'

const {smoothstep}=T.MathUtils
const dockYaw=Math.atan2(11.6,11)
const millDoor=millDoors[2].x
const up=new T.Vector3(0,1,0)
const point=(x,h,z)=>new T.Vector3(x,h,z)
function liftRate(phase){
  return phase>0&&phase<.32?6*phase*(.32-phase)/(5*.32**3):0
}
function frame(origin,yaw,y){
  return new T.Matrix4().makeRotationY(-yaw-angle).setPosition(origin[0],y,origin[1])
}

// Taunt POX0117058 shows a slung bale above the cart. Keep the
// drop under the mill pulley, guiding it to one of three bed
// positions. At the shed the order reverses, top tier first.
export function transfers(scene,elevation,loading){
  const mill=frame(millWorld(millDoor,0),millYaw,millFloor)
  const origin=world(...dockPoint(0,0))
  const dock=frame(origin,dockYaw,elevation(...origin))
  const moving=part(scene,f=>blanketBale(f,0,0,0,Math.PI/2))
  const landing=Array.from({length:loading?0:6},()=>moving.clone())
  for(const bale of landing)scene.add(bale)
  const lash=new T.Group()
  scene.add(lash)
  const ropes=[cord(lash,.038),cord(lash,.036),cord(lash,.036)]
  const pulley=new T.Vector3(),hook=new T.Vector3(),end=new T.Vector3()
  const targets=landing.map((b,i)=>{
    const p=point(receivingX(i),1.265+(i>=3?.87:0),1.05)
    b.rotation.y=-dockYaw-angle
    return p
  })
  const lift=new T.Vector3(),source=new T.Vector3(),dest=new T.Vector3()
  function move(d,t){
    const base=loading?mill:dock
    moving.visible=lash.visible=!!d
    for(const [i,b] of landing.entries()){
      // A receiving hand draws successive pairs over the sill.
      // Keep it on the handling floor until the next despatch.
      b.visible=t>=(i+1)*5
      if(!b.visible)continue
      b.position.copy(targets[i])
      b.position.z-=receivingTravel(t,i)
      // Clear the doorway into the bay behind the central pier.
      // The next consignment starts with an empty landing.
      b.position.x-=4.12*smoothstep(t,53,61)
      b.position.applyMatrix4(dock)
      b.updateMatrixWorld(true)
    }
    if(!d)return
    const slot=Math.floor(t/5),phase=t/5-slot
    const i=loading?slot:5-slot
    const bed=d.model.bales[i]
    const cart=bed.position
    const platform=loading?source.set(0,landingHeight,landingZ):source.copy(targets[slot])
    platform.applyMatrix4(base)
    dest.copy(cart).applyMatrix4(d.model.root.matrix)
    if(!loading){
      lift.copy(dest)
      dest.copy(platform)
      source.copy(lift)
    }
    const high=base.elements[13]+(loading?2.51:2.36)
    const p=moving.position
    const reach=smoothstep(phase,.25,.75)
    p.lerpVectors(source,dest,reach)
    if(loading){
      // Align with the slot while outside the near rail. A diagonal
      // swing would clip the adjacent bale on the second tier.
      const c=Math.cos(d.yaw),s=Math.sin(d.yaw)
      const shift=((dest.x-source.x)*c-(dest.z-source.z)*s)*(smoothstep(phase,.07,.4)-reach)
      p.x+=shift*c
      p.z-=shift*s
    }
    p.y=source.y+(high-source.y)*smoothstep(phase,0,.32)+(dest.y-high)*smoothstep(phase,.68,1)
    moving.rotation.y=d.yaw
    moving.updateMatrixWorld(true)
    pulley.set(loading?0:4.12,loading?6.221:4.08,loading?1.8:2.42).applyMatrix4(base)
    hook.copy(p);hook.y+=1.19
    // Cast onto the bed once the sling reaches it, and the raised
    // landing at the other end. The road is lower than either.
    const across=Math.abs((p.x-d.x)*Math.sin(d.yaw)+(p.z-d.z)*Math.cos(d.yaw))
    d.shadeY=across<.66?d.y+1.19+(i>=3?.87:0):
      !loading&&across>1.83?dock.elements[13]+1.265+(slot>=3?.87:0):elevation(p.x,p.z)
    d.hook.copy(hook)
    d.hook.speed=(high-source.y)*liftRate(phase)+(dest.y-high)*liftRate(phase-.68)
    ropes[0](pulley,hook)
    for(const k of [-1,1]){
      // The bale is turned a quarter turn, with a knot on each tie.
      end.set(.089,.863,-k*.301).applyAxisAngle(up,d.yaw).add(p)
      ropes[k<0?1:2](hook,end)
    }
  }
  if(!loading)move.draw=receivingHand(dock,-dockYaw-angle)
  return move
}
