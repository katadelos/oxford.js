import {Euler,Quaternion,Vector3} from 'three'
import {streetFigures} from './streetFigures.js'
import {cabTypes} from '../activity/cabSeats.js'
import {animalDisplay} from './animalDisplay.js'
import {aerialScrew,deckHeight} from '../activity/aerialScrew.js'
import {vehicleDisplay} from '../activity/traffic.js'
import {stableDisplay} from './stableDisplay.js'
import {motorTraffic} from '../activity/motorTraffic.js'
import {journeys} from '../activity/motorRoutes.js'
import {morris} from '../activity/bullnose.js'
import {horseTeam,teamDimensions,teams} from './horseTeam.js'
import {character,coachman,carrier} from '../activity/people/palette.js'
import {world,C,S,angle} from '../survey/southRoads.js'
import {profile} from '../engine/profile.js'

const level=new Quaternion(),tilt=new Quaternion(),pivot=new Vector3(),angles=new Euler()
const pivots=new Map(teams.map(t=>[t.make,teamDimensions(t.kind).setback]))
// The simulation gives the eye on a level chassis. Apply the measured
// suspension angles about the axle midpoint, preserving a free head turn.
export function driverView(camera,vehicle,metadata){
  if(!vehicle.pitch&&!vehicle.bank)return
  const yaw=Math.atan2(vehicle.dx,-vehicle.dz)+angle
  const [x,z]=world(vehicle.x*.001,vehicle.z*.001)
  const centre=pivots.get(metadata.vehicles[vehicle.flags])??1.45
  pivot.set(x+centre*Math.sin(yaw),vehicle.y*.001,z-centre*Math.cos(yaw))
  level.setFromEuler(angles.set(0,yaw,0,'YXZ'))
  tilt.setFromEuler(angles.set(vehicle.pitch,-yaw,vehicle.bank,'YXZ')).multiply(level)
  camera.position.sub(pivot).applyQuaternion(tilt).add(pivot)
  camera.quaternion.premultiply(tilt)
}

// The worker lends its buffers for a single delivery. Keep a pair of poses
// for each visible ID, even if the interest window changes the row order.
export function rows(){
  const visible=[]
  let rows=new Map(),spare=new Map()
  let end=0,begin=0,time=0,last=0,epoch
  function accept({signed,unsigned,offset:o,count,stride,generation,tick}){
    const next=Number(tick)
    const continuous=generation===epoch&&next>=end&&next-end<=8
    begin=continuous?time:next
    end=next
    epoch=generation
    if(!continuous)time=next
    // Finish the last interval from its current displayed pose. This also
    // handles a second worker delivery in the same animation frame.
    spare.clear()
    for(let i=0,k=0;i<count;i++,k+=stride){
      const id=unsigned[k+o.id]
      const p=visible[i]=rows.get(id)??{id}
      spare.set(id,p)
      p.kind=unsigned[k+o.kind]
      const parent=unsigned[k+o.parent]
      const x=signed[k+o.x],y=signed[k+o.y],z=signed[k+o.z]
      const dx=signed[k+o.dx],dz=signed[k+o.dz],travel=signed[k+o.travel]
      // Motor rows carry wheel-contact angles in the parent word.
      const same=p.kind===3?p.flags===(unsigned[k+o.flags]&65535):p.parent===parent
      const blend=continuous&&p.x!==undefined&&same&&Math.abs(x-p.x)+Math.abs(z-p.z)<10000
      p.flags=unsigned[k+o.flags];p.action=unsigned[k+o.action];p.parent=parent
      if(p.kind===2||p.kind===3){
        p.steer1=(p.flags>>16)*.001
        p.steer0=blend?p.steer:p.steer1
        p.flags&=65535
        if(p.kind===3){
          p.pitch1=(parent>>16)*.001
          p.bank1=(parent<<16>>16)*.001
          p.pitch0=blend?p.pitch:p.pitch1
          p.bank0=blend?p.bank:p.bank1
        }
      }
      p.x0=blend?p.x:x;p.y0=blend?p.y:y;p.z0=blend?p.z:z
      p.x1=x;p.y1=y;p.z1=z
      p.dx0=blend?p.dx:dx;p.dz0=blend?p.dz:dz
      p.dx1=dx;p.dz1=dz
      p.travel0=blend&&Math.abs(travel-p.travel)<10000?p.travel:travel
      p.travel1=travel;p.speed=signed[k+o.speed]
    }
    const old=rows
    rows=spare;spare=old
    visible.length=count
  }
  function present(t,rate){
    // Advance by display time, independent of the worker timer's phase.
    // An arriving snapshot can otherwise restart interpolation every frame.
    const elapsed=Math.max(0,t-last)*.06
    last=t
    time=rate>0?Math.min(end,Math.max(end-3*rate,time+elapsed*rate)):end
    const f=begin===end?1:Math.max(0,Math.min(1,(time-begin)/(end-begin)))
    for(const p of visible){
      p.x=p.x0+(p.x1-p.x0)*f;p.z=p.z0+(p.z1-p.z0)*f
      p.y=p.y0+(p.y1-p.y0)*f
      p.travel=p.travel0+(p.travel1-p.travel0)*f
      p.dx=p.dx0+(p.dx1-p.dx0)*f;p.dz=p.dz0+(p.dz1-p.dz0)*f
      if(p.kind===2||p.kind===3){
        p.steer=p.steer0+(p.steer1-p.steer0)*f
        if(p.kind===3){
          p.pitch=p.pitch0+(p.pitch1-p.pitch0)*f
          p.bank=p.bank0+(p.bank1-p.bank0)*f
        }
        const k=1e6/(Math.hypot(p.dx,p.dz)||1e6)
        p.dx*=k;p.dz*=k
      }
    }
  }
  return {visible,accept,present,get time(){return time}}
}

