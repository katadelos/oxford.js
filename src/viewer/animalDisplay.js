import {Kind,Bits,Unit} from '../engine/simulation/protocol.js'
import * as T from 'three'
import {grid,world,C,S} from '../survey/southRoads.js'
import {transportDisplay} from './transportDisplay.js'
import {catRig} from '../activity/catRig.js'
import {coats} from '../activity/cats.js'
import {birdRig,pigeon,flyingKinds} from '../activity/birds.js'
import {bovine,herdCoats} from '../activity/bovine.js'
import {boatCrew} from '../water/workingBoats.js'
import {puntRig} from '../activity/punts.js'
import {matchRig} from '../activity/cricket.js'
import {cameraRig} from '../activity/taunt.js'
import {millProduction} from '../activity/millProduction.js'
import {worksPorters} from '../activity/witneyPorters.js'
import {transfers} from '../activity/witneyFreight.js'
import {dockPoint,drayPose} from '../activity/witneyFreightRoute.js'
import {carter,drayModel} from '../activity/witneyDray.js'
import {kilderkin} from '../activity/beerDray.js'
import {part} from '../rail/engine.js'

const {sin,cos,atan2}=Math

// Cover the draw distance, the grazing circuit and a short approach.
// A direct arrival waits while nearby street packets are in flight.
export function prepareHerd(herd,x,z){
  const [a,b]=grid(x,z)
  if(herd.some(([u,v])=>(a-u)**2+(b-v)**2<180**2))return herdCoats.acquire()
}

// Body-space offsets belong to the rig. The bearing, walk distance and
// whether the animal is grazing are supplied by the committed sample.
function cow(scene,elevation,id,pen){
  const seed=Math.imul(id,0x9e3779b1)>>>0
  const {mesh,plant,pose}=bovine(seed,pen?undefined:seed/4294967296,rise)
  const base=new T.Matrix4()
  const size=mesh.scale.x
  mesh.userData.animal=mesh.userData.level=true
  scene.add(mesh)
  let u,v,ground,last,near
  function level(x,z){
    return elevation(mesh.position.x+u*x-v*z,mesh.position.z+v*x+u*z)-ground
  }
  function rise(x,z){
    const m=base.elements
    return (level(m[0]*x+m[8]*z,m[2]*x+m[10]*z)-m[1]*x-m[9]*z)/m[5]
  }
  function draw(row,center,dx,dz,seconds,distance){
    mesh.visible=true
    const detail=distance<26
    // Skip skin uploads while the pose and detail level are unchanged.
    // Distant stock need fewer joint updates than animals beside the eye.
    const sample=Math.floor(seconds*(detail?30:distance<60?10:5))
    if(sample===last&&detail===near)return
    last=sample
    near=detail
    u=dx;v=dz
    mesh.position.copy(center)
    ground=elevation(center.x,center.z)
    const slope=(level(.58*size,0)-level(-.58*size,0))/(1.16*size)
    const bank=(level(0,.21*size)-level(0,-.21*size))/(.42*size)
    mesh.rotation.set(-Math.atan(bank),0,Math.atan(slope),'ZXY')
    base.makeRotationFromQuaternion(mesh.quaternion).scale(mesh.scale)
    mesh.rotateOnWorldAxis(T.Object3D.DEFAULT_UP,atan2(-dz,dx))
    mesh.updateMatrixWorld(true)
    plant()
    pose(seconds,near,{weight:row.action?0:1,phase:row.phase})
  }
  return {draw,mesh}
}

function freight(scene,shadeActor,id,caskRig){
  return {model:drayModel(scene,shadeActor,caskRig),driver:carter(id),mate:caskRig?carter(id+1):null,
    hook:new T.Vector3(),axle:{},front:{},body:{},horse:{},rear:{}}
}
function dray(d,row,center,u,v,seconds,elevation,rig){
  d.motion=row
  d.x=center.x
  d.z=center.z
  d.yaw=atan2(-v,u)
  d.axle.x=d.x-1.26*u;d.axle.z=d.z-1.26*v
  d.front.x=d.x+1.26*u;d.front.z=d.z+1.26*v
  d.steer=row.steer
  d.bales=Bits.drayLoad(row.flags)
  d.parked=!!Bits.parkedDray(row.flags)
  d.seated=!d.parked
  d.unloading=!!Bits.unloading(row.action)
  if(Bits.casks(row.flags)&&!d.parked){
    d.driver.id=row.parent
    d.driver.phase=(row.parent%997)*2.39
    d.driver.style=Bits.drayOutfit(row.power)
    d.mate.style=Bits.mateOutfit(row.controls)
    d.mate.phase=(row.id%997)*2.39
  }
  d.handling=!Bits.casks(row.flags)&&Bits.handlingItem(row.action)!==0
  d.clock=Bits.handling(row.action)/Unit.HZ
  d.pace=d.speed=row.speed/Unit.MM
  d.travel=row.travel/Unit.MM
  d.odometer=d.travel+row.front
  d.visible=true
  drayPose(d,elevation,rig)
  d.model.pose(d,seconds,elevation)
}

