import {stationDeck as wallingfordStationDeck} from './districts/south/wallingfordStation.js'
import {workingBoats} from './water/workingBoats.js'
import {lockKeeper} from './viewer/lockKeeper.js'
import {lockDeck} from './water/canalLocks.js'
import {canalBanksDeck} from './water/canalBanks.js'
import {northCanalDeck} from './water/northCanal.js'
import {littlemoreDeck} from './rail/littlemore.js'
import {westDeck} from './rail/westStations.js'
import {radleyDeck} from './rail/radleyStation.js'
import {northDeck} from './rail/northStations.js'
import {haltDeck} from './rail/halts.js'
import {abbeyDeck} from './districts/south/abAbbey.js'
import {bradfordDeck} from './districts/south/bradfordBridge.js'
import {wallingfordDeck} from './districts/south/wallingfordRiver.js'
import {abBridgeDeck} from './districts/south/abBridges.js'
import {abPlatform} from './districts/south/abStation.js'
import {crossingDeck} from './districts/north/kidlingtonCrossings.js'
import {kidlingtonStationDeck} from './districts/north/kidlingtonStation.js'
import {horspathDeck} from './districts/east/horspathRail.js'
import {iffleyDeck} from './survey/iffley.js'
import {villageStationDeck} from './districts/north/villageStations.js'
import {hanboroughDeck} from './districts/north/hanborough.js'
import {districts} from './core/districts.js'
import {nearGarden,gardenFloor,terraceFloor} from './colleges/worcesterLevels.js'
import {architecture,centre,gradeOxford} from './city.js'
import {millDeck} from './survey/witneyMill.js'
import {nearMarketRooms,marketLevel} from './districts/central/marketWalk.js'
import {nearMill,millClear,millLevel,millProduction} from './activity/millProduction.js'
import {witneyFreight} from './activity/witneyFreight.js'
import {millViews,landscapeVisit,localWindrush,inWindrush,anchorFor,leavingWindrush} from './survey/windrushPlaces.js'
import {windrushCrossing} from './districts/north/windrushCrossings.js'
import {burfordDeck} from './districts/north/burfordLanes.js'
import {minsterLovellDeck} from './districts/north/minsterLovell.js'
import {crawleyDeck} from './districts/north/crawleyMill.js'
import {coggesDeck} from './districts/north/coggesRiver.js'
import {gradeDuckRoad,duckRoadDeck} from './districts/north/duckRoad.js'
import {duckMillDeck} from './districts/north/ducklington.js'
import {gradeMarket,marketDeck} from './districts/north/witneyHill.js'
import {gradeWitneyStation,stationDeck} from './districts/north/witneyStation.js'
import {gradeBridge,witneyDeck} from './districts/north/witneyBridge.js'
import {blenheimSteps} from './districts/north/blenheimPalace.js'
import {blenheimDeck} from './districts/north/blenheimPark.js'
import {troutDeck} from './districts/north/godstow.js'
import {wolvercotDeck} from './districts/north/wolvercotBridges.js'
import {thruppDeck} from './districts/north/thruppBridge.js'
import {kebleHeight} from './colleges/kebleLawn.js'
import {hayfieldDeck} from './districts/north/hayfieldCanal.js'
import {northOxford,northOxfordViews} from './districts/north/northOxford.js'
import {aristotleDeck} from './districts/north/aristotle.js'
import {atlas} from './viewer/atlas.js'
import {growth} from './landscape/growth.js'
import {farmland} from './landscape/fields.js'
import {backboneDeck} from './districts/west/backbone.js'
import {headingtonDeck} from './districts/east/headington.js'
import {cherwellDeck} from './districts/east/magdalenLandscape.js'
import {southDeck} from './survey/grandpontSurvey.js'
import {mobile} from './core/device.js'
import {sceneDetail} from './core/detail.js'
import {canalDeck} from './water/navigation.js'
import {inValleyWater} from './water/valley.js'
import {graphics} from './lighting/quality.js'
import {environment} from './lighting/environment.js'
import {parksBridgeHeight} from './university/universityParks.js'
import {landingHeight} from './districts/east/marstonFerry.js'
import {railHeight} from './districts/west/railStation.js'
import {crossingViews,crossingClear} from './rail/crossings.js'
import {crossingHeight} from './rail/gates.js'
import {stationView,stationViews,shuttle} from './rail/shuttle.js'
import {osneyDeck,osneyWalk} from './districts/west/osney.js'
import {plainViews} from './districts/east/plainNorth.js'
import {plainSouthViews} from './districts/east/plainSouth.js'
import {plainEastViews} from './districts/east/plainEast.js'
import {plainWestViews,plainWestDeck} from './districts/east/plainWest.js'
import {highSouthViews} from './districts/central/highSouth.js'
import {highNorthViews} from './districts/central/highNorth.js'
import {eastViews} from './survey/eastSurvey.js'
import {botanicViews,bridgeHeight} from './survey/botanicSurvey.js'
import {churchBase,churchViews,churchDeck,churchLevel,nearChurch} from './colleges/stPeterPlan.js'
import {theatreViews,theatreFloor,nearTheatre} from './university/sheldonianPlan.js'
import {broadHeight} from './districts/radcliffe/radcliffeBroad.js'
import {libraryViews,libraryFloor,nearLibrary} from './university/libraryPlan.js'
import {maryDeck} from './survey/maryDeck.js'
import {examinationDeck} from './survey/examinationPorch.js'
import {schoolsHeight} from './survey/radcliffeSurvey.js'
import {radcliffeViews,bodleianView,schoolsWalkViews} from './districts/radcliffe/radcliffe.js'
import {townViews} from './viewer/registration.js'
import {clearSites} from './core/site.js'
import {airship,mooring} from './viewer/airship.js'
import {carriage} from './viewer/carriage.js'
import {patrol} from './activity/patrol.js'
import {flight,skyline} from './viewer/flight.js'
import {orbit} from './viewer/orbit.js'
import {traceBuildings} from './survey/plan.js'
import {plotIndex,plotscape,plotscapeSteps} from './survey/plotscape.js'
import {surveyMap,coordinates} from './viewer/map.js'
import {world,grid,angle} from './survey/southRoads.js'
import {south,water,inSouth,clearSouth,southPlaces,walkingHeight} from './districts/south.js'
import {valeDeck} from './districts/west/vale.js'
import {standlakeDeck} from './districts/west/standlake.js'
import {west,outskirts,buildWindrush,westPlaces,freeYards} from './districts/west.js'
import {touchControls} from './viewer/touch.js'
import {installTransport} from './lighting/transport.js'
import {daylight} from './lighting/daylight.js'
import {heightAt,uploadTerrain} from './landscape/terrain.js'
import * as T from 'three'
import {workshop,paving,disposeInstanceShape} from './core/scene.js'
import {cellar,clearCellar,threshold,outside} from './districts/central/cellar.js'
import {typewriter} from './activity/typewriter.js'
import {high} from './districts/central/high.js'
import {streets} from './districts/central/streets.js'
import {graze} from './activity/cattle.js'
import {birds} from './activity/birds.js'
import {chimneys} from './activity/chimneys.js'
import {soundscape} from './activity/sound.js'
import {life} from './activity/life.js'
const $=q=>document.querySelector(q),canvas=$('canvas')
// Let WebKit present completed frames independently of scene
// submission. Keep layout and gestures on the original canvas element.
const gpu=import.meta.webgpu?await (await import('../tools/webgpu/viewer.js')).createViewer(canvas):null
const buffer=gpu?new OffscreenCanvas(1,1):canvas.transferControlToOffscreen()
const renderer=new T.WebGLRenderer({canvas:buffer})
// The native city presents directly. Allocate the separate GL drawing
// buffer only while a map or interior is actually rendered through GL.
const viewport=gpu?.city?.size??buffer
let nativeRatio=1
function nativeSize(width,height,ratio){
  nativeRatio=ratio
  viewport.width=Math.floor(width*ratio)
  viewport.height=Math.floor(height*ratio)
}
const gl=renderer.getContext(),inFlight=[]
// On reload the next city can start building before WebKit has collected
// this one. Release the GL context early unless Back can resume the page.
addEventListener('pagehide',event=>{
  if(event.persisted)return
  renderer.setAnimationLoop(null)
  buffer.removeEventListener('webglcontextlost',releaseInstances)
  gpu?.dispose()
  renderer.dispose()
  renderer.forceContextLoss()
})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.25,28000)
// Detach Three's per-instance disposal listeners while their GL context
// is lost. Travel can retire these buffers long after a new one is live.
function releaseInstances(){
  inFlight.length=0
  scene.traverse(mesh=>{if(mesh.isInstancedMesh)mesh.dispose()})
}
buffer.addEventListener('webglcontextlost',releaseInstances)
const air=environment(scene,renderer,gpu?.city,landscapeVisit?'Scattered':undefined),{sun}=air
const audio=soundscape(camera,air.uniforms)
const s=workshop(scene)
const places=[
  ...[bodleianView,mooring,...townViews,...northOxfordViews,...radcliffeViews,...highSouthViews,...highNorthViews,...eastViews,...botanicViews,...plainViews,...plainWestViews,...plainSouthViews,...plainEastViews].map(([name,a,b,h,...view])=>[name,...world(a,b),h+angle*180/Math.PI,...view]),
  ...southPlaces.map(([name,x,z,h,,,y,tilt])=>[name,x,z,h,y,tilt]),
  ...libraryViews,...theatreViews,...churchViews,...stationViews,...crossingViews,...westPlaces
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
// The hosted bundle drops all the local construction passes at build time.
const towns=import.meta.prebuilt&&districts($('#terrain').city,installDistrict,retireDistrict,expandWorld,loadFailed)
const staged=localWindrush||!towns&&!review&&mobile&&centralView(places[linkedIndex()])
const outer=(staged||towns)&&new T.Group()
function complete(steps){
  let step
  do step=steps.next()
  while(!step.done)
  return step.value
}
const splash=$('#loading'),enter=$('#enter')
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
  splash.querySelector('progress').value=percent
  splash.querySelector('span').textContent=message
  return new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)))
}
const start=places[linkedIndex()]
await loading(15,'Preparing '+start[0]+'…')
let plots,lighting
if(import.meta.prebuilt){
  plots=plotIndex()
  ;[lighting]=await Promise.all([towns.start(start,scene,s,plots,outer),
    !import.meta.webgpu&&installTransport(air.uniforms)])
}else{
  gradeMarket()
  gradeBridge()
  gradeWitneyStation()
  gradeDuckRoad()
  if(localWindrush){
    buildWindrush(s)
  }else{
    complete(gradeOxford())
    complete(centre(s))
    await loading(35,'Building the colleges and streets…')
    west(s)
    if(!staged){
      northOxford(s)
      complete(outskirts(s))
    }
  }
  s.finish()
  if(!localWindrush)south(scene)
}
await loading(55,'Laying out streets and terrain…')
paving(s)
if(!import.meta.prebuilt){
  traceBuildings(scene,s.footprints)
  plots=plotscape(scene,localWindrush)
}
const {inPlot,pavement,footways,kerb}=plots
// Record static geometry before lighting replaces window batches and before
// moving actors enter the scene.
let streetSolids=review?.solids(scene)
await loading(70,'Adding people, fields and lighting…')
const {simulate,animate,occupations,carts,patron,advancePeople,advanceCrossingWalkers,disturbance,crowded,addDoors,walkingRoutes,addOxfordPeople}=life(s,elevation,free,streetClear,air.uniforms,footways,pavement,kerb,localWindrush)
function free(x,z){return train.clear(x,z)&&streetClear(x,z)}
function streetClear(x,z){
  const [a,b]=grid(x,z)
  if(nearMill(x,z)){
    const hall=millClear(a,b)
    if(hall!==undefined)return hall
  }
  const central=(a>=-800&&a<=0&&b>=-950&&b<=350)||a>=-425&&a<=750&&b>=-640&&b<=(a<255?495:355)
  const east=a>750&&a<=1400&&b>=-120&&b<=588
  const ebbes=a>=-210&&a<255&&b>=495&&b<=960
  const westBank=a>=-1300&&a<=-210&&b>=-780&&b<=900||a>=-3250&&a< -1300&&b>=-200&&b<=1000
  const manor=a>=-650&&a<110&&b>=-1800&&b<=-640
  const parks=a>=110&&a<=1430&&b>=-1650&&b<=-120
  const marston=a>=0&&a<=2520&&b>=-2795&&b<=(a<1050?-1490:150)
  const plain=a>=1083&&a<=1586&&b>=356&&b<=824&&(a<1445||b<835-(a-1445)*.69)
  const villages=a>=1500&&a<=3700&&b>=-4700&&b<=-1900||
    a>=1950&&a<=3050&&b>=-5950&&b<=-4650||
    a>=2400&&a<=4800&&b>=-1900&&b<=-100||
    a>=2950&&a<=5500&&b>=-1500&&b<=600
  const southEast=a>=300&&a<=4300&&b>=2000&&b<=4250||
    a>=950&&a<=2300&&b>=4200&&b<=9460||
    a>=-1340&&a<=950&&b>=8710&&b<=9530||
    a>=5350&&a<=8350&&b>=-2100&&b<=200||
    a>=1200&&a<=4750&&b>=600&&b<=3900||
    a>=3950&&a<=6850&&b>=850&&b<=2850
  const approach=a>=1400&&a<=3000&&b>=-600&&b<=1400
  const southHinksey=b>=1500&&b<=3300&&a>=-1700&&a<=300
  const grandpont=b>=800&&b<=2200&&a>=-600&&a<=1400
  const northRoad=z> -13370&&(b>=-11500&&b<=-1400&&a>=-8100&&a<=1000&&x> -6190||
    b>=-12200&&b<=-8450&&a>=-11100&&a<=-5200)
  const vale=a>=-20600&&a<=-9800&&b>=2000&&b<=4400||
    a>=-15000&&a<=-9900&&b>=-700&&b<2000||
    a>=-12700&&a<=-9100&&b>=4400&&b<=9500
  const windrush=b>=-8500&&b<=350&&(a>=-16500||a>=-18100&&b>=-6100&&b<=-550)&&a<=-2200||
    a>=-26700&&a< -18100&&b>=-6750&&b<=-3050
  const abingdon=b>=3050&&b<7900&&a>=-2150&&a<=1050||
    b>=7900&&b<=10500&&a>=-3300&&a<=300
  const wallingford=a>=9000&&a<=10500&&b>=16500&&b<=18000
  if(!wallingford&&!abingdon&&!southEast&&!villages&&!vale&&!windrush&&!northRoad&&!southHinksey&&!grandpont&&!ebbes&&!approach&&!central&&!plain&&!east&&!westBank&&!parks&&!manor&&!marston&&!inSouth(a,b))return false
  if(inValleyWater(a,b)&&standlakeDeck(a,b)===null&&valeDeck(a,b)===null&&wallingfordDeck(a,b)===null&&bradfordDeck(a,b)===null&&abBridgeDeck(a,b)===null&&abbeyDeck(a,b)===null&&iffleyDeck(a,b)===null&&hanboroughDeck(a,b)===null&&minsterLovellDeck(a,b)===null&&windrushCrossing(a,b)===null&&burfordDeck(a,b)===null&&crawleyDeck(a,b)===null&&coggesDeck(a,b)===null&&duckMillDeck(a,b)===null&&witneyDeck(a,b)===null&&blenheimDeck(a,b)===null&&troutDeck(a,b)===null&&wolvercotDeck(a,b)===null&&crossingDeck(a,b)===null&&thruppDeck(a,b)===null&&canalDeck(a,b)===null&&lockDeck(a,b)===null&&canalBanksDeck(a,b)===null&&northCanalDeck(a,b)===null&&hayfieldDeck(a,b)===null&&aristotleDeck(a,b)===null&&backboneDeck(a,b)===null&&southDeck(a,b)===null&&parksBridgeHeight(a,b)===null&&osneyDeck(a,b)===null&&cherwellDeck(a,b)===null&&plainWestDeck(a,b)===null)return false
  return !inPlot(a,b)&&freeYards(a,b)&&clearSouth(a,b)&&clearSites(a,b)&&s.free(x,z)
}
const clearField=(a,b)=>freeYards(a,b)&&!inPlot(a,b)&&!osneyWalk(a,b)
const vegetation=growth(scene,(a,b,x,z)=>clearField(a,b)&&clearSites(a,b)&&clearSouth(a,b)
  &&s.free(x,z)&&!pavement(x,z))
