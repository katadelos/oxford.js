import {Group,Matrix4,MathUtils,Vector3} from 'three'
import {character} from './people/palette.js'
import {motorist,seatHeight} from './people/rig.js'

function occupants(cart,model){
  const {driver,wheel,wheelRadius,passengers}=model
  const people=[]
  function seat(actor,[x,y,z],height,width=1,depth=1){
    const frame=new Matrix4().makeRotationY(Math.PI)
    frame.scale(new Vector3(width,actor.scale,depth)).setPosition(x,y-height*actor.scale,z)
    people.push({actor,frame})
  }
  // The motorist clip reaches .444 m forward to a 356 mm handwheel.
  // Fit each driving position about the hips rather than the footboard.
  cart.driver.rest=motorist
  cart.driver.scale=MathUtils.clamp((wheel[1]-driver[1])/.461,.95,1.045)
  seat(cart.driver,driver,seatHeight,Math.min(1.1,wheelRadius/.178),(driver[2]-wheel[2])/.444)
  cart.motor.passengers.forEach((id,i)=>{
    const p=character(id)
    seat(p,passengers.at(-1-i),.458,p.scale*p.build,p.scale)
  })
  return people
}

export function motorTraffic(crowd,elevation){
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
    const {source,odometer,pace,body:{rear,horse:front,u,v}}=picture
    const model=source.motor.model??=prepare(source)
    const {group:frame,wheelbase,track,length,width}=model
    frame.visible=true
    const x=(rear.x+front.x)/2,z=(rear.z+front.z)/2
    const a=wheelbase/2,w=track/2
    const fl=elevation(x+a*u+w*v,z+a*v-w*u),fr=elevation(x+a*u-w*v,z+a*v+w*u)
    const rl=elevation(x-a*u+w*v,z-a*v-w*u),rr=elevation(x-a*u-w*v,z-a*v+w*u)
    // The camera and car must pitch about the same axle midpoint at a kerb.
    const grade=source.chassis?.pitch??Math.atan((fl+fr-rl-rr)/(2*wheelbase))
    const bank=source.chassis?.bank??Math.atan((fr+rr-fl-rl)/(2*track))
    const y=source.chassis?source.chassis.y*.001:(fl+fr+rl+rr)/4
    frame.position.set(x,y+.004,z)
    frame.rotation.set(grade,Math.atan2(-u,-v),bank,'YXZ')
    // The body rotates about +Y. Motor controls take a positive right lock.
    const steer=-source.steer
    model.update(odometer,steer,pace,source.turn,source.front)
    frame.updateMatrixWorld(true)
    source.driver.restCycle=.5+steer*.8
    if(source.player)crowd.patron.drive(frame.matrixWorld,source.driversEye,steer,model)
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