function streetCat(row,center,yaw,seconds){
  const seed=(Math.imul(row.id,0x9e3779b1)>>>0)/4294967296
  const size=1+sin(seed*19)*.09,walking=row.action!==1
  const phase=walking?row.travel/(380*size):seconds*.48+seed
  return {x:center.x,y:center.y,z:center.z,yaw,size,walking,phase,coat:coats[Math.floor(seed*coats.length)]}
}

// Append the punter, visitors and carter to the street's figure batches.
// Only the visible packet owns positions. These pools own drawing resources.
export function animalDisplay(scene,air,elevation,shadeActor,metadata,figures,rig){
  const group=new T.Group()
  group.userData.surveyed=true
  scene.add(group)
  const traffic=transportDisplay(group,elevation,shadeActor)
  const cats=catRig(group,shadeActor)
  const birds=birdRig(group,[[pigeon,88],...flyingKinds.map(k=>[k,128])])
  const boats=puntRig(group,figures.batches),hands=boatCrew(group,elevation,shadeActor)
  const drays=new Map(),herd=new Map(),punts=[],delivered=[]
  const bounds=new T.Sphere(new T.Vector3(),1),center=bounds.center
  const pitches=new Map(),stages=[],play=matchRig(elevation),photo=cameraRig()
  const mill=new T.Group(),goods=new T.Group()
  const [gx,gz]=world(...dockPoint(0,0))
  group.add(mill,goods)
  let time=0,eye,production,porters,send,receive,millTime,dockTime
  function setNearby(nearby){
    production=millProduction(group,nearby,air.photometric)
  }
  figures.occupations.push((crowd,shade)=>{
    traffic.people(crowd,shade)
    for(const s of stages){
      if(s.kind===Kind.CRICKET)play(s,s.phase,!!Bits.delivery(s.flags),Bits.reverseEnd(s.flags)?-1:1,eye,birds.view,crowd)
      if(s.kind===Kind.PHOTOGRAPHER)photo(s,eye,birds.view,shade,crowd)
    }
    production?.renderHands(crowd,shade)
    if(mill.visible)porters.draw(crowd,millTime,eye,shade)
    if(goods.visible)receive.draw(crowd,dockTime,eye,shade)
    for(const d of drays.values())if(d.visible){
      shade(d.x,d.y,d.z,2.86,1.48,d.yaw)
      if(d.parked)continue
      d.model.driver(d,crowd,time)
      shade(d.horse.x,d.h,d.horse.z,1.71,.79,d.yaw+d.steer)
    }
    for(const cask of delivered)if(cask.visible){
      const {x,y,z}=cask.position
      shade(x,y-.34,z,.33,.33,0)
    }
    hands.draw(crowd,time,eye)
    boats.begin()
    for(const p of punts)boats.draw(crowd,p.id,p.position,p.yaw,p.distance,time,p.phase)
    boats.finish()
  })
  function frame(rows,seconds,camera,pixels){
    time=seconds
    eye=camera.position
    hands.present(rows,seconds,eye)
    stages.length=0
    let works,loading,unloading
    camera.updateMatrixWorld()
    birds.begin(seconds,camera,pixels)
    cats.reset()
    traffic.begin(rows.find(p=>p.kind===Kind.PLAYER)?.parent)
    punts.length=0
    for(const d of drays.values())d.visible=false
    for(const cask of delivered)cask.visible=false
    let count=0
    for(const c of herd.values())c.mesh.visible=false
    for(const p of rows){
      if(p.kind!==Kind.TRAM&&p.kind!==Kind.CYCLE&&p.kind!==Kind.DRAY&&p.kind!==Kind.CASK&&(p.kind<Kind.CATTLE||p.kind>Kind.BIRD||p.kind===Kind.AIRCRAFT))continue
      const [x,z]=world(p.x/Unit.MM,p.z/Unit.MM)
      center.set(x,p.y/Unit.MM,z)
      const d=camera.position.distanceTo(center)
      const u=(C*p.dx-S*p.dz)/Unit.DIRECTION,v=(S*p.dx+C*p.dz)/Unit.DIRECTION
      const yaw=atan2(u,v)
      if(p.kind===Kind.CRICKET||p.kind===Kind.PHOTOGRAPHER){
        if(!pitches.has(p.id))pitches.set(p.id,{kind:p.kind,x,y:center.y,z,yaw,pitch:p.travel/Unit.MILLIRADIAN})
        const stage=pitches.get(p.id)
        stage.x=x;stage.z=z;stage.y=center.y;stage.yaw=yaw
        stage.pitch=p.travel/Unit.MILLIRADIAN
        stage.phase=p.action/Unit.HZ
        stage.flags=p.flags
        stage.travel=p.travel/Unit.MM
        stage.speed=p.speed/Unit.MM
        stages.push(stage)
        continue
      }
      if(p.kind===Kind.MILL){works=p;continue}
      // In motion, start on the first nearby sample, even behind the eye.
      if(p.kind===Kind.CATTLE&&herdCoats.acquire())continue
      bounds.radius=p.kind===Kind.DRAY||p.kind===Kind.TRAM?7:p.kind===Kind.PUNT?5:2
      if(p.kind!==Kind.DRAY&&!birds.view.intersectsSphere(bounds))continue
      switch(p.kind){
        case Kind.CASK:{
          if(d>120)continue
          if(!delivered.length){
            const cask=part(group,kilderkin)
            cask.traverse(mesh=>{
              if(!mesh.isMesh)return
              mesh.castShadow=false
              mesh.userData.level=true
            })
            delivered.push(cask)
          }
          if(count===delivered.length){
            const cask=delivered[0].clone()
            group.add(cask)
            delivered.push(cask)
          }
          const cask=delivered[count++]
          cask.visible=true
          cask.position.copy(center)
          cask.rotation.set(0,yaw,Math.PI/2,'YXZ')
          cask.updateMatrixWorld(true)
          break
        }
        case Kind.TRAM:
        case Kind.CYCLE:
          traffic.draw(p,center,u,v,seconds,d)
          break
        case Kind.DRAY:{
          if(d>165)continue
          if(!drays.has(p.id))drays.set(p.id,freight(group,shadeActor,p.id,Bits.casks(p.flags)?rig.cask:null))
          const team=drays.get(p.id)
          dray(team,p,center,u,v,seconds,elevation,rig)
          if(team.handling){
            if((x-gx)**2+(z-gz)**2<80**2)unloading=team
            else loading=team
          }
          break
        }
        case Kind.CATTLE:{
          if(d>140)continue
          if(!herd.has(p.id))herd.set(p.id,cow(group,elevation,p.id,p.flags===1))
          herd.get(p.id).draw(p,center,u,v,seconds,d)
          break
        }
        case Kind.CAT:
          if(d<48)cats.draw(streetCat(p,center,yaw,seconds),birds.view,camera.position)
          break
        case Kind.PIGEON:{
          const seed=(p.id%997)*.05,fold=p.action===1?1:0
          const peck=Math.max(0,sin(seconds*3.8+seed))**6
          birds.position.copy(center)
          birds.position.y+=.133*pigeon.span
          birds.draw(pigeon,seed,yaw,fold*(-.408+peck*.708),0,1-fold,fold,center)
          break
        }
        case Kind.BIRD:{
          const seed=(p.id%997)*.05
          birds.position.copy(center)
          const beat=.5+.5*sin(seconds*.98+seed)
          birds.draw(flyingKinds[p.flags],seed,yaw,-.06*cos(p.action*Math.PI*.004),.24,beat)
          break
        }
        case Kind.PUNT:
          if(d<340)punts.push({id:p.flags,position:center.clone(),yaw,distance:d,phase:p.action/Unit.PER_MILLE})
          break
      }
    }
    for(const d of drays.values())if(!d.visible)d.model.pose(d,seconds,elevation)
    // A held team carries its own sling phase, so the pulley cannot run
    // ahead of a cart delayed by a walker on the Witney road.
    mill.visible=!!works
    if(works){
      millTime=loading?.clock??works.action/Unit.HZ
      send??=transfers(mill,elevation,true)
      porters??=worksPorters(mill,elevation)
      porters.update(millTime,eye)
      send(loading,millTime)
    }
    goods.visible=(eye.x-gx)**2+(eye.z-gz)**2<180**2
    if(goods.visible){
      dockTime=unloading?.clock??seconds%120
      receive??=transfers(goods,elevation,false)
      receive(unloading,dockTime)
    }
    production?.update(works?works.action/Unit.HZ:seconds,camera)
    birds.finish()
    cats.finish()
    traffic.finish()
  }
  return {frame,setNearby}
}
