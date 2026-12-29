import {streetPeople} from './viewer/streetPeople.js'
import {gradeWindrush,gradeOxford,buildWindrush,centre,westSteps,northOxfordSteps,
  outskirts,southSteps,architecture,resolveStreets,traceOutskirts,farmland} from './world/construction.js'
import {streetClock} from './activity/streetClock.js'
import {workingBoats} from './water/workingBoats.js'
import {lockKeeper} from './viewer/lockKeeper.js'
import {districts,startup} from './core/districts.js'
import {nearGarden,gardenFloor} from './colleges/worcesterLevels.js'
import {nearMarketRooms,marketLevel} from './districts/central/marketWalk.js'
import {nearMill,millLevel} from './survey/millLevels.js'
import {millProduction} from './activity/millProduction.js'
import {witneyFreight} from './activity/witneyFreight.js'
import {millViews,landscapeVisit,localWindrush,inWindrush,anchorFor,leavingWindrush} from './survey/windrushPlaces.js'
import {northOxfordViews} from './survey/northOxfordViews.js'
import {atlas} from './viewer/atlas.js'
import {growth} from './landscape/growth.js'
import {aggregate} from './landscape/aggregate.js'
import {laneWindow} from './landscape/v2/fieldMap.js'
import {mobile} from './core/device.js'
import {sceneDetail} from './core/detail.js'
import {graphics} from './lighting/quality.js'
import {environment} from './lighting/environment.js'
import {crossingViews,crossingClear} from './rail/crossings.js'
import {yardViews} from './rail/shunting.js'
import {stationView,stationViews,shuttle} from './rail/shuttle.js'
import {osneyWalk} from './districts/west/osneyStreets.js'
import {plainViews,plainWestViews,plainSouthViews,plainEastViews} from './districts/east/plainViews.js'
import {highSouthViews,highNorthViews} from './districts/central/highViews.js'
import {eastViews} from './survey/eastSurvey.js'
import {botanicViews} from './survey/botanicSurvey.js'
import {churchBase,churchViews,churchLevel,nearChurch} from './colleges/stPeterPlan.js'
import {theatreViews,theatreFloor,nearTheatre} from './university/sheldonianPlan.js'
import {libraryViews,libraryFloor,nearLibrary} from './university/libraryPlan.js'
import {cameraViews,cameraDatum,cameraFloor,nearCamera} from './districts/radcliffe/cameraFloorWalk.js'
import {radcliffeViews,bodleianView,schoolsWalkViews} from './survey/radcliffeViews.js'
import {townViews} from './viewer/registration.js'
import {clearSites,freeYards} from './world/obstacles.js'
import {airship,mooring} from './viewer/airship.js'
import {carriage} from './viewer/carriage.js'
import {patrol} from './activity/patrol.js'
import {flight,skyline} from './viewer/flight.js'
import {orbit} from './viewer/orbit.js'
import {plotIndex} from './survey/plotIndex.js'
import {surveyMap,coordinates} from './viewer/map.js'
import {walkingGround} from './survey/walkingGround.js'
import {world,grid,angle} from './survey/southRoads.js'
import {clearSouth} from './survey/southGround.js'
import {river} from './water/waterways.js'
import {southPlaces} from './survey/southPlaces.js'
import {westPlaces} from './survey/westPlaces.js'
import {touchControls} from './viewer/touch.js'
import {installTransport} from './lighting/transport.js'
import {streamTransport} from './lighting/transportPages.js'
import {prepareMinerals} from './lighting/grain.js'
import {prepareLanterns} from './lighting/night.js'
import {daylight} from './lighting/daylight.js'
import {movingSun} from './lighting/movingSun.js'
import {heightAt,uploadTerrain} from './landscape/terrain.js'
import * as T from 'three'
import {workshop,paving} from './core/scene.js'
import {disposeInstanceShape} from './core/instanceGeometry.js'
import {cellar} from './districts/central/cellar.js'
import {clearCellar,threshold,outside} from './districts/central/cellarPlan.js'
import {typewriter} from './activity/typewriter.js'
import {graze,castCattle} from './activity/cattle.js'
import {birds} from './activity/birds.js'
import {chimneys} from './activity/chimneys.js'
import {soundscape} from './activity/sound.js'
import {life} from './activity/life.js'
const $=q=>document.querySelector(q),canvas=$('canvas')
const towns=import.meta.prebuilt&&districts($('#terrain').city,installDistrict,retireDistrict,expandWorld,loadFailed)
// Let WebKit present completed frames independently of scene
// submission. Keep layout and gestures on the original canvas element.
const gpu=import.meta.webgpu?await (await import('../tools/webgpu/viewer.js')).createViewer(canvas):null
const buffer=gpu?new OffscreenCanvas(1,1):canvas.transferControlToOffscreen()
const renderer=new T.WebGLRenderer({canvas:buffer})
// The native city presents directly. Allocate the separate GL drawing
// buffer only while a map or interior is actually rendered through GL.
let nativeRatio=1
function nativeSize(width,height,ratio){
  nativeRatio=ratio
  viewport.width=Math.floor(width*ratio)
  viewport.height=Math.floor(height*ratio)
}
const gl=renderer.getContext(),inFlight=[]
let warmup
// On reload the next city can start building before WebKit has collected
// this one. Release the GL context early unless Back can resume the page.
addEventListener('pagehide',event=>{
  if(event.persisted)return
  renderer.setAnimationLoop(null)
  buffer.removeEventListener('webglcontextlost',releaseBuffers)
  gpu?.dispose()
  renderer.dispose()
  renderer.forceContextLoss()
})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.25,28000)
// Detach Three's resource listeners while their GL context is lost. A
// later district retirement or sign eviction would otherwise delete old
// handles in the new context. Keep the CPU data for the first redraw.
function releaseBuffers(){
  inFlight.length=0
  warmup=null
  if(gpu?.city)return
  const resources=new Set()
  scene.traverse(mesh=>{
    if(mesh.isInstancedMesh)mesh.dispose()
    if(mesh.geometry)resources.add(mesh.geometry)
    if(mesh.material?.map)resources.add(mesh.material.map)
    // Include relief variants and detached source meshes of streamed runs.
    const assets=mesh.userData.assets
    if(assets)for(const asset of assets)if(asset.isBufferGeometry||asset.isTexture)resources.add(asset)
  })
  for(const resource of resources)resource.dispose()
}
buffer.addEventListener('webglcontextlost',releaseBuffers)
const air=environment(scene,renderer,gpu?.city,landscapeVisit?'Scattered':undefined),{sun}=air
const audio=soundscape(camera,air.uniforms)
const s=workshop(scene)
const places=[
  ...[bodleianView,mooring,...townViews,...northOxfordViews,...radcliffeViews,...highSouthViews,...highNorthViews,...eastViews,...botanicViews,...plainViews,...plainWestViews,...plainSouthViews,...plainEastViews].map(([name,a,b,h,...view])=>[name,...world(a,b),h+angle*180/Math.PI,...view]),
  ...southPlaces.map(([name,x,z,h,,,y,tilt])=>[name,x,z,h,y,tilt]),
  ...libraryViews,...cameraViews,...theatreViews,...churchViews,...stationViews,...yardViews,...crossingViews,...westPlaces
].filter(place=>(!import.meta.windrushOnly||inWindrush(place[0]))&&!stationViews.some(view=>view!==place&&view[0]===place[0]))
function linkedIndex(){
  return Math.max(0,places.findIndex(([name])=>anchorFor(name)===location.hash.slice(1)))
}
function centralView([,x,z,,height=1.7]){
  const [a,b]=grid(x,z)
  return a>100&&a<1050&&b> -100&&b<1000&&height<65
}
// The local review tool needs every district and the full instance buffers
// before the first frame applies distance culling.
const review=!import.meta.packed&&import.meta.url.startsWith('http')&&new URLSearchParams(location.search).get('lint')==='pavements'
  ?await import('../tools/pavements.js'):null
