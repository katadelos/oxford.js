import {Kind,Entity,LockAction,Bits,Unit} from '../engine/simulation/protocol.js'
import * as T from 'three'
import {world,angle} from '../survey/southRoads.js'
import {locks} from '../survey/canalNavigation.js'
import {narrowboat} from '../water/narrowboat.js'
import {workingLock} from '../water/canalLocks.js'
import {crossings} from '../rail/crossings.js'
import {gates} from '../rail/gates.js'
import {services} from '../rail/network.js'
import {yardWorking} from '../rail/shunting.js'
import {rollingStock} from '../rail/stock.js'
import {bogieOffset,coachLength,locomotiveDimensions,motorDimensions} from '../rail/dimensions.js'

const colours=['#275848','#973e30','#324c66','#653839']

// The engine supplies round-trip mileage, direction, actual stop and speed.
// Project each body onto the chord between its bogies in the authored track.
// The coach order stays fixed when the driver changes ends.
function train(group,service,dusk,shadeActor,distant){
  const {kind,number,outTrip,backTrip}=service
  const {cars,engines}=rollingStock(kind,number,dusk,distant)
  const motor=kind==='motor',saloon=motorDimensions(number),tank=locomotiveDimensions(kind)
  const outward=outTrip.calls.at(-1).s-outTrip.calls[0].s
  const stock=new T.Group(),puffs=[],details=[],signs=[],facing=new T.Quaternion()
  for(const part of motor?cars:[...cars,...engines])stock.add(part.group)
  stock.traverse(mesh=>{
    mesh.castShadow=false
    mesh.userData.rollingStock=true
    if(!mesh.isMesh)return
    mesh.userData.level=true
    if(mesh.railSteam)puffs.push(mesh)
    if(mesh.userData.levels)details.push(mesh)
    if(mesh.userData.sign)signs.push(mesh)
    if(!mesh.material.isMeshBasicMaterial)shadeActor(mesh)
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
    const {road,calls}=dir>0?outTrip:backTrip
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
  return {stock,draw}
}

// Each retained object is a rendering resource. No timetable, traffic,
// interlock or chamber advances while processing a view sample.
export function serviceDisplay(scene,air,shadeActor,catalog,canalSurface){
  const actors=new Map()
  function build(row){
    const group=new T.Group()
    scene.add(group)
    let draw
    if(row.kind===Kind.TRAIN){
      const index=catalog.trains.indexOf(row.id-Entity.TRAIN),service=services[index]
      if(!service)throw Error('Unknown railway service '+row.id)
      let near,far,selected
      draw=(r,dt,camera)=>{
        const [x,z]=world(r.x/Unit.MM,r.z/Unit.MM),p=camera.position
        const range=Math.hypot(p.x-x,p.y-r.y/Unit.MM,p.z-z)
        const detailed=range<(near&&selected===near?100:75)
        const model=detailed?(near??=train(group,service,air.dusk,shadeActor,false)):
          (far??=train(group,service,air.dusk,shadeActor,true))
        if(selected!==model){
          if(selected)selected.stock.visible=false
          selected=model
          model.stock.visible=true
        }
        model.draw(r,dt,camera,Math.max(0,range-38))
      }
    }else if(row.kind===Kind.SHUNT){
      let yard
      function shade(root){
        root.traverse(mesh=>{if(mesh.isMesh&&!mesh.material.isMeshBasicMaterial)shadeActor(mesh)})
      }
      draw=(r,dt,camera)=>{
        yard??=yardWorking(group,camera,shade,!Bits.shuntShed(r.flags))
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
        apply(camera,true)
      }
    }
    const actor={group,draw}
    actors.set(row.id,actor)
    return actor
  }

  let stamp
  function frame(rows,seconds,camera){
    const dt=stamp===undefined?0:T.MathUtils.clamp(seconds-stamp,0,.1)
    stamp=seconds
    for(const {group} of actors.values())group.visible=false
    for(const row of rows){
      if(row.kind!==Kind.SHUNT&&(row.kind<Kind.TRAIN||row.kind>Kind.GATE))continue
      const actor=actors.get(row.id)??build(row)
      actor.group.visible=true
      actor.draw(row,dt,camera)
    }
  }
  return {frame}
}
