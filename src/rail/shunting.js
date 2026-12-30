import {Bits,Unit} from '../engine/simulation/protocol.js'
import {Group,Quaternion,MathUtils} from 'three'
import {angle,world} from '../survey/southRoads.js'
import {railHead,railLevel} from './line.js'
import {oxfordAxis,yardPoint,shuntLead,reliefLink,shedLead,secondRoad} from './sidings.js'
import {road} from './turnoutPlan.js'
import {locomotiveDimensions} from './dimensions.js'
import {engine,part} from './engine.js'
import {branchTank} from './branchTank.js'
import {wagon,wagonAxle,wagonLength,wagonRadius,axleOffset} from './goods.js'
import {metalwork} from './metalwork.js'

const turnout=road(reliefLink),shed=road(shedLead),loop=road(secondRoad)
const start=shuntLead[0],excess=turnout.length+start,branch=shed.project(secondRoad[0])
export const mainZ=117.5,reliefZ=10.2
const tank=locomotiveDimensions('local'),prairie=locomotiveDimensions('prairie')
const cut=[0,4,3,1],rear=[2,5,6]
const home=mainZ-tank.length/2-cut.reduce((sum,i)=>sum+wagonLength(i),0)
const siding=reliefZ+excess-tank.length/2
const yaw=oxfordAxis-angle
const view=(name,x,z,a,tilt)=>[name,...world(...yardPoint(x,z)),a-MathUtils.radToDeg(yaw),1.65,tilt]
export const yardViews=[
  view('Oxford shunting',-8.07,122.1,60,-7),
  view('Oxford points',-8.17,-17.3,7,-11),
  ['Cripley engine shed',...world(-614.2,-165),-49,1.65,2],
  ['Cripley turntable',...world(-708,-257),-69,1.65,-6],
  ['Becket Street goods yard',...world(-465.2,341),32,1.65,7]
]

// Horizontal chainage increases southward on both routes. Retain the
// extra length of the diagonal all the way to the far buffer faces.
function platform(s,diverging){
  if(diverging&&s>start){
    if(s<excess)return turnout.at(s-start)
    return [...yardPoint(-1.85,s-excess),railLevel]
  }
  return [...yardPoint(1.85,s),railLevel]
}
function depot(s,diverging){
  return diverging&&s>branch?loop.at(s-branch):shed.at(s)
}

// Shunting orders are illustrative. Each row begins with a stop. Change
// the road only with the last wagon north of the switch. Slow to take up
// the last few feet of slack before the shunter reaches for the chain.
function duty(from,orders){
  let period=0
  const legs=orders.map(([end,wait,limit,diverging,loaded,task])=>{
    const length=Math.abs(end-from),dir=Math.sign(end-from)
    const v=Math.min(limit,Math.sqrt(length*.46)),ramp=v/.46
    const duration=length/v+ramp
    const leg={from,end,dir,wait,v,ramp,duration,diverging,loaded,task,at:period}
    period+=wait+duration
    from=end
    return leg
  })
  function at(time){
    const t=time%period,leg=legs.findLast(p=>p.at<=t)
    const {from,end,dir,wait,v,ramp,duration,at}=leg
    const elapsed=t-at,run=Math.max(0,elapsed-wait),left=duration-run
    const speed=v*Math.min(1,run/ramp,left/ramp)
    const s=run<ramp?from+dir*speed*run/2:left<ramp?end-dir*speed*left/2:from+dir*v*(run-ramp/2)
    return {s}
  }
  return Object.assign(at,{period,legs})
}
const pilot=duty(home,[
  [-84,8,3.85,false,true,'split'],[siding,6,3.13,true,true],
  [-84,8,3.7,true,false,'leave'],[55,5.5,4.27,false,false],
  [-84,9,4.27,false,false],[siding,5.8,2.96,true,false],
  [-84,8,3.61,true,true,'pick'],[home,6.3,3.37,false,true]
])
// Run from the shed to the headshunt, back into the adjoining road,
// then draw the pair of wagons out and propel them into the yard.
const yardEnd=shed.length-62,loopEnd=branch+loop.length-69
const transfer=duty(yardEnd,[
  [branch-43,14,4.95,false,true],[loopEnd,8,4.03,true,true],
  [branch-43,16,4.39,true,true],[yardEnd,9,4.52,false,true]
])

// The city bake evaluates these plans once, including both switch roads.
export const yardOrders=[{duty:pilot,path:platform},{duty:transfer,path:depot}]

function car(type,offset){
  return {type,offset,length:wagonLength(type),pivot:axleOffset(type)}
}
function rake(types,from){
  return types.map(i=>{
    const item=car(i,from+wagonLength(i)/2)
    from+=item.length
    return item
  })
}
function locate(body,path,s,diverging){
  const [a,b,h]=path(s-body.pivot,diverging),[u,v,H]=path(s+body.pivot,diverging)
  const [x,z]=world((a+u)/2,(b+v)/2)
  const yaw=Math.atan2(a-u,b-v)-angle
  body.x=x;body.y=(h+H)/2+railHead;body.z=z
  body.pitch=Math.atan2(H-h,Math.hypot(a-u,b-v))
  body.yaw=yaw
  body.s=s
}

