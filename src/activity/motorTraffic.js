import {Group,Matrix4,Vector3,Quaternion,Euler} from 'three'
import {Bits} from '../engine/simulation/protocol.js'
import {character} from './people/palette.js'
import {motorist,motorHands} from './people/rig.js'
import {motorClearance,motorSeat,passengerSeat} from './motorSeats.js'

function occupants(cart,model){
  const driving=motorSeat(model)
  const people=[]
  function seat(actor,origin,width,depth){
    const frame=new Matrix4().makeRotationY(Math.PI)
    frame.scale(new Vector3(width,actor.scale,depth)).setPosition(...origin)
    people.push({actor,frame})
  }
  cart.driver.rest=motorist
  cart.driver.scale=driving.scale
  seat(cart.driver,driving.seat,driving.width,driving.depth)
  cart.motor.passengers.forEach((id,i)=>{
    const p=character(id)
    seat(p,passengerSeat(model.passengers,i,p),p.scale*p.build,p.scale)
  })
  return people
}

export function motorTraffic(crowd,elevation,rig){
  const group=new Group(),spare=new Map()
  const road=new Quaternion(),level=new Quaternion(),axle=new Quaternion(),angles=new Euler()
  const offset=new Vector3(),lean=new Matrix4(),brace=new Matrix4()
  let shadeActor
  function attach(scene,shade){
    shadeActor=shade
    scene.add(group)
  }
  function hide(){
    for(const car of group.children)car.visible=false
  }
  function prepare(cart){
    const {spec}=cart.motor
    const model=spare.get(spec)?.pop()??spec.build()
    if(!model.group.parent){
      model.group.traverse(shadeActor)
      group.add(model.group)
    }
    model.people=occupants(cart,model)
    return model
  }
  function release({model,spec}){
    if(!model)return
    model.group.visible=false
    model.people=null
    if(!spare.has(spec))spare.set(spec,[])
    spare.get(spec).push(model)
  }
  function draw(picture,shade){
    const {source,pace,body:{rear,horse:front,u,v}}=picture
    const model=source.motor.model??=prepare(source)
    const {group:frame,wheelbase,track,length,width}=model
    frame.visible=true
    const x=(rear.x+front.x)/2,z=(rear.z+front.z)/2
    const a=wheelbase/2,w=track/2
    const fl=elevation(x+a*u+w*v,z+a*v-w*u),fr=elevation(x+a*u-w*v,z+a*v+w*u)
    const rl=elevation(x-a*u+w*v,z-a*v-w*u),rr=elevation(x-a*u-w*v,z-a*v+w*u)
    // The camera and car must pitch about the same axle midpoint at a kerb.
    const {motion}=source,radius=source.motor.spec.radius
    const gear=rig.motor(picture.gear??={},motion,radius,model,fl,fr,rl,rr)
    const {pitch:grade,bank}=source.chassis??gear
    const y=source.chassis?source.chassis.y*.001:gear.height
    const heading=Math.atan2(-u,-v)
    frame.position.set(x,y+motorClearance+motion.heave,z)
    frame.rotation.set(grade+motion.pitchSpring,heading,bank+motion.rollSpring,'YXZ')
    // Each kingpin is authored under the sprung body. Undo the spring
    // deflection at the hubs before the track rod joins the steering arms.
    road.setFromEuler(angles.set(grade,heading,bank,'YXZ'))
    level.copy(frame.quaternion).invert()
    axle.multiplyQuaternions(level,road)
    for(const pivot of model.pivots){
      const rest=pivot.userData.hub??=pivot.position.clone()
      const rise=rest.z<0?Bits.frontRide(motion.road):Bits.rearRide(motion.road)
      const side=Math.sign(rest.x)*Bits.sideRide(motion.road)*.5
      offset.set(0,(rise+side)*.001-motion.heave,0).applyQuaternion(level)
      pivot.position.copy(rest).applyQuaternion(axle).add(offset)
      pivot.quaternion.identity()
    }
    model.update(gear,pace)
    for(const pivot of model.pivots)pivot.quaternion.premultiply(axle)
    frame.updateMatrixWorld(true)
    motorHands(source.driver,gear.grip,motion)
    source.driver.lead=gear.look-.44*motion.gaze
    if(source.player)crowd.patron.drive(frame.matrixWorld,source.driversEye,gear.grip,model.people[0].frame,motion)
    if(!source.parked)for(const {actor,frame:seat} of model.people){
      if(source.player&&actor===source.driver)continue
      if(actor===source.driver)crowd.seated(actor,frame.matrixWorld,seat)
      else{
        // A passenger can brace at the waist. The driver's hands
        // stay on the wheel while the whole bench rides the springs.
        lean.makeRotationFromEuler(angles.set(motion.surge,0,motion.sway,'XYZ'))
        const hip=.458*actor.scale
        offset.set(0,hip,0).applyMatrix4(lean).negate()
        offset.y+=hip
        lean.setPosition(offset)
        crowd.seated(actor,frame.matrixWorld,brace.multiplyMatrices(seat,lean))
      }
    }
    if(picture.distance<70){
      const yaw=Math.atan2(-v,u)
      shade(x,y,z,length*.92,width*.81,yaw,grade,bank)
      if(picture.distance<28)for(const i of [-1,1])for(const j of [-1,1])
        shade(x+i*a*u-j*w*v,i<0?j<0?rl:rr:j<0?fl:fr,z+i*a*v+j*w*u,.31,.12,yaw,grade,bank)
    }
  }
  return {attach,group,hide,draw,release}
}