// The hash can change during the horizon download. Finish the selected
// regional layout before a cross-region visit requests the larger survey.
const requested=places[linkedIndex()]
const start=localWindrush&&!inWindrush(requested[0])?places.find(([name])=>inWindrush(name)):requested
const staged=localWindrush||!towns&&!review&&centralView(start)&&new URLSearchParams(location.search).get('world')!=='full'
const outer=(staged||towns)&&new T.Group()
const build=steps=>startup(steps,review?Infinity:48)
const splash=$('#loading'),enter=$('#enter'),progress=splash.querySelector('progress')
const entry=new Promise(resolve=>{
  if(review)return resolve()
  enter.hidden=false
  enter.focus()
  splash.onclick=()=>{
    splash.onclick=null
    enter.hidden=true
    resolve()
    audio.start()
  }
})
// Give WebKit a paint between passes, before the next district allocates
// its temporary instance buffers.
function loading(percent,message){
  progress.value=percent
  splash.querySelector('span').textContent=message
  return new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)))
}
await loading(15,'Preparing '+start[0]+'…')
const materials=import.meta.packed&&prepareMinerals()
const inspection=import.meta.packed?null:globalThis.oxWorkshop
let plots,lighting,streetSolids,population,train
let staticRoots,movingRoots,vehiclesAt
function populate(){
  const {footways,pavement,kerb,index}=plots
  index.blocks=s.blocks
  const parts=inspection?.parts
  const {elevation,streetClear}=walkingGround(s.blocks,plots,parts?(a,b)=>clearSites(a,b)&&parts.free(a,b):clearSites)
  if(inspection?.phase==='simulation'){
    return inspection.ready({scene,T,world,grid,elevation,streetClear,footways,pavement,kerb,index,air:air.uniforms})
  }
  if(inspection)staticRoots=scene.children.slice()
  const free=(x,z)=>train.clear(x,z)&&streetClear(x,z)
  const people=life(s,elevation,free,streetClear,air.uniforms,footways,pavement,kerb,index,localWindrush)
  delete s.blocks.fittings
  population={elevation,free,...people}
}
if(import.meta.prebuilt){
  plots=plotIndex()
  ;[lighting]=await Promise.all([towns.start(start,scene,s,plots,outer,fraction=>{progress.value=15+50*fraction},()=>{
    paving(s)
    populate()
  }),
    import.meta.webgpu?gpu.prepareCity():installTransport(air.uniforms,renderer)])
  for(const group of outer.children)if(group.userData.doors)population.addDoors(null,group.userData.doors)
}else{
  if(import.meta.packed)await Promise.all([installTransport(air.uniforms,renderer),prepareLanterns()])
  gradeWindrush()
  if(localWindrush){
    await build(buildWindrush(s))
  }else{
    await build(gradeOxford())
    await build(centre(s))
    await loading(35,'Building the colleges and streets…')
    await build(westSteps(s))
    if(!staged){
      await build(northOxfordSteps(s))
      await build(outskirts(s))
    }
  }
  await build(s.finishSteps())
  if(!localWindrush)await build(southSteps(scene))
  await loading(55,'Laying out streets and terrain…')
  paving(s)
  plots=await build(resolveStreets(scene,s,localWindrush))
  // Record static geometry before moving actors enter the scene.
  streetSolids=review?.solids(scene)
  await loading(70,'Adding people, fields and lighting…')
  await populate()
}
const viewport=gpu?.city?.size??buffer
if(import.meta.prebuilt)await loading(70,'Adding fields and lighting…')
const {inPlot,pavement,footways}=plots
const {elevation,free,observe,occupations,carts,patron,disturbance,crowded,addDoors,walkingRoutes,addOxfordPeople}=population
if(inspection?.phase==='survey'){
  train=shuttle(scene,camera,air.uniforms,audio,elevation)
  scene.children=staticRoots
  await inspection.ready({places,world,grid,angle,elevation,free,parts:inspection.parts,
    lint:review.survey(scene,walkingRoutes(),places,elevation)})
}
if(inspection?.phase==='render')movingRoots=scene.children.slice(staticRoots.length).filter(o=>!o.bindInstances)
const clearField=(a,b)=>freeYards(a,b)&&!inPlot(a,b)&&!osneyWalk(a,b)&&clearSites(a,b)&&clearSouth(a,b)
const unsurfaced=(a,b,x,z)=>clearField(a,b)&&s.free(x,z)&&!pavement(x,z)
const vegetation=growth(scene,unsurfaced,pavement)
const gravel=aggregate(scene,unsurfaced,elevation)
if(!import.meta.prebuilt&&(localWindrush||!staged))await build(farmland(scene,clearField,true))
let expansion,construction
let pending=staged
if(import.meta.prebuilt||outer){
  outer.userData.districts=true
  scene.add(outer)
}else if(!import.meta.prebuilt)await build(farmland(scene,clearField))
await materials
const {shadows,surfaces,deposits,extend,refreshGround,shadeActor}=await daylight(scene,air.uniforms,renderer,staged,lighting)
air.uniforms.mineral.onError=loadFailed
function drawingSuspended(){
  return gl.isContextLost()||air.uniforms.mineral.restoring
}
let districtPrograms=lighting?.programs
lighting=null
function* surroundings(group,builder){
  yield* architecture(builder,group,localWindrush)
  addDoors(builder)
  yield
  if(localWindrush){
    yield* resolveStreets(group,builder,false,plots)
    yield
    addOxfordPeople()
    delete builder.blocks.fittings
    yield
  }else{
    traceOutskirts(group,builder)
    yield* farmland(group,clearField,true)
  }
  yield* farmland(group,clearField)
}
function* attach(group,lighting){
  group.visible=false
  outer.add(group)
  const meshes=yield* extend(group,lighting)
  yield* display.prepare(scene,camera,meshes)
  yield* updateDetail.extend(group,meshes,roof,camera)
  if(gpu?.city&&lighting===null)gpu.city.arrive(meshes)
  group.visible=true
}
function installDistrict(group,steps){
  return schedule((function*(){
    yield* steps
    yield* attach(group,null)
    if(group.userData.doors)population.addDoors(null,group.userData.doors)
  })())
}
function retireDistrict(group){
  if(group.userData.doors)population.removeDoors(group.userData.doors)
  group.removeFromParent()
  const nodes=new Set()
  group.traverse(node=>nodes.add(node))
  updateDetail.remove(group,nodes)
  shadows.remove(nodes)
  for(const mesh of nodes){
    if(mesh.isInstancedMesh)mesh.dispose()
    if(mesh.userData.cow)mesh.retireAnimal()
    if(mesh.geometry?.attributes.fixture)disposeInstanceShape(mesh.geometry)
    // Lettering and paintings belong to the retiring street. The trade
    // atlas is shared by every bookseller, grocer and inn in the city.
    const texture=mesh.userData.lazyTexture&&mesh.material.map
    if(texture&&!texture.userData.tradePrint)texture.dispose()
  }
  for(const resource of group.userData.assets)resource.dispose()
  // Three remembers the last instance attribute bound for a shared shape.
  // After disposal those references must not pin whole street packets.
  for(const buffer of group.userData.buffers)buffer.transfer(0)
}
// An upload has to wait for the next frame before submitting more data.
// Other work can still use the rest of this frame.
function schedule(...tasks){
  return new Promise((resolve,reject)=>{
    const jobs=tasks.map(steps=>({steps,blocked:false}))
    construction={jobs,resolve,reject}
    // A completed packet can hand the unused part of its slice to the
    // next one. Do not extend the deadline or queue an unbounded burst.
    if(handoffs>0&&performance.now()<deadline){
      handoffs--
      queueWork()
    }
  })
}
async function expandWorld(archive){
  const group=new T.Group(),builder=workshop(group,false,{blocks:s.blocks})
  if(import.meta.prebuilt){
    const lighting={}
    await schedule(archive({group,builder,plots,lighting}))
    addDoors(builder)
    addOxfordPeople()
    await schedule(refreshGround(),attach(group,lighting))
  }else{
    if(localWindrush)await schedule(gradeOxford())
    await schedule(surroundings(group,builder))
    await schedule(attach(group),refreshGround())
  }
  pending=false
}
// A posted task can be delivered after its frame's deadline on WebKit.
// Give the builder a guaranteed slice after submitting each frame. Only
// the spare time depends on messages being delivered before the next one.
const work=new MessageChannel()
let queued=false,deadline=0,handoffs=0
function queueWork(){
  if(queued||performance.now()>=deadline)return
  queued=true
  work.port2.postMessage(null)
}
function buildMore(start,seconds,waiting=false){
  // A missed frame is not extra time to spend on the next upload.
  const frame=T.MathUtils.clamp(seconds*1000,1000/120,1000/60)
  const now=performance.now()
  const travelling=aircraft?.travelling
  handoffs=3
  const slice=waiting?8:travelling?frame*.28:1
  deadline=waiting?now+14:Math.min(start+frame*.8,now+(travelling?frame*.66:5))
  for(const job of construction.jobs)if(job.blocked===true)job.blocked=false
  advance(Math.max(now+1,Math.min(now+slice,deadline)))
}
work.port1.onmessage=()=>{
  queued=false
  const now=performance.now()
  if(construction&&!gpu?.saturated&&now<deadline&&!drawingSuspended())advance(Math.min(deadline,now+4))
}
function advance(end){
  const {jobs,resolve,reject}=construction
  try{
    do{
      const job=jobs.shift()
      if(job.blocked){
        jobs.push(job)
        if(jobs.every(task=>task.blocked))return
        continue
      }
      const {steps}=job
      const step=steps.next()
      if(!step.done){
        // A true value reserves an upload for the next frame. A promise
        // waits for its decoder, even if several frames pass in between.
        job.blocked=step.value?.then?step.value:!!step.value
        if(step.value?.then)step.value.then(()=>{
          job.blocked=false
          queueWork()
        },error=>{
          if(construction?.jobs!==jobs)return
          construction=null
          reject(error)
        })
        jobs.push(job)
      }else if(!jobs.length){
        construction=null
        resolve()
        return
      }
    }while(performance.now()<end)
    if(jobs.some(job=>!job.blocked))queueWork()
  }catch(error){
    construction=null
    reject(error)
  }
}
function loadFailed(error){
  console.error(error)
  const help=$('small')
  help.textContent='Could not load the area. Reload to try again.'
  help.classList.add('notice')
  return false
}
function prepareRoute(){
  return expansion??=expandWorld().catch(loadFailed)
}
const {flow,material:canalSurface}=river(scene,air.uniforms)
renderer.shadowMap.needsUpdate=true
const touch=touchControls()
const ground=scene.children.filter(o=>o.userData.groundBounds).flatMap(group=>group.children)
const nav=orbit(camera,canvas,elevation,ground)
function layout(){
  const mobile=document.body.classList.toggle('mobile',!!getComputedStyle(document.body).getPropertyValue('--mobile'))
  if(!mobile&&touch.fast)touch.release()
}
addEventListener('pointerdown',layout)
// Submit all links before the first frame with a new output format.
// Only wait for uniform discovery on later frames, once links are ready.
function submitPrograms(meshes,previous){
  const work=display.prepare(scene,camera,meshes)
  for(;;){
    const step=work.next()
    if(step.done)return previous
    if(step.value)return previous?(function*(){yield* previous;yield* work})():work
  }
}
const display=graphics(renderer,air,prepare=>{
  resize()
  if(prepare)warmup=submitPrograms()
},surfaces,gpu)
surfaces?.prepare(camera,sun,display.range<=1)
let maxRatio,minRatio,frames=0,elapsed=0,slowest=0
function adaptResolution(ms){
  if(minRatio===maxRatio||ms<=0||ms>250)return
  slowest=Math.max(slowest,ms)
  elapsed+=ms
  if(++frames<30)return
  // An isolated upload should not resize every render target twice.
  const average=(elapsed-slowest)/(frames-1)
  elapsed=frames=slowest=0
  const ratio=gpu?.city?nativeRatio:renderer.getPixelRatio()
  const next=average>24?Math.max(minRatio,ratio*.84)
    :average<18?Math.min(maxRatio,ratio*1.08):ratio
  if(Math.abs(next-ratio)>.01){
    if(gpu?.city)nativeSize(document.documentElement.clientWidth,document.documentElement.clientHeight,next)
    else renderer.setPixelRatio(next)
  }
}
function resize(){
  layout()
  // Pin the CSS dimensions before resizing the backing store. Otherwise
  // a high-DPI canvas can expand the layout viewport during this pass.
  const {clientWidth:width,clientHeight:height}=document.documentElement
  canvas.style.width=width+'px'
  canvas.style.height=height+'px'
  ;[minRatio,maxRatio]=display.resolution(width,height)
  elapsed=frames=slowest=0
  if(gpu?.city)nativeSize(width,height,maxRatio)
  else renderer.setDrawingBufferSize(width,height,maxRatio)
  camera.aspect=width/height;nav.resize();camera.updateProjectionMatrix()
}
resize();addEventListener('resize',resize)
await loading(90,'Preparing the view…')
// Let WebKit link while we index the scene.
if(display.range>1||!surfaces)warmup=submitPrograms()
if(districtPrograms){
  warmup=submitPrograms(districtPrograms,warmup)
  districtPrograms=null
}
const updateDetail=sceneDetail(scene,surfaces,deposits,air)
const roof=skyline(updateDetail.nearby)
// An ArrayCamera with no colour views lets Three update the sun map
// without compiling and drawing a second, forward version of the city.
const shadowView=new T.ArrayCamera()
const vehicleStart=scene.children.length
if(inspection?.phase==='render')vehiclesAt=scene.children.length
const ship=airship(scene,camera)
const boats=workingBoats(scene,canalSurface,elevation,shadeActor)
const keeper=lockKeeper(boats,canvas)
const mooringIndex=places.findIndex(place=>place[0]===mooring[0])
const menu=$('select'),pos=new T.Vector3(),mode=$('#mode')
const fly=$('#fly'),keys=new Set()
let yaw,pitch,drag,aircraft,flyerPosition,flying=false
const ruler=$('#ruler'),metres=$('#metres'),needle=$('#needle')
let rulerWidth,compassYaw
const distances=[1,2,5,10,20,25,50,100,200,250,500,1000,2000,5000]
const flyBirds=birds(scene,air.uniforms,updateDetail.nearby,elevation,free,shadeActor)
const smoke=chimneys(scene,air.uniforms,updateDetail.nearby)
const production=millProduction(scene,updateDetail.nearby,air.uniforms.photometric)
const freight=witneyFreight(scene,elevation,updateDetail.inView,shadeActor)
occupations.push(production.renderHands,freight.renderDrivers,boats.renderHands)
let worksClock=0
function nearbyActivity(x,y,z){
  if(flyerPosition){
    const p=flyerPosition
    if((x-p.x)**2+(z-p.z)**2+(y-p.y-2)**2<49)return true
  }
  return disturbance(x,y,z)||freight.disturbance(x,y,z)
}
const compare=surveyMap(scene,sun,renderer,camera,footways,(x,z)=>{
  enableOrbit(true)
  nav.visit(x,z,elevation(x,z)+95,angle,-Math.PI/2+.001,0)
})
train=shuttle(scene,camera,air.uniforms,audio,elevation)
const {cabs}=carts
const cab=carriage(cabs,camera,free,air.uniforms)
let inCab=false
const toolbar=$('nav'),more=$('#more')
function options(open){
  if(open&&!$('#blend').hidden)$('#survey').click()
  toolbar.classList.toggle('open',open)
  more.setAttribute('aria-expanded',String(open))
}
more.onclick=()=>options(!toolbar.classList.contains('open'))
const barToggle=$('#barToggle'),fullscreen=$('#fullscreen'),fullscreenError=$('#fullscreenError')
function compactBar(compact){
  options(false)
  toolbar.classList.toggle('compact',compact)
  barToggle.title=barToggle.ariaLabel=compact?'Expand toolbar':'Collapse toolbar'
  barToggle.setAttribute('aria-expanded',String(!compact))
  if(compact)$('#atlasButton').after(fullscreen)
  else $('#survey').before(fullscreen)
}
barToggle.onclick=()=>compactBar(!toolbar.classList.contains('compact'))
function fullscreenState(){
  const label=document.fullscreenElement?'Exit fullscreen':'Fullscreen'
  fullscreen.title=fullscreen.ariaLabel=label
  fullscreen.querySelector('span').textContent=label
  fullscreen.hidden=!document.fullscreenEnabled
}
fullscreenState()
document.addEventListener('fullscreenchange',fullscreenState)
fullscreen.onclick=async()=>{
  fullscreenError.hidden=true
  try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
    options(false)
    canvas.focus()
  }catch{
    compactBar(false)
    options(true)
    fullscreenError.textContent='This browser blocked the fullscreen change.'
    fullscreenError.hidden=false
  }
}
addEventListener('pointerdown',e=>{
  if(toolbar.classList.contains('open')&&!e.target.closest('#tools,#more'))options(false)
})
$('#survey').addEventListener('click',()=>{
  options(false)
})
$('#closeMap').onclick=()=>$('#survey').click()
const cellarAction=$('#cellarAction')
let basement,writer,below=false
function offerAction(walking){
  const enter=walking&&!below&&!cabs.busy&&indoorFloor==null&&pos.x<threshold[0]&&Math.hypot(pos.x-threshold[0],pos.z-threshold[1])<2.85
  const leave=below&&pos.z>5.45
  const write=below&&!writer.open&&Math.abs(pos.x)<1.32&&pos.z<.68
  cellarAction.hidden=!(enter||leave||write)
  if(!cellarAction.hidden){
    const label=enter?'Open private door':leave?'Return to market':'Use typewriter'
    if(cellarAction.textContent!==label+' · E')cellarAction.textContent=label+' · E'
  }
}
cellarAction.onclick=()=>{
  keys.clear();drag=null;touch.release()
  canvas.focus()
  if(!below){
    if(!basement){
      basement=cellar(elevation(...outside)+.025)
      writer=typewriter(basement,audio,canvas)
    }
    cab.controls(false)
    display.reset()
    below=true
    pos.set(1.225,1.65,threshold[1])
    yaw=0;pitch=-.38
    indoorFloor=basement.level(pos.z)
  }else if(pos.z>5.45){
    below=false
    pos.set(outside[0],1.65,outside[1])
    indoorFloor=undefined
    yaw=-Math.PI/2;pitch=0
  }else writer.show(true)
  cellarAction.hidden=true
}
function setMode(next){
  if(hire.open)hire.close()
  if(below){
    writer.show(false)
    below=false
    indoorFloor=undefined
  }
  cellarAction.hidden=true
  options(false)
  train.leave()
  if(next!=='ship')ship.leave()
  inCab=next==='carriage'
  if(!inCab)cabs.leave()
  document.body.classList.toggle('passenger',inCab||next==='ship')
  document.body.classList.remove('riding','exterior')
  const walking=next==='walk'||inCab||next==='ship'
  flying=next==='flight'
  nav.controls.enabled=next==='orbit'
  document.body.classList.toggle('walking',walking)
  document.body.classList.toggle('flying',flying)
  mode.textContent=walking?'Orbit':'Walk'
  fly.textContent=flying?'Orbit':'Fly'
  if(flying)$('#tools').prepend(fly)
  else more.before(fly)
  if(!flying)aircraft?.hide()
  $('small').classList.remove('notice')
  $('small').textContent=flying?'E to lift off · Q to descend · W/S to fly · A/D to turn · Shift for speed'
    :walking?'Drag to look · WASD to move · Shift to hurry':'Drag to orbit · Right drag to pan · Scroll to zoom · Double-click to approach'
  keys.clear()
  touch.mode(inCab?'walk':next)
  drag=null
  canvas.focus()
}
let indoorFloor
function walkable(x,z,from){
  if(import.meta.prebuilt&&!plots.physical.ready(x,z))return false
  return crossingClear(x,z,from)&&carts.clearForWalker(x,z)&&freight.clear(x,z)&&free(x,z)
}
function startWalking(floor){
  pos.y=1.65
  setMode('walk')
  indoorFloor=floor
  pitch=T.MathUtils.clamp(pitch,-.46,.46)
  camera.near=.06;camera.fov=68;camera.updateProjectionMatrix()
}
function embark(walkIn=false){
  if(!walkIn)startWalking()
  const heading=train.board(pos,walkIn)
  if(!walkIn){yaw=heading;pitch=0}
  camera.near=.04;camera.fov=76;camera.updateProjectionMatrix()
  document.body.classList.add('riding')
  $('#carriageView').textContent='Outside'
  $('small').textContent='WASD to walk · E to interact · C for the outside view'
}
function alight(){
  const station=train.alight(pos)
  selectPlace(places.indexOf(station))
  pitch=0
  startWalking()
}
function boardShip(tour){
  if(!ship.aboard){
    setMode('ship')
    document.body.classList.add('riding','exterior')
    $('small').textContent='Drag to look around · C to switch views · Esc to return to the meadow'
    ship.enter(tour)
  }
  if(tour)ship.fly()
  canvas.focus()
}
$('#gondola').onclick=()=>boardShip(false)
$('#tour').onclick=()=>boardShip(true)
$('#shipView').onclick=()=>{ship.toggle();canvas.focus()}
$('#disembark').onclick=()=>visit(mooringIndex,true)
const hire=$('#hire'),hireForm=$('#hireForm')
function updateSummons(){
  $('#summon').textContent=hireForm.querySelector(':checked').dataset.call
}
$('#hail').onclick=()=>{
  if($('#hail').hidden||$('#cab').hidden||cabs.busy)return
  const roadside=cabs.pickup(pos)
  // On the far side of a wide rank only the cabs standing there are in reach.
  if(!roadside&&!cabs.rank(pos))return
  for(const input of hireForm.elements.kind){
    const label=input.closest('label'),waiting=cabs.rank(pos,input.value)
    input.disabled=label.hidden=!roadside&&!waiting
    if(input.checked&&label.hidden)hireForm.elements.kind.value=''
    label.classList.toggle('waiting',!!waiting)
  }
  updateSummons()
  keys.clear();touch.release();drag=null
  options(false)
  hire.showModal()
}
hireForm.onchange=updateSummons
hireForm.querySelector('header button').onclick=()=>hire.close()
hire.onclick=e=>{if(e.target===hire)hire.close()}
hire.onclose=()=>canvas.focus()
hireForm.onsubmit=e=>{
  e.preventDefault()
  if(cab.offer(pos,hireForm.elements.kind.value))hire.close()
  else $('#summon').textContent='No cab free · Try again'
}
$('#cabMap').onclick=()=>$('#atlasButton').click()
$('#cabRoute').onclick=()=>{
  if(cabs.busy&&!cabs.destination)cabs.book()
  canvas.focus()
}
$('#cabView').onclick=()=>{cabs.toggle();cab.reset();canvas.focus()}
function leaveCarriage(){
  if(inCab){
    yaw=cab.alight(pos,carts.clear)
    pitch=0
    startWalking()
  }else cabs.leave()
  canvas.focus()
}
$('#cabLeave').onclick=leaveCarriage
$('#train').onclick=()=>visit(places.indexOf(stationView))
$('#whistle').onclick=()=>{
  train.whistle()
  canvas.focus()
}
$('#boarding').onclick=()=>{
  if(train.riding)alight()
  else if(train.available())embark()
  else {yaw=train.nextTrain(pos);pitch=0}
  canvas.focus()
}
$('#changeTrain').onclick=()=>{
  const transfer=train.connection
  if(!transfer)return
  alight()
  yaw=train.nextTrain(pos,null,transfer)
}
$('#carriageView').onclick=()=>{
  touch.release()
  ;[yaw,pitch]=train.toggle(yaw,pitch)
  document.body.classList.toggle('exterior',train.outside)
  $('small').textContent=train.outside?'Drag to orbit · W/S for distance · A/D along train · C to return':'WASD to walk · E to interact · C for the outside view'
  canvas.focus()
}
for(const button of [$('#interact'),$('#connect')])button.onclick=()=>{
  const look=train.interact(button.id==='connect')
  if(look)[yaw,pitch]=look
  canvas.focus()
}
let destination=0,dismissVisit
function visit(i,instant=false){
  dismissVisit?.()
  const ticket=++destination
  i=(i+places.length)%places.length
  const outside=pending&&(localWindrush?!inWindrush(places[i][0]):!centralView(places[i]))
  // Only the opening location has already been installed. A changed
  // hash during startup still needs the usual destination reservation.
  const opening=ticket===1&&places[i]===start
  const preparation=towns&&!opening?towns.destination(places[i],outside,flying):outside?prepareRoute():null
  if(preparation&&!flying){
    const help=$('small'),previous=help.textContent
    const status='Preparing '+places[i][0]+'…'
    help.textContent=status
    help.classList.add('notice')
    dismissVisit=()=>{
      dismissVisit=null
      if(help.textContent===status){
        help.textContent=previous
        help.classList.remove('notice')
      }
    }
    preparation.then(result=>{
      if(ticket!==destination)return
      dismissVisit()
      if(result!==false)visit(i,instant)
    })
    return
  }
  const [name,x,z,heading,y=1.7,tilt=0]=places[i]
  const works=millViews.some(view=>view[0]===name)
  const church=churchViews.includes(places[i])
  const cameraRoom=cameraViews.includes(places[i])
  const indoor=church||cameraRoom||theatreViews.includes(places[i])||libraryViews.includes(places[i])
  const bearing=T.MathUtils.degToRad(heading)
  if(flying){
    options(false)
    if(!$('#blend').hidden)$('#survey').click()
    aircraft.travelTo(x,z,bearing,y,preparation)
    canvas.focus()
  }else if(name===mooring[0]){
    if(!$('#blend').hidden)$('#survey').click()
    setMode('orbit')
    nav.visit(x,z,elevation(x,z)+y,bearing,T.MathUtils.degToRad(tilt),0)
  }else if(works||indoor||yardViews.includes(places[i])||crossingViews.includes(places[i])||schoolsWalkViews.some(v=>v[0]===name)){
    if(!$('#blend').hidden)$('#survey').click()
    pos.set(x,1.65,z)
    startWalking(works?elevation(x,z)+y-1.65:church?heightAt(...churchBase)+y:cameraRoom?cameraDatum()+y:indoor?y:undefined)
    yaw=bearing;pitch=T.MathUtils.degToRad(tilt)
  }else if(stationViews.includes(places[i])){
    if(!$('#blend').hidden)$('#survey').click()
    startWalking()
    yaw=train.nextTrain(pos,places[i]);pitch=0
  }else if(name===bodleianView[0]){
    // Look back at the pilot from the Arts End, low over the paving.
    board(x,z,bearing,{look:-2.36,tilt:.26})
  }else{
    setMode('orbit')
    nav.visit(x,z,elevation(x,z)+Math.max(y,1.7),bearing,T.MathUtils.degToRad(tilt),instant?0:1200)
  }
  selectPlace(i)
}
function selectPlace(i){
  const [name,x,z,heading]=places[i]
  const [lat,lon]=coordinates(x,z)
  menu.selectedIndex=i
  const anchor=anchorFor(name)
  history.replaceState(null,'','#'+anchor)
  $('#street').href='https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+lat+','+lon+'&heading='+(heading+360-angle*180/Math.PI)%360
  $('#earth').href='https://earth.google.com/web/@'+lat+','+lon+',65a,225d,35y,346h,55t,0r'
}
places.forEach(([name])=>menu.add(new Option(name)))
menu.onchange=()=>visit(menu.selectedIndex)
const guide=atlas(places,visit,stationViews)
$('#atlasButton').onclick=()=>{
  options(false)
  if(!$('#blend').hidden)$('#survey').click()
  keys.clear()
  touch.release()
  drag=null
  guide.show(nav.controls.enabled?nav.controls.target:pos,flying,cabs.busy&&!cabs.destination?cabs:null,train.itinerary)
}
function enableOrbit(top=false){
  if(below){
    pos.set(outside[0],1.65,outside[1])
    yaw=Math.PI/2;pitch=0
  }
  if(ship.aboard)return visit(mooringIndex,true)
  if(inCab)leaveCarriage()
  if(nav.controls.enabled)return
  if(flying)pitch=top?-Math.PI/2:aircraft.grounded?0:-.55
  if(train.riding&&!train.outside){
    ;[yaw,pitch]=train.toggle(yaw,pitch)
    yaw=train.ride(pos,yaw,pitch,patron)
    pos.y-=elevation(pos.x,pos.z)
  }
  setMode('orbit')
  nav.visit(pos.x,pos.z,elevation(pos.x,pos.z)+pos.y,yaw,pitch,0)
}
fly.onclick=()=>{
  if(flying)return enableOrbit()
  const start=nav.controls.enabled&&pos.y>15?nav.controls.target:pos
  board(start.x,start.z,yaw)
}
function flyer(){
  aircraft??=flight(scene,camera,free,elevation,touch,roof,crowded)
  return aircraft.machine
}
const inspectTown=patrol(flyer,elevation,roof)
function board(x,z,bearing,view){
  if(!$('#blend').hidden)$('#survey').click()
  inspectTown.stop()
  flyer()
  if(!aircraft.board(x,z,bearing,view)){
    const help=$('small')
    help.textContent='Move closer to an open street to fly'
    help.classList.add('notice')
    setTimeout(()=>help.classList.remove('notice'),3500)
    return
  }
  setMode('flight')
}
$('#viewpoint').onclick=()=>{aircraft.toggle();canvas.focus()}
canvas.addEventListener('wheel',e=>{
  if(!flying)return
  e.preventDefault()
  aircraft.zoom(Math.exp(Math.sign(e.deltaY)*.1))
},{passive:false})
mode.onclick=()=>{
  if(ship.aboard)return visit(mooringIndex,true)
  if(inCab)return leaveCarriage()
  if(flying){
    if(!aircraft.grounded){
      aircraft.land()
      canvas.focus()
      return
    }
    pos.copy(aircraft.position)
    pitch=0
  }else if(!nav.controls.enabled)return enableOrbit()
  else{
    const floor=indoorLevel(pos.x,pos.z,camera.position.y-1.65,true)
    if(floor!=null)return startWalking(floor)
    if(walkable(pos.x,pos.z))return startWalking()
    const {x,z}=nav.controls.target
    let landing=walkable(x,z)?[x,z]:null
    // A roof or yard wall can be under the orbit target. Look for a nearby
    // open point before dropping the eye to pedestrian height.
    for(let radius=1;!landing&&radius<=24;radius++){
      for(let j=0;j<24;j++){
        const a=x+Math.cos(j*Math.PI/12)*radius,b=z+Math.sin(j*Math.PI/12)*radius
        if(walkable(a,b)){landing=[a,b];break}
      }
    }
    if(!landing){
      $('small').textContent='Move closer to the modelled streets to walk'
      return
    }
    pos.set(landing[0],1.65,landing[1])
  }
  startWalking()
}
$('#plan').onclick=()=>{enableOrbit(true);nav.north(true)}
$('#north').onclick=()=>{
  if(flying)return aircraft.faceNorth()
  enableOrbit()
  nav.north(false)
}
function zoom(by){
  if(flying)return aircraft.zoom(by)
  enableOrbit()
  nav.zoom(by)
}
$('#closer').onclick=()=>zoom(.67)
$('#farther').onclick=()=>zoom(1.5)
addEventListener('keydown',e=>{
  if(splash.open||guide.open||hire.open)return
  if(writer?.open){
    if(e.key==='Escape')writer.show(false)
    return
  }
  if(e.code==='KeyE'&&!cellarAction.hidden&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&e.target.tagName!=='SELECT'){
    if(!e.repeat)cellarAction.click()
    e.preventDefault();return
  }
  if(e.key==='Escape'&&toolbar.classList.contains('open')){options(false);canvas.focus();return}
  if(e.target.tagName==='SELECT'||e.target.id==='mix'||e.ctrlKey||e.altKey||e.metaKey)return
  if(keeper.key(e)){e.preventDefault();keys.delete(e.code);return}
  if(e.key==='Escape'&&cabs.busy){leaveCarriage();return}
  if(e.key==='Escape'){enableOrbit();return}
  if(flying&&e.code==='KeyL'&&!aircraft.grounded){
    if(!e.repeat)mode.click()
    return
  }
  const platform=!$('#rail').hidden&&!$('#boarding').hidden?'boarding':null
  const action={KeyG:'atlasButton',KeyF:train.riding||inCab||ship.aboard?null:'fly',KeyT:'train',
    KeyC:flying?'viewpoint':ship.aboard?'shipView':inCab?'cabView':train.riding?'carriageView':null,
    KeyH:train.riding?'whistle':flying||cabs.busy||ship.aboard?null:'hail',
    KeyB:platform,KeyE:train.riding?'interact':platform,KeyR:train.riding?'connect':null
  }[e.code]||{m:'survey','+':'closer','=':'closer','-':'farther'}[e.key]
  if(action){if(!e.repeat)$('#'+action).click();e.preventDefault();return}
  if(e.key==='Home'){visit(0);return}
  if(nav.controls.enabled){
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      visit(menu.selectedIndex+(e.key==='ArrowLeft'?-1:1));e.preventDefault()
    }
  }else{
    if(flying&&e.code==='Space'&&e.target===canvas)e.preventDefault()
    keys.add(e.code)
  }
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',()=>keys.clear())
canvas.onpointerdown=e=>{if(nav.controls.enabled||drag||writer?.open)return;canvas.focus();canvas.setPointerCapture(e.pointerId);drag=e}
canvas.onlostpointercapture=()=>drag=null
canvas.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.pointerId)return
  const dx=e.clientX-drag.clientX,dy=drag.clientY-e.clientY
  drag=e
  if(flying)return aircraft.drag(dx,dy)
  if(ship.aboard)return ship.drag(dx,dy)
  if(inCab)return cab.drag(dx,dy)
  yaw+=dx*.0035
  pitch=T.MathUtils.clamp(pitch+dy*.0035,-1.54,train.outside?-.012:1.54)
}
function indoorLevel(x,z,feet,snap=false){
  if(nearGarden(x,z))return gardenFloor(x,z,feet)
  if(nearMarketRooms(x,z))return marketLevel(x,z,feet,heightAt(x,z),snap)
  if(nearMill(x,z))return millLevel(...grid(x,z),feet,snap)
  if(nearChurch(x,z)){
    const base=heightAt(...churchBase)
    return churchLevel(x,z,snap?feet:indoorFloor??base,base,walkable)
  }
  if(nearCamera(x,z))return cameraFloor(x,z,feet,snap)
  return nearLibrary(x,z)?libraryFloor(x,z,feet,snap):theatreFloor(x,z,feet,snap)
}
function indoorStep(x,z){
  if(below){
    if(clearCellar(x,z)){
      pos.x=x;pos.z=z
      indoorFloor=basement.level(z)
    }
    return
  }
  const floor=indoorLevel(x,z,indoorFloor??elevation(pos.x,pos.z))
  if(floor===null||floor===undefined&&!walkable(x,z))return
  if(floor!==undefined&&nearMill(x,z)&&!freight.clear(x,z))return
  indoorFloor=floor
  pos.x=x;pos.z=z
}
function move(a,b){
  if(!a&&!b)return
  const dx=Math.sin(yaw)*a+Math.cos(yaw)*b,dz=-Math.cos(yaw)*a+Math.sin(yaw)*b
  if(below||nearGarden(pos.x,pos.z)||nearMarketRooms(pos.x,pos.z)||nearChurch(pos.x,pos.z)||nearMill(pos.x,pos.z)||nearTheatre(pos.x,pos.z)||nearLibrary(pos.x,pos.z)||nearCamera(pos.x,pos.z)){
    // Sample even a running diagonal more finely than the narrow winders.
    const steps=Math.ceil(Math.hypot(dx,dz)/.075)
    for(let i=0;i<steps;i++){
      indoorStep(pos.x+dx/steps,pos.z)
      indoorStep(pos.x,pos.z+dz/steps)
    }
    return
  }
  if(walkable(pos.x+dx,pos.z,pos))pos.x+=dx
  if(walkable(pos.x,pos.z+dz,pos))pos.z+=dz
  if(!cabs.busy&&train.entry(pos.x,pos.z,dx,dz))embark(true)
}
const k=key=>Number(keys.has(key))
let last=0
const presentPeople=streetPeople(population,shadows,flyBirds,!!gpu?.city)
const castPeople=!gpu?.city&&movingSun(scene,renderer,air.uniforms,freight,boats,castCattle)
let lowOrbit=false
const streetTime=streetClock(population,train,()=>({
  walking:!nav.controls.enabled&&!flying&&!train.riding&&!inCab&&!ship.aboard,
  below,indoors:indoorFloor!=null,eye:camera.position,pos,night:air.uniforms.night.value,flyerPosition
}),()=>guide.open||document.hidden,()=>inspector?.())
function linkedView(){
  visit(linkedIndex(),!last)
}
if(inspection?.phase==='render'){
  await inspection.ready({places,world,grid,angle,elevation,T,scene,renderer,updateDetail,shadows,vegetation,
    flow,air,patron,deposits,display,shadowView,camera,nav,anchorFor,
    moving:new Set([...movingRoots,...scene.children.slice(vehiclesAt)])})
}
linkedView()
addEventListener('hashchange',linkedView)
if(mobile&&!gpu?.city)shadows.prepare(camera)
if(review){
  await loading(95,'Checking pavements and pedestrian routes…')
  review.inspect(streetSolids,walkingRoutes(),places,elevation,(x,z,heading,focus,near)=>{
    setMode('orbit')
    menu.selectedIndex=places.findIndex(([name])=>name===near)
    nav.visit(x,z,elevation(x,z)+1.7,heading,-.09,0)
    nav.controls.target.set(focus.x,elevation(focus.x,focus.z)+1.05,focus.z)
    nav.controls.update()
  })
  streetSolids=null
}
flyer()
// Include the starting workshop and carts in the mobile shader warmup.
// Walking normally places the eye on the first animation frame.
if(mobile&&indoorFloor!=null&&nearMill(pos.x,pos.z)){
  camera.position.set(pos.x,indoorFloor+1.65,pos.z)
  camera.rotation.set(pitch,-yaw,0,'YXZ')
  production.update(0,camera,false)
  freight.update(0,camera.position)
}
if(surfaces&&display.range<=1)await startup(surfaces.prepareVehicles(camera),4)
else if(!gpu?.city){
  // Vehicles arrive after the first compile. Submit their shaders even
  // if WebKit hasn't finished linking the street materials yet.
  renderer.initTexture(aircraft.machine.card.material.map)
  const meshes=[]
  for(let i=vehicleStart;i<scene.children.length;i++)scene.children[i].traverse(mesh=>meshes.push(mesh))
  warmup=submitPrograms(meshes,warmup)
}
if(!enter.hidden){
  await loading(100,start[0]+' is ready')
  // Finish linked shader uniforms while the visitor is reading. Leave
  // pending programs for the normal frame budget once Enter is pressed.
  function prepareView(){
    if(enter.hidden||!warmup||drawingSuspended())return
    const end=performance.now()+4
    do{
      const step=warmup.next()
      if(step.done){warmup=null;return}
      if(step.value)break
    }while(performance.now()<end)
    requestAnimationFrame(prepareView)
  }
  if(warmup)requestAnimationFrame(prepareView)
}
await entry
await loading(100,'Opening Oxford…')
audio.prepare(pavement,roof)
const inspector=!import.meta.packed&&new URLSearchParams(location.search).get('inspect')==='walkers'
  ?(await import('../tools/walkInspector.js')).inspectWalkers(canvas,camera,observe,plots.index):null
