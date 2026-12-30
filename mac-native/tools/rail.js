import {Group,Vector3,MathUtils} from 'three'
import {yardWorking,yardWagon} from '../../src/rail/shunting.js'
import {branchTank} from '../../src/rail/branchTank.js'
import {engine} from '../../src/rail/engine.js'
import {wagonRadius} from '../../src/rail/goods.js'
import {bays} from '../../src/rail/coachLayout.js'
import {driverRadius} from '../../src/rail/dimensions.js'
import {rollingStock} from '../../src/rail/stock.js'
import {timetable} from '../../src/rail/timetable.js'
import {gates} from '../../src/rail/gates.js'
import {crossings} from '../../src/rail/crossings.js'
import {railPlan} from './railPlan.js'

const dusk={value:0},tau=Math.PI*2
const halfTurn=t=>1-Math.abs(1-2*t)

// Pull out only the moving parts. Keep the hinge or crank itself so
// subsequent poses are still made by the web vehicle's own linkage.
function motion(actors,name,group,run,frames){
  const rest=new Map(),parts=new Group()
  run(0)
  group.updateMatrixWorld(true)
  group.traverse(o=>{if(o.isGroup)rest.set(o,o.matrix.clone())})
  for(const t of [.2,.8]){
    run(t)
    group.updateMatrixWorld(true)
    for(const [o,matrix] of rest){
      if(o.matrix.equals(matrix)||!o.parent||!group.getObjectById(o.id))continue
      const frame=new Group()
      frame.matrixAutoUpdate=false
      frame.matrix.copy(o.parent.matrixWorld)
      frame.add(o)
      parts.add(frame)
    }
  }
  for(let i=0;i<frames;i++){
    run(i/frames)
    actors.pose(name,parts)
  }
}

function working(actors,{kind,number},distant){
  const {cars,engines}=rollingStock(kind,number,dusk,distant)
  const motor=kind==='motor',stock=motor?cars:[...cars,...engines]
  stock.forEach(({group},i)=>{
    const name='rail-'+number+'-'+i,car=cars[i]
    const saloon=car?.saloon
    const lights=new Float32Array(12)
    lights.fill(100,0,8)
    lights.set(saloon?.lights??bays)
    lights.set([saloon?.datum??0,saloon?.half??7.925,car?0:1,saloon?1:0],8)
    actors.coach(name,lights)
    if(distant)return actors.pose(name+'-far',group)
    if(car){
      motion(actors,name+'-doors',group,t=>{
        const side=t>.5?-1:1
        car.doors(halfTurn(t*2%1),side)
      },12)
      car.lavatories.forEach((turn,j)=>motion(actors,name+'-wash'+j,group,t=>turn(halfTurn(t)),6))
      for(const j of [0,1])if(motor||i===(j?cars.length-1:0))
        motion(actors,name+'-end'+j,group,t=>car.endDoor(halfTurn(t),j?1:-1),6)
    }else motion(actors,name+'-gate',group,t=>engines[0].gate(halfTurn(t)),6)
    if(!car||motor){
      const engine=engines.at(-1),radius=driverRadius(kind)
      motion(actors,name+'-rod',group,t=>engine.update(t*tau*radius,0,0,true),12)
    }
    actors.pose(name,group)
  })
}

// The station pilot drops wagons, runs around and couples up again. Bake
// each vehicle's path through the points, retaining rail-head pitch and
// unwrapped wheel travel for interpolation at the display refresh rate.
function yard(actors,station){
  const yard=yardWorking(new Group(),{position:new Vector3()},null,()=>{},()=>0,station,()=>true)
  const {period,bodies}=yard,count=Math.ceil(5*period)
  const parts=bodies.map((body,i)=>{
    const name='rail-yard'+(station?'1474':'2163')+'-'+i
    const radius=i?wagonRadius:driverRadius(station?'local':'prairie')
    const lights=new Float32Array(12)
    lights.fill(100,0,8)
    lights.set([0,body.length/2,1,0],8)
    actors.coach(name,lights)
    if(i){
      const {group,axles,chain}=yardWagon(body,()=>{},i)
      motion(actors,name+'-rod',group,t=>{for(const axle of axles)axle.rotation.z=t*tau},12)
      motion(actors,name+'-hook',group,t=>chain(halfTurn(t)),6)
      actors.pose(name,group)
    }else{
      const loco=station?branchTank('1474',false):engine('2163')
      motion(actors,name+'-rod',loco.group,t=>loco.update(t*tau*radius,0,0,true),12)
      actors.pose(name,loco.group)
    }
    return {name,radius,length:body.length}
  })
  const samples=new Float32Array(count*bodies.length*7)
  for(let j=0;j<count;j++){
    const state=yard.step(j?period/count:0,null,0)
    const lift=MathUtils.smoothstep(state.elapsed,2.49,3.56)
    for(const [i,p] of bodies.entries()){
      const hook=i===5?(state.task==='split'?1-lift:0):
        i===1?(state.task==='leave'?1-lift:state.task==='pick'?lift:Number(state.loaded)):1
      samples.set([p.x,p.y,p.z,p.yaw,p.pitch,p.s,hook],(j*bodies.length+i)*7)
    }
  }
  return {record:{period,count,parts},samples}
}

export async function rail(actors,write){
  await write('railway.json',JSON.stringify(railPlan()))
  const yards=[yard(actors,true),yard(actors,false)]
  await write('yard.json',JSON.stringify(yards.map(y=>y.record)))
  for(const y of yards)await write('yard.bin',y.samples)
  for(const service of timetable){
    working(actors,service,false)
    working(actors,service,true)
  }
  for(const p of crossings)if(!p.foot){
    const scene=new Group(),draw=gates(scene,[p],dusk)
    const camera={position:new Vector3(p.x,p.head,p.z)}
    for(let i=0;i<8;i++){
      p.amount=halfTurn(i/8)
      draw(camera,true)
      const frame=scene.children[0].clone()
      frame.position.set(0,0,0)
      frame.rotation.set(0,0,0)
      actors.pose('gate-'+p.id,frame)
    }
    p.amount=0
  }
}
