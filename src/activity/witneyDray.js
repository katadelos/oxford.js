import * as T from 'three'
import {part} from '../rail/engine.js'
import {towHorse} from '../water/towHorse.js'
import {blanketBale} from '../architecture/freight.js'
import {coachParts} from './coachwork.js'
import {wheelPair} from './coachGear.js'
import {character,carrier} from './people/palette.js'
import {seatHeight,driverTread,driving,waiting,palm,forearm} from './people/rig.js'
import {stride} from './horse.js'
import {bit,terret,traceEye} from './harness.js'

// H. W. Taunt, POX0117058 (1898), W. Payne & Son collecting
// blankets. One horse in shafts, low platform, smaller forewheels,
// tied canvas bales. The perch and colours are inferred.
const iron='#32302a',oak='#84552e',paint='#44352a',sides=[-1,1]
export const draySeat=new T.Matrix4().makeRotationY(Math.PI/2).setPosition(1.685,1.54-seatHeight,0)
const up=new T.Vector3(0,1,0),span=new T.Vector3()
let rod,leather
export function cord(parent,width){
  if(!rod){
    rod=new T.CylinderGeometry(.5,.5,1,6)
    leather=new T.MeshLambertMaterial({color:'#4b3524'})
    leather.defines={ACTOR:1}
  }
  const line=new T.Mesh(rod,leather)
  // Both the dray and the independent hoist supply absolute levels.
  line.userData.level=true
  parent.add(line)
  return (a,b)=>{
    line.position.lerpVectors(a,b,.5)
    span.subVectors(b,a)
    line.scale.set(width,span.length(),width)
    line.quaternion.setFromUnitVectors(up,span.normalize())
    line.updateMatrixWorld(true)
  }
}

function bed(f){
  const boards=['#865732','#93613c','#84552e','#8d5f38','#84562d']
  for(let i=0;i<10;i++)f.box(0,1.12,(i-4.5)*.156,3.96,.14,.151,boards[i%5])
  for(const k of sides){
    f.box(0,1.04,k*.68,4,.15,.11,paint)
    f.box(0,.936,k*.44,3.76,.163,.134,oak)
    f.box(-1.26,.688,k*.51,.45,.37,.134,iron)
    f.box(1.53,1.342,k*.52,.38,.314,.12,oak)
    f.box(1.985,1.06,k*.34,.065,.56,.057,iron)
    for(const x of [-1.82,-.84,.17,1.17,1.88]){
      f.box(x,1.129,k*.787,.068,.189,.031,iron)
      for(const y of [1.076,1.164])f.box(x,y,k*.807,.025,.025,.012,'#777264')
    }
  }
  f.box(1.53,1.49,0,.54,.1,1.38,paint)
  // Upper tread between the head irons, above the mounting step.
  f.box(2.141,draySeat.elements[13]+driverTread-.024,0,.314,.048,.728,oak)
  f.box(1.998,.809,0,.35,.074,1.04,oak)
  f.box(1.26,.733,0,.37,.406,.43,iron)
  f.box(1.26,.58,0,.92,.094,.96,paint)
}

const wheelsByRadius=new Map()
function wheelset(frame,x,r){
  if(!wheelsByRadius.has(r))wheelsByRadius.set(r,wheelModel(r))
  const wheels=wheelsByRadius.get(r).clone()
  frame.add(wheels)
  wheels.position.set(x,r,0)
  return wheels
}
function wheelModel(r){
  const [{geometry}]=coachParts(s=>{
    s.box(0,r,0,.132,.138,1.92,iron)
    wheelPair(s,0,r,oak,.9,14)
  })
  geometry.translate(0,-r,0)
  const material=new T.MeshLambertMaterial({vertexColors:true})
  material.defines={ACTOR:1,SADDLERY:1}
  return new T.Mesh(geometry,material)
}

