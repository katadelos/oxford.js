import {Kind,Entity,Unit,Bits} from '../engine/simulation/protocol.js'
import * as T from 'three'
import {world,angle} from '../survey/southRoads.js'
import {osneyBoat,unloadingBoat} from './narrowboat.js'
import {berth,canalLevel} from './valley.js'
import {osneyPool} from './thamesLevels.js'
import {towHorse} from './towHorse.js'
import {character,boatman} from '../activity/people/palette.js'
import {tiller,stepLength,walk} from '../activity/people/rig.js'

export const stern=[-8.972,.211,-.299],pace=[1.94,.4]
export const steerer=index=>character(371+index,boatman)
export const driver=index=>character(1371+index,boatman)
export function moored(){
  function berthHand([a,b,yaw],y,id){
    const [x,z]=world(a,b)
    return {x,y,z,yaw:yaw-angle,id}
  }
  return [berthHand(osneyBoat,osneyPool,401),berthHand(unloadingBoat(berth),canalLevel,402)]
}

const rope=new T.MeshLambertMaterial({color:0xa48b63})
rope.defines={ACTOR:1}
function tow(scene,elevation,shadeActor,person){
  const horse=towHorse()
  const driver={...person,cycle:0,gait:1,step:0}
  shadeActor(horse.mesh)
  // A laid rope from mast to swingletree has a visible section on
  // both renderers. Keep the vertices local to the boat's towing stud.
  const cable=new T.CylinderGeometry(.008,.008,1,7,12,true).rotateX(-Math.PI/2)
  const rest=cable.attributes.position.array.slice()
  const positions=cable.attributes.position.setUsage(T.DynamicDrawUsage)
  const line=new T.Mesh(cable,rope)
  line.userData.level=line.receiveShadow=true
  shadeActor(line)
  line.frustumCulled=false
  scene.add(horse.group,line)
  const from=new T.Vector3(),to=new T.Vector3()
  function pull(vessel,h,speed,camera){
    horse.group.visible=line.visible=!!h
    if(!h)return
    const [x,z]=world(h.x,h.z)
    const yaw=-angle-h.heading,c=.65*Math.cos(yaw),s=.65*Math.sin(yaw)
    const pitch=Math.atan2(elevation(x+c,z-s)-elevation(x-c,z+s),1.3)
    horse.group.position.set(x,elevation(x,z),z)
    horse.group.rotation.set(0,yaw,pitch,'YXZ')
    horse.pose(h.seconds,h.travel,speed,elevation)
    horse.group.updateMatrixWorld(true)
    // Saturn Fly-Boat Project, Horse Boating Factsheet, pp. 1–2.
    // One hand steers, the other walks at the horse's head. Give the
    // driver the landward side and resolve his own steps on the path.
    driver.heading=yaw+Math.PI/2
    driver.x=x+pace[0]*Math.cos(yaw)+h.land*pace[1]*Math.sin(yaw)
    driver.z=z-pace[0]*Math.sin(yaw)+h.land*pace[1]*Math.cos(yaw)
    driver.y=elevation(driver.x,driver.z)
    driver.distance=Math.hypot(camera.x-driver.x,camera.y-driver.y-.94,camera.z-driver.z)
    driver.pace=speed
    driver.step=h.travel*Math.PI/stepLength[walk]
    driver.look=h.land*.19
    horse.group.localToWorld(to.copy(horse.eye))
    vessel.localToWorld(from.set(5.749,1.617,0))
    line.position.copy(from)
    line.rotation.y=Math.atan2(to.x-from.x,to.z-from.z)
    const length=Math.hypot(to.x-from.x,to.z-from.z)
    for(let i=0;i<positions.count;i++){
      const t=rest[3*i+2]+.5
      positions.setXYZ(i,rest[3*i],rest[3*i+1]+(to.y-from.y)*t-1.17*t*(1-t),length*t)
    }
    positions.needsUpdate=true
    line.updateMatrixWorld(true)
  }
  return {pull,horse,driver}
}
// Render only attachments. The tugging horse, its heading, direction
// of pull and mileage are all sampled by the canal service.
export function boatCrew(scene,elevation,shadeActor){
  const deck=new T.Matrix4().makeRotationY(Math.PI/2).setPosition(...stern)
  const crews=new Map(),leaders=new Map()
  function hand(person){
    return {...person,clip:tiller,weight:1}
  }
  const docked=moored().map(({x,y,z,yaw,id})=>({x,z,actor:hand(character(id,boatman)),
    matrix:new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z)}))
  function present(rows,seconds,eye){
    leaders.clear()
    for(const p of rows)if(p.kind===Kind.TOW_HORSE)leaders.set(p.parent,p)
    for(const c of crews.values())c.visible=false
    for(const p of rows){
      if(p.kind!==Kind.BOAT)continue
      const [x,z]=world(p.x/Unit.MM,p.z/Unit.MM)
      if((eye.x-x)**2+(eye.z-z)**2>230**2)continue
      if(!crews.has(p.id))crews.set(p.id,{actor:hand(steerer(p.id-Entity.BOAT)),frame:new T.Object3D()})
      const c=crews.get(p.id)
      c.visible=true
      c.frame.position.set(x,p.y/Unit.MM,z)
      c.frame.rotation.y=-angle-Math.atan2(p.dz,p.dx)
      c.frame.updateMatrixWorld(true)
      const q=leaders.get(p.id)
      if(q){
        c.horse??=tow(scene,elevation,shadeActor,driver(p.id-Entity.BOAT))
        const pose={x:q.x/Unit.MM,z:q.z/Unit.MM,heading:Math.atan2(q.dz,q.dx),land:Bits.towSide(q.flags)?1:-1,
          seconds,travel:q.travel/Unit.MM}
        c.horse.pull(c.frame,pose,q.speed/Unit.MM,eye)
      }
    }
    for(const [id,c] of crews)if(c.horse&&(!c.visible||!leaders.has(id)))c.horse.pull(c.frame,null)
  }
  function draw(crowd,seconds,eye){
    function mount(actor,matrix){
      actor.cycle=seconds*.137+actor.phase
      crowd.mounted(actor,matrix,deck)
    }
    for(const c of crews.values())if(c.visible){
      mount(c.actor,c.frame.matrix)
      if(c.horse?.horse.group.visible){
        crowd.track(c.horse.driver)
        crowd.pose(c.horse.driver)
      }
    }
    for(const c of docked)if((c.x-eye.x)**2+(c.z-eye.z)**2<185**2)mount(c.actor,c.matrix)
  }
  return {present,draw}
}
