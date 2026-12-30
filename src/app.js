import {motoring} from './viewer/motoring.js'
import {drivingStart} from './activity/cabRoads.js'
import {garageView} from './survey/morris.js'
import {catRig} from './activity/catRig.js'
import {streetPeople} from './viewer/streetPeople.js'
import {gradeWindrush,gradeOxford,centre,westSteps,northOxfordSteps,
  outskirts,southSteps,architecture,resolveStreets,traceOutskirts,farmland} from './world/construction.js'
import {streetClock} from './activity/streetClock.js'
import {workingBoats} from './water/workingBoats.js'
import {lockKeeper} from './viewer/lockKeeper.js'
import {districts,startup} from './core/districts.js'
import {walker,eyeHeight} from './engine/simulation/walking.js'
import {nearMill} from './survey/millLevels.js'
import {millProduction} from './activity/millProduction.js'
import {witneyFreight} from './activity/witneyFreight.js'
import {millViews,landscapeVisit,anchorFor} from './survey/windrushPlaces.js'
import {northOxfordViews} from './survey/northOxfordViews.js'
import {atlas} from './viewer/atlas.js'
import {minimap} from './viewer/minimap.js'
import {growth} from './landscape/growth.js'
import {aggregate} from './landscape/aggregate.js'
import {laneWindow} from './landscape/v2/fieldMap.js'
import {profile,qualityModes} from './engine/profile.js'
import {createRenderer} from './renderers/index.js'
import {sceneDetail} from './core/detail.js'
import {graphics} from './lighting/quality.js'
import {environment} from './lighting/environment.js'
import {crossingViews} from './rail/crossings.js'
import {yardViews} from './rail/shunting.js'
import {stationView,stationViews,shuttle} from './rail/shuttle.js'
import {osneyWalk} from './districts/west/osneyStreets.js'
import {plainViews,plainWestViews,plainSouthViews,plainEastViews} from './districts/east/plainViews.js'
import {highSouthViews,highNorthViews} from './districts/central/highViews.js'
import {eastViews} from './survey/eastSurvey.js'
import {botanicViews} from './survey/botanicSurvey.js'
import {churchBase,churchViews} from './colleges/stPeterPlan.js'
import {theatreViews} from './university/sheldonianPlan.js'
import {libraryViews} from './university/libraryPlan.js'
import {cameraViews,cameraDatum} from './districts/radcliffe/cameraFloorWalk.js'
import {radcliffeViews,bodleianView,schoolsWalkViews} from './survey/radcliffeViews.js'
import {townViews,cabWalks} from './viewer/registration.js'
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
import {prepareMinerals} from './lighting/grain.js'
import {daylight} from './lighting/daylight.js'
import {heightAt} from './landscape/terrain.js'
import * as T from 'three'
import {workshop,paving} from './core/scene.js'
import {disposeInstanceShape} from './core/instanceGeometry.js'
import {cellar} from './districts/central/cellar.js'
import {threshold,outside} from './districts/central/cellarPlan.js'
import {typewriter} from './activity/typewriter.js'
import {graze,castCattle,clearOfCattle} from './activity/cattle.js'
import {birds} from './activity/birds.js'
import {chimneys} from './activity/chimneys.js'
import {soundscape} from './activity/sound.js'
import {life} from './activity/life.js'
const $=q=>document.querySelector(q),canvas=$('#view')
const towns=import.meta.prebuilt&&districts($('#terrain').city,installDistrict,retireDistrict,loadFailed)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.25,28000)
let warmup
const backend=await createRenderer(canvas,scene,()=>{warmup=null})
const {renderer,viewport,city,shadowView}=backend
const air=environment(scene,renderer,city,landscapeVisit?'Scattered':undefined),{sun}=air
// WebKit can start decoding the next city before collecting the old
// document. Once the renderer has stopped, return large CPU arrays too.
// A page kept for Back still owns and needs its complete scene.
if(import.meta.prebuilt&&profile.compact)addEventListener('pagehide',event=>{
  if(event.persisted)return
  function release(buffer){
    if(buffer?.byteLength>=4096)buffer.transfer(0)
  }
  scene.traverse(node=>{
    if(node.userData.buffers)for(const buffer of node.userData.buffers)release(buffer)
    if(!node.geometry)return
    const {index,attributes}=node.geometry
    release(index?.array?.buffer)
    for(const name in attributes)release(attributes[name].array?.buffer)
    release(node.instanceMatrix?.array.buffer)
    release(node.instanceColor?.array.buffer)
    release(node.material?.map?.image?.data?.buffer)
  })
  for(const uniform of Object.values(air.uniforms))release(uniform.value?.image?.data?.buffer)
})
const audio=soundscape(camera,air.uniforms)
const s=workshop(scene)
const places=[
  ...[bodleianView,mooring,garageView,...townViews,...northOxfordViews,...radcliffeViews,...highSouthViews,...highNorthViews,...eastViews,...botanicViews,...plainViews,...plainWestViews,...plainSouthViews,...plainEastViews].map(([name,a,b,h,...view])=>[name,...world(a,b),h+angle*180/Math.PI,...view]),
  ...southPlaces.map(([name,x,z,h,,,y,tilt])=>[name,x,z,h,y,tilt]),
  ...libraryViews,...cameraViews,...theatreViews,...churchViews,...stationViews,...yardViews,...crossingViews,...westPlaces
].filter(place=>!stationViews.some(view=>view!==place&&view[0]===place[0]))
function linkedPlace(){
  return places.find(([name])=>anchorFor(name)===location.hash.slice(1))??places[0]
}
function centralView([,x,z,,height=1.7]){
  const [a,b]=grid(x,z)
  return a>100&&a<1050&&b> -100&&b<1000&&height<65
}
// The local review tool needs every district and the full instance buffers
// before the first frame applies distance culling.
const review=!import.meta.prebuilt&&import.meta.url.startsWith('http')&&new URLSearchParams(location.search).get('lint')==='pavements'
  ?await import('../tools/pavements.js'):null
