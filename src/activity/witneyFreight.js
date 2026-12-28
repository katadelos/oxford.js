import * as T from 'three'
import {freightLines,freightLeg,dockPoint} from './witneyFreightRoute.js'
import {worksPorters,landingHeight,landingZ,receivingX,receivingTravel,receivingHand} from './witneyPorters.js'
import {carter,drayModel,cord} from './witneyDray.js'
import {millDoors,millFloor,millWorld,millYaw} from '../survey/witneyMill.js'
import {world,angle} from '../survey/southRoads.js'
import {part} from '../rail/engine.js'
import {blanketBale} from '../architecture/freight.js'

const {smoothstep}=T.MathUtils
const dockYaw=Math.atan2(11.6,11)
const millDoor=millDoors[2].x,teamCount=12
const up=new T.Vector3(0,1,0)
const point=(x,h,z)=>new T.Vector3(x,h,z)
function liftRate(phase){
  return phase>0&&phase<.32?6*phase*(.32-phase)/(5*.32**3):0
}
function frame(origin,yaw,y){
  return new T.Matrix4().makeRotationY(-yaw-angle).setPosition(origin[0],y,origin[1])
}

// Follow both axle centres through a bend. The forecarriage pivots
// under the footboard and the horse follows the line of the shafts.
function locate(d,legs,time,eye,elevation){
  const home=time>=720,leg=legs[+home],clock=time%720
  const t=Math.max(0,clock-30),travel=leg.distance(t)
  d.loading=!home&&clock<30
  d.unloading=home&&clock<30
  d.bales=home?Math.max(0,5-Math.floor(clock/5)):Math.min(6,Math.floor(clock/5))
  d.pace=d.speed=t===0?0:(travel-leg.distance(Math.max(0,t-.04)))/.04
  d.odometer=d.travel=travel+(home?legs[0].length:0)
  leg.position(travel,d)
  const dx=d.x-eye.x,dz=d.z-eye.z
  d.visible=dx*dx+dz*dz<165*165
  if(!d.visible)return
  const {axle,front,body,horse,rear}=d
  leg.position(travel-1.26,axle)
  leg.position(travel+1.26,front)
  leg.position(travel+4.17,horse)
  d.x=(axle.x+front.x)/2;d.z=(axle.z+front.z)/2
  d.yaw=Math.atan2(axle.z-front.z,front.x-axle.x)
  const yaw=Math.atan2(front.z-horse.z,horse.x-front.x)
  d.steer=Math.atan2(Math.sin(yaw-d.yaw),Math.cos(yaw-d.yaw))
  body.u=Math.cos(yaw);body.v=-Math.sin(yaw)
  rear.x=front.x;rear.z=front.z
  horse.x=d.horseX=front.x+2.91*body.u
  horse.z=d.horseZ=front.z+2.91*body.v
  // The rear wheels follow the bed, the forward pair the pivot.
  const u=.9*Math.cos(d.yaw),v=.9*Math.sin(d.yaw)
  const l=elevation(axle.x-v,axle.z-u),r=elevation(axle.x+v,axle.z+u)
  const L=elevation(front.x+.9*body.v,front.z-.9*body.u)
  const R=elevation(front.x-.9*body.v,front.z+.9*body.u)
  const a=(l+r)/2,b=(L+R)/2
  d.roll=Math.atan2(l-r,1.8)
  d.foreRoll=Math.atan2(L-R,1.8)
  d.y=(a+b)/2
  d.slope=Math.atan2(b-a,2.52)
  const c=elevation(horse.x-.62*body.u,horse.z-.62*body.v)
  const e=elevation(horse.x+.54*body.u,horse.z+.54*body.v)
  d.h=(c+e)/2
  d.pitch=Math.atan2(e-c,1.16)
}

