import * as T from 'three'
import {world,grid,angle} from '../survey/southRoads.js'
import {tow as jerichoTow,hayfieldTow} from '../survey/canalSurvey.js'
import {towpath} from '../survey/canalBanks.js'
import {workingLock} from './canalLocks.js'
import {canalTraffic} from './canalRoutes.js'
import {narrowboat,osneyBoat,unloadingBoat} from './narrowboat.js'
import {berth,canalLevel} from './valley.js'
import {osneyPool} from './thamesLevels.js'
import {towHorse} from './towHorse.js'
import {character,boatman} from '../activity/people/palette.js'
import {tiller} from '../activity/people/rig.js'

// Project the leader onto the surveyed horse road. Unhitch for a
// bridge hole, a lock, or a bend where the line crosses the bank.
const paths=[towpath,jerichoTow,hayfieldTow]
function lead(p){
  const c=Math.cos(p.angle),s=Math.sin(p.angle)
  const a=p.a+35*c,b=p.b+35*s
  if(b< -3330||b> -195)return
  let best=100,horse
  for(const line of paths)for(let i=1;i<line.length;i++){
    const [u,v]=line[i-1],[U,V]=line[i],dx=U-u,dz=V-v
    const t=((a-u)*dx+(b-v)*dz)/(dx*dx+dz*dz)
    if(t<0||t>1)continue
    const x=u+dx*t,z=v+dz*t,d=(a-x)**2+(b-z)**2
    const dot=(c*dx+s*dz)/Math.hypot(dx,dz)
    if(d>=best||d<23||Math.abs(dot)<.95)continue
    best=d
    const heading=Math.atan2(dz,dx)+(dot<0?Math.PI:0)
    const land=Math.sign((a-x)*Math.sin(heading)-(b-z)*Math.cos(heading))
    horse={x,z,heading,land}
  }
  return horse
}
const rope=new T.MeshLambertMaterial({color:0xa48b63})
rope.defines={ACTOR:1}
function tow(scene,elevation,shadeActor,id){
  const horse=towHorse()
  const driver={...character(id,boatman),cycle:0,gait:1,step:0}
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
  function pull(vessel,h,dt,speed,camera){
    horse.group.visible=line.visible=!!h
    if(!h)return
    const [x,z]=world(h.x,h.z)
    const yaw=-angle-h.heading,c=.65*Math.cos(yaw),s=.65*Math.sin(yaw)
    const pitch=Math.atan2(elevation(x+c,z-s)-elevation(x-c,z+s),1.3)
    horse.group.position.set(x,elevation(x,z),z)
    horse.group.rotation.set(0,yaw,pitch,'YXZ')
    if(h.travel===undefined)horse.step(dt,speed,elevation)
    else horse.pose(h.seconds,h.travel,speed,elevation)
    horse.group.updateMatrixWorld(true)
    // Saturn Fly-Boat Project, Horse Boating Factsheet, pp. 1–2.
    // One hand steers, the other walks at the horse's head. Give the
    // driver the landward side and resolve his own steps on the path.
    driver.heading=yaw+Math.PI/2
    driver.x=x+1.94*Math.cos(yaw)+h.land*.4*Math.sin(yaw)
    driver.z=z-1.94*Math.sin(yaw)+h.land*.4*Math.cos(yaw)
    driver.y=elevation(driver.x,driver.z)
    driver.distance=Math.hypot(camera.x-driver.x,camera.y-driver.y-.94,camera.z-driver.z)
    driver.pace=speed
    if(h.travel===undefined)driver.step+=dt*speed*Math.PI/.68
    else driver.step=h.travel*Math.PI/.68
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
  const deck=new T.Matrix4().makeRotationY(Math.PI/2).setPosition(-8.972,.211,-.299)
  const crews=new Map(),leaders=new Map()
  function hand(id){
    return {...character(id,boatman),clip:tiller,weight:1}
  }
  function tied([a,b,yaw],height,id){
    const [x,z]=world(a,b)
    return {x,z,actor:hand(id),matrix:new T.Matrix4().makeRotationY(yaw-angle).setPosition(x,height,z)}
  }
  const docked=[tied(osneyBoat,osneyPool,401),tied(unloadingBoat(berth),canalLevel,402)]
  function present(rows,seconds,eye){
    leaders.clear()
    for(const p of rows)if(p.kind===20)leaders.set(p.parent,p)
    for(const c of crews.values())c.visible=false
    for(const p of rows){
      if(p.kind!==5)continue
      const [x,z]=world(p.x*.001,p.z*.001)
      if((eye.x-x)**2+(eye.z-z)**2>230**2)continue
      if(!crews.has(p.id))crews.set(p.id,{actor:hand(371+p.id-2100000000),frame:new T.Object3D()})
      const c=crews.get(p.id)
      c.visible=true
      c.frame.position.set(x,p.y*.001,z)
      c.frame.rotation.y=-angle-Math.atan2(p.dz,p.dx)
      c.frame.updateMatrixWorld(true)
      const q=leaders.get(p.id)
      if(q){
        c.horse??=tow(scene,elevation,shadeActor,c.actor.id+1000)
        const pose={x:q.x*.001,z:q.z*.001,heading:Math.atan2(q.dz,q.dx),land:q.flags?1:-1,
          seconds,travel:q.travel*.001}
        c.horse.pull(c.frame,pose,0,q.speed*.001,eye)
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

const colours=['#275848','#973e30','#324c66','#653839']
export function workingBoats(scene,material,elevation,shadeActor){
  const {routes,locks,advance,nextBoat}=canalTraffic()
  const gates=locks.map(l=>workingLock(scene,l,material))
  // Canal & River Trust BW192/3/1/28/11 and Clothing – men and boys,
  // p. 27. Cap, shirt sleeves and waistcoat. Posture and colour inferred.
  // Stand forward of the stern dolly. The curled palm meets the elm
  // grip at (-8.699, 1.537, 0), clear of the painted tiller shoulder.
  const deck=new T.Matrix4().makeRotationY(Math.PI/2).setPosition(-8.972,.211,-.299)
  let elapsed=0,crew=0
  function hand(){
    return {...character(371+crew++,boatman),clip:tiller,weight:1}
  }
  const fleet=routes.flatMap(route=>route.boats.map((boat,i)=>{
    const group=new T.Group()
    group.visible=false
    scene.add(group)
    return {group,boat,route,i,steerer:hand()}
  }))
  function stationary([a,b,yaw],height){
    const [x,z]=world(a,b)
    const matrix=new T.Matrix4().makeRotationY(yaw-angle).setPosition(x,height,z)
    return {matrix,steerer:hand(),x,z}
  }
  const fixed=[stationary(osneyBoat,osneyPool),stationary(unloadingBoat(berth),canalLevel)]
  function renderHands(crowd){
    function stand(steerer,matrix){
      steerer.cycle=elapsed*.137+steerer.phase
      crowd.mounted(steerer,matrix,deck)
    }
    for(const {group,steerer,tow} of fleet)if(group.visible){
      stand(steerer,group.matrix)
      if(tow?.horse.group.visible){
        crowd.track(tow.driver)
        crowd.pose(tow.driver)
      }
    }
    for(const {visible,steerer,matrix} of fixed)if(visible)stand(steerer,matrix)
  }
  function pose(ship,camera,eye){
    const {route,boat}=ship
    if(eye&&!route.near(boat,eye[0],eye[1],750))return
    const p=route.position(boat),[x,z]=world(p.a,p.b)
    const distance=camera?(x-camera.x)**2+(z-camera.z)**2:0
    if(distance>=750*750)return
    const {group,i}=ship
    if(!group.children.length){
      narrowboat(group,colours[i%4],i%3!==1,true)
    }
    group.visible=true
    group.position.set(x,p.y,z)
    group.rotation.y=-angle-p.angle
    group.updateMatrixWorld(true)
    if(camera&&distance<230*230&&boat.speed>.05)return lead(p)
  }
  function present(dt,camera){
    const eye=camera&&grid(camera.x,camera.z)
    for(const f of fixed)f.visible=!camera||(camera.x-f.x)**2+(camera.z-f.z)**2<185**2
    for(const render of gates)render()
    for(const ship of fleet){
      ship.group.visible=false
      const horse=pose(ship,camera,eye)
      if(horse)ship.tow??=tow(scene,elevation,shadeActor,ship.steerer.id+1000)
      ship.tow?.pull(ship.group,horse,dt,ship.boat.speed,camera)
    }
  }
  function cast(visit){
    for(const {tow} of fleet)if(tow?.horse.group.visible)visit(tow.horse.mesh)
  }
  function frame(dt,camera){
    elapsed+=dt
    advance(dt)
    present(dt,camera)
  }
  // Static source inspections can render any chamber before the first
  // animation frame. Packaged viewers have an eye at first presentation.
  if(!import.meta.prebuilt)frame(0)
  return {locks,frame,nextBoat,renderHands,cast}
}
