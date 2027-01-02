// Local viewer of an Oxford session. The scene only observes committed rows.
import * as T from 'three'
import {openSimulation} from './engine/simulation/bridge.js'
import {simulationControls} from './viewer/simulationControls.js'
import {startPlace,simulationMaps} from './viewer/simulationMaps.js'
import {places} from './viewer/places.js'
import {eachOutline} from './survey/plan.js'
import {fieldLines} from './survey/mapFields.js'
import {prepareVehicles} from './activity/traffic.js'
import {prepareWardrobe} from './activity/people/skin.js'
import {prepareCats} from './activity/catCoat.js'
import {railway,serviceDisplay} from './viewer/serviceDisplay.js'
import {Unit} from './engine/simulation/protocol.js'
import {sharedStreet} from './viewer/sharedStreet.js'
import {prepareHerd} from './viewer/animalDisplay.js'
import {profile,qualityModes} from './engine/profile.js'
import {createRenderer} from './renderers/index.js'
import {airship,mayfly} from './activity/mayfly.js'
import {chimneys} from './activity/chimneys.js'
import {soundscape} from './activity/sound.js'
import {environment} from './lighting/environment.js'
import {daylight} from './lighting/daylight.js'
import {prepareMinerals} from './lighting/grain.js'
import {graphics} from './lighting/quality.js'
import {workshop,paving} from './core/scene.js'
import {districts,startup,retireDistrict,loadOutlines} from './core/districts.js'
import {sceneDetail} from './core/detail.js'
import {skyline} from './viewer/flight.js'
import {plotIndex} from './survey/plotIndex.js'
import {walkingLevel} from './survey/levels.js'
import {clockParts,setHands,towerSite,towerRadius,towerYaw} from './activity/carfaxMovement.js'
import {heightAt} from './landscape/terrain.js'
import {angle,world,grid} from './survey/southRoads.js'
import {orbit} from './viewer/orbit.js'
import {river} from './water/waterways.js'
import {streamSurfaces} from './landscape/surfaceEngine.js'
import {laneWindow} from './landscape/v2/fieldMap.js'
import {growth} from './landscape/growth.js'
import {aggregate} from './landscape/aggregate.js'
import {clearSites,freeYards} from './world/obstacles.js'
import {clearSouth} from './survey/southGround.js'
import {osneyWalk} from './districts/west/osneyStreets.js'

const $=id=>document.getElementById(id)
const splash=$('loading'),canvas=$('view')
const failed=splash.failed
const terrain=$('terrain'),{metadata}=terrain
const towns=districts(terrain.city,install,retire,failed,prepareHerd)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.25,28000)
const backend=await createRenderer(canvas,scene,()=>{})
const {city,renderer,viewport}=backend
const params=new URLSearchParams(location.search)
const requested=params.get('weather')
const sky=['Rain','Thunderstorm','Snow'].includes(requested)?requested:'Clear'
const air=environment(scene,renderer,city,sky)
$('music').value=''
const audio=soundscape(camera,air.uniforms)
// The title can be used while districts and the simulation are loading.
// Unlock Web Audio on that gesture, including keyboard entry.
for(const event of ['pointerdown','keydown'])
  addEventListener(event,audio.start,{capture:true,once:true})
const s=workshop(scene),plots=plotIndex(),streets=new T.Group()
const playable=Promise.withResolvers()
const map=await splash.atlas,{guide}=map
map.connect((place,mode,current)=>playable.promise
  .then(visit=>current()&&visit(place,mode,current)).catch(failed),places)
map.outlines(loadOutlines,eachOutline,fieldLines)
function stage(message,done,total){
  if(guide.open)guide.stage(message,done,total)
  else splash.stage(message,done,total)
}
function locate(place){
  stage(place[0]==='Map point'?'Finding nearby streets…':`Finding streets around ${place[0]}…`)
  return place
}
const first=location.hash||params.has('lint')||params.has('scenario')?locate(startPlace()):
  splash.first.then(({action,place})=>locate(place?map.resolve(place,places):startPlace(action)))
let ui,tick=0,pendingFrame,releaseFrame
const config={scenario:params.get('scenario')??'day',weather:sky==='Thunderstorm'?'Rain':sky}
// Links to a scheduled service or a round at the bar should arrive
// before the action begins. The two scripted scenarios own their clocks.
const at=params.get('at')
if(config.scenario==='day'&&at&&/^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(at)){
  const [hours,minutes,seconds]=at.split(':').map(Number)
  config.start=((hours*60+minutes)*60+seconds)*Unit.HZ
}
if(config.scenario==='crossing')Object.assign(config,{start:0,count:0})
if(config.scenario==='morning-rush')Object.assign(config,{start:1634400,count:100000})
const sim=openSimulation({
  module:terrain.module,opened:terrain.simulation,config,
  onFrame(frame){
    tick=Number(frame.tick)
    // Hold one loan until the renderer needs it. When Safari misses a
    // refresh, recycle superseded poses without unpacking a whole street.
    releaseFrame?.()
    pendingFrame=frame
    return new Promise(resolve=>{releaseFrame=resolve})
  },
  onEvents:batch=>ui?.events(batch),onError:failed
})
const geometry=towns.start(first,scene,s,plots,streets,
  (done,total)=>stage(`Preparing streets · ${done} of ${total} sections`,done,total),()=>paving(s))