// The aircraft position, including the flying deck, is committed by
// the simulation. Tail cloth and the unpowered rotor are visual effects.
function screwDisplay(scene,elevation,patron){
  let machine,lastTime,lastY
  return (poses,seconds)=>{
    const screw=poses.find(p=>p.kind===14)
    if(!screw){
      if(machine)machine.frame.visible=false
      lastTime=undefined
      return
    }
    if(!machine){
      machine=aerialScrew()
      scene.add(machine.frame)
    }
    const {frame,card}=machine
    const [x,z]=world(screw.x*.001,screw.z*.001),y=screw.y*.001
    const heading=Math.atan2(screw.dx,-screw.dz)+angle
    const speed=screw.speed*.001,grounded=!(screw.flags&1)
    const altitude=grounded?0:Math.max(0,y-deckHeight-elevation(x,z))
    const dt=lastTime===undefined?0:Math.max(0,Math.min(.2,seconds-lastTime))
    const lift=dt>0?Math.max(-16,Math.min(16,(y-lastY)/dt)):0
    frame.visible=true
    frame.position.set(x,y,z)
    frame.rotation.set(grounded?0:-.003*speed,-heading,0,'YXZ')
    card.rotation.z=heading-angle
    machine.animate(dt,seconds,speed,lift,grounded,altitude)
    const aboard=poses.some(p=>p.kind===9&&p.parent===screw.id)
    if(aboard)patron.fly(frame.matrixWorld,false)
    lastTime=seconds
    lastY=y
  }
}

