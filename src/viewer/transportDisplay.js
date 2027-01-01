import * as T from 'three'
import {Kind,Unit} from '../engine/simulation/protocol.js'
import {towHorse} from '../water/towHorse.js'
import {stride} from '../activity/horse.js'
import {character} from '../activity/people/palette.js'
import {tramBoard,transportModel,cyclist,passengers,boarding} from '../activity/transport.js'

const half=Math.PI/2
export function transportDisplay(group,elevation,shadeActor){
  const cars=[],cycles=[]
  const rail=new T.Matrix4(),spring=new T.Quaternion(),angles=new T.Euler()
  let trams=0,bikes=0,ridden
  function model(tram){
    const m=transportModel(tram)
    const board=tram?tramBoard(0).clone():null
    if(board)m.root.add(board)
    const horses=tram?[towHorse(true),towHorse(true)]:[]
    for(const object of [m.root,...horses.map(h=>h.group)]){
      group.add(object)
      object.traverse(mesh=>{
        if(!mesh.isMesh)return
        if(!mesh.material.userData.transmit)mesh.userData.dray=true
        if(!mesh.isSkinnedMesh)shadeActor(mesh)
      })
    }
    return {...m,horses,board,seat:new T.Matrix4().makeRotationY(half),
      passengers:tram?passengers():[],fare:tram?character(149):null}
  }
  function begin(ride){trams=bikes=0;ridden=ride}
  function draw(p,center,u,v,seconds,distance){
    const tram=p.kind===Kind.TRAM
    if(distance>(tram?185:127))return
    const pool=tram?cars:cycles,index=tram?trams++:bikes++
    const m=pool[index]??=model(tram)
    const metres=p.travel/Unit.MM,speed=p.speed/Unit.MM
    const {root,wheels,drive,horses}=m
    root.visible=true
    root.position.copy(center)
    // The polished tables meet the two rail heads 635 mm off centre.
    // On the passing loop both can be to one side of the road crown.
    const axle=tram?1.22:.52,w=tram?.635:0
    const fl=elevation(center.x+axle*u+w*v,center.z+axle*v-w*u)
    const fr=tram?elevation(center.x+axle*u-w*v,center.z+axle*v+w*u):fl
    const rl=elevation(center.x-axle*u+w*v,center.z-axle*v-w*u)
    const rr=tram?elevation(center.x-axle*u-w*v,center.z-axle*v+w*u):rl
    root.position.y=(fl+fr+rl+rr)/4+(tram?0:p.heave)
    m.yaw=Math.atan2(-v,u)
    const bank=tram?Math.atan2(fl+rl-fr-rr,4*w):p.rollSpring
    const pitch=Math.atan2(fl+fr-rl-rr,4*axle)+(tram?0:p.pitchSpring)
    root.rotation.set(bank,m.yaw,pitch,'YZX')
    if(tram){
      root.updateMatrix()
      rail.copy(root.matrix)
      spring.setFromEuler(angles.set(-p.rollSpring,0,p.pitchSpring,'ZXY'))
      root.translateY(p.heave)
      root.quaternion.multiply(spring)
      spring.invert()
      for(const [i,wheel] of wheels.entries()){
        wheel.position.set(i?axle:-axle,.336-p.heave,0).applyQuaternion(spring)
        wheel.rotation.set(0,0,-metres/.32)
        wheel.quaternion.premultiply(spring)
      }
      root.updateMatrixWorld(true)
      m.board.geometry=tramBoard(p.flags).geometry
      m.action=p.id===ridden?0:p.action
      for(const [i,h] of horses.entries()){
        h.group.visible=true
        // The pair can already be on the flat with the truck still
        // climbing. Set each saddle from its own two hoof stations.
        const saddle=h.group.position.set(4.68,0,i?.52:-.52).applyMatrix4(rail)
        const fore=elevation(saddle.x+.6*u,saddle.z+.6*v),hind=elevation(saddle.x-.6*u,saddle.z-.6*v)
        saddle.y=(fore+hind)/2
        h.group.rotation.set(0,m.yaw,Math.atan2(fore-hind,1.2),'YZX')
        h.pose(seconds+i*3.192,metres+i*.38*stride,speed,elevation,undefined,p)
        h.group.updateMatrixWorld(true)
      }
    }else{
      const phase=p.phase
      for(const wheel of wheels)wheel.rotation.z=-metres/.343
      drive.rotation.z=-2*Math.PI*phase
      root.updateMatrixWorld(true)
      if(m.id!==p.id){m.rider=cyclist(p.flags);m.id=p.id}
      m.rider.restCycle=m.rider.cycle=phase
      m.rider.weight=1-p.action/1000
    }
  }
  function finish(){
    for(let i=bikes;i<cycles.length;i++)cycles[i].root.visible=false
    for(let i=trams;i<cars.length;i++){
      cars[i].root.visible=false
      for(const h of cars[i].horses)h.group.visible=false
    }
  }
  function people(crowd,shade){
    for(let i=0;i<trams;i++){
      const m=cars[i],{root}=m,{x,y,z}=root.position
      shade(x,y,z,3.14,1.38,m.yaw)
      for(const h of m.horses){
        const a=h.group.position
        shade(a.x,a.y,a.z,1.58,.648,m.yaw)
      }
      for(const {actor,seat} of m.passengers)crowd.mounted(actor,root.matrix,seat)
      if(m.action){
        const b=boarding(m.action)
        m.fare.rest=b.clip
        m.fare.restCycle=b.phase
        m.seat.makeRotationY(b.yaw).setPosition(b.x,b.y,b.z)
        crowd.mounted(m.fare,root.matrix,m.seat)
      }
    }
    for(let i=0;i<bikes;i++){
      const {rider,root,seat,yaw}=cycles[i],{x,y,z}=root.position
      crowd.mounted(rider,root.matrix,seat)
      shade(x,y,z,1.02,.395,yaw)
    }
  }
  return {begin,draw,finish,people}
}