// Each stage tracks the remaining work at a real synchronization point.
// If the other jobs have finished, the next stage can start immediately.
const scenery=Promise.all([geometry.then(lighting=>{
  stage('Preparing ground and masonry textures…')
  return lighting
}),backend.prepare(air),!import.meta.webgpu&&prepareMinerals()]).then(([lighting])=>{
  stage('Lighting the streets…')
  streets.userData.districts=true
  scene.add(streets)
  return daylight(scene,air.uniforms,renderer,false,lighting)
})
const {pavement,inPlot}=plots
const elevation=walkingLevel(pavement)
const elevationClear=(a,b,x,z)=>freeYards(a,b)&&!inPlot(a,b)&&!osneyWalk(a,b)&&clearSites(a,b)&&clearSouth(a,b)&&s.free(x,z)&&!pavement(x,z)
// Each assembly is independent of the downloaded surface scans. Install
// the moving parts in their original draw order once the street is lit.
const cast=Promise.all([sim,prepareWardrobe(),prepareVehicles()]).then(([session])=>
  sharedStreet(scene,air.uniforms,elevation,metadata,session.display.rig))
const groundCover=new T.Group()
const models=startup((function*(){
  const vegetation=growth(groundCover,elevationClear,pavement)
  yield
  const gravel=aggregate(groundCover,elevationClear,elevation)
  yield
  const rail=railway(air.uniforms)
  yield
  return {vegetation,gravel,rail,ship:airship()}
})())
const [lamps,start,session,street,{vegetation,gravel,rail,ship}]=await Promise.all([scenery,first,sim,cast,models])
stage('Placing people and vehicles…')
scene.add(...groundCover.children)
const snapshots=session.display
const {shadows,surfaces,deposits,extend,shadeActor}=lamps
air.uniforms.mineral.onError=failed
const {flow,material:canalSurface}=river(scene,air.uniforms,streamSurfaces(snapshots.compiled,failed))
const clockFace=new T.Group(),movement=clockParts()
const [towerX,towerZ]=world(...towerSite)
clockFace.position.set(towerX,heightAt(towerX,towerZ),towerZ)
clockFace.rotation.y=towerYaw+Math.PI/2-angle
clockFace.translateZ(towerRadius)
clockFace.add(...movement)
clockFace.traverse(o=>{
  if(o.isMesh){
    o.userData.level=true
    shadeActor(o)
  }
})
scene.add(clockFace)
street.attach(shadeActor)
const ground=scene.children.filter(o=>o.userData.groundBounds).flatMap(o=>o.userData.patches?[o,...o.children]:o.children)
const nav=orbit(camera,canvas,elevation,ground)
for(const key in qualityModes)$('quality').add(new Option(key))
$('quality').value=profile.quality
const display=graphics(backend,air,resize,surfaces)
function resize(){
  canvas.style.width=innerWidth+'px'
  canvas.style.height=innerHeight+'px'
  display.setSize(innerWidth,innerHeight)
  camera.aspect=innerWidth/innerHeight
  nav.resize()
  camera.updateProjectionMatrix()
}
resize()
addEventListener('resize',resize)
const detail=sceneDetail(scene,surfaces,deposits,air)
street.setNearby(detail.nearby)
const roofs=skyline(detail.nearby)
const smoke=import.meta.webgpu?null:chimneys(scene,air.uniforms,detail.nearby)
// Moving signals and points have their own visibility and lighting.
// Keep them out of the fixed street cells and their masonry pass.
const services=serviceDisplay(scene,air.uniforms,shadeActor,metadata,canalSurface,rail)
const moored=mayfly(scene,shadeActor,ship)
audio.prepare(pavement,roofs)
function install(group,steps){
  return startup((function*(){
    yield* steps
    group.visible=false
    streets.add(group)
    const meshes=yield* extend(group,null)
    yield* display.prepare(scene,camera,meshes)
    yield* detail.extend(group,meshes,roofs,camera)
    city?.arrive(meshes)
    group.visible=true
  })(),2)
}
function retire(group){
  retireDistrict(group,detail,shadows)
}
terrain.onCityProgress=(done,total)=>{
  if(done===total)stage('Starting pedestrians and traffic…')
  else stage(`Reading terrain and routes · ${Math.floor(100*done/total)}%`,done,total)
}
terrain.onCityProgress(terrain.inflated??0,Number(terrain.dataset.cityBytes))
const simulation=await session.connect()
delete terrain.onCityProgress
const maps=simulationMaps({scene,sun:air.sun,renderer,camera,footways:plots.footways,nav,towns,elevation,simulation,guide,start})
ui=simulationControls(simulation,nav,maps.visit,metadata,maps,roofs,
  ()=>display.photograph(()=>display.render(scene,camera,detail.forward)))