export function sharedStreet(scene,air,elevation,shadeActor,metadata){
  const actors=new Map(),walkers=[],cars=new Map()
  const figures=streetFigures(air,elevation,profile.crowdRadius,()=>walkers)
  const animals=animalDisplay(scene,air,elevation,shadeActor,metadata,figures)
  const {patron}=figures.pedestrians,eye=new Vector3()
  const screw=screwDisplay(scene,elevation,patron)
  const motors=motorTraffic(figures.pedestrians,elevation)
  const yard=stableDisplay(elevation)
  const service={fleet:[],cabs:{vehicle:{}},yard,seconds:0}
  const makes=new Map(journeys.map(j=>[j.spec.make,j]))
  makes.set(morris.make,{spec:morris,passengers:[]})
  const firstPrivate=metadata.garage[0]
  function vehicle(model,id){
    const name=metadata.vehicles[model]
    const team=teams.find(t=>t.make===name)
    if(team){
      const machine=horseTeam(team.kind,display,elevation,shadeActor)
      scene.add(machine.group)
      const cart={model,machine,release(){
        machine.group.removeFromParent()
        machine.dispose()
      }}
      cars.set(id,cart)
      return cart
    }
    const journey=makes.get(name)
    const motor=journey&&{spec:journey.spec,passengers:model>=firstPrivate?[]:journey.passengers}
    const kind=cabTypes[name]?name:undefined
    const cart={model,kind,motor,steer:0,driver:character(id,journey?.role??(kind?coachman:carrier)),body:null,
      frame:{rear:{},horse:{}}}
    yard.outfit(cart)
    const detach=display.hitch(cart)
    cart.release=()=>{
      detach()
      if(motor)motors.release(motor)
    }
    cars.set(id,cart)
    return cart
  }
  const display=vehicleDisplay(figures.batches,elevation,figures.pedestrians,motors,service)
  // The simulation viewer creates its street after daylight has already
  // traversed the static city. Bind the same terrain and skin transforms
  // to the crowd, coachwork and tack before their first colour pass.
  figures.attach(scene,display).traverse(shadeActor)
  motors.attach(scene,shadeActor)
  const active=[]
  let frame=0,district=[]
  function frameRows(poses,seconds,camera,firstPerson){
    frame++
    district=poses
    patron.hide()
    screw(poses,seconds)
    service.seconds=seconds
    yard.sample(poses)
    walkers.length=0
    for(const cart of active){
      if(cart.machine)cart.machine.group.visible=false
      else cart.body=null
    }
    active.length=0
    const ride=poses.find(p=>p.kind===9)?.parent
    for(const p of poses){
      if(p.kind!==1&&p.kind!==2&&p.kind!==3&&p.kind!==9)continue
      const [x,z]=world(p.x*.001,p.z*.001),y=p.y*.001
      const u=(C*p.dx-S*p.dz)*1e-6,v=(S*p.dx+C*p.dz)*1e-6
      if(firstPerson&&p.kind===9)continue
      if(p.kind===1||p.kind===9){
        if(p.parent){
          // The shared row follows the rider through boarding. A carriage
          // supplies the passenger's eye, a train supplies the aisle floor.
          const vehicle=poses.find(q=>q.id===p.parent)
          if(vehicle&&vehicle.kind!==14&&vehicle.kind!==3){
            const seated=vehicle.kind!==4
            const cab=cabTypes[metadata.vehicles[vehicle.flags]]
            eye.set(x,seated?y:y+1.61,z)
            patron.ride(eye,Math.atan2(u,v),false,seated,0,0,cab)
          }
          continue
        }
        let actor=actors.get(p.id)
        if(!actor){
          actor=character(p.id)
          actors.set(p.id,actor)
        }
        actor.seen=frame
        actor.x=x;actor.z=z;actor.y=y
        actor.pace=p.speed*.001
        actor.gait=actor.pace>0?1:0
        actor.step=p.travel*.001*Math.PI/.68
        actor.route=true
        actor.sin=u;actor.cos=v
        if(u||v)actor.heading=Math.atan2(u,v)
        else actor.heading??=0
        actor.distance=Math.hypot(x-camera.position.x,y+.94-camera.position.y,z-camera.position.z)
        walkers.push(actor)
      }else{
        let cart=cars.get(p.id)
        // A driver ID survives a change of vehicle. The low word of
        // flags names the actual rig, independently of fleet order.
        if(cart?.model!==p.flags){
          cart?.release()
          cart=vehicle(p.flags,p.id)
        }
        active.push(cart)
        cart.player=ride===p.id
        cart.driversEye=firstPerson&&cart.player
        cart.seen=frame
        if(cart.machine){
          const {group,setback}=cart.machine
          group.visible=true
          group.position.set(x+u*setback,y,z+v*setback)
          group.rotation.y=Math.atan2(-u,-v)
          cart.machine.update(p.travel*.001,-p.steer,p.speed*.001,cart.driversEye,cart.player)
          group.updateMatrixWorld(true)
          continue
        }
        const b=cart.body=cart.frame
        // The model's local +Y rotation is opposite a right turn.
        cart.steer=-p.steer
        cart.chassis=cart.motor&&cart.model>=firstPrivate&&p.action!==6?p:null
        cart.parked=cart.model>=firstPrivate&&!cart.player&&p.speed===0
        b.u=u;b.v=v
        const back=cart.motor?1.45-cart.motor.spec.wheelbase/2:0
        const front=2.9-back
        b.rear.x=x+u*back;b.rear.z=z+v*back
        b.horse.x=x+u*front;b.horse.z=z+v*front
        cart.backing=p.speed<0
        cart.pace=Math.abs(p.speed)*.001
        cart.odometer=p.travel*.001
        if(cart.duty)yard.team(cart,p)
      }
    }
    if(frame%60===0){
      for(const [id,a] of actors)if(a.seen<frame-60)actors.delete(id)
      for(const [id,c] of cars)if(c.seen<frame-60){
        c.release()
        cars.delete(id)
      }
    }
  }
  function draw(camera,seconds,dt,lamps,hidden,height,sounds){
    animals.frame(district,seconds,camera,height)
    return figures.animate(dt,camera,lamps,sounds,[],hidden,height,1,seconds,0)
  }
  return {frameRows,draw,setNearby:animals.setNearby}
}
