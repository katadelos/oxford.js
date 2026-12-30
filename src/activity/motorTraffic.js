import {Group,Matrix4,Vector3} from 'three'
import {character} from './people/palette.js'
import {motorist} from './people/rig.js'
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
    const gear=rig.motor(picture.gear??={},source.motion,source.motor.spec.radius,model,fl,fr,rl,rr)
    const {pitch:grade,bank}=source.chassis??gear
    const y=source.chassis?source.chassis.y*.001:gear.height
    frame.position.set(x,y+motorClearance,z)
    frame.rotation.set(grade,Math.atan2(-u,-v),bank,'YXZ')
    model.update(gear,pace)
    frame.updateMatrixWorld(true)
    source.driver.restCycle=gear.grip
    source.driver.lead=gear.look
    if(source.player)crowd.patron.drive(frame.matrixWorld,source.driversEye,gear.grip,model.people[0].frame)
    if(!source.parked)for(const {actor,frame:seat} of model.people){
      if(source.player&&actor===source.driver)continue
      crowd.seated(actor,frame.matrixWorld,seat)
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
