import * as T from 'three'
import {character,aviator} from './palette.js'
import {controls,idle,pilot,motorist,seatHeight,seated,walk,stepLength} from './rig.js'

// One player, whether at the crossbar, in a cab or walking the train.
// Keep the eye and deck transforms in double precision until the draw.
export function traveller(geometry,bodyCount){
  const actor=character(0,aviator)
  const root=new T.Matrix4(),offset=new T.Matrix4()
  const reach=new T.Vector3()
  const deck=new T.Matrix4().makeRotationY(Math.PI).setPosition(controls.centre,0,0)
  const rotation=new T.Euler(0,0,0,'YXZ')
  let visible=false,last=0,walking=false
  function show(inside,rest){
    visible=true
    geometry.setDrawRange(0,inside?bodyCount:geometry.index.count)
    actor.rest=rest
    actor.sit=+(rest===seated||rest===motorist)
    actor.restCycle=undefined
    actor.clip=walk
    walking=false
  }
  function ride(eye,heading,inside,sitting=false,grade=0,step=0,cab){
    show(inside,sitting?seated:idle)
    root.makeRotationFromEuler(rotation.set(-grade,heading,cab?.roll??0)).setPosition(eye)
    if(cab?.facing)root.multiply(offset.makeRotationY(cab.facing))
    root.multiply(offset.makeTranslation(0,sitting?-1.17:-1.61,sitting?-.045:-.18))
    // The seat datum is over the hips. Put the lens ahead of the scarf
    // so looking down shows the lap without cutting through the collar.
    if(inside&&sitting)eye.set(0,1.22,.19).applyMatrix4(root)
    if(step){
      actor.cycle=(actor.cycle??0)+step/(2*stepLength[walk])
      walking=true
    }
  }
  function drive(frame,inside,steer,{driver,wheel,wheelRadius}){
    show(inside,motorist)
    actor.restCycle=.5+steer*.8
    const [x,y,z]=driver
    // The driving pose is measured at the Morris rim. Keep the hips
    // on the cushion as the reach and handwheel vary between cars.
    reach.set(Math.min(1.1,wheelRadius/.178),1,(z-wheel[2])/.444)
    root.multiplyMatrices(frame,offset.makeRotationY(Math.PI).scale(reach).setPosition(x,y-seatHeight,z))
  }
  function fly(frame,inside){
    show(inside,pilot)
    root.multiplyMatrices(frame,deck)
  }
  function draw(matrix,pose,append,now){
    if(!visible)return
    matrix.copy(root)
    const m=root.elements
    actor.x=m[12];actor.y=m[13];actor.z=m[14]
    actor.distance=0
    actor.weight=actor.rest===idle?T.MathUtils.damp(actor.weight??0,+walking,18,now-last):0
    last=now
    pose(actor,true,append)
  }
  return {ride,drive,fly,draw,hide(){visible=false}}
}