export function drayModel(scene,shadeActor){
  const root=new T.Group(),horse=towHorse(true),pivot=new T.Group()
  scene.add(root,horse.group)
  part(root,bed)
  root.add(pivot)
  pivot.position.x=1.26
  const back=wheelset(root,-1.26,.52),front=wheelset(pivot,0,.43)
  const shafts=part(horse.group,f=>{
    const [a,b,c]=traceEye
    f.box(a-.047,b,0,.066,.062,1.038,iron)
    for(const k of sides){
      f.beam(0,.55,k*.5,3.55,1.23,k*.481,.078,oak)
      f.beam(.41,.61,k*.5,1.21,.876,k*.461,.044,iron)
      f.beam(1.17,b,k*.493,1.17,.875,k*.464,.069,iron)
      f.beam(a-.043,b,k*c,a+.029,b,k*c,.036,iron)
    }
  })
  const cargo=part(root,f=>blanketBale(f,0,0,0,Math.PI/2))
  const bales=Array.from({length:6},(_,i)=>{
    const b=i?cargo.clone():cargo
    b.position.set((i%3-1)*1.027-.369,1.19+(i>=3?.871:0),0)
    if(i)root.add(b)
    return b
  })
  const leathers=new T.Group()
  root.add(leathers)
  const reins=sides.map(()=>[cord(leathers,.014),cord(leathers,.014)])
  const point=new T.Vector3(),guide=new T.Vector3(),hand=new T.Vector3()
  // The walking team must leave no impression in the cached street map.
  // Meshes in a pooled dray share the driver identity, including the
  // bed and bales when a different team takes the road.
  const owner=[]
  for(const body of [root,horse.group])body.traverse(mesh=>{
    if(!mesh.isMesh)return
    mesh.castShadow=false
    mesh.userData.dray=true
    mesh.userData.level=true
    mesh.motionActors=owner
    if(mesh.material.defines?.SADDLERY)shadeActor(mesh)
  })
  let hands
  const pole=new T.Matrix4().makeTranslation(2.91,0,0),hinge=new T.Vector3()
  const rest=Math.atan2(1.14-.43,3.093)
  function pose(d,time,elevation){
    root.visible=horse.group.visible=d.visible
    if(!d.visible)return
    owner[0]=d
    leathers.visible=d.seated!==false
    root.position.set(d.x,d.y,d.z)
    root.rotation.set(d.roll,d.yaw,d.slope,'YZX')
    pivot.rotation.set(d.foreRoll-d.roll,d.steer,0,'YXZ')
    back.rotation.z=-d.travel/.52
    front.rotation.z=-d.odometer/.43
    horse.group.position.set(d.horse.x,d.h,d.horse.z)
    horse.group.rotation.set(0,d.yaw+d.steer,d.pitch,'YXZ')
    horse.pose(time,d.odometer,d.pace,elevation,d)
    for(let i=0;i<bales.length;i++)bales[i].visible=i<d.bales
    root.updateMatrixWorld(true)
    // The axle rocks on the loading apron, but the two shaft tugs
    // sit level on the horse. Pitch the shafts from the axle centre
    // through those tugs, allowing them to slide a little on a grade.
    hinge.set(d.front.x,d.y+1.26*Math.tan(d.slope)+.43,d.front.z)
      .applyMatrix4(horse.axle.copy(horse.group.matrix).invert())
    const pitch=Math.atan2(1.14-hinge.y,3.093-2.91-hinge.x)-rest
    shafts.rotation.z=pitch
    shafts.position.set(hinge.x+.43*Math.sin(pitch),hinge.y-.43*Math.cos(pitch),0)
    shafts.updateMatrix()
    horse.axle.multiplyMatrices(shafts.matrix,pole)
    horse.group.updateMatrixWorld(true)
  }
  const inverse=new T.Matrix4()
  function driver(d,crowd,time){
    const p=d.driver
    p.lead=d.steer*.45
    p.cycle=d.odometer/(4*stride)+p.phase
    p.restCycle=time*.1+p.phase
    p.weight=Math.min(1,d.pace/1.9)
    hands??=sides.map((side,i)=>crowd.attachment(forearm+i,palm(side)))
    crowd.seated(p,root.matrix,draySeat,hands)
    inverse.copy(root.matrix).invert()
    for(let i=0;i<2;i++){
      // The bit follows the poll. The guide moves with the hame.
      point.set(bit[0]-2.91-.032,bit[1],-sides[i]*bit[2]).applyMatrix4(horse.head)
        .applyMatrix4(horse.group.matrix).applyMatrix4(inverse)
      guide.set(terret[0]-2.91,terret[1],-sides[i]*terret[2]).applyMatrix4(horse.collar)
        .applyMatrix4(horse.group.matrix).applyMatrix4(inverse)
      hand.copy(hands[i].point).applyMatrix4(inverse)
      reins[i][0](point,guide)
      reins[i][1](guide,hand)
    }
  }
  return {pose,driver,root,bales,horse:horse.group}
}
export function carter(index){
  return {...character(201+index,carrier),clip:driving,rest:waiting}
}