const splash=$('#loading'),progress=splash.querySelector('progress'),status=$('#preparing span')
const guide=atlas(places,visit,stationViews)
for(const name in qualityModes)$('#quality').add(new Option(name))
$('#quality').value=profile.quality
const square=places.find(([name])=>name==='Radcliffe Camera')
const panorama=places.find(([name])=>name==='Radcliffe Square from above')
let launch
function explore(place,message){
  if(splash.open)guide.explore(place,launch,splash.menu,message)
  else guide.explore(place,launch,()=>canvas.focus(),message,motor.active?motor.car.spec:null,
    motor.active&&!motor.team?motor:null)
}
// The map and settings work before any street packets are installed.
// Reserve the first neighbourhood around the player's actual destination.
const entry=await new Promise(resolve=>{
  launch=(place,travel)=>{
    audio.start()
    resolve({place,travel})
  }
  splash.connect(action=>{
    if(action==='explore')return explore(square)
    launch(action==='railway'?stationView:action==='orbit'?panorama:places[0],action)
  })
  if(review||location.hash)resolve({place:linkedPlace()})
})
const start=entry.place
const firstDrive=entry.travel==='drive'?drivingStart(start,guide.vehicle):null
splash.wait('Preparing '+start[0]+'…')
const staged=!towns&&!review&&centralView(start)&&new URLSearchParams(location.search).get('world')!=='full'
const outer=(staged||towns)&&new T.Group()
const build=steps=>startup(steps,review?Infinity:48)
// Give WebKit a paint between passes, before the next district allocates
// its temporary instance buffers.
function loading(percent,message){
  progress.value=percent
  status.textContent=message
  return new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)))
}
await loading(15,'Preparing '+start[0]+'…')
const materials=import.meta.prebuilt&&prepareMinerals()
const inspection=import.meta.prebuilt?null:globalThis.oxWorkshop
let plots,lighting,streetSolids,population,train
let staticRoots,movingRoots,vehiclesAt
function populate(){
  const {footways,pavement,kerb,index}=plots
  index.blocks=s.blocks
  const parts=inspection?.parts
  const {elevation,streetClear}=walkingGround(s.blocks,plots,parts?(a,b)=>clearSites(a,b)&&parts.free(a,b):clearSites)
  if(!import.meta.prebuilt&&inspection?.phase==='simulation'){
    return inspection.ready({scene,T,world,grid,elevation,streetClear,footways,pavement,kerb,index,air:air.uniforms})
  }
  if(inspection)staticRoots=scene.children.slice()
  const free=(x,z)=>train.clear(x,z)&&clearOfCattle(x,z)&&streetClear(x,z)
  const people=life(s,elevation,free,streetClear,air.uniforms,footways,pavement,kerb,index)
  delete s.blocks.fittings
  population={elevation,free,...people}
}
if(import.meta.prebuilt){
  plots=plotIndex()
  ;[lighting]=await Promise.all([towns.start(firstDrive?.arrival??start,scene,s,plots,outer,fraction=>{progress.value=15+50*fraction},()=>{
    paving(s)
    populate()
  }),
    backend.prepare(air)])
  for(const group of outer.children)if(group.userData.doors)population.addDoors(null,group.userData.doors)
}else{
  gradeWindrush()
  await build(gradeOxford())
  await build(centre(s))
  await loading(35,'Building the colleges and streets…')
  await build(westSteps(s))
  if(!staged){
    await build(northOxfordSteps(s))
    await build(outskirts(s))
  }
  await build(s.finishSteps())
  await build(southSteps(scene))
  await loading(55,'Laying out streets and terrain…')
  paving(s)
  plots=await build(resolveStreets(scene,s,false))
  // Record static geometry before moving actors enter the scene.
  streetSolids=review?.solids(scene)
  await loading(70,'Adding people, fields and lighting…')
  await populate()
}
if(import.meta.prebuilt)await loading(70,'Adding fields and lighting…')
const {inPlot,pavement,footways}=plots
const {elevation,free,observe,occupations,carts,patron,disturbance,crowded,addDoors,walkingRoutes}=population
if(!import.meta.prebuilt&&inspection?.phase==='survey'){
  train=shuttle(scene,camera,air.uniforms,audio,elevation)
  scene.children=staticRoots
  await inspection.ready({places,world,grid,angle,elevation,free,parts:inspection.parts,
    lint:review.survey(scene,walkingRoutes(),places,elevation)})
}
if(!import.meta.prebuilt&&inspection?.phase==='render')movingRoots=scene.children.slice(staticRoots.length).filter(o=>!o.bindInstances)
const clearField=(a,b)=>freeYards(a,b)&&!inPlot(a,b)&&!osneyWalk(a,b)&&clearSites(a,b)&&clearSouth(a,b)
const unsurfaced=(a,b,x,z)=>clearField(a,b)&&s.free(x,z)&&!pavement(x,z)
const vegetation=growth(scene,unsurfaced,pavement)
const gravel=aggregate(scene,unsurfaced,elevation)
if(!import.meta.prebuilt&&!staged)await build(farmland(scene,clearField,true))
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
  return backend.lost||air.uniforms.mineral.restoring
}
let districtPrograms=lighting?.programs
lighting=null
function* surroundings(group,builder){
  yield* architecture(builder,group,false)
  addDoors(builder)
  yield
  traceOutskirts(group,builder)
  yield* farmland(group,clearField,true)
  yield* farmland(group,clearField)
}
function* attach(group,lighting){
  group.visible=false
  outer.add(group)
  const meshes=yield* extend(group,lighting)
  yield* display.prepare(scene,camera,meshes)
  yield* updateDetail.extend(group,meshes,roof,camera)
  if(lighting===null)city?.arrive(meshes)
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
  shadows.remove?.(nodes)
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
async function buildOutskirts(){
  const group=new T.Group(),builder=workshop(group,false,{blocks:s.blocks})
  await schedule(surroundings(group,builder))
  await schedule(attach(group),refreshGround())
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
  if(construction&&!backend.saturated&&now<deadline&&!drawingSuspended())advance(Math.min(deadline,now+4))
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
          // Rejection happens outside next(). Close the suspended archive
          // so its finally releases shared shapes and library reservations.
          try{steps.return()}catch(cleanup){console.error(cleanup)}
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
  if(import.meta.prebuilt)return
  return expansion??=buildOutskirts().catch(loadFailed)
}
const {flow,material:canalSurface}=river(scene,air.uniforms)
renderer.shadowMap.needsUpdate=true
const touch=touchControls()
const ground=scene.children.filter(o=>o.userData.groundBounds)
  .flatMap(group=>group.userData.patches?[group,...group.children]:group.children)
const nav=orbit(camera,canvas,elevation,ground)
function layout(){
  const touchLayout=document.body.classList.toggle('mobile',!!getComputedStyle(document.body).getPropertyValue('--mobile'))
  if(!touchLayout&&touch.fast)touch.release()
  arrangeToolbar()
}
function arrangeToolbar(){
  const tools=$('#tools'),fly=$('#fly'),rail=$('#train'),more=$('#more')
  const narrow=innerWidth<=520
  const flightPanel=narrow||document.body.classList.contains('flying')
  if(narrow!==(rail.parentNode===tools))narrow?tools.prepend(rail):more.before(rail)
  if(flightPanel!==(fly.parentNode===tools))flightPanel?tools.prepend(fly):rail.before(fly)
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
const display=graphics(backend,air,prepare=>{
  resize()
  if(prepare)warmup=submitPrograms()
},surfaces)
function resize(){
  layout()
  // Pin the CSS dimensions before resizing the backing store. Otherwise
  // a high-DPI canvas can expand the layout viewport during this pass.
  const {clientWidth:width,clientHeight:height}=document.documentElement
  canvas.style.width=width+'px'
  canvas.style.height=height+'px'
  display.setSize(width,height)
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
const vehicleStart=scene.children.length
if(!import.meta.prebuilt&&inspection?.phase==='render')vehiclesAt=scene.children.length
const ship=airship(scene,camera)
const boats=workingBoats(scene,canalSurface,elevation,shadeActor)
const keeper=lockKeeper(boats,canvas)
const mooringPlace=places.find(place=>place[0]===mooring[0])
const pos=new T.Vector3(),mode=$('#mode')
const fly=$('#fly'),keys=new Set()
let yaw,pitch,drag,aircraft,flyerPosition,flying=false
const ruler=$('#ruler'),metres=$('#metres'),needle=$('#needle')
let rulerWidth,compassYaw
const distances=[1,2,5,10,20,25,50,100,200,250,500,1000,2000,5000]
const flyBirds=birds(scene,air.uniforms,updateDetail.nearby,elevation,free,catRig(scene,shadeActor),plots.index,population.trips.nodes,carts.fleet)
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
const ready=import.meta.prebuilt?(x,z)=>plots.physical.ready(x,z):undefined
const motor=motoring(scene,camera,elevation,free,ready,freight,carts,shadeActor)
const updateMap=minimap(motor,cab)
const shutter=$('#snapshot'),photoStatus=$('#photoStatus')
let photograph=false,clearPhotoStatus
shutter.onclick=()=>{
  options(false)
  canvas.focus()
  clearTimeout(clearPhotoStatus)
  photoStatus.textContent='Taking photograph…'
  shutter.disabled=photograph=true
}
async function savePhoto(){
  photograph=false
  try{
    const blob=await display.photograph(()=>below?backend.auxiliary(basement.scene,camera)
      :display.render(scene,camera,updateDetail.forward))
    const link=document.createElement('a')
    link.download='Oxford-'+new Date().toISOString().slice(0,19).replaceAll(':','-')+'.png'
    link.href=URL.createObjectURL(blob)
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),60000)
    photoStatus.textContent='Photograph saved'
  }catch(error){
    console.error(error)
    photoStatus.textContent='Could not save photograph'
  }finally{
    shutter.disabled=false
    clearPhotoStatus=setTimeout(()=>{photoStatus.textContent=''},2400)
  }
}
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
  if(next!=='drive')motor.stop()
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
  const walking=next==='walk'||next==='drive'||inCab||next==='ship'
  flying=next==='flight'
  nav.controls.enabled=next==='orbit'
  document.body.classList.toggle('walking',walking)
  document.body.classList.toggle('flying',flying)
  mode.textContent=walking?'Orbit':'Walk'
  fly.textContent=flying?'Orbit':'Fly'
  arrangeToolbar()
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
const {walkable,indoorLevel,move:walk}=walker({
  elevation,free:(x,z)=>motor.clear(x,z)&&free(x,z),carts,freight,ready
})
function startWalking(floor){
  pos.y=eyeHeight
  setMode('walk')
  indoorFloor=floor
  pitch=T.MathUtils.clamp(pitch,-.46,.46)
  camera.near=.06;camera.fov=68;camera.updateProjectionMatrix()
}
$('#drive').onclick=()=>{
  if(motor.board(pos))startDriving()
  else canvas.focus()
}
function startDriving(){
  setMode('drive')
  document.body.classList.add('riding')
  camera.near=.035;camera.fov=72;camera.updateProjectionMatrix()
  $('small').textContent=(motor.team?'W/S for pace':'W/S to drive or reverse')+' · A/D to steer · Space to brake · Drag to look · C for view · E to get out'
}
$('#motorView').onclick=()=>{motor.toggle();canvas.focus()}
$('#motorPilot').onclick=()=>{
  if(motor.travelling){
    motor.book(null)
    canvas.focus()
  }else $('#atlasButton').click()
}
$('#motorExit').onclick=()=>{
  const heading=motor.alight(pos,walkable)
  if(heading===undefined){
    $('small').textContent='Move into open space to get out'
    return
  }
  yaw=heading;pitch=-.28
  startWalking()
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
  selectPlace(station)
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
$('#disembark').onclick=()=>visit(mooringPlace,true)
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
$('#train').onclick=()=>visit(stationView)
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
let destination=0,dismissVisit,currentPlace
function visit(place,instant=false,travel,drive=travel==='drive'?drivingStart(place,guide.vehicle):null){
  dismissVisit?.()
  const ticket=++destination
  const outside=pending&&!centralView(place)
  // Only the opening location has already been installed. A changed
  // hash during startup still needs the usual destination reservation.
  const opening=ticket===1&&place===start
  const flightTrip=flying&&!travel
  const preparation=towns&&!opening?towns.destination(drive?.arrival??place,flightTrip):outside?prepareRoute():null
  if(preparation&&!flightTrip){
    const jump=towns?.jumping
    const help=$('small'),previous=help.textContent
    const status='Preparing '+place[0]+'…'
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
      if(result!==false)visit(place,instant||jump,travel,drive)
      else if(splash.open)splash.failed(new Error('Could not prepare '+place[0]))
    })
    return
  }
  const [name,x,z,heading,y=1.7,tilt=0]=place
  const works=millViews.some(view=>view[0]===name)
  const church=churchViews.includes(place)
  const cameraRoom=cameraViews.includes(place)
  const indoor=church||cameraRoom||theatreViews.includes(place)||libraryViews.includes(place)
  const bearing=T.MathUtils.degToRad(heading)
  function retry(message){
    // A first selection without a clear landing has no previous view.
    // Give the streaming loop a valid camera while a new area is prepared.
    if(!currentPlace){
      setMode('orbit')
      nav.visit(x,z,elevation(x,z)+60,bearing,-1,0)
    }
    explore(place,message)
  }
  if(travel==='drive'){
    if(!motor.startAt(drive))
      return retry('No clear road nearby. Choose another place or walk.')
    startDriving()
  }else if(travel==='walk'&&!indoor&&!works&&!stationViews.includes(place)){
    const floor=indoorLevel(x,z,elevation(x,z)+y-eyeHeight,true)
    const landing=floor!=null?[x,z]:findLanding(x,z)
    if(!landing)return retry('No clear ground nearby. Choose another place.')
    pos.set(landing[0],eyeHeight,landing[1])
    yaw=bearing;pitch=T.MathUtils.degToRad(tilt)
    startWalking(floor??undefined)
  }else if(flightTrip){
    options(false)
    if(!$('#blend').hidden)$('#survey').click()
    aircraft.travelTo(x,z,bearing,y,preparation)
    canvas.focus()
  }else if(name===mooring[0]){
    if(!$('#blend').hidden)$('#survey').click()
    setMode('orbit')
    nav.visit(x,z,elevation(x,z)+y,bearing,T.MathUtils.degToRad(tilt),0)
  }else if(name===garageView[0]||works||indoor||yardViews.includes(place)||crossingViews.includes(place)||
    cabWalks.some(v=>v[0]===name)||schoolsWalkViews.some(v=>v[0]===name)){
    if(!$('#blend').hidden)$('#survey').click()
    pos.set(x,1.65,z)
    startWalking(works?elevation(x,z)+y-1.65:church?heightAt(...churchBase)+y:cameraRoom?cameraDatum()+y:indoor?y:undefined)
    yaw=bearing;pitch=T.MathUtils.degToRad(name===garageView[0]&&camera.aspect<.8?-3:tilt)
  }else if(stationViews.includes(place)){
    if(!$('#blend').hidden)$('#survey').click()
    startWalking()
    yaw=train.nextTrain(pos,place);pitch=0
  }else if(name===bodleianView[0]){
    // Look back at the pilot from the Arts End, low over the paving.
    board(x,z,bearing,{look:-2.36,tilt:.26})
  }else{
    setMode('orbit')
    nav.visit(x,z,elevation(x,z)+Math.max(y,1.7),bearing,T.MathUtils.degToRad(tilt),instant?0:1200)
  }
  selectPlace(place)
}
function selectPlace(place){
  currentPlace=place
  const [name,x,z,heading]=place
  const [lat,lon]=coordinates(x,z)
  const url=new URL(location.href)
  url.hash=places.includes(place)?anchorFor(name):''
  history.replaceState(null,'',url)
  $('#atlasButton').title=name+' · Map (G)'
  $('#street').href='https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+lat+','+lon+'&heading='+(heading+360-angle*180/Math.PI)%360
  $('#earth').href='https://earth.google.com/web/@'+lat+','+lon+',65a,225d,35y,346h,55t,0r'
}
function pauseControls(){
  options(false)
  if(!$('#blend').hidden)$('#survey').click()
  keys.clear()
  touch.release()
  drag=null
}
$('#mainMenu').onclick=()=>{
  pauseControls()
  splash.menu()
}
$('#resume').onclick=()=>{
  splash.close()
  canvas.focus()
}
$('#atlasButton').onclick=()=>{
  pauseControls()
  const trip=train.itinerary
  if(!nav.controls.enabled&&!flying&&!ship.aboard&&!trip&&!cabs.busy&&!below){
    const {x,z}=motor.active?motor.car:pos
    return explore(['Map point',x,z,0])
  }
  guide.show(nav.controls.enabled?nav.controls.target:cab.car??pos,flying,cabs.busy&&!cabs.destination?cabs:null,trip)
}
function enableOrbit(top=false){
  if(below){
    pos.set(outside[0],1.65,outside[1])
    yaw=Math.PI/2;pitch=0
  }
  if(ship.aboard)return visit(mooringPlace,true)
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
// A roof or wall may be under an elevated viewpoint or orbit target.
function findLanding(x,z){
  if(walkable(x,z))return [x,z]
  for(let radius=1;radius<=24;radius++){
    for(let j=0;j<24;j++){
      const a=x+Math.cos(j*Math.PI/12)*radius,b=z+Math.sin(j*Math.PI/12)*radius
      if(walkable(a,b))return [a,b]
    }
  }
}
mode.onclick=()=>{
  if(ship.aboard)return visit(mooringPlace,true)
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
    const floor=indoorLevel(pos.x,pos.z,camera.position.y-eyeHeight,true)
    if(floor!=null)return startWalking(floor)
    if(walkable(pos.x,pos.z))return startWalking()
    const {x,z}=nav.controls.target
    const landing=findLanding(x,z)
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
  if(motor.travelling&&e.key==='Escape'){
    if(!e.repeat)motor.book(null)
    e.preventDefault();return
  }
  if(motor.active&&(e.code==='KeyE'||e.key==='Escape'||e.code==='KeyC')){
    if(!e.repeat)$(e.code==='KeyC'?'#motorView':'#motorExit').click()
    e.preventDefault();return
  }
  if(e.code==='KeyE'&&!$('#motor').hidden&&!$('#drive').hidden){
    if(!e.repeat)$('#drive').click()
    e.preventDefault();return
  }
  if(e.key==='Escape'&&cabs.busy){leaveCarriage();return}
  if(e.key==='Escape'){if(nav.controls.enabled)$('#mainMenu').click();else enableOrbit();return}
  if(flying&&e.code==='KeyL'&&!aircraft.grounded){
    if(!e.repeat)mode.click()
    return
  }
  const platform=!$('#rail').hidden&&!$('#boarding').hidden?'boarding':null
  const action={KeyG:'atlasButton',KeyP:'snapshot',KeyF:train.riding||inCab||ship.aboard||motor.active?null:'fly',KeyT:'train',
    KeyC:flying?'viewpoint':ship.aboard?'shipView':inCab?'cabView':train.riding?'carriageView':null,
    KeyH:train.riding?'whistle':flying||cabs.busy||ship.aboard?null:'hail',
    KeyB:platform,KeyE:train.riding?'interact':platform,KeyR:train.riding?'connect':null
  }[e.code]||{m:'survey','+':'closer','=':'closer','-':'farther'}[e.key]
  if(action){if(!e.repeat)$('#'+action).click();e.preventDefault();return}
  if(e.key==='Home'){visit(places[0]);return}
  if(!nav.controls.enabled){
    if((flying||motor.active)&&e.code==='Space'&&e.target===canvas)e.preventDefault()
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
  if(motor.active)return motor.drag(dx,dy)
  if(inCab)return cab.drag(dx,dy)
  yaw+=dx*.0035
  pitch=T.MathUtils.clamp(pitch+dy*.0035,-1.54,train.outside?-.012:1.54)
}
function move(a,b){
  if(!a&&!b)return
  const dx=Math.sin(yaw)*a+Math.cos(yaw)*b,dz=-Math.cos(yaw)*a+Math.sin(yaw)*b
  indoorFloor=walk(pos,dx,dz,indoorFloor,below&&basement)
  if(indoorFloor==null&&!cabs.busy&&train.entry(pos.x,pos.z,dx,dz))embark(true)
}
const k=key=>Number(keys.has(key))
let last=0
const presentPeople=streetPeople(population,shadows,flyBirds,!!city)
const castPeople=backend.actorShadows?.(scene,air,freight,boats,castCattle)
let lowOrbit=false
const streetTime=streetClock(population,train,()=>({
  walking:!nav.controls.enabled&&!flying&&!train.riding&&!inCab&&!ship.aboard&&!motor.active,
  below,indoors:indoorFloor!=null,eye:camera.position,pos,night:air.uniforms.night.value,flyerPosition
}),()=>guide.open||splash.open||document.hidden,()=>inspector?.())
function linkedView(){
  visit(linkedPlace(),!last)
}
if(!import.meta.prebuilt&&inspection?.phase==='render'){
  await inspection.ready({places,world,grid,angle,elevation,T,scene,renderer,updateDetail,shadows,vegetation,
    flow,air,patron,deposits,display,shadowView,camera,nav,anchorFor,
    moving:new Set([...movingRoots,...scene.children.slice(vehiclesAt)])})
}
launch=(place,travel)=>{
  if(splash.open){
    splash.wait('Preparing '+place[0]+'…')
    progress.removeAttribute('value')
  }
  visit(place,true,travel)
}
if(entry.travel)visit(start,true,entry.travel,firstDrive)
else linkedView()
addEventListener('hashchange',linkedView)
if(profile.compact)shadows.prepare?.(camera)
if(review){
  await loading(95,'Checking pavements and pedestrian routes…')
  review.inspect(streetSolids,walkingRoutes(),places,elevation,(x,z,heading,focus,near)=>{
    setMode('orbit')
    currentPlace=places.find(([name])=>name===near)
    nav.visit(x,z,elevation(x,z)+1.7,heading,-.09,0)
    nav.controls.target.set(focus.x,elevation(focus.x,focus.z)+1.05,focus.z)
    nav.controls.update()
  })
  streetSolids=null
}
flyer()
// Include the starting workshop and carts in the compact shader warmup.
// Walking normally places the eye on the first animation frame.
if(profile.compact&&indoorFloor!=null&&nearMill(pos.x,pos.z)){
  camera.position.set(pos.x,indoorFloor+1.65,pos.z)
  camera.rotation.set(pitch,-yaw,0,'YXZ')
  production.update(0,camera,false)
  freight.update(0,camera.position)
}
if(!import.meta.webgpu&&!profile.compact){
  // Vehicles arrive after the first compile. Submit their shaders even
  // if WebKit hasn't finished linking the street materials yet.
  renderer.initTexture(aircraft.machine.card.material.map)
  const meshes=[]
  for(let i=vehicleStart;i<scene.children.length;i++)scene.children[i].traverse(mesh=>meshes.push(mesh))
  warmup=submitPrograms(meshes,warmup)
}
if(!entry.travel&&!review)audio.start()
await loading(100,'Opening Oxford…')
audio.prepare(pavement,roof)
const inspector=!import.meta.prebuilt&&new URLSearchParams(location.search).get('inspect')==='walkers'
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
if(!review?.batch)backend.animate(t=>{
  // OffscreenCanvas keeps delivering frames between loss and restore.
  // Don't queue fences or compile programs against the lost context.
  if(drawingSuspended())return
  if(guide.open||splash.open&&$('#preparing').hidden){
    audio.map();last=t;return
  }
  if(!backend.beginFrame(display.range,!below&&sun.castShadow))return
  try{
    if(photograph){
      savePhoto()
      last=t
    }
    renderFrame(t)
  }finally{backend.endFrame()}
})
function renderFrame(t){
  const frameStart=performance.now()
  if(dismissVisit&&towns?.jumping){
    // WebGL resolves a terrain reservation when its queued tiles install.
    // Keep the upload queue moving while the departure frame is held.
    backend.terrain?.()
    towns.retireCold()
    if(construction)buildMore(frameStart,0,true)
    last=t
    return
  }
  // An explicit jump out of the source viewer’s starting area waits for the
  // whole county. Give that work the intervening frames while the old
  // view is still on screen. Keep servicing input, uploads and animation.
  const jumping=!import.meta.prebuilt&&dismissVisit&&construction
  if(jumping&&last&&t-last<65){
    buildMore(frameStart,0,true)
    return
  }
  if(last&&!jumping)display.adaptResolution(t-last)
  const elapsed=last?Math.min(2,(t-last)/1000):0
  const seconds=Math.min(.25,elapsed)
  const dt=Math.min(.05,seconds);last=t
  patron.hide()
  ship.step(seconds)
  const onStreet=!nav.controls.enabled&&!flying&&!train.riding&&!inCab&&!ship.aboard&&!motor.active&&!below&&indoorFloor==null
  train.step(seconds,onStreet?pos:null)
  const stop=train.currentStop
  if(stop&&stop!==currentPlace)selectPlace(stop)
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
  }else if(motor.active){
    const pedal=touch.left.y+k('KeyW')+k('ArrowUp')-k('KeyS')-k('ArrowDown')
    const steering=touch.left.x+k('KeyD')+k('ArrowRight')-k('KeyA')-k('ArrowLeft')
    yaw=motor.drive(seconds,pedal,steering,touch.braking||k('Space'),pos,patron)
    pitch=camera.rotation.x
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
      pos.y=eyeHeight+(indoorFloor??ground)-ground
      camera.position.set(pos.x,pos.y+ground,pos.z)
      camera.rotation.set(pitch,-yaw,0,'YXZ')
    }
  }
  const walking=!nav.controls.enabled&&!flying&&!train.riding&&!inCab&&!ship.aboard&&!motor.active
  updateMap(!below&&$('#blend').hidden&&(walking||motor.active||inCab),pos,yaw)
  offerAction(walking)
  writer?.tick(t,below)
  if(below){
    const room=audio.frame(null,true,true,pavement,roof)
    room?.walk(walked,dt,true)
    room?.finish()
    if(writer.open){
      const distance=Math.max(1.12,.99/camera.aspect)
      camera.position.set(0,-.25+distance*.49,-1.28+distance)
      camera.lookAt(0,-.25,-1.28)
    }
    backend.auxiliary(basement.scene,camera)
    return
  }
  const visiting=inspectTown.update(seconds,t*.001,camera.position,walking&&indoorFloor==null&&$('#blend').hidden)
  if(flying||visiting)patron.fly(aircraft.machine.frame.matrixWorld,flying&&aircraft.motion.pilot)
  flyerPosition=flying?aircraft.position:visiting?.source
  const street=audio.frame(flying?aircraft.motion:visiting??ship.motion,train.enclosed,cabs.inside,pavement,roof)
  worksClock+=elapsed
  freight.update(worksClock,camera.position)
  street?.motor(motor.rpm,motor.car.spec.drive)
  street?.mill(worksClock,freight.drays)
  street?.walk(walked,dt,train.riding||indoorFloor!=null)
  motor.displayCars(camera.position)
  train.controls(pos,motor.active||flying||cabs.busy||ship.aboard||nav.controls.enabled,yaw)
  ship.controls(!motor.active&&!flying&&!train.riding&&!cabs.busy&&$('#blend').hidden)
  const roadside=walking&&indoorFloor==null&&!cabs.busy&&$('#airship').hidden
  const offered=motor.controls(pos,roadside,!$('#blend').hidden)
  const waiting=roadside&&cabs.rank(pos)
  cab.controls(!offered&&roadside&&(waiting||cabs.pickup(pos)),waiting)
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
  const drop=towns&&nav.controls.enabled?nav.predict(t,pos.y):null
  if(towns)towns.update(x,z,lowOrbit?pos.y:distance,display.range,flying&&aircraft.travelling,camera,lowOrbit?focus:null,drop)
  else if(pending&&!expansion)prepareRoute()
  backend.terrain?.()
  boats.frame(elapsed,camera.position)
  keeper.update(focus,(walking||nav.controls.enabled)&&distance<85&&!cabs.busy&&$('#blend').hidden&&!toolbar.classList.contains('open'))
  flow(t*.001,camera.position)
  const far=air.update(seconds,x,height,z,distance,camera,street,drop?.committed&&pos.y<235?pos:null)
  if(camera.far!==far){camera.far=far;camera.updateProjectionMatrix()}
  compare(pos,yaw,pitch,focus)
  train.display(sun.castShadow)
  gravel(camera)
  if(sun.castShadow)vegetation(camera,air.uniforms.windTime.value)
  else laneWindow(camera.position)
  graze(t*.001,camera.position)
  const casting=sun.castShadow&&renderer.shadowMap.needsUpdate
  production.update(worksClock,camera,casting)
  if(casting){
    updateDetail(camera,true,viewport.height,display.range,air.shadowVolume())
    backend.shadow(scene,camera,air)
  }
  const hidden=updateDetail(camera,sun.castShadow,viewport.height,display.range,null,walking&&indoorFloor!=null,motor.active)
  ship.display(updateDetail.inView)
  production.draw()
  if(sun.castShadow&&(!city||camera.position.y-heightAt(camera.position.x,camera.position.z)<50))
    deposits.update(camera.position,updateDetail.nearby,motor.active?Math.abs(motor.speed):0)
  smoke(camera,sun.castShadow)
  presentPeople(camera,seconds,streetTime.alpha(frameStart),street,train.riders,hidden,
    viewport.height,nearbyActivity,display.range,sun.castShadow,casting)
  if(castPeople&&sun.castShadow)castPeople(camera,train.cast,motor.cast)
  display.render(scene,camera,updateDetail.forward)
  if(splash.open&&!dismissVisit){
    splash.close()
    $('#resume').hidden=false
    canvas.focus()
  }
  if(construction)buildMore(frameStart,seconds,!!jumping)
  if(seconds&&sun.castShadow&&(onStreet||flying||city&&motor.active||nav.controls.enabled&&(city||!profile.compact&&display.range>1)))
    updateDetail.prepareSkyline(camera,renderer,Math.min(frameStart+14,performance.now()+(flying?2:1)),city)
  // Show the first street before compiling materials for other views.
  if(warmup&&(profile.compact||performance.now()-frameStart<12)&&warmup.next().done)warmup=null
}
