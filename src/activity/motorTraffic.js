import {Group,Matrix4,MathUtils,Vector3} from 'three'
import {character} from './people/palette.js'
import {motorist,seatHeight} from './people/rig.js'
import {body} from './vehicleSpacing.js'
import {journeys,motorRoute} from './motorRoutes.js'

// Cover the running boards between axles too. The tips of the guards
// taper to the radiator and tail, while a pedestrian needs a shoulder
// clear of the full rectangle, including the cranking handle.
function envelope({width,length}){
  const radius=width/2+.105,half=length/2-radius+.17
  return {motor:true,halfLength:length/2+.26,halfWidth:width/2+.24,
    offsets:[1.45-half,1.45-half/2,1.45,1.45+half/2,1.45+half],
    radii:Array(5).fill(radius)}
}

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
  const group=new Group(),ahead={},behind={}
  let shadeActor
  function attach(scene,shade){
    shadeActor=shade
    scene.add(group)
  }
  function join(roads,clear,add){
    journeys.forEach(({spec,name,speed,start,via,driver,passengers,cylinders,role},i)=>{
      const motor={spec,passengers,cylinders,envelope:envelope(spec),wheelbase:spec.wheelbase}
      const route=motorRoute(roads,clear,via,i)
      add({motor,name,route,start,travel:0,speed,pace:speed,driver:character(driver,role)})
    })
  }
  function hide(){
    for(const car of group.children)car.visible=false
  }
  function prepare(cart){
    const model=cart.motor.spec.build()
    model.group.traverse(shadeActor)
    group.add(model.group)
    model.people=occupants(cart,model)
    return model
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
    const grade=(fl+fr-rl-rr)/(2*wheelbase),bank=(fr+rr-fl-rl)/(2*track)
    const y=(fl+fr+rl+rr)/4
    frame.position.set(x,y+.004,z)
    frame.rotation.set(Math.atan(grade),Math.atan2(-u,-v),Math.atan(bank),'YXZ')
    // Signed change in tangent over one wheelbase. Sample the display
    // pose, including a reverse manoeuvre or an ongoing overtaking arc.
    const delta=odometer-source.odometer
    body(source,delta-a,behind)
    body(source,delta+a,ahead)
    const turn=Math.atan2(behind.u*ahead.v-behind.v*ahead.u,behind.u*ahead.u+behind.v*ahead.v)
    const steer=MathUtils.clamp(Math.atan(turn),-.54,.54)
    model.update(odometer,steer,pace)
    frame.updateMatrixWorld(true)
    source.driver.restCycle=.5+steer*.8
    for(const {actor,frame:seat} of model.people)crowd.seated(actor,frame.matrixWorld,seat)
    if(picture.distance<70){
      const yaw=Math.atan2(-v,u)
      shade(x,y,z,length*.92,width*.81,yaw,grade,bank)
      if(picture.distance<28)for(const i of [-1,1])for(const j of [-1,1])
        shade(x+i*a*u-j*w*v,i<0?j<0?rl:rr:j<0?fl:fr,z+i*a*v+j*w*u,.31,.12,yaw,grade,bank)
    }
  }
  return {join,attach,group,hide,draw}
}
