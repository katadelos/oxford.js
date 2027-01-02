import {Bits,Entity,Kind,VehicleAction} from '../engine/simulation/protocol.js'
import {Group,Vector3} from 'three'
import {carryCrate,seated,seatHeight,stepLength,townClips} from '../activity/people/rig.js'
import {beerLever,beerPivots} from '../activity/beerEngine.js'
import {runBreweries} from '../activity/breweryMachinery.js'
import {cooperSteam} from '../activity/cooperSteam.js'
import {pullAngle} from '../activity/people/pumpStroke.js'
import {streetFigures} from './streetFigures.js'
import {cabTypes,isPair,rearAxle} from '../activity/cabSeats.js'
import {stationHorse} from '../activity/cabs.js'
import {animalDisplay} from './animalDisplay.js'
import {aerialScrew,deckHeight} from '../activity/aerialScrew.js'
import {vehicleDisplay} from '../activity/traffic.js'
import {stableDisplay} from './stableDisplay.js'
import {motorTraffic} from '../activity/motorTraffic.js'
import {motorCentre} from '../activity/motorSeats.js'
import {journeys} from '../activity/motorRoutes.js'
import {morris} from '../activity/bullnose.js'
import {horseTeam,teams,alignTeam} from './horseTeam.js'
import {character,coachman,carrier} from '../activity/people/palette.js'
import {world,C,S,angle} from '../survey/southRoads.js'
import {waterSurvey} from '../water/acoustics.js'

// The aircraft position, including the flying deck, is committed by
// the simulation. Tail cloth and the unpowered rotor are visual effects.
function screwDisplay(scene,elevation,patron){
  let machine,lastTime,lastY
  return (poses,seconds,firstPerson)=>{
    const screw=poses.find(p=>p.kind===Kind.AIRCRAFT)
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
    const heading=Math.PI-screw.heading+angle
    const speed=screw.speed*.001,grounded=!Bits.airborne(screw.flags)
    const altitude=grounded?0:Math.max(0,y-deckHeight-elevation(x,z))
    const dt=lastTime===undefined?0:Math.max(0,Math.min(.2,seconds-lastTime))
    const lift=dt>0?Math.max(-16,Math.min(16,(y-lastY)/dt)):0
    frame.visible=true
    frame.position.set(x,y,z)
    frame.rotation.set(grounded?0:-.003*speed,-heading,0,'YXZ')
    card.rotation.z=heading-angle
    const spin=machine.animate(dt,seconds,speed,lift,grounded,altitude)
    const aboard=poses.some(p=>p.kind===Kind.PLAYER&&p.parent===screw.id)
    if(aboard)patron.fly(frame.matrixWorld,firstPerson)
    lastTime=seconds
    lastY=y
    return {spin,phase:machine.phase,source:frame.position,travel:aboard?speed:0,pilot:aboard}
  }
}