// Taunt POX0117058 shows a slung bale above the cart. Keep the
// drop under the mill pulley, guiding it to one of three bed
// positions. At the shed the order reverses, top tier first.
function transfers(scene,elevation,loading){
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

export function witneyFreight(scene,elevation,inView,shadeActor){
  const drays=[],nearby=[],idle=[]
  const team=new T.Sphere(new T.Vector3(),7)
  let active=false,legs,group,mill,station,clock=0,send,receive,porters,viewer
  const [mx,mz]=millWorld(millDoor,0),[sx,sz]=world(...dockPoint(0,0))
  function assemble(){
    group=new T.Group()
    mill=new T.Group()
    station=new T.Group()
    group.add(mill,station)
    scene.add(group)
    legs=freightLines().map(freightLeg)
    for(let i=0;i<teamCount;i++)drays.push({
      driver:carter(i),hook:new T.Vector3(),axle:{},front:{},body:{},horse:{},rear:{},visible:false
    })
  }
  function update(seconds,eye){
    // World bounds of the merged road and tenter routes, with a
    // margin beyond the 165 m draw distance on every side.
    if(eye.x< -14850||eye.x> -14110||eye.z< -7935||eye.z> -6155){
      if(active){
        active=group.visible=false
        for(const d of nearby)d.visible=false
        nearby.length=0
      }
      return
    }
    if(!group)assemble()
    active=group.visible=true
    clock=seconds
    viewer=eye
    nearby.length=0
    for(let i=0;i<drays.length;i++){
      const d=drays[i],time=(seconds+i*120)%1440
      locate(d,legs,time,eye,elevation)
      if(d.visible){
        d.model??=idle.pop()??drayModel(group,shadeActor)
        nearby.push(d)
      }
      if(d.model){
        d.model.pose(d,seconds,elevation)
        if(!d.visible){
          idle.push(d.model)
          d.model=null
        }
      }
    }
    mill.visible=(mx-eye.x)**2+(mz-eye.z)**2<180**2
    if(mill.visible){
      send??=transfers(mill,elevation,true)
      porters??=worksPorters(mill,elevation)
      porters.update(seconds,eye)
      send(nearby.find(d=>d.loading),seconds%120)
    }
    station.visible=(sx-eye.x)**2+(sz-eye.z)**2<180**2
    if(station.visible){
      receive??=transfers(station,elevation,false)
      receive(nearby.find(d=>d.unloading),seconds%120)
    }
  }
  // Give a feeding bird the same warning as a town cart. Keep the
  // horse and the trailing axle separate as they round a bend.
  function disturbance(x,y,z){
    for(const d of nearby){
      if((x-d.horse.x)**2+(y-d.h)**2+(z-d.horse.z)**2<4.5**2||
         (x-d.axle.x)**2+(y-d.y)**2+(z-d.axle.z)**2<4.5**2)return true
    }
    return false
  }
  function clear(x,z){
    if(!active)return true
    if(mill.visible&&!porters.clear(x,z,viewer.y))return false
    for(const d of nearby){
      const dx=x-d.x,dz=z-d.z
      if(dx*dx+dz*dz>49)continue
      const c=Math.cos(d.yaw),s=Math.sin(d.yaw)
      if(Math.abs(dx*c-dz*s)<2.27&&Math.abs(dx*s+dz*c)<1.28)return false
      const {u,v}=d.body,a=x-d.front.x,b=z-d.front.z
      const t=a*u+b*v
      if(t>0&&t<4.62&&Math.abs(b*u-a*v)<.8)return false
    }
    return true
  }
  function renderDrivers(crowd,shade){
    if(!active)return
    if(station.visible)receive.draw(crowd,clock,viewer,shade)
    if(mill.visible)porters.draw(crowd,clock,viewer,shade)
    for(const d of nearby){
      // Keep the cart, shafts and horse together at the edge of the view.
      // The route, freight transfers, collisions and hoofbeats run regardless.
      team.center.set(d.x,d.y+1.5,d.z)
      if(!inView(team))continue
      d.model.driver(d,crowd,clock)
      if((viewer.x-d.x)**2+(viewer.z-d.z)**2>65**2)continue
      shade(d.x,d.y,d.z,2.86,1.48,d.yaw)
      shade(d.horse.x,d.h,d.horse.z,1.71,.79,d.yaw+d.steer)
      for(const k of [-1,1]){
        const a=k<0?d.axle:d.front,angle=d.yaw+(k<0?0:d.steer)
        for(const side of [-1,1]){
          const x=a.x+.9*side*Math.sin(angle),z=a.z+.9*side*Math.cos(angle)
          shade(x,elevation(x,z),z,.46,.212,angle)
        }
      }
      if(d.loading||d.unloading)shade(d.hook.x,d.shadeY,d.hook.z,.716,.83,d.yaw)
    }
  }
  function cast(visit){
    if(!active)return
    for(const d of nearby){
      if((viewer.x-d.x)**2+(viewer.z-d.z)**2>55**2)continue
      d.model.root.traverseVisible(visit)
      d.model.horse.traverseVisible(visit)
    }
  }
  return {drays,update,clear,disturbance,renderDrivers,cast}
}