stage('Preparing buildings and shadows…')
await startup(display.prepare(scene,camera))
let last=performance.now(),cx=Infinity,cz=Infinity
let opening=true
function watch(){
  const [a,b]=grid(camera.position.x,camera.position.z)
  if(Math.abs(a-cx)+Math.abs(b-cz)<12)return
  cx=a;cz=b
  return simulation.watch({x:Math.round(1000*a),z:Math.round(1000*b),radius:1000*(profile.crowdRadius+32)})
}
stage('Placing pedestrians and traffic…')
await watch()
await prepareCats(pendingFrame,cx,cz)
await simulation.play(1)
playable.resolve(maps.visit)
if(!guide.open)stage(`Drawing ${start[0]}…`)
function draw(t){
  const start=performance.now()
  const dt=Math.max(0,Math.min(.1,(t-last)/1000))
  if(!opening)display.adaptResolution(t-last)
  last=t
  if(pendingFrame){
    snapshots.accept(pendingFrame)
    releaseFrame()
    pendingFrame=releaseFrame=null
  }
  snapshots.present(t,$('rate').value)
  const distance=ui.follow(snapshots.visible,t,dt)
  maps.frame()
  const {x,y,z}=camera.position
  const ground=elevation(x,z),height=y-ground
  const drop=nav.controls.enabled?nav.predict(t,height):null
  // Follow mode writes a new look target every frame. Only an orbit
  // needs a second centre for loading streets as the gesture settles.
  towns.update(x,z,height,display.range,false,camera,nav.controls.enabled?nav.controls.target:null,drop)
  backend.terrain?.()
  watch()?.catch(failed)
  const seconds=snapshots.time/Unit.HZ
  setHands(movement,seconds)
  clockFace.updateMatrixWorld(true)
  ui.time(tick)
  flow(seconds,camera.position)
  const flight=street.frameRows(snapshots.visible,seconds,camera,ui.firstPerson)
  let sounds
  if(splash.open||guide.open||!Number($('rate').value))audio.map()
  else sounds=audio.frame(flight,pavement,roofs,snapshots,ui.firstPerson,ui.coveredSeat)
  const far=air.update(dt,x,ground,z,distance,camera,sounds,drop?.committed&&height<235?camera.position:null)
  if(camera.far!==far){camera.far=far;camera.updateProjectionMatrix()}
  gravel(camera)
  if(air.sun.castShadow)vegetation(camera,air.uniforms.windTime.value)
  else laneWindow(camera.position)
  services.frame(snapshots.visible,seconds,camera,sounds)
  moored(seconds,camera)
  smoke?.(camera)
  if(air.sun.castShadow&&renderer.shadowMap.needsUpdate){
    detail(camera,true,viewport.height,display.range,air.shadowVolume())
    backend.shadow(scene,camera,air)
  }
  const hidden=detail(camera,air.sun.castShadow,viewport.height,display.range,null,false,ui.driving,nav.controls.enabled)
  if(air.sun.castShadow&&height<50)deposits.update(camera.position,detail.nearby,0)
  const lamps=shadows.select(camera)
  const people=street.draw(camera,seconds,lamps,hidden,viewport.height,sounds)
  sounds?.finish()
  if(!city)shadows.render(camera,lamps,people)
  if(!ui.takePhoto())display.render(scene,camera,detail.forward,ui.driveView)
  // Spend spare time preparing signs just outside the current view and
  // the next terrain upload along a drive, before a turn reveals them.
  if(air.sun.castShadow&&dt>0)
    detail.prepareSkyline(camera,renderer,Math.min(start+14,performance.now()+1),city)
  if(guide.arriving)maps.arrive()
  if(opening){
    opening=false
    splash.connect(action=>{
      audio.start()
      maps.visit(startPlace(action),action).catch(failed)
    })
    if(location.hash&&splash.open){
      splash.close()
      canvas.focus()
    }
  }
}
let stopped=false
backend.animate(t=>{
  if(stopped||backend.lost||air.uniforms.mineral.restoring)return
  // A compact map jump retires the old streets before admitting the
  // destination. Keep servicing uploads even under the map or main menu.
  const paused=guide.open?!guide.arriving:!opening&&splash.open&&$('preparing').hidden
  if(towns.jumping||maps.restoring||paused){
    backend.terrain?.()
    towns.retireCold()
    ui.time(tick)
    audio.map()
    last=t
    return
  }
  if(!backend.beginFrame(display.range,air.sun.castShadow))return
  try{draw(t)}
  catch(error){stopped=true;failed(error)}
  finally{backend.endFrame()}
})
addEventListener('pagehide',e=>{if(!e.persisted)simulation.close()})