// Rig the cast while the renderer builds the street. The moving groups
// stay outside the fixed lighting traversal, including when it finishes first.
export function sharedStreet(scene,air,elevation,metadata,rig){
  const cast=new Group()
  let pending=[],shadeActor=mesh=>pending.push(mesh)
  const shade=mesh=>shadeActor(mesh)
  rig.water(waterSurvey())
  const actors=new Map(),walkers=[],cars=new Map()
  const figures=streetFigures(air,elevation,()=>walkers)
  const animals=animalDisplay(cast,air,elevation,shade,metadata,figures,rig)
  const {patron}=figures.pedestrians,eye=new Vector3()
  const screw=screwDisplay(scene,elevation,patron)
  const pans=cooperSteam(cast),breweries=runBreweries(cast,shade)
  const motors=motorTraffic(figures.pedestrians,elevation,rig)
  const yard=stableDisplay(elevation,rig)
  const service={fleet:[],yard,seconds:0,rig}
  const makes=new Map(journeys.map(j=>[j.spec.make,j]))
  makes.set(morris.make,{spec:morris,passengers:[]})
  const origin=world(0,0)
  // Every cab needs a rear axle. Station horses bring their own poses and
  // hoof sounds through the yard, changeover and journey.
  metadata.vehicles.forEach((make,model)=>{
    const kind=teams.find(t=>t.make===make)?.kind??make
    const spec=makes.get(make)?.spec
    if(spec)rig.axle(model,motorCentre-spec.wheelbase/2,spec.track,spec.wheelbase)
    else rig.horses(model,stationHorse(model)?0:isPair(kind)?2:1,kind==='dray'?-1.26:rearAxle(kind),kind==='dray')
  })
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
    if(name==='coal-cart'||name==='goods-cart')cart.consignment=name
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
  figures.attach(cast,display).traverse(shade)
  motors.attach(cast,shade)
  function attach(light){
    shadeActor=light
    for(const mesh of pending)light(mesh)
    pending=null
    scene.add(...cast.children)
  }
  const active=[],levers=new Map()
  let frame=0,district=[]
  function frameRows(poses,seconds,camera,firstPerson){
    frame++
    rig.skids(air.skids.value,camera.position,origin,C,S)
    district=poses
    patron.hide()
    breweries(seconds)
    const flight=screw(poses,seconds,firstPerson)
    service.seconds=seconds
    yard.sample(poses)
    walkers.length=0
    for(const cart of active){
      if(cart.machine)cart.machine.group.visible=false
      else cart.body=null
    }
    active.length=0
    for(const lever of levers.values())lever.visible=false
    pans.mist.visible=false
    const ride=poses.find(p=>p.kind===Kind.PLAYER)?.parent
    for(const p of poses){
      if(p.kind===Kind.BEER_ENGINE){
        const i=p.flags
        // Two houses can use the same pattern of handle.
        let lever=levers.get(p.id)
        if(!lever){
          lever=beerLever(i)
          levers.set(p.id,lever)
          scene.add(lever)
          // Receive the roof's shadow like the fixed grips alongside it.
          lever.receiveShadow=true
          lever.userData.dray=true
          shadeActor(lever)
        }
        const [x,z]=world(p.x*.001,p.z*.001),a=p.heading-angle
        const [u,h,v]=beerPivots[i],s=Math.sin(a),c=Math.cos(a)
        lever.visible=true
        lever.position.set(x+c*u+s*v,p.y*.001+h,z-s*u+c*v)
        lever.rotation.set(-pullAngle(i,p.action/65536),a,0,'YXZ')
        lever.updateMatrixWorld(true)
        continue
      }
      if(p.kind!==Kind.RESIDENT&&p.kind!==Kind.TOWNSPERSON&&p.kind!==Kind.CARRIAGE&&p.kind!==Kind.MOTOR&&p.kind!==Kind.PLAYER)continue
      const [x,z]=world(p.x*.001,p.z*.001),y=p.y*.001
      const u=(C*p.dx-S*p.dz)*1e-6,v=(S*p.dx+C*p.dz)*1e-6
      if(firstPerson&&p.kind===Kind.PLAYER)continue
      if(p.kind===Kind.RESIDENT||p.kind===Kind.TOWNSPERSON||p.kind===Kind.PLAYER){
        if(p.parent&&p.kind===Kind.PLAYER){
          // The shared row follows the rider through boarding. A carriage
          // supplies the passenger's eye, a train supplies the aisle floor.
          const vehicle=poses.find(q=>q.id===p.parent)
          if(vehicle&&vehicle.kind!==Kind.AIRCRAFT&&vehicle.kind!==Kind.MOTOR){
            const stairs=vehicle.kind===Kind.TRAM&&
              (p.action===VehicleAction.BOARDING||p.action===VehicleAction.ALIGHTING)
            const seated=vehicle.kind!==Kind.TRAIN&&!stairs
            const cab=cabTypes[metadata.vehicles[vehicle.flags]]
            const heading=p.heading-angle
            patron.ride(eye.set(x,stairs?y-1.65:y,z),heading,seated?rig.passenger(heading,cab?.facing??0,vehicle):null,stairs)
          }
          continue
        }
        const prop=p.kind===Kind.PLAYER?0:Bits.prop(p.flags)
        const parcel=p.kind===Kind.RESIDENT&&!p.parent&&prop===3
        let actor=actors.get(p.id)
        // Residents keep their IDs at work and in the pub. Put down
        // tools and drinks when they rejoin the street.
        if(!actor||actor.kind!==p.kind||actor.style!==p.style||actor.parent!==p.parent||actor.parcel!==parcel){
          actor={id:p.id,kind:p.kind,parent:p.parent,parcel,style:p.style,lady:p.lady,scale:p.scale,build:p.build,
            seed:Math.imul(p.style+1,0x9e3779b1)>>>0,phase:p.id%997*2.39}
          actors.set(p.id,actor)
        }
        actor.seen=frame
        actor.travel=p.travel*.001
        actor.clip=p.clip;actor.cycle=p.phase;actor.weight=p.weight;actor.gaze=p.gaze
        if(parcel){
          // Keep both hands under the order even in a queue. Only the
          // distance covered advances the gait, including round corners.
          actor.clip=carryCrate
          actor.cycle=actor.travel/(2*stepLength[carryCrate]*actor.scale)
          actor.weight=1
          actor.townItem=28
        }else if(p.kind===Kind.TOWNSPERSON){
          const task=p.action&255
          if(task===29)pans.stir(camera,seconds,x,y,z,u,v)
          const id=p.id-Entity.TOWNSPERSON,fitted=id>=200&&id<289
          actor.sit=+(task>=16&&task<=18||task===30||task===39)
          // Fitted seats, counters and works equipment. Keep the
          // same stature on the way in and through the handover.
          actor.scale=fitted?1:p.scale
          actor.build=fitted?1:p.build
          actor.rest=townClips[task]
          actor.restCycle=(p.action>>>16)/65536
          actor.townItem=(p.action>>>8)&255
          if(task===34)actor.restCycle=1-actor.restCycle
          if(task===41&&actor.townItem===32)actor.restCycle=65535/65536-actor.restCycle
          actor.talking=task===1||task===2||task===5||task===7||task===8||task===17||task===22
          // Residual turning weight must not move the glass away from the
          // pump. Only the carrying action blends in a walking cycle.
          if(task>=16&&task!==26)actor.weight=0
          if(task===16||task===19)actor.gaze=0
        }
        actor.companion=p.kind===Kind.RESIDENT&&!parcel?Bits.companion(p.flags):0
        actor.casework=prop===1
        actor.umbrella=prop===2
        actor.x=x;actor.z=z;actor.y=y
        actor.pace=p.speed*.001
        actor.turning=!parcel&&p.stride===0;actor.continuous=p.continuous
        actor.facing=actor.heading=p.heading-angle
        actor.sin=u;actor.cos=v
        if(p.parent){
          const vehicle=poses.find(q=>q.id===p.parent)
          if(!vehicle)continue
          const facing=cabTypes[metadata.vehicles[vehicle.flags]].facing??0
          const offset=rig.passenger(actor.heading,facing,vehicle)
          actor.heading=actor.facing=actor.heading+facing
          actor.sin=Math.sin(actor.heading);actor.cos=Math.cos(actor.heading)
          actor.x+=offset[0];actor.y+=offset[1];actor.z+=offset[2]
          actor.sit=1;actor.rest=seated;actor.pace=actor.weight=actor.gaze=0
          actor.umbrella=actor.casework=false
        }
        // The seat fixes the hips. Shorter coats still sit on the cushion.
        if(actor.sit)actor.y+=(1-actor.scale)*(p.parent?seatHeight:.467)
        actor.distance=Math.hypot(actor.x-camera.position.x,actor.y+.94-camera.position.y,actor.z-camera.position.z)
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
          cart.machine.update(p,x,z,u,v,cart.driversEye,cart.player)
          group.updateMatrixWorld(true)
          continue
        }
        const b=cart.body=cart.frame
        cart.backing=p.speed<0
        cart.pace=Math.abs(p.speed)*.001
        cart.odometer=p.travel*.001
        if(cart.consignment)cart.load=p.action
        if(cart.duty)yard.team(cart,p)
        if(!cart.motor){
          alignTeam(cart,x,z,u,v,p,rig)
          continue
        }
        cart.motion=p
        cart.steer=-p.steer
        cart.chassis=cart.model>=firstPrivate&&p.action!==VehicleAction.CHAUFFEUR?p:null
        cart.parked=cart.model>=firstPrivate&&!cart.player&&p.speed===0
        b.u=u;b.v=v
        const half=cart.motor.spec.wheelbase/2
        b.rear.x=x+u*(motorCentre-half);b.rear.z=z+v*(motorCentre-half)
        b.horse.x=x+u*(motorCentre+half);b.horse.z=z+v*(motorCentre+half)
      }
    }
    if(frame%60===0){
      for(const [id,a] of actors)if(a.seen<frame-60)actors.delete(id)
      for(const [id,c] of cars)if(c.seen<frame-60){
        c.release()
        cars.delete(id)
      }
    }
    return flight
  }
  function draw(camera,seconds,lamps,hidden,height,sounds){
    animals.frame(district,seconds,camera,height)
    return figures.animate(camera,lamps,sounds,hidden,height,seconds)
  }
  return {attach,frameRows,draw,setNearby:animals.setNearby}
}
