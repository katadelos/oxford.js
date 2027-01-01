import {Group} from 'three'
import {cabTypes,driverSeat,rearAxle} from '../activity/cabSeats.js'
import {character,carrier,coachman} from '../activity/people/palette.js'
import {seatHeight} from '../activity/people/rig.js'
import {carter,drayModel,draySeat} from '../activity/witneyDray.js'
import {drayPose} from '../activity/witneyFreightRoute.js'

export const teams=[
  ...Object.entries(cabTypes).map(([kind,cab])=>({kind,make:cab.name,width:cab.pair?2.14:1.98,length:6.36})),
  {kind:'cart',make:'Trade cart',width:1.98,length:5.95},
  {kind:'dray',make:'Witney blanket dray',width:2.08,length:7.95}
]

// The road controller tracks the midpoint of the whole team, including
// the horse's nose. The drawing datum is further aft, under the cab or
// at the middle of the dray bed. Local -Z on the road is +X in the rig.
export function teamDimensions(kind){
  const spec=teams.find(t=>t.kind===kind),dray=kind==='dray'
  const cab=cabTypes[kind]?kind:null,axle=rearAxle(cab)
  const setback=dray?1.94:kind==='cart'?1.71:1.48
  const seat=(dray?draySeat:driverSeat(cab)).elements
  const driver=[seat[14],seat[13]+seatHeight,setback-seat[12]]
  const view=[driver[0],driver[1]+.8,driver[2]-.21]
  return {spec,dray,cab,axle,setback,driver,view,track:dray?1.8:1.7,wheelbase:dray?4.7:2*(setback-axle)}
}

export function alignTeam(cart,x,z,u,v,motion,rig){
  cart.motion=motion
  const {body,kind}=cart
  const gear=rig.team(cart.gear??={},motion,!!rearAxle(kind),cart.lift??0,cart.passenger?.board??0)
  body.u=u;body.v=v
  body.rear.x=x;body.rear.z=z
  body.horse.x=x+gear.saddleX*u-gear.saddleZ*v
  body.horse.z=z+gear.saddleX*v+gear.saddleZ*u
}

export function horseTeam(kind,carts,elevation,shadeActor){
  const {spec,dray,cab,setback,driver,view,track,wheelbase}=teamDimensions(kind)
  const group=new Group(),rear={},horse={},body={rear,horse}
  const team={group,kind:cab,driver:dray?carter(12):character(0,cab?coachman:carrier),body}
  const model={...spec,group,driver,view,setback,track,wheelbase}
  if(dray){
    // The articulated dray takes world-space axle and hoof contacts,
    // like the mill traffic. Cancel the road frame on its way back out.
    const frame=new Group()
    frame.matrixAutoUpdate=false
    group.add(frame)
    const rig=drayModel(frame,shadeActor)
    const d=team.dray={driver:team.driver,axle:{},front:{},rear,horse,body,visible:true,bales:6,frame}
    team.draw=(crowd,shade,time)=>{
      rig.pose(d,time,elevation)
      if(team.seated)rig.driver(d,crowd,time)
      shade(d.x,d.y,d.z,2.86,1.48,d.yaw)
      shade(horse.x,d.h,horse.z,1.71,.79,d.yaw+d.steer)
    }
    model.cast=visit=>frame.traverseVisible(visit)
  }
  const unhitch=carts.hitch(team)
  model.dispose=()=>{
    unhitch()
    if(!dray)return
    // Wheels, harness, skin and workshop shapes are shared with the
    // freight round. Only the instance streams and skeleton are local.
    const paints=new Set()
    group.traverse(mesh=>{
      if(mesh.isSkinnedMesh)mesh.skeleton.dispose()
      if(mesh.isInstancedMesh){
        mesh.dispose()
        paints.add(mesh.material)
      }
    })
    for(const paint of paints)paint.dispose()
  }
  model.update=(motion,x,z,u,v,inside,driving)=>{
    team.driver.firstPerson=inside
    team.seated=driving
    team.pace=Math.abs(motion.speed)*.001
    team.backing=motion.speed<0
    team.odometer=motion.travel*.001
    if(dray){
      group.updateMatrix()
      const d=team.dray
      d.motion=motion
      d.frame.matrix.copy(group.matrix).invert()
      d.x=x;d.z=z;d.yaw=Math.atan2(-v,u);d.steer=-motion.steer
      d.seated=team.seated
      d.travel=team.odometer
      d.odometer=d.travel+motion.front
      d.pace=team.pace
      d.backing=team.backing
      d.axle.x=x-1.26*u;d.axle.z=z-1.26*v
      d.front.x=x+1.26*u;d.front.z=z+1.26*v
      drayPose(d,elevation,carts.rig)
    }else alignTeam(team,x,z,u,v,motion,carts.rig)
  }
  return model
}
