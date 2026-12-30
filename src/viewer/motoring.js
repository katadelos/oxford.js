import {contactShadows} from '../activity/figures.js'
import {MathUtils,Matrix4,Vector3} from 'three'
import {morris} from '../activity/bullnose.js'
import {transmission} from '../activity/transmission.js'
import {planDrive,chauffeur,steeringLock} from '../activity/chauffeur.js'
import {horseTeam} from './horseTeam.js'
import {body,cabGap} from '../activity/vehicleSpacing.js'
import {motorRoads} from '../activity/cabRoads.js'
import {crossingClear,nearCrossing} from '../rail/crossings.js'
import {world,angle} from '../survey/southRoads.js'
import {bearing,garagePoint,showroom} from '../survey/morris.js'
import {heightAt} from '../landscape/terrain.js'

const {clamp}=MathUtils
const home=world(...garagePoint(0,.84)),start=bearing+Math.PI+angle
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
  return abs(a*p.s-b*p.c)>p.spec.length/2+r||abs(a*p.c+b*p.s)>p.spec.width/2+r
}
function missesTeam(p,b,margin=0){
  const {width,length}=p.spec
  const reach=length/2+5.5+margin
  if(abs(p.x-b.x)>reach||abs(p.z-b.z)>reach)return true
  // cabGap already includes a pedestrian's shoulder.
  const half=length/2-.37,count=Math.ceil(2*half/.62)
  for(let j=0;j<=count;j++){
    const v=half*(2*j/count-1)
    if(cabGap(b,p.x+v*p.s,p.z-v*p.c)<width/2-.2+margin)return false
  }
  return true
}

