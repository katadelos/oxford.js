import * as T from 'three'
import {coachParts} from './coachwork.js'
import {tramBody} from './tramBody.js'
import {tramTruck,truckWheel} from './tramTruck.js'
import {routeBoards} from './tramBoards.js'
import {character,tramCrew} from './people/palette.js'
import * as rig from './people/rig.js'
import {crank,bar} from './people/cyclingPose.js'

const iron='#262827',rubber='#353433',nickel='#aea793'
const leather='#563a2b',steel='#696b63'
const sides=[-1,1],half=Math.PI/2
export const turn=crank.ratio
function mesh(build){
  const [{geometry},pane]=coachParts(build)
  const material=new T.MeshLambertMaterial({vertexColors:true})
  material.defines={ACTOR:1,SADDLERY:1}
  const m=new T.Mesh(geometry,material)
  m.userData.level=true
  if(pane){
    const lights=new T.Mesh(pane.geometry,pane.material)
    lights.userData.level=true
    m.add(lights)
  }
  m.castShadow=false
  return m
}
function hoop(f,x,y,z,r,t,tint,n=32){
  f.surface(new T.TorusGeometry(r,t,6,n).translate(x,y,z),tint)
}
function hub(f,x,y,z,r,d,tint){
  f.cyl(x,y,z,r,r,d,tint,16,0,half)
}

// Safety bicycle. The steering head is raked back from the front hub.
// The fork and stays straddle the tyre, the chain clears the right stay.
function safety(f){
  const {x,y}=crank
  const head=.374,seat=-.235
  f.beam(x,y,0,head,.816,0,.034,iron)
  f.beam(x,y,0,seat,.848,0,.033,iron)
  f.beam(seat,.842,0,.332,.842,0,.03,iron)
  f.beam(.388,.758,0,.322,.92,0,.04,iron)
  f.beam(.322,.92,0,.288,1.024,0,.024,nickel)
  f.beam(.288,1.024,0,.411,1.041,0,.024,nickel)
  f.beam(seat,.848,0,-.245,.881,0,.024,nickel)
  f.ball(-.206,.886,0,.132,.025,.073,leather)
  f.ball(-.13,.881,0,.085,.021,.035,leather)
  hub(f,x,y,0,.039,.129,iron)
  for(const side of sides){
    const z=.059*side
    f.beam(x,y,z,-.52,.343,z,.019,iron)
    f.beam(-.52,.343,z,seat,.836,0,.016,iron)
    f.beam(.388,.76,0,.487,.377,z,.024,iron)
    f.beam(.487,.377,z,.52,.343,z,.023,iron)
    f.beam(.411,1.041,0,.416,bar.y,.188*side,.018,nickel)
    f.beam(.416,bar.y,.188*side,bar.x-.056,bar.y,.233*side,.031,leather)
    for(const axle of [-.52,.52])hub(f,axle,.343,z,.018,.03,nickel)
  }
  // Fixed blade, two leather blocks, and a little thumb gong.
  f.cyl(.396,1.075,.134,.031,.035,.027,nickel)
  f.ball(.396,1.086,.134,.031,.014,.031,nickel)
  for(const side of sides)f.beam(x,y+.095*side,.091,-.52,.343+.045*side,.091,.009,steel)
  hoop(f,-.52,.343,.091,.044,.008,steel)
  for(const [a,rake,arc] of [[-.52,.36,2.53],[.52,1.63,1.14]]){
    const guard=new T.TorusGeometry(.366,.017,5,26,arc)
    f.surface(guard.scale(1,1,1.55).rotateZ(rake).translate(a,.343,0),iron)
  }
}
function pedal(f){
  const r=crank.r
  hoop(f,0,0,.091,.095,.009,nickel)
  for(let i=0;i<5;i++){
    const a=2*i*Math.PI/5
    f.beam(0,0,.091,.093*Math.cos(a),.093*Math.sin(a),.091,.015,nickel)
  }
  for(const k of sides){
    f.beam(0,0,-.105*k,r*k,0,-.105*k,.018,nickel)
    hub(f,r*k,0,-.147*k,.017,.102,rubber)
  }
}
function safetyWheel(f){
  hoop(f,0,0,0,.325,.018,rubber,44)
  hoop(f,0,0,0,.305,.01,nickel,44)
  hub(f,0,0,0,.018,.098,steel)
  for(let i=0;i<28;i++){
    const t=i*Math.PI/14
    f.beam(-.013*Math.sin(t),.013*Math.cos(t),i%2?.043:-.043,.305*Math.cos(t),.305*Math.sin(t),0,.0028,nickel)
  }
}

function tramcar(f){
  tramTruck(f)
  tramBody(f)
}

const boards=[]
export function tramBoard(route){
  return boards[route]??=mesh(f=>routeBoards(f,route))
}

const models={}
export function transportModel(tram){
  const key=tram?'car':'cycle'
  const [body,wheel,pedals]=models[key]??=tram?[mesh(tramcar),mesh(truckWheel)]:[mesh(safety),mesh(safetyWheel),mesh(pedal)]
  const root=body.clone(),wheels=sides.map(k=>{
    const part=wheel.clone()
    part.position.set(tram?k*1.22:k*.52,tram?.336:.343,0)
    root.add(part)
    return part
  })
  const drive=pedals?.clone()
  if(drive){
    drive.position.set(crank.x,crank.y,0)
    root.add(drive)
  }
  return {root,wheels,drive}
}

export function cyclist(i){
  return {...character([5,9,11,16][i]),scale:1,build:1,clip:rig.cycling,rest:rig.balancing}
}

export function passengers(){
  const seats=[]
  function add(p,clip,x,y,z,yaw,cushion){
    const scale=cushion===undefined?1:(cushion-y)/rig.seatHeight,build=p.build
    const seat=new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(build*scale,scale,scale)).setPosition(x,y,z)
    seats.push({actor:{...p,scale,rest:clip,sit:+(cushion!==undefined)},seat})
  }
  add(tramCrew(43),rig.tramDrive,2.274,.744,0,half)
  add(tramCrew(79,true),rig.collectFare,-2.345,.744,-.129,Math.PI-.16)
  for(const s of sides){
    for(const [i,x] of [-1.4,-.71,.622,1.324].entries()){
      if(i===1&&s===1)continue
      const p=character(140+i+8*s)
      add(p,i===2?rig.tramWatch:rig.tramSeat,x,.744,.653*s,s===1?Math.PI:0,1.177)
    }
    for(const [i,x] of [-1.765,-.962,-.2,.493,1.217,1.945].entries()){
      // Leave the landing and turn onto the nearside bench open.
      if((i+s+2)%4===0||(!i&&s===1))continue
      const p=character(183+i+8*s)
      add(p,i===2||i===5?rig.tramWatch:rig.tramSeat,x,2.933,.217*s,s===1?0:Math.PI,3.353)
    }
  }
  return seats
}

export function boarding(ms){
  const t=ms/1000,x=-2.31
  if(t<3){
    const remaining=2.876*(1-t/3)
    return {x,y:0,z:-1.414-remaining,yaw:0,clip:rig.walk,phase:rig.tramArrival-remaining/(2*rig.stepLength[rig.walk])}
  }
  if(t<5.1){
    const phase=(t-3)/2.1
    return {x,...rig.tramRise(phase),yaw:0,clip:rig.tramStep,phase}
  }
  return {x,y:.744,z:-.687,yaw:.27*T.MathUtils.smoothstep(t,5.1,6.3),clip:rig.idle,phase:.19*(t-5.1)}
}