if(!review?.batch){
  function resume(){
    streetTime.stop()
    if(!document.hidden)streetTime.start()
  }
  document.addEventListener('visibilitychange',resume)
  addEventListener('pagehide',streetTime.stop)
  addEventListener('pageshow',e=>{if(e.persisted)resume()})
  resume()
}
if(!review?.batch)renderer.setAnimationLoop(t=>{
  // OffscreenCanvas keeps delivering frames between loss and restore.
  // Don't queue fences or compile programs against the lost context.
  if(drawingSuspended())return
  if(guide.open){
    audio.map();last=t;return
  }
  if(gpu&&!gpu.begin())return
  try{renderFrame(t)}finally{gpu?.end()}
})
function renderFrame(t){
  const frameStart=performance.now()
  // An explicit jump out of the standalone starting area waits for the
  // whole county. Give that work the intervening frames while the old
  // view is still on screen. Keep servicing input, uploads and animation.
  const jumping=!import.meta.prebuilt&&dismissVisit&&construction
  if(jumping&&last&&t-last<65){
    buildMore(frameStart,0,true)
    return
  }
  // A saturated GPU can accept several stale views in a burst, then
  // block the next frame. Poll the oldest fence without waiting.
  const pace=!gpu?.city&&!mobile&&display.range>1&&!below&&sun.castShadow
  if(inFlight.length===2){
    if(pace&&gl.clientWaitSync(inFlight[0],0,0)===gl.TIMEOUT_EXPIRED)return
    gl.deleteSync(inFlight.shift())
  }
  if(last&&!jumping)adaptResolution(t-last)
  const elapsed=last?Math.min(2,(t-last)/1000):0
  const seconds=Math.min(.25,elapsed)
  const dt=Math.min(.05,seconds);last=t
  patron.hide()
  ship.step(seconds)
  const onStreet=!nav.controls.enabled&&!flying&&!train.riding&&!inCab&&!ship.aboard&&!below&&indoorFloor==null
  train.step(seconds,onStreet?pos:null)
  const stop=train.currentStop
  if(stop&&stop!==places[menu.selectedIndex])selectPlace(places.indexOf(stop))
  if(cabs.riding&&!inCab){
    setMode('carriage')
    document.body.classList.add('riding','exterior')
    camera.near=.045;camera.fov=78;camera.updateProjectionMatrix()
    cab.reset()
    $('small').textContent='Drag to look around · C to switch views · Esc to alight'
  }
  const fast=touch.fast||k('ShiftLeft')||k('ShiftRight')
  let focus=pos,distance=0,walked=0
  if(nav.controls.enabled){
    distance=nav.frame(t)
    const px=innerHeight/(2*Math.tan(T.MathUtils.degToRad(camera.fov/2))*distance)
    const span=distances.find(n=>n*px>63)||5000
    const label=span+' m'
    if(metres.textContent!==label)metres.textContent=label
    const width=Math.round(span*px*10)/10
    if(rulerWidth!==width){
      ruler.style.width=width+'px'
      rulerWidth=width
    }
    focus=nav.controls.target
    const {x,y,z}=camera.position
    pos.set(x,y-elevation(x,z),z)
    yaw=-nav.controls.getAzimuthalAngle()
    pitch=nav.controls.getPolarAngle()-Math.PI/2
  }else if(inCab||ship.aboard){
    const vehicle=inCab?cab:ship
    vehicle.drag(dt*360*(k('ArrowRight')-k('ArrowLeft')),dt*280*(k('ArrowUp')-k('ArrowDown')))
    yaw=vehicle.ride(pos,patron)
    pos.y-=elevation(pos.x,pos.z)
    pitch=camera.rotation.x
  }else if(flying){
    const forward=k('KeyW')+k('ArrowUp')-k('KeyS')-k('ArrowDown')
    const steer=k('KeyD')+k('ArrowRight')-k('KeyA')-k('ArrowLeft')
    const rise=k('KeyE')+k('Space')-k('KeyQ')
    // Advance the whole elapsed frame in bounded steps on slow devices.
    const steps=Math.max(1,Math.ceil(seconds/.05)),tick=seconds/steps
    for(let i=0;i<steps;i++)
      yaw=aircraft.fly(tick,t*.001-(steps-1-i)*tick,forward,steer,rise,fast)
    pos.copy(aircraft.position)
    pos.y-=elevation(pos.x,pos.z)
    pitch=camera.rotation.x
    distance=pos.y
  }else{
    const d=dt*2.6*(fast?2.5:1)
    yaw+=dt*1.6*(k('ArrowRight')-k('ArrowLeft'))
    const forward=d*(touch.left.y+k('KeyW')+k('ArrowUp')-k('KeyS')-k('ArrowDown'))
    const side=d*(touch.left.x+k('KeyD')-k('KeyA'))
    if(!train.riding){
      const {x,z}=pos
      move(forward,side)
      if(!train.riding)walked=Math.hypot(pos.x-x,pos.z-z)
    }else if(train.walk(forward,side,yaw))alight()
    else walked=train.walked
    if(train.riding){
      yaw=train.ride(pos,yaw,pitch,patron)
      pos.y-=elevation(pos.x,pos.z)
    }else{
      const ground=elevation(pos.x,pos.z)
      pos.y=1.65+(indoorFloor??ground)-ground
      camera.position.set(pos.x,pos.y+ground,pos.z)
      camera.rotation.set(pitch,-yaw,0,'YXZ')
    }
  }
  const walking=!nav.controls.enabled&&!flying&&!train.riding&&!inCab&&!ship.aboard
  offerAction(walking)
  writer?.tick(t,below)
  if(gpu?.city){
    const glView=below||!sun.castShadow
    const w=glView?viewport.width:1,h=glView?viewport.height:1
    if(buffer.width!==w||buffer.height!==h)renderer.setDrawingBufferSize(w,h,1)
  }
  if(below){
    const room=audio.frame(null,true,true,pavement,roof)
    room?.walk(walked,dt,true)
    room?.finish()
    if(writer.open){
      const distance=Math.max(1.12,.99/camera.aspect)
      camera.position.set(0,-.25+distance*.49,-1.28+distance)
      camera.lookAt(0,-.25,-1.28)
    }
    gpu?.prepare(renderer,false)
    renderer.render(basement.scene,camera)
    gpu?.present(buffer)
    return
  }
  const visiting=inspectTown.update(seconds,t*.001,camera.position,walking&&indoorFloor==null&&$('#blend').hidden)
  if(flying||visiting)patron.fly(aircraft.machine.frame.matrixWorld,flying&&aircraft.motion.pilot)
  flyerPosition=flying?aircraft.position:visiting?.source
  const street=audio.frame(flying?aircraft.motion:visiting??ship.motion,train.enclosed,cabs.inside,pavement,roof)
  worksClock+=elapsed
  freight.update(worksClock,camera.position)
  street?.mill(worksClock,freight.drays)
  street?.walk(walked,dt,train.riding||indoorFloor!=null)
  train.controls(pos,flying||cabs.busy||ship.aboard||nav.controls.enabled,yaw)
  ship.controls(!flying&&!train.riding&&!cabs.busy&&$('#blend').hidden)
  const roadside=walking&&indoorFloor==null&&!cabs.busy&&$('#airship').hidden
  const waiting=roadside&&cabs.rank(pos)
  cab.controls(roadside&&(waiting||cabs.pickup(pos)),waiting)
  if(compassYaw!==yaw){
    needle.setAttribute('transform','rotate('+T.MathUtils.radToDeg(angle-yaw)+' 24 24)')
    compassYaw=yaw
  }
  // A shallow orbit can put the eye streets away from the pivot. Start
  // preparing the descent above roof level and avoid swapping centres
  // repeatedly while skimming the boundary. Keep navigation on the pivot.
  lowOrbit=nav.controls.enabled&&pos.y<(lowOrbit?240:180)
  const {x,z}=lowOrbit?pos:focus
  const height=lowOrbit?camera.position.y-pos.y:elevation(x,z)
  const leaving=pending&&(leavingWindrush(focus)||lowOrbit&&leavingWindrush(pos))
  const drop=towns&&nav.controls.enabled?nav.predict(t,pos.y):null
  if(towns)towns.update(x,z,lowOrbit?pos.y:distance,display.range,leaving,flying&&aircraft.travelling,camera,lowOrbit?focus:null,drop)
  else if(pending&&!expansion&&(!localWindrush||leaving))prepareRoute()
  if(!gpu?.city||!sun.castShadow)uploadTerrain(renderer)
  boats.frame(elapsed,camera.position)
  keeper.update(focus,(walking||nav.controls.enabled)&&distance<85&&!cabs.busy&&$('#blend').hidden&&!toolbar.classList.contains('open'))
  flow(t*.001,camera.position)
  const far=air.update(seconds,x,height,z,distance,camera,street,drop?.committed&&pos.y<235?pos:null)
  if(camera.far!==far){camera.far=far;camera.updateProjectionMatrix()}
  compare(pos,yaw,pitch,focus)
  train.display(sun.castShadow)
  if(import.meta.packed&&!import.meta.prebuilt)streamTransport(camera.position.x,camera.position.z)
  gravel(camera)
  if(sun.castShadow)vegetation(camera,air.uniforms.windTime.value)
  else laneWindow(camera.position)
  graze(t*.001,camera.position)
  const casting=sun.castShadow&&renderer.shadowMap.needsUpdate
  production.update(worksClock,camera,casting)
  if(casting){
    updateDetail(camera,true,viewport.height,display.range,air.shadowVolume())
    if(gpu?.city){
      gpu.city.shadow(scene,air)
      renderer.shadowMap.needsUpdate=sun.shadow.needsUpdate=false
    }else renderer.render(scene,shadowView.copy(camera,false))
  }
  const hidden=updateDetail(camera,sun.castShadow,viewport.height,display.range,null,walking&&indoorFloor!=null)
  ship.display(updateDetail.inView)
  production.draw()
  if(sun.castShadow&&(!gpu?.city||camera.position.y-heightAt(camera.position.x,camera.position.z)<50))
    deposits.update(camera.position,updateDetail.nearby)
  smoke(camera,sun.castShadow)
  presentPeople(camera,seconds,streetTime.alpha(frameStart),street,train.riders,hidden,
    viewport.height,nearbyActivity,display.range,sun.castShadow,casting)
  if(castPeople&&sun.castShadow)castPeople(camera,train.cast)
  display.render(scene,camera,updateDetail.forward)
  if(pace){
    const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
    if(fence)inFlight.push(fence)
    // Hand the completed view to the driver before the next CPU solve.
    gl.flush()
  }
  if(splash.open){
    splash.close()
    splash.remove()
    canvas.focus()
  }
  if(construction)buildMore(frameStart,seconds,!!jumping)
  if(seconds&&sun.castShadow&&(onStreet||flying||nav.controls.enabled&&(gpu?.city||!mobile&&display.range>1)))
    updateDetail.prepareSkyline(camera,renderer,Math.min(frameStart+14,performance.now()+(flying?2:1)),gpu?.city)
  // Show the first street before compiling materials for other views.
  if(warmup&&(mobile||performance.now()-frameStart<12)&&warmup.next().done)warmup=null
}