export function motoring(scene,camera,elevation,free,ready,freight,carts,shadeActor){
  // A driver can remain at the wheel at the kerb. Give a momentary
  // stop or gear change time to clear before a team pulls out.
  let stationary=0
  const car={spec:morris,get speed(){return speed},get parked(){return !driving||stationary>=2}},next={},target=new Vector3()
  let speed=0,steer=0,travel=0,driving=false,inside=false,look=0,tilt=0,box
  let machine,garage,display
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
  const info=document.getElementById('motorGear')
  const pilot=document.getElementById('motorPilot')
  let journey,command,elapsed=0,notice=''
  function book(trip){
    journey=trip&&chauffeur(car,trip,clearArc,emptyRoad)
    command=null
    elapsed=0
    notice=''
    pilot.textContent=journey?'Take over':'Chauffeur'
    pilot.classList.toggle('active',!!journey)
    pilot.setAttribute('aria-haspopup',journey?'false':'dialog')
    pilot.title=journey?'Driving to '+trip.name:'Choose a destination on the map'
  }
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
    const u=(car.spec.width/2+.48)*sign(across,dx*car.c+dz*car.s)
    const v=(car.spec.length/2+.47)*sign(along,dx*car.s-dz*car.c)
    return [car.x+u*car.c+v*car.s,car.z+u*car.s-v*car.c]
  }
  car.avoid=(p,plans)=>{
    const reach=12+3*abs(speed)
    if(abs(p.baseX-car.x)>reach||abs(p.baseZ-car.z)>reach)return
    const half=car.spec.length/2-.59,n=Math.ceil(half)
    for(let j=-n;j<=n;j++){
      const v=j*half/n
      plans.include(car.x+v*car.s-p.baseX,car.z-v*car.c-p.baseZ,
        speed*car.s,-speed*car.c,car.spec.width/2+.58,2)
    }
  }
  carts.fleet.motor=car
  carts.motors.attach(scene,shadeActor)

  function height(p,u,v){
    return elevation(p.x+u*p.c+v*p.s,p.z+u*p.s-v*p.c)
  }
  function settle(seconds=0){
    const {group,wheelbase,track}=machine,axle=wheelbase/2,halfTrack=track/2
    const fl=height(car,-halfTrack,axle),fr=height(car,halfTrack,axle)
    const rl=height(car,-halfTrack,-axle),rr=height(car,halfTrack,-axle)
    const pitch=Math.atan2(fl+fr-rl-rr,2*wheelbase),bank=Math.atan2(fr+rr-fl-rl,2*track)
    group.position.set(car.x,(fl+fr+rl+rr)*.25+.004,car.z)
    group.rotation.set(pitch,-car.heading,bank,'YXZ')
    if(car.spec.kind)machine.update(travel,steer,speed,inside,driving,seconds)
    else{
      shade.count=0
      for(const v of [-axle,axle])for(const u of [-halfTrack,halfTrack])contact(u,v,.228,.379)
      for(const v of [-.82*axle,0,.82*axle])contact(0,v,track*.95,wheelbase*.56)
      shade.instanceMatrix.needsUpdate=true
      machine.update(travel,steer,speed)
    }
    group.updateMatrixWorld(true)
  }
  function park(spec){
    if(machine&&car.spec!==spec){
      scene.remove(machine.group)
      shade.removeFromParent()
      if(car.spec.kind)machine.dispose()
      else if(machine!==garage){
        // Wheels and spares on one car share their indexed geometry.
        const geometry=new Set()
        machine.group.traverse(o=>{if(o.geometry)geometry.add(o.geometry)})
        for(const g of geometry)g.dispose()
      }
      machine=null
    }
    car.spec=spec
    place(car,next.x,next.z,next.heading)
    steer=speed=travel=0
    if(machine)machine.group.visible=false
  }
  function displayCars(eye){
    const near=driving||(eye.x-car.x)**2+(eye.z-car.z)**2<185**2
    const show=(eye.x-showroom.x)**2+(eye.z-showroom.z)**2<105**2
    if(!garage&&(show||near&&car.spec===morris)){
      garage=morris.build()
      display=garage.group.clone()
      garage.group.traverse(shadeActor)
      display.traverse(shadeActor)
      display.getObjectByName('Registration').visible=false
      display.rotation.y=showroom.yaw
      display.position.set(showroom.x,heightAt(...showroom.origin)+showroom.floor,showroom.z)
      display.updateMatrixWorld(true)
      scene.add(display)
    }
    if(display)display.visible=show
    if(!near){
      if(machine)machine.group.visible=false
      return
    }
    if(!machine){
      if(car.spec.kind)machine=horseTeam(car.spec.kind,carts,elevation,shadeActor)
      else{
        machine=car.spec===morris?garage:car.spec.build()
        if(machine!==garage)machine.group.traverse(shadeActor)
        shade.visible=true
        machine.group.add(shade)
      }
      machine.group.visible=false
      scene.add(machine.group)
    }
    if(!machine.group.visible)settle()
    machine.group.visible=true
  }
  function cast(part){
    const solid=mesh=>{if(mesh.userData.motor)part(mesh)}
    carts.motors.group.traverseVisible(solid)
    display?.traverseVisible(solid)
    if(machine?.cast&&machine.group.visible)machine.cast(part)
    else machine?.group.traverseVisible(solid)
  }

  function emptyRoad(radius){
    const close=p=>(p.x-car.x)**2+(p.z-car.z)**2<radius*radius
    for(const c of carts.fleet)if(c.body&&close(c.body))return false
    for(const d of freight.drays)if(d.visible&&close(d.axle))return false
    if(carts.fleet.walkers)for(const p of carts.fleet.walkers)if(close(p))return false
    return true
  }
  const crossingTeam={}
  function unoccupied(distance=0){
    // At a junction also check where a moving team will be as the
    // bonnet arrives. Follow its turn and allow for a checked pace.
    const eta=distance>0&&motorRoads().junction(next.x,next.z)?distance/Math.max(2,speed):0
    for(const c of carts.fleet){
      if(!c.body)continue
      if(!missesTeam(next,c.body))return false
      if(!eta||!c.pace||c.parked)continue
      const reach=(eta+.4)*c.pace+next.spec.length/2+6
      if(abs(next.x-c.body.x)>reach||abs(next.z-c.body.z)>reach)continue
      for(let i=-1;i<=1;i++){
        const d=Math.min(c.roadRoom,Math.max(0,eta+i*.4)*c.pace)
        if(d>0&&!missesTeam(next,body(c,d,crossingTeam),.3))return false
      }
    }
    if(carts.fleet.walkers)for(const p of carts.fleet.walkers)
      if(!clear(next,p.x,p.z))return false
    return true
  }
  function valid(arriving=false,distance=0){
    const {length,width}=next.spec
    const depth=length-.1,n=Math.ceil(depth/.44),across=width>1.8?4:2
    for(let i=0;i<=n;i++)for(let j=0;j<=across;j++){
      const v=depth*(i/n-.5),u=(width-.02)*(j/across-.5)
      const x=next.x+u*next.c+v*next.s,z=next.z+u*next.s-v*next.c
      if(ready&&!ready(x,z)||!free(x,z)||!crossingClear(x,z,car)||!freight.clear(x,z))return false
      if(arriving&&!carts.cabs.drivable(x,z))return false
    }
    if(!unoccupied(distance))return false
    if(arriving)return true
    const axle=machine.wheelbase/2,halfTrack=machine.track/2
    for(const v of [-axle,axle])for(const u of [-halfTrack,halfTrack]){
      if(abs(height(next,u,v)-height(car,u,v))>.173)return false
    }
    return true
  }
  // Test the whole team and its first two metres of travel against
  // the loaded street. Stay inside the reserved neighbourhood.
  function startAt({spec,options}){
    next.spec=spec
    for(const {x:u,z:v,heading} of options){
      if(nearCrossing(u,v))continue
      place(next,u+2*sin(heading),v-2*cos(heading),heading)
      if(!valid(true))continue
      place(next,u,v,heading)
      if(!valid(true))continue
      park(spec)
      return takeSeat()
    }
    next.spec=car.spec
    return false
  }
  function arc(d,steer){
    const base=machine.wheelbase,axle=base/2
    const turn=d*Math.tan(steer)/base,h=car.heading+turn
    const mid=car.heading+turn/2
    place(next,car.x+d*sin(mid)+axle*(sin(h)-car.s),car.z-d*cos(mid)-axle*(cos(h)-car.c),h)
  }
  function clearArc(steer,reach,lane,at){
    // On a tight turn a few inches either way can be the difference
    // between clearing the opposite kerb and stranding the car across it.
    const near=Math.min(reach,Math.max(18,speed*.85))
    const n=Math.ceil(abs(near)/(abs(speed)<1.6?.22:1.35))
    for(let i=1;i<=n;i++){
      arc(near*i/n,steer)
      if(!valid(true,near*i/n))return abs(near)*(i-1)/n
    }
    // A fast car needs more than 200 m of clear road. Follow the
    // planned lane beyond the immediate arc, overlapping body samples.
    if(reach>near){
      const steps=Math.ceil((reach-near)/(car.spec.length-.7))
      const stride=(reach-near)/steps
      for(let i=1;i<=steps;i++){
        const {x,z,heading}=lane(at+near+i*stride)
        place(next,x,z,Math.PI-heading)
        if(!valid(true,near+i*stride))return near+(i-1)*stride
      }
    }
    return abs(reach)
  }
  // Bicycle kinematics about the rear axle. Reversing changes the yaw
  // rate, never the sign of the steering column. Sample the entire body
  // along the arc, even across a frame lost to streaming.
  function tick(dt,pedal,wheel,brake){
    const limit=steeringLock(speed)
    steer=toward(steer,wheel*limit,dt*(wheel?1.38:2.28))
    if(car.spec.kind){
      const stopping=brake||speed*pedal<0
      const target=brake?0:pedal*(pedal<0?.85:5.35)
      speed=toward(speed,target,dt*(stopping?2.6:1.16))
    }else speed=box.advance(speed,pedal,brake,dt)
    if(!speed)return
    const d=speed*dt
    arc(d,steer)
    if(!valid()){speed=0;return}
    place(car,next.x,next.z,next.heading)
    travel+=d
  }
  function resetLook(){
    // Look past the two tiers of blanket bales to the horse and road.
    const dray=car.spec.kind==='dray'
    look=inside?0:dray?-.44:-.18
    tilt=inside?-.176:dray?-.51:-.308
    view.textContent=inside?'Outside':'Driver’s seat'
  }
  function drag(dx,dy){
    look+=dx*.004
    tilt=clamp(tilt+dy*.004,inside?-1.09:-1.31,inside?1.14:-.069)
  }
  function drive(seconds,forward,turn,brake,pos,patron){
    if((journey||notice)&&(forward||turn||brake))book(null)
    const count=Math.max(1,Math.ceil(seconds*Math.max(32,abs(speed)*8)))
    const dt=seconds/count
    for(let i=0;i<count;i++){
      if(journey){
        elapsed+=dt
        if(!command||elapsed>=.1){
          command=journey.guide(speed,elapsed,steer)
          elapsed=0
          if(command.done){
            const message=command.done
            book(null)
            notice=message
            speed=0
            break
          }
        }
        tick(dt,command.pedal,command.wheel,command.brake)
      }else tick(dt,clamp(forward,-1,1),clamp(turn,-1,1),brake)
    }
    stationary=speed?0:stationary+seconds
    settle(seconds)
    const {group,driver}=machine
    const yaw=car.heading+look
    if(inside){
      if(car.spec.kind)camera.position.fromArray(machine.view)
      else camera.position.set(driver[0],driver[1]+.786,driver[2]-.112)
      camera.position.applyMatrix4(group.matrixWorld)
      camera.rotation.set(tilt+group.rotation.x,-yaw,group.rotation.z,'YXZ')
    }else{
      target.copy(group.position)
      target.y+=car.spec.kind?1.53:driver[1]+.306
      const reach=Math.max(4.32,car.spec.length*1.33)/Math.min(1,camera.aspect*1.27)
      camera.rotation.set(tilt,-yaw,0,'YXZ')
      const delta=camera.position.set(0,0,1).applyQuaternion(camera.quaternion)
      let r=reach
      // The collision line is at pavement level. Leave room for string
      // courses and projecting bays at the height of the chase camera.
      const margin=1.26
      for(let d=.72;d<reach+margin;d+=.18){
        if(!free(target.x+d*delta.x,target.z+d*delta.z)){
          r=Math.max(.54,d-margin)
          break
        }
      }
      // At a wall, rise over the rear deck instead of going through it.
      delta.multiplyScalar(r).add(target)
      const rear=car.spec.length/2+.97
      if(r<rear){
        camera.position.y+=rear-r
        camera.lookAt(target)
      }
    }
    if(!car.spec.kind)patron.drive(group.matrixWorld,inside,steer,machine)
    pos.copy(camera.position)
    pos.y-=elevation(pos.x,pos.z)
    if(box){
      let label=notice||(speed<0?'Reverse':speed?'Gear '+box.gear+'/'+car.spec.drive.gears.length:'Neutral')
      if(journey){
        const d=journey.remaining
        label+=' · '+(d>1000?(d/1000).toFixed(1)+' km':Math.ceil(d)+' m')
      }
      if(info.value!==label)info.value=label
    }
    return yaw
  }
  function controls(pos,walk,map){
    const close=walk&&(pos.x-car.x)**2+(pos.z-car.z)**2<7**2
    const homeView=walk&&(pos.x-home[0])**2+(pos.z-home[1])**2<7**2
    panel.hidden=map||!(driving||close||homeView)
    if(panel.hidden)return false
    enter.hidden=driving
    leave.hidden=view.hidden=brake.hidden=!driving
    pilot.hidden=info.hidden=!driving||!!car.spec.kind
    const label=close?'Drive '+car.spec.make:'Return Morris to garage'
    if(!driving&&enter.textContent!==label){
      enter.textContent=label
      enter.title=label+' (E)'
    }
    return true
  }
  function takeSeat(){
    next.spec=car.spec
    driving=true;inside=false
    stationary=0
    box=car.spec.kind?null:transmission(car.spec)
    book(null)
    resetLook()
    displayCars(car)
    return true
  }
  function board(pos){
    if((pos.x-car.x)**2+(pos.z-car.z)**2>=7**2){
      // Keep the footway free if someone has crossed into the empty
      // stand. The recessed positions are inside the same straight drive.
      next.spec=morris
      for(const back of [0,1.8,3.7,5.7]){
        place(next,home[0]-back*sin(start),home[1]+back*cos(start),start)
        if(!clear(next,pos.x,pos.z)||!unoccupied())continue
        park(morris)
        break
      }
      return false
    }
    return takeSeat()
  }
  function stop(){
    if(!driving)return
    driving=false;speed=0;box=null
    book(null)
    if(car.spec.kind)settle()
    panel.hidden=true
  }
  function alight(pos,walkable){
    for(const gap of [.53,.92,1.49,2.22,3,3.99])for(const side of [1,-1])for(const v of [-.4,.38,-1.25,1.25]){
      const r=car.spec.width/2+gap
      const x=car.x+r*side*car.c+v*car.s,z=car.z+r*side*car.s-v*car.c
      if(walkable(x,z)){
        pos.set(x,1.65,z)
        return Math.atan2(car.x-x,z-car.z)
      }
    }
  }
  return {controls,drive,displayCars,cast,drag,board,stop,alight,startAt,clear:car.clear,car,
    plan:point=>planDrive(car,point,carts),book,get travelling(){return !!journey},
    get team(){return !!car.spec.kind},get speed(){return speed},
    toggle(){inside=!inside;resetLook()},get active(){return driving},get rpm(){return box?.rpm??0}}
}
