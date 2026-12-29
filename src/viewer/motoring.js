import {contactShadows} from '../activity/figures.js'
import {MathUtils,Matrix4,Vector3} from 'three'
import {bullnose} from '../activity/bullnose.js'
import {base,track} from '../activity/bullnoseWheels.js'
import {cabGap} from '../activity/vehicleSpacing.js'
import {crossingClear} from '../rail/crossings.js'
import {world,angle} from '../survey/southRoads.js'
import {bearing,garagePoint,showroom} from '../survey/morris.js'
import {heightAt} from '../landscape/terrain.js'

const {clamp,damp}=MathUtils
const home=world(...garagePoint(0,.84)),start=bearing+Math.PI+angle
const axle=base/2,halfTrack=track/2
const stations=[-1.54,-1.1,-.66,-.22,.22,.66,1.1,1.54]
const shoulders=[-.64,0,.64]
const {sin,cos,abs}=Math
const toward=(v,t,d)=>v+clamp(t-v,-d,d)

// Local +X is the offside and -Z the radiator. The road model uses
// distances forward of the midpoint, measured along the two wheel tracks.
function place(p,x,z,heading){
  p.x=x;p.z=z;p.heading=heading
  p.s=sin(heading);p.c=cos(heading)
}
function clear(p,x,z,r=.22){
  const a=x-p.x,b=z-p.z
  return abs(a)>2+r||abs(b)>2+r||abs(a*p.s-b*p.c)>1.59+r||abs(a*p.c+b*p.s)>.65+r
}
function missesTeam(p,b,margin=0){
  if(abs(p.x-b.x)>7+margin||abs(p.z-b.z)>7+margin)return true
  // cabGap already includes a shoulder. Cover the extra breadth of
  // the wings at both axles and the narrower nose and tail.
  for(let j=-2;j<=2;j++){
    if(cabGap(b,p.x+.61*j*p.s,p.z-.61*j*p.c)<.45+margin)return false
  }
  return true
}

