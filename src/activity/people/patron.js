import * as T from 'three'
import {character,aviator} from './palette.js'
import {controls,idle,pilot,motorist,motorHands,seated,walk} from './rig.js'

// One player, whether at the crossbar, in a cab or walking the train.
// Keep the eye and deck transforms in double precision until the draw.
export function traveller(geometry,bodyCount){
  const actor=character(0,aviator)
  const root=new T.Matrix4(),offset=new T.Matrix4()
  const orientation=new T.Quaternion()
  const deck=new T.Matrix4().makeRotationY(Math.PI).setPosition(controls.centre,0,0)
  let visible=false
  function show(inside,rest){
    visible=true
    geometry.setDrawRange(0,inside?bodyCount:geometry.index.count)
    actor.rest=rest
    actor.sit=+(rest===seated||rest===motorist)
    actor.restCycle=undefined
    actor.clip=walk
    actor.weight=0
    actor.lead=0
  }
  function ride(eye,heading,seat,stairs=false){
    show(false,seat?seated:stairs?walk:idle)
    if(seat){
      root.makeRotationFromQuaternion(orientation.fromArray(seat,3))
        .setPosition(eye.x+seat[0],eye.y+seat[1],eye.z+seat[2])
    }else root.makeRotationY(heading).setPosition(eye).multiply(offset.makeTranslation(0,0,-.18))
  }
  function drive(frame,inside,grip,seat,motion){
    show(inside,motorist)
    motorHands(actor,grip,motion)
    actor.lead=-.44*motion.gaze-motion.gazeTurn
    root.multiplyMatrices(frame,seat)
  }
  function fly(frame,inside){
    show(inside,pilot)
    root.multiplyMatrices(frame,deck)
  }
  function draw(matrix,pose,append){
    if(!visible)return
    matrix.copy(root)
    const m=root.elements
    actor.x=m[12];actor.y=m[13];actor.z=m[14]
    actor.distance=0
    pose(actor,true,append)
  }
  return {ride,drive,fly,draw,hide(){visible=false}}
}