// The leading drawhook owns the loose coupling. In the six-foot the
// shunter lifts the free end off the other hook with his pole. Once the
// cut has moved, all three links hang back against their own headstock.
function drawchain(parent,length){
  const links=[]
  for(let i=0;i<3;i++){
    const link=new Group(),m=metalwork(link)
    const points=[]
    for(const k of [1,-1])for(let j=-3;j<=3;j++){
      const a=j*Math.PI/6
      points.push([k*.048*Math.sin(a),k*(.052+.048*Math.cos(a)),0])
    }
    m.pipe(points,.0122,'#49403a',true)
    m.finish()
    parent.add(link)
    links.push(link)
  }
  let previous
  return amount=>{
    if(previous===amount)return
    previous=amount
    let z=length/2-.241,y=.994
    for(const [i,link] of links.entries()){
      const a=amount*(Math.PI/2+(i-1)*.314)
      const dz=.166*Math.sin(a),dy=-.166*Math.cos(a)
      link.position.set(0,y+dy/2,z+dz/2)
      link.rotation.set(-a,i%2?Math.PI/2:0,0,'XYZ')
      z+=dz;y+=dy
    }
  }
}

function model(body,shadow,i){
  const group=new Group(),axles=[]
  shadow(group,body.length)
  // The wagon builder works in X with a formation datum. The vehicle
  // frames face north in Z and run at rail-head level, like the tank.
  const chassis=new Group()
  chassis.position.y=-railHead
  chassis.rotation.y=Math.PI/2
  group.add(chassis)
  part(chassis,f=>wagon(f,body.type,i,true))
  for(const k of [-1,1]){
    const axle=part(chassis,f=>wagonAxle(f,0,0))
    axle.position.set(k*body.pivot,railHead+wagonRadius,0)
    axles.push(axle)
  }
  return {group,axles,chain:drawchain(group,body.length)}
}

export function yardWorking(scene,camera,shadow,station){
  const group=new Group(),power={...(station?tank:prairie)}
  const moving=rake(station?cut:[3,0],power.length/2)
  const standing=station?rake(rear,mainZ):[]
  const bodies=[power,...moving,...standing],path=station?platform:depot
  const plume=[],batches=[],facing=new Quaternion()
  let loco
  group.visible=false
  scene.add(group)
  for(const car of standing)locate(car,path,car.offset,false)
  function assemble(){
    // The plate numbers and assignment of these engines are conjectural.
    loco=station?branchTank('1474',false):engine('2163')
    shadow(loco.group,power.length)
    for(const [i,body] of bodies.entries()){
      body.model=i?model(body,shadow,i):loco
      group.add(body.model.group)
    }
    group.traverse(m=>{
      m.castShadow=false
      m.userData.rollingStock=true
      if(m.isMesh)m.userData.level=true
      if(m.railSteam)plume.push(m)
      if(m.userData.levels||m.userData.maxRange)batches.push(m)
    })
  }
  // Road, chainage, coupling and dwell come from the shared service.
  // Articulate each wagon from its axle offsets, including a detached cut.
  return (row,dt)=>{
    const s=row.travel/Unit.MM,diverging=!!Bits.shuntSide(row.flags),loaded=!!Bits.shuntLoaded(row.flags)
    const task=['','split','pick','leave'][Bits.shuntTask(row.flags)]
    locate(power,path,s,diverging)
    for(const car of moving)locate(car,path,(loaded?s:siding)+car.offset,!loaded||diverging)
    const eye=camera.position
    let range=Infinity
    for(const body of bodies)range=Math.min(range,Math.hypot(eye.x-body.x,eye.z-body.z,eye.y-body.y))
    group.visible=range<740
    if(!group.visible)return
    if(!loco)assemble()
    const lift=MathUtils.smoothstep(row.action/Unit.HZ,2.49,3.56)
    for(const p of bodies){
      const {group,axles,chain}=p.model
      group.position.set(p.x,p.y,p.z)
      group.rotation.set(p.pitch,p.yaw,0,'YXZ')
      if(p===power)continue
      for(const axle of axles)axle.rotation.z=-p.s/wagonRadius
      if(p===standing[0])chain(task==='split'?1-lift:0)
      else if(p===moving[0])chain(task==='leave'?1-lift:task==='pick'?lift:Number(loaded))
      else chain(1)
    }
    loco.update(-s,row.speed/Unit.MM,dt,true)
    group.updateMatrixWorld(true)
    plume[0].parent.getWorldQuaternion(facing).invert().multiply(camera.quaternion)
    for(const puff of plume){
      puff.quaternion.copy(facing)
      puff.rotateZ(puff.railSteam.roll)
      puff.updateMatrixWorld(true)
    }
    for(const mesh of batches){
      const {levels,maxRange}=mesh.userData
      if(levels){
        const level=levels.findLast(b=>b.range>=range)
        mesh.visible=!!level
        if(level)mesh.count=level.count
      }else mesh.visible=range<maxRange
    }
  }
}