if(!import.meta.prebuilt&&(localWindrush||!staged))complete(farmland(scene,clearField,true))
let expansion,construction
let pending=staged
if(import.meta.prebuilt||outer){
  outer.userData.districts=true
  scene.add(outer)
}else complete(farmland(scene,clearField))
const {shadows,surfaces,deposits,extend,refreshGround}=daylight(scene,air.uniforms,renderer,staged,lighting)
let districtPrograms=lighting?.programs
lighting=null
function* surroundings(group,builder){
  yield* architecture(builder,group,localWindrush)
  addDoors(builder)
  yield
  traceBuildings(group,builder.footprints)
  if(localWindrush){
    yield* plotscapeSteps(group,false,plots)
    yield
    addOxfordPeople()
    yield
  }else yield* farmland(group,clearField,true)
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
  })())
}
function retireDistrict(group){
  group.removeFromParent()
  const nodes=new Set()
  group.traverse(node=>nodes.add(node))
  updateDetail.remove(group,nodes)
  shadows.remove(nodes)
  for(const mesh of nodes){
    if(mesh.isInstancedMesh)mesh.dispose()
    if(mesh.userData.cow)mesh.geometry.dispose()
    if(mesh.geometry?.attributes.fixture)disposeInstanceShape(mesh.geometry)
    if(mesh.userData.lazyTexture)mesh.material.map?.dispose()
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
function buildMore(start,seconds){
  // A missed frame is not extra time to spend on the next upload.
  const frame=T.MathUtils.clamp(seconds*1000,1000/120,1000/60)
  const now=performance.now()
  const travelling=aircraft?.travelling
  handoffs=3
  const slice=travelling?frame*.28:1
  deadline=Math.min(start+frame*.8,now+(travelling?frame*.66:5))
  for(const job of construction.jobs)job.blocked=false
  advance(Math.max(now+1,Math.min(now+slice,deadline)))
}
work.port1.onmessage=()=>{
  queued=false
  const now=performance.now()
  if(construction&&!gpu?.saturated&&now<deadline)advance(Math.min(deadline,now+4))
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
        job.blocked=!!step.value
        if(step.value?.then)step.value.then(()=>{
          job.blocked=false
          queueWork()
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
const {flow,material:canalSurface}=water(scene,air.uniforms)
renderer.shadowMap.needsUpdate=true
const touch=touchControls()
function elevation(x,z){
  if(nearChurch(x,z)){
    const h=churchDeck(x,z)
    if(h!==undefined)return heightAt(...churchBase)+h
  }
  const [a,b]=grid(x,z)
  const terrace=terraceFloor(a,b)
  if(terrace!==undefined)return terrace
  if(nearMill(x,z)){
    const deck=millDeck(a,b)
    if(deck!==null)return deck
  }
  // Sampled for every walker and axle. Keep the outlying crossings,
  // platforms and bridges out of the central streets' ground queries.
  if(b< -500||b>950){
    const crossing=crossingHeight(x,z)
    if(crossing!==null)return crossing
  }
  if(b>950){
    const deck=wallingfordDeck(a,b)??bradfordDeck(a,b)??wallingfordStationDeck(a,b)??abBridgeDeck(a,b)??abPlatform(a,b)??abbeyDeck(a,b)??iffleyDeck(a,b)??backboneDeck(a,b)??southDeck(a,b)
      ??standlakeDeck(a,b)??valeDeck(a,b)??littlemoreDeck(a,b)??haltDeck(a,b)??radleyDeck(a,b)??horspathDeck(a,b)
    if(deck!==null)return deck
  }
  if(b< -2400){
    const landing=landingHeight(a,b)
    if(landing!==null)return landing
  }
  if(b< -140&&a>940&&a<1800){
    const deck=parksBridgeHeight(a,b)
    if(deck!==null)return deck
  }
  if(b< -500){
    const deck=northDeck(a,b)??westDeck(a,b)??hanboroughDeck(a,b)??villageStationDeck(a,b)
      ??minsterLovellDeck(a,b)??windrushCrossing(a,b)??burfordDeck(a,b)??crawleyDeck(a,b)??coggesDeck(a,b)
      ??marketDeck(a,b)??duckRoadDeck(a,b)??stationDeck(a,b)??duckMillDeck(a,b)??witneyDeck(a,b)??blenheimSteps(a,b)
      ??blenheimDeck(a,b)??troutDeck(a,b)??wolvercotDeck(a,b)??crossingDeck(a,b)??kidlingtonStationDeck(a,b)??thruppDeck(a,b)
    if(deck!==null)return deck
  }
  if(b<=222){
    const canal=canalDeck(a,b)??lockDeck(a,b)??canalBanksDeck(a,b)??northCanalDeck(a,b)
    if(canal!==null)return canal
  }
  const h=walkingHeight(a,b,heightAt(x,z))
  if(Math.abs(.906*(a+548)-.423*(b+80))<2.25){
    const run=Math.abs(.423*(a+548)+.906*(b+80))
    if(run<34)return h+Math.min(2.35,(34-run)*.1175)
  }
  const surface=kebleHeight(a,b,h+pavement(x,z))
  if(a>588&&a<613&&b>210&&b<251)return maryDeck(a,b)??surface
  if(a>860&&a<868&&b>259&&b<267)return examinationDeck(a,b)??surface
  if(a>500&&a<556&&b>68&&b<122)return schoolsHeight(a,b,surface)
  if(a< -350)return hayfieldDeck(a,b)??aristotleDeck(a,b)??osneyDeck(a,b)??railHeight(a,b,surface)
  return a>1050?headingtonDeck(a,b)??cherwellDeck(a,b)??plainWestDeck(a,b)??bridgeHeight(a,b,surface):broadHeight(a,b,surface)
}
const ground=scene.children.filter(o=>o.userData.groundBounds).flatMap(group=>group.children)
const nav=orbit(camera,canvas,elevation,ground)
function layout(){
  const mobile=document.body.classList.toggle('mobile',!!getComputedStyle(document.body).getPropertyValue('--mobile'))
  if(!mobile&&touch.fast)touch.release()
}
addEventListener('pointerdown',layout)
let warmup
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
const ship=airship(scene,camera)
const boats=workingBoats(scene,canalSurface)
const keeper=lockKeeper(boats,canvas)
const mooringIndex=places.findIndex(place=>place[0]===mooring[0])
const menu=$('select'),pos=new T.Vector3(),mode=$('#mode')
const fly=$('#fly'),keys=new Set()
let yaw,pitch,drag,aircraft,flyerPosition,flying=false
const ruler=$('#ruler'),metres=$('#metres'),needle=$('#needle')
let rulerWidth,compassYaw
const distances=[1,2,5,10,20,25,50,100,200,250,500,1000,2000,5000]
const flyBirds=birds(scene,air.uniforms,updateDetail.nearby,elevation,free)
const smoke=chimneys(scene,air.uniforms,updateDetail.nearby)
const production=millProduction(scene),freight=witneyFreight(scene,elevation,updateDetail.inView)
occupations.push(production.renderHands,freight.renderDrivers)
let worksClock=0
function nearbyActivity(x,y,z){
  if(flyerPosition){
    const p=flyerPosition
    if((x-p.x)**2+(z-p.z)**2+(y-p.y-2)**2<49)return true
  }
  return disturbance(x,y,z)
}
const compare=surveyMap(scene,sun,renderer,camera,footways,(x,z)=>{
  enableOrbit(true)
  nav.visit(x,z,elevation(x,z)+95,angle,-Math.PI/2+.001,0)
})
const train=shuttle(scene,camera,air.uniforms,audio,elevation)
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
  $('small').textContent=train.outside?'Drag to look around · C to return inside':'WASD to walk · E to interact · C for the outside view'
  canvas.focus()
}
for(const button of [$('#interact'),$('#connect')])button.onclick=()=>{
  const look=train.interact(button.id==='connect')
  if(look)[yaw,pitch]=look
  canvas.focus()
}
let destination=0
function visit(i,instant=false){
  const ticket=++destination
  i=(i+places.length)%places.length
  const outside=pending&&(localWindrush?!inWindrush(places[i][0]):!centralView(places[i]))
  const preparation=towns?towns.destination(places[i],outside,flying):outside?prepareRoute():null
  if(preparation&&!flying){
    const help=$('small'),previous=help.textContent
    const status='Preparing '+places[i][0]+'…'
    help.textContent=status
    help.classList.add('notice')
    preparation.then(result=>{
      if(help.textContent===status){
        help.textContent=previous
        help.classList.remove('notice')
      }
      if(result!==false&&ticket===destination)visit(i,instant)
    })
    return
  }
  const [name,x,z,heading,y=1.7,tilt=0]=places[i]
  const works=millViews.some(view=>view[0]===name)
  const church=churchViews.includes(places[i])
  const indoor=church||theatreViews.includes(places[i])||libraryViews.includes(places[i])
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
  }else if(works||indoor||crossingViews.includes(places[i])||schoolsWalkViews.some(v=>v[0]===name)){
    if(!$('#blend').hidden)$('#survey').click()
    pos.set(x,1.65,z)
    startWalking(works?elevation(x,z)+y-1.65:church?heightAt(...churchBase)+y:indoor?y:undefined)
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
  pitch=T.MathUtils.clamp(pitch+dy*.0035,-1.54,train.outside?-.18:1.54)
}
function indoorLevel(x,z,feet,snap=false){
  if(nearGarden(x,z))return gardenFloor(x,z,feet)
  if(nearMarketRooms(x,z))return marketLevel(x,z,feet,heightAt(x,z),snap)
  if(nearMill(x,z))return millLevel(...grid(x,z),feet,snap)
  if(nearChurch(x,z)){
    const base=heightAt(...churchBase)
    return churchLevel(x,z,snap?feet:indoorFloor??base,base,walkable)
  }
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
  if(below||nearGarden(pos.x,pos.z)||nearMarketRooms(pos.x,pos.z)||nearChurch(pos.x,pos.z)||nearMill(pos.x,pos.z)||nearTheatre(pos.x,pos.z)||nearLibrary(pos.x,pos.z)){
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
let poseTime=0,poseCost=0
const poseEye=new T.Vector3(),poseFacing=new T.Quaternion()
// Presentation samples the last two completed ticks. Keep the deadline
// on the simulation clock even when a GPU fence skips several frames.
const streetStep=1000/30
let streetStamp
let lowOrbit=false
function stepStreet(dt){
  const walking=!nav.controls.enabled&&!flying&&!train.riding&&!inCab&&!ship.aboard
  const onStreet=walking&&!below&&indoorFloor==null
  const eye=camera.position
  advanceCrossingWalkers(dt,train.clock)
  carts.advance(dt,onStreet?pos:eye,air.uniforms.night.value,onStreet)
  if(!below)simulate(dt,eye,walking,flyerPosition)
}
function runStreet(now){
  if(guide.open||document.hidden){
    streetStamp=undefined
  }else if(streetStamp===undefined){
    streetStamp=now
    stepStreet(0)
  }else{
    // Rebase on a pause. A slow task must not trigger an unbounded
    // burst of missed ticks at the expense of the next user input.
    streetStamp=Math.max(streetStamp,now-3*streetStep)
    while(streetStamp+streetStep<=now){
      streetStamp+=streetStep
      stepStreet(streetStep/1000)
    }
  }
}
function linkedView(){
  visit(linkedIndex(),!last)
}
linkedView()
if(mobile)shadows.prepare(camera)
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
if(surfaces&&display.range<=1)surfaces.prepareVehicles(camera)
else{
  // Vehicles arrive after the first compile. Submit their shaders even
  // if WebKit hasn't finished linking the street materials yet.
  if(!gpu?.city)renderer.initTexture(aircraft.machine.card.material.map)
  const meshes=[]
  for(let i=vehicleStart;i<scene.children.length;i++)scene.children[i].traverse(mesh=>meshes.push(mesh))
  warmup=submitPrograms(meshes,warmup)
}
if(!enter.hidden)await loading(100,start[0]+' is ready')
await entry
await loading(100,'Opening Oxford…')
audio.prepare(pavement,roof)
addEventListener('hashchange',linkedView)
if(!review?.batch){
  let timer
  function tick(){
    runStreet(performance.now())
    const delay=streetStamp===undefined?streetStep:streetStamp+streetStep-performance.now()
    timer=setTimeout(tick,Math.max(1,Math.ceil(delay)))
  }
  function pause(){
    clearTimeout(timer)
    streetStamp=undefined
  }
  document.addEventListener('visibilitychange',()=>{
    pause()
    if(!document.hidden)tick()
  })
  addEventListener('pagehide',pause)
  addEventListener('pageshow',e=>{
    if(e.persisted&&!document.hidden){pause();tick()}
  })
  if(!document.hidden)tick()
}
if(!review?.batch)renderer.setAnimationLoop(t=>{
  if(guide.open){
    audio.map();last=t;return
  }
  if(gpu&&!gpu.begin())return
  try{renderFrame(t)}finally{gpu?.end()}
})
function renderFrame(t){
  const frameStart=performance.now()
  // A saturated GPU can accept several stale views in a burst, then
  // block the next frame. Poll the oldest fence without waiting.
  const pace=!gpu?.city&&!mobile&&display.range>1&&!below&&sun.castShadow
  if(inFlight.length===2){
    if(pace&&gl.clientWaitSync(inFlight[0],0,0)===gl.TIMEOUT_EXPIRED)return
    gl.deleteSync(inFlight.shift())
  }
  if(last)adaptResolution(t-last)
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
  if(sun.castShadow)vegetation(camera,air.uniforms.windTime.value)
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
  // Reuse the street crowd and lamp shadows between mobile animation ticks.
  // Vehicles and their occupants always follow the current camera frame.
  // A fast turn or a jump must reveal the new street immediately.
  const alpha=T.MathUtils.clamp((frameStart-(streetStamp??frameStart))/streetStep,0,1)
  poseTime+=seconds
  if(!sun.castShadow){
    poseTime=0
    street?.finish()
  }else if(!mobile||display.range>1&&poseCost<5||poseTime>=1/24||!seconds||
      poseEye.distanceToSquared(camera.position)>1||poseFacing.angleTo(camera.quaternion)>.09||
      casting){
    const poseStart=performance.now()
    const lamps=shadows.select(camera)
    const walkers=animate(poseTime,camera,lamps,street,train.riders,hidden,viewport.height,alpha)
    flyBirds(poseTime,camera,nearbyActivity,viewport.height)
    if(!gpu?.city)shadows.render(camera,lamps,walkers)
    street?.finish()
    poseTime=0
    poseCost=poseCost*.8+(performance.now()-poseStart)*.2
    poseEye.copy(camera.position)
    poseFacing.copy(camera.quaternion)
  }else advancePeople(poseTime,alpha)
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
  if(construction)buildMore(frameStart,seconds)
  if(seconds&&sun.castShadow&&(onStreet||flying||nav.controls.enabled&&(gpu?.city||!mobile&&display.range>1)))
    updateDetail.prepareSkyline(camera,renderer,Math.min(frameStart+14,performance.now()+(flying?2:1)),gpu?.city)
  // Show the first street before compiling materials for other views.
  if(warmup&&(mobile||performance.now()-frameStart<12)&&warmup.next().done)warmup=null
}