export function motoring(scene,camera,elevation,free,ready,freight,carts,shadeActor){
  // A driver can remain at the wheel at the kerb. Give a momentary
  // stop or gear change time to clear before a team pulls out.
  let stationary=0
  const car={get parked(){return !driving||stationary>=2}},next={},target=new Vector3()
  let speed=0,steer=0,travel=0,driving=false,inside=false,look=0,tilt=0,gear=1,rpm=0
  let machine,display
  const shade=contactShadows(7),matrix=new Matrix4()
  function contact(u,v,w,d){
    const y=height(car,u,v)+.023
    matrix.makeScale(w,1,d).setPosition(u,y-machine.group.position.y,-v)
    matrix.elements[13]-=u*machine.group.rotation.z+v*machine.group.rotation.x
    shade.setMatrixAt(shade.count++,matrix)
  }
  const panel=document.getElementById('motor'),enter=document.getElementById('drive')
  const view=document.getElementById('motorView'),leave=document.getElementById('motorExit')
  const brake=document.getElementById('motorBrake')
  const info=document.getElementById('motorSpeed')
  place(car,...home,start)
  car.clear=(x,z)=>clear(car,x,z)
  car.misses=(b,margin)=>missesTeam(car,b,margin)
  car.corner=p=>{
    if(clear(car,p.baseX,p.baseZ,.31))return
    // Step along the side that stopped the walker, away from the
    // paintwork. Keep an uninterrupted line across the end of the car.
    const a=p.baseX-car.x,b=p.baseZ-car.z
    const along=a*car.s-b*car.c,across=a*car.c+b*car.s
    const sign=(v,target)=>Math.sign(abs(v)>.2?v:target)||1
    const dx=p.goalX-p.baseX,dz=p.goalZ-p.baseZ
    const u=1.13*sign(across,dx*car.c+dz*car.s)
    const v=2.06*sign(along,dx*car.s-dz*car.c)
    return [car.x+u*car.c+v*car.s,car.z+u*car.s-v*car.c]
  }
  car.avoid=(p,plans)=>{
    if(abs(p.baseX-car.x)>12||abs(p.baseZ-car.z)>12)return
    for(let j=-1;j<=1;j++)plans.include(car.x+j*car.s-p.baseX,car.z-j*car.c-p.baseZ,
      speed*car.s,-speed*car.c,1.23,2)
  }
  carts.fleet.motor=car
  carts.motors.attach(scene,shadeActor)

  function height(p,u,v){
    return elevation(p.x+u*p.c+v*p.s,p.z+u*p.s-v*p.c)
  }
  function settle(){
    const fl=height(car,-halfTrack,axle),fr=height(car,halfTrack,axle)
    const rl=height(car,-halfTrack,-axle),rr=height(car,halfTrack,-axle)
    const pitch=Math.atan2(fl+fr-rl-rr,2*base),bank=Math.atan2(fr+rr-fl-rl,2*track)
    const {group}=machine
    group.position.set(car.x,(fl+fr+rl+rr)*.25+.004,car.z)
    group.rotation.set(pitch,-car.heading,bank,'YXZ')
    shade.count=0
    for(const v of [-axle,axle])for(const u of [-halfTrack,halfTrack])contact(u,v,.228,.379)
    for(const v of [-.88,0,.88])contact(0,v,.964,1.186)
    shade.instanceMatrix.needsUpdate=true
    machine.update(travel,steer,speed)
    group.updateMatrixWorld(true)
  }
  function displayCars(eye){
    const near=driving||(eye.x-car.x)**2+(eye.z-car.z)**2<185**2
    const show=(eye.x-showroom.x)**2+(eye.z-showroom.z)**2<105**2
    if(!machine){
      if(!near&&!show)return
      machine=bullnose()
      display=machine.group.clone()
      machine.group.traverse(shadeActor)
      display.traverse(shadeActor)
      display.getObjectByName('Registration').visible=false
      display.rotation.y=showroom.yaw
      display.position.set(showroom.x,heightAt(...showroom.origin)+showroom.floor,showroom.z)
      display.updateMatrixWorld(true)
      shade.visible=true
      machine.group.add(shade)
      machine.group.visible=false
      scene.add(machine.group,display)
    }
    if(near&&!machine.group.visible)settle()
    machine.group.visible=near
    display.visible=show
  }
  function cast(part){
    const solid=mesh=>{if(mesh.userData.motor)part(mesh)}
    carts.motors.group.traverseVisible(solid)
    if(!machine)return
    machine.group.traverseVisible(solid)
    display.traverseVisible(solid)
  }

  function unoccupied(){
    for(const c of carts.fleet)if(c.body&&!missesTeam(next,c.body))return false
    if(carts.fleet.walkers)for(const p of carts.fleet.walkers)
      if(!clear(next,p.x,p.z))return false
    return true
  }
  function valid(){
    for(const v of stations)for(const u of shoulders){
      const x=next.x+u*next.c+v*next.s,z=next.z+u*next.s-v*next.c
      if(ready&&!ready(x,z)||!free(x,z)||!crossingClear(x,z,car)||!freight.clear(x,z))return false
    }
    for(const v of [-axle,axle])for(const u of [-halfTrack,halfTrack]){
      if(abs(height(next,u,v)-height(car,u,v))>.173)return false
    }
    return unoccupied()
  }
  // Bicycle kinematics about the rear axle. Reversing changes the yaw
  // rate, never the sign of the steering column. Sample the entire body
  // along the arc, even across a frame lost to streaming.
  function tick(dt,pedal,wheel,brake){
    const limit=.601/(1+.009*speed*speed)
    steer=toward(steer,wheel*limit,dt*(wheel?1.38:2.28))
    const v=abs(speed),thrust=abs(pedal)
    if(gear===1&&v>4.27||gear===2&&v>8.61)gear++
    if(gear===3&&v<7.24||gear===2&&v<3.34)gear--
    const stopping=brake||speed*pedal<0
    const acceleration=gear===1?2.32:gear===2?1.61:1.05
    const target=brake?0:pedal*(pedal<0?3.74:14.53)
    speed=toward(speed,target,dt*(stopping?5.73:thrust?acceleration:.68+.008*v*v))
    rpm=damp(rpm,Math.max(530+(stopping?0:thrust*280),v*[0,427,224,141][gear]),8,dt)
    if(!speed)return
    const d=speed*dt,turn=d*Math.tan(steer)/base,h=car.heading+turn
    const mid=car.heading+turn/2
    place(next,car.x+d*sin(mid)+axle*(sin(h)-car.s),car.z-d*cos(mid)-axle*(cos(h)-car.c),h)
    if(!valid()){speed=0;return}
    place(car,next.x,next.z,h)
    travel+=d
  }
  function resetLook(){
    look=inside?0:-.18
    tilt=inside?-.176:-.308
    view.textContent=inside?'Outside':'Driver’s seat'
  }
  function drag(dx,dy){
    look+=dx*.004
    tilt=clamp(tilt+dy*.004,inside?-1.09:-1.31,inside?1.14:-.069)
  }
  function drive(seconds,forward,turn,brake,pos,patron){
    const count=Math.max(1,Math.ceil(seconds*Math.max(32,abs(speed)*8)))
    for(let i=0;i<count;i++)tick(seconds/count,clamp(forward,-1,1),clamp(turn,-1,1),brake)
    stationary=speed?0:stationary+seconds
    settle()
    const {group}=machine
    const yaw=car.heading+look
    if(inside){
      camera.position.set(.205,1.46,.503).applyMatrix4(group.matrixWorld)
      camera.rotation.set(tilt+group.rotation.x,-yaw,group.rotation.z,'YXZ')
    }else{
      target.copy(group.position)
      target.y+=.98
      const reach=4.32/Math.min(1,camera.aspect*1.27)
      camera.rotation.set(tilt,-yaw,0,'YXZ')
      const delta=camera.position.set(0,0,1).applyQuaternion(camera.quaternion)
      let r=reach
      for(let d=.72;d<reach;d+=.18){
        if(!free(target.x+d*delta.x,target.z+d*delta.z)){r=d-.18;break}
      }
      // At a wall, rise over the rear deck instead of going through it.
      delta.multiplyScalar(r).add(target)
      if(r<2.56){
        camera.position.y+=2.56-r
        camera.lookAt(target)
      }
    }
    patron.drive(group.matrixWorld,inside,steer)
    pos.copy(camera.position)
    pos.y-=elevation(pos.x,pos.z)
    const label=(speed<0?'R':speed?gear:'N')+' · '+Math.round(abs(speed)*2.23694)+' mph'
    if(info.value!==label)info.value=label
    return yaw
  }
  function controls(pos,walk,map){
    const close=walk&&(pos.x-car.x)**2+(pos.z-car.z)**2<7**2
    const homeView=walk&&(pos.x-home[0])**2+(pos.z-home[1])**2<7**2
    panel.hidden=map||!(driving||close||homeView)
    if(panel.hidden)return false
    enter.hidden=driving
    info.hidden=leave.hidden=view.hidden=brake.hidden=!driving
    const label=close?'Drive Morris Oxford':'Return car to garage'
    if(!driving&&enter.textContent!==label)enter.textContent=label
    return true
  }
  function board(pos){
    if((pos.x-car.x)**2+(pos.z-car.z)**2>=7**2){
      // Keep the footway free if someone has crossed into the empty
      // stand. The recessed positions are inside the same straight drive.
      for(const back of [0,1.8,3.7,5.7]){
        place(next,home[0]-back*sin(start),home[1]+back*cos(start),start)
        if(!clear(next,pos.x,pos.z)||!unoccupied())continue
        place(car,next.x,next.z,start)
        steer=speed=travel=0
        gear=1
        if(machine)settle()
        break
      }
      return false
    }
    driving=true;inside=false
    stationary=0
    rpm=530
    resetLook()
    return true
  }
  function stop(){
    if(!driving)return
    driving=false;speed=rpm=0
    panel.hidden=true
  }
  function alight(pos,walkable){
    for(const r of [1.18,1.57,2.14,2.87,3.65,4.64])for(const side of [1,-1])for(const v of [-.4,.38,-1.25,1.25]){
      const x=car.x+r*side*car.c+v*car.s,z=car.z+r*side*car.s-v*car.c
      if(walkable(x,z)){
        pos.set(x,1.65,z)
        return Math.atan2(car.x-x,z-car.z)
      }
    }
  }
  return {controls,drive,displayCars,cast,drag,board,stop,alight,clear:car.clear,
    toggle(){inside=!inside;resetLook()},get active(){return driving},get rpm(){return rpm}}
}
