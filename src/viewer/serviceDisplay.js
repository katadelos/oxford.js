import {Kind,Entity,LockAction,Bits,Unit} from '../engine/simulation/protocol.js'
import * as T from 'three'
import {world,angle} from '../survey/southRoads.js'
import {locks} from '../survey/canalNavigation.js'
import {narrowboat} from '../water/narrowboat.js'
import {workingLock} from '../water/canalLocks.js'
import {crossings} from '../rail/crossings.js'
import {gates} from '../rail/gates.js'
import {services} from '../rail/network.js'
import {workers} from '../rail/workers.js'
import {carriageLight,contact} from '../rail/finish.js'
import {signals} from '../rail/signals.js'
import {movingSwitches} from '../rail/switchwork.js'
import {reliefLink,secondRoad} from '../rail/sidings.js'
import {yardWorking,mainZ,reliefZ} from '../rail/shunting.js'
import {rollingStock} from '../rail/stock.js'
import {bogieOffset,coachLength,locomotiveDimensions,motorDimensions} from '../rail/dimensions.js'

const colours=['#275848','#973e30','#324c66','#653839']

// The engine supplies round-trip mileage, direction, actual stop and speed.
// Project each body onto the chord between its bogies in the authored track.
// The coach order stays fixed when the driver changes ends.
function train(group,run,air,shadeActor,shadow,distant){
  const {kind,number,outTrip,backTrip}=run.service
  const {cars,engines}=rollingStock(kind,number,air.dusk,distant)
  const motor=kind==='motor',saloon=motorDimensions(number),tank=locomotiveDimensions(kind)
  const outward=outTrip.calls.at(-1).s-outTrip.calls[0].s
  const stock=new T.Group(),puffs=[],details=[],signs=[],facing=new T.Quaternion()
  const bodies=motor?cars:[...cars,...engines]
  const lights=distant?[]:bodies.map((body,i)=>carriageLight(body,motor?4:i===cars.length?3:i,air))
  for(const body of bodies){
    if(!distant)shadow(body.group,motor?saloon.length:body===engines[0]?tank.length:coachLength,motor?saloon.datum:0)
    stock.add(body.group)
  }
  stock.traverse(mesh=>{
    mesh.castShadow=false
    mesh.userData.rollingStock=true
    if(!mesh.isMesh)return
    mesh.userData.level=true
    if(mesh.railSteam)puffs.push(mesh)
    if(mesh.userData.levels)details.push(mesh)
    if(mesh.userData.sign)signs.push(mesh)
    if(!mesh.railBody&&!mesh.material.isMeshBasicMaterial)shadeActor(mesh)
  })
  group.add(stock)
  function align(body,road,s,pivot,datum=0){
    const p=road.sample(s-pivot),q=road.sample(s+pivot)
    const dx=q.x-p.x,dz=q.z-p.z
    body.rotation.set(-Math.atan2(q.y-p.y,Math.hypot(dx,dz)),Math.atan2(dx,dz),0,'YXZ')
    body.position.set((p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2)
    if(datum)body.translateZ(-datum)
  }
  function draw(row,dt,camera,range){
    const dir=Bits.trainReverse(row.flags)?-1:1
    const trip=dir>0?outTrip:backTrip,{road,calls}=trip
    const s=calls[0].s+dir*(row.travel/Unit.MM-(dir>0?0:outward))
    const stop=Bits.trainStopped(row.flags)?calls.find(call=>Math.abs(call.s-s)<.02):null
    for(const [i,car] of cars.entries()){
      const d=s+(motor?saloon.datum:(i+.5-cars.length/2)*coachLength)
      const pivot=motor?saloon.pivot:bogieOffset
      align(car.group,road,d,pivot,motor?saloon.datum:0)
      for(const [j,bogie] of car.bogies.entries()){
        const at=d+(j?pivot:-pivot)
        const a=road.sample(at-1),b=road.sample(at+1)
        bogie.rotation.y=Math.atan2(b.x-a.x,b.z-a.z)-car.group.rotation.y
        bogie.roll?.(at)
      }
      car.doors?.(stop?T.MathUtils.smoothstep(row.action,0,90):0,stop?.side??1)
      car.tailLamp?.(-dir)
    }
    const power=motor?s:s+dir*(cars.length*coachLength+tank.length)/2
    run.s=s
    run.power=power
    run.wait=row.action/Unit.HZ
    run.held=Bits.trainHeld(row.flags)
    run.leg=run.legs.findLast(leg=>leg.trip===trip&&(s-leg.stop.s)*dir>=-.02)
    for(const engine of engines){
      if(!motor)align(engine.group,road,power,tank.pivot)
      engine.update?.(engine.sign*power,engine.sign*dir*row.speed/Unit.MM,dt,engine.sign===dir)
    }
    stock.updateMatrixWorld(true)
    if(puffs.length){
      puffs[0].parent.getWorldQuaternion(facing).invert().multiply(camera.quaternion)
      for(const puff of puffs){
        puff.quaternion.copy(facing)
        puff.rotateZ(puff.railSteam.roll)
        puff.updateMatrixWorld(true)
      }
    }
    for(const sign of signs)sign.visible=range<135
    for(const mesh of details){
      const level=mesh.userData.levels.findLast(level=>level.range>=range)
      mesh.visible=!!level
      if(level)mesh.count=level.count
    }
  }
  // The precipitation pass shares one set of inverse body transforms
  // with the nearest train. Other trains keep their own material frames.
  function light(nearest){
    for(const update of lights)update(nearest)
    if(!nearest)return
    const frames=air.trainFrames.value
    for(let i=0;i<3;i++)frames[i].copy((cars[i]??cars[0]).group.matrixWorld).invert()
    if(motor)frames[1].elements[14]-=2*saloon.datum
    for(let i=0;i<2;i++)frames[3+i].copy((engines[i]??engines[0]).group.matrixWorld).invert()
  }
  return {stock,draw,light}
}

// Each retained object is a rendering resource. No timetable, traffic,
// interlock or chamber advances while processing a view sample.
export function railway(air){
  const scene=new T.Group(),gatePositions=new Map()
  const fleet=services.map(service=>({service,legs:[service.outTrip,service.backTrip].flatMap(trip=>
    trip.calls.slice(0,-1).map((stop,i)=>({stop,next:trip.calls[i+1],trip,dir:trip.dir})))}))
  const posts=signals(scene,fleet,air.dusk,gatePositions),points=movingSwitches(scene,fleet)
  return {scene,fleet,posts,points,gatePositions}
}

export function serviceDisplay(scene,air,shadeActor,catalog,canalSurface,rail){
  const {fleet,posts,points,gatePositions}=rail
  scene.add(...rail.scene.children)
  const actors=new Map(),shadow=contact()
  let crew,station
  function build(row){
    const group=new T.Group()
    scene.add(group)
    let draw
    if(row.kind===Kind.TRAIN){
      const run=fleet[catalog.trains.indexOf(row.id-Entity.TRAIN)]
      if(!run)throw Error('Unknown railway service '+row.id)
      let near,far,selected
      draw=(r,dt,camera)=>{
        const [x,z]=world(r.x/Unit.MM,r.z/Unit.MM),p=camera.position
        const range=Math.hypot(p.x-x,p.y-r.y/Unit.MM,p.z-z)
        const detailed=range<(near&&selected===near?100:75)
        const model=detailed?(near??=train(group,run,air,shadeActor,shadow,false)):
          (far??=train(group,run,air,shadeActor,shadow,true))
        if(selected!==model){
          if(selected)selected.stock.visible=false
          selected=model
          model.stock.visible=true
        }
        model.draw(r,dt,camera,Math.max(0,range-38))
        run.range=range
        run.model=detailed?model:null
      }
    }else if(row.kind===Kind.SHUNT){
      let yard
      function shade(root){
        root.traverse(mesh=>{if(mesh.isMesh&&!mesh.material.isMeshBasicMaterial)shadeActor(mesh)})
      }
      draw=(r,dt,camera)=>{
        const shed=Bits.shuntShed(r.flags),side=!!Bits.shuntSide(r.flags)
        if(shed)points.throwAt(...secondRoad[0].slice(0,2),side)
        else{
          station=r
          points.throwAt(...reliefLink[0].slice(0,2),side)
          points.throwAt(...reliefLink.at(-1).slice(0,2),side)
        }
        yard??=yardWorking(group,camera,shade,!shed)
        yard(r,dt)
      }
    }else if(row.kind===Kind.BOAT){
      const i=row.id-Entity.BOAT
      const boat=narrowboat(group,colours[i%4],i%3!==1,true)
      boat.castShadow=false
      shadeActor(boat)
      draw=r=>{
        const [x,z]=world(r.x/Unit.MM,r.z/Unit.MM)
        group.position.set(x,r.y/Unit.MM,z)
        group.rotation.y=-angle-Math.atan2(r.dz,r.dx)
        group.updateMatrixWorld(true)
      }
    }else if(row.kind===Kind.LOCK){
      const name=catalog.locks[row.id-Entity.LOCK],site=locks.find(lock=>lock.name===name)
      if(!site)throw Error('Unknown canal lock '+name)
      const lock={site,gates:[0,0],paddles:[0,0]}
      const apply=workingLock(group,lock,canalSurface)
      group.traverse(mesh=>{if(mesh.isMesh&&mesh.material!==canalSurface)shadeActor(mesh)})
      draw=r=>{
        lock.water=r.y/Unit.MM
        const t=r.travel/Unit.DIRECTION
        for(let i=0;i<2;i++){
          const open=i?Bits.gateLower(r.flags):Bits.gateUpper(r.flags)
          const turn=r.action===(i?LockAction.LOWER:LockAction.UPPER)?t:0
          lock.gates[i]=open?1-turn:turn
          lock.paddles[i]=r.action===(i?LockAction.EMPTY:LockAction.FILL)?Math.min(1,t/.08,(1-t)/.08):0
        }
        apply()
      }
    }else{
      const name=catalog.gates[row.id-Entity.GATE]
      const source=crossings.find(site=>site.id===name)
      if(!source)throw Error('Unknown crossing '+name)
      const leaf={...source},apply=gates(group,[leaf],air.dusk)
      group.traverse(mesh=>{if(mesh.isMesh&&!mesh.material.isMeshBasicMaterial)shadeActor(mesh)})
      draw=(r,dt,camera)=>{
        leaf.amount=r.action/Unit.GATE_SWING
        gatePositions.set(name,leaf.amount)
        apply(camera,true)
      }
    }
    const actor={group,draw}
    actors.set(row.id,actor)
    return actor
  }

  let stamp
  function frame(rows,seconds,camera,sounds){
    const dt=stamp===undefined?0:T.MathUtils.clamp(seconds-stamp,0,.1)
    stamp=seconds
    station=null
    gatePositions.clear()
    for(const run of fleet)run.leg=null
    for(const {group} of actors.values())group.visible=false
    for(const row of rows){
      if(row.kind!==Kind.SHUNT&&(row.kind<Kind.TRAIN||row.kind>Kind.GATE))continue
      const actor=actors.get(row.id)??build(row)
      actor.group.visible=true
      actor.draw(row,dt,camera)
      if(row.kind===Kind.TRAIN||row.kind===Kind.SHUNT)
        sounds?.rail(row,...world(row.x/Unit.MM,row.z/Unit.MM))
    }
    let nearest
    for(const run of fleet)if(run.leg&&run.model&&(!nearest||run.range<nearest.range))nearest=run
    for(const run of fleet)if(run.leg)run.model?.light(run===nearest)
    if(!nearest){
      air.railLamps=null
      for(const frame of air.trainFrames.value)frame.makeTranslation(0,0,100000)
    }
    points.update(camera,dt)
    posts(camera,dt,station&&{speed:-station.speed,z:station.travel/Unit.MM,diverging:Bits.shuntSide(station.flags)})
    if(station)crew??=workers(scene,mainZ,reliefZ,shadeActor)
    crew?.(camera,seconds,station)
  }
  return {frame}
}
