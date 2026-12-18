import {kebleHeight} from './colleges/kebleLawn.js'
import {hayfieldDeck} from './districts/north/hayfieldCanal.js'
import {northOxford,northOxfordViews} from './districts/north/northOxford.js'
import {aristotleDeck} from './districts/north/aristotle.js'
import {atlas} from './viewer/atlas.js'
import {growth} from './landscape/growth.js'
import {farmland} from './landscape/fields.js'
import {gradeBackbone,backboneDeck} from './districts/west/backbone.js'
import {gradeHeadington,headingtonDeck} from './districts/east/headington.js'
import {cherwellDeck} from './districts/east/magdalenLandscape.js'
import {southDeck} from './survey/grandpontSurvey.js'
import {mobile} from './core/device.js'
import {sceneDetail} from './core/detail.js'
import {canalDeck} from './water/navigation.js'
import {inValleyWater} from './water/valley.js'
import {graphics} from './lighting/quality.js'
import {environment} from './lighting/environment.js'
import {parksBridgeHeight} from './university/universityParks.js'
import {gradeFerry,landingHeight} from './districts/east/marstonFerry.js'
import {gradeRail,railHeight} from './districts/west/railStation.js'
import {stationView,shuttle} from './rail/shuttle.js'
import {gradeOsney,osneyDeck,osneyWalk} from './districts/west/osney.js'
import {plainNorth,plainViews} from './districts/east/plainNorth.js'
import {plainBacks} from './districts/east/plainBacks.js'
import {plainSouth,plainSouthViews} from './districts/east/plainSouth.js'
import {plainEast,plainEastViews} from './districts/east/plainEast.js'
import {plainWest,plainWestViews,plainWestDeck} from './districts/east/plainWest.js'
import {botanic} from './university/botanic.js'
import {highSouth,highSouthViews} from './districts/central/highSouth.js'
import {highNorth,highNorthViews} from './districts/central/highNorth.js'
import {rosePlots} from './districts/central/rosePlots.js'
import {holywell} from './districts/central/holywell.js'
import {longwallStreet} from './districts/central/longwall.js'
import {newCollege} from './colleges/newCollege.js'
import {magdalenCollege} from './colleges/magdalenCollege.js'
import {eastViews} from './survey/eastSurvey.js'
import {gradeSouth} from './water/waterways.js'
import {botanicViews,bridgeHeight} from './survey/botanicSurvey.js'
import {theatreViews,theatreFloor,nearTheatre} from './university/sheldonianPlan.js'
import {broadHeight} from './districts/radcliffe/radcliffeBroad.js'
import {libraryViews,libraryFloor,nearLibrary} from './university/libraryPlan.js'
import {schoolsHeight} from './survey/radcliffeSurvey.js'
import {radcliffe,radcliffeViews,bodleianView,schoolsWalkViews} from './districts/radcliffe/radcliffe.js'
import {townViews} from './viewer/registration.js'
import {clearSites} from './core/site.js'
import {airship,mooring} from './viewer/airship.js'
import {carriage} from './viewer/carriage.js'
import {traveller} from './activity/aerialScrew.js'
import {patrol} from './activity/patrol.js'
import {flight,skyline} from './viewer/flight.js'
import {orbit} from './viewer/orbit.js'
import {traceBuildings} from './survey/plan.js'
import {plotscape} from './survey/plotscape.js'
import {surveyMap,coordinates} from './viewer/map.js'
import {world,grid,angle} from './survey/southRoads.js'
import {south,water,inSouth,clearSouth,southPlaces,walkingHeight} from './districts/south.js'
import {west,outskirts,westPlaces,freeYards} from './districts/west.js'
import {touchControls} from './viewer/touch.js'
import {daylight} from './lighting/daylight.js'
import {gradeNorthPlots,surveyPoint} from './landscape/terrain.js'
import * as T from 'three'
import {workshop,paving} from './core/scene.js'
import {cellar,clearCellar,threshold,outside} from './districts/central/cellar.js'
import {typewriter} from './activity/typewriter.js'
import {hall} from './districts/central/hall.js'
import {marketEast} from './districts/central/marketEast.js'
import {high} from './districts/central/high.js'
import {streets} from './districts/central/streets.js'
import {cart} from './activity/cart.js'
import {graze} from './activity/cattle.js'
import {birds} from './activity/birds.js'
import {soundscape} from './activity/sound.js'
import {life} from './activity/life.js'
const $=q=>document.querySelector(q),canvas=$('canvas')
// Let mobile WebKit present completed frames independently of scene
// submission. Keep layout and gestures on the original canvas element.
const buffer=mobile?canvas.transferControlToOffscreen():canvas
const renderer=new T.WebGLRenderer({canvas:buffer})
// On reload the next city can start building before WebKit has collected
// this one. Release the GL context early unless Back can resume the page.
addEventListener('pagehide',event=>{
  if(event.persisted)return
  renderer.setAnimationLoop(null)
  buffer.removeEventListener('webglcontextlost',releaseInstances)
  renderer.dispose()
  renderer.forceContextLoss()
})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.25,28000)
// Detach Three's per-instance disposal listeners while their GL context
// is lost. Travel can retire these buffers long after a new one is live.
function releaseInstances(){
  scene.traverse(mesh=>{if(mesh.isInstancedMesh)mesh.dispose()})
}
buffer.addEventListener('webglcontextlost',releaseInstances)
const air=environment(scene,renderer),{sun}=air
const audio=soundscape(camera,air.uniforms)
const s=workshop(scene)
const places=[
  ...[bodleianView,mooring,...townViews,...northOxfordViews,...radcliffeViews,...highSouthViews,...highNorthViews,...eastViews,...botanicViews,...plainViews,...plainWestViews,...plainSouthViews,...plainEastViews].map(([name,a,b,h,...view])=>[name,...world(a,b),h+angle*180/Math.PI,...view]),
  ...southPlaces.map(([name,x,z,h,,,y,tilt])=>[name,x,z,h,y,tilt]),
  ...libraryViews,...theatreViews,stationView,...westPlaces
]
function linkedIndex(){
  return Math.max(0,places.findIndex(([name])=>name.toLowerCase().replace(/[^a-z0-9]+/g,'-')===location.hash.slice(1)))
}
function centralView([,x,z,,height=1.7]){
  const [a,b]=grid(x,z)
  return a>100&&a<745&&b> -100&&b<535&&height<65
}
// The local review tool needs every district and the full instance buffers
// before the first frame applies distance culling.
const review=import.meta.url.startsWith('http')&&new URLSearchParams(location.search).get('lint')==='pavements'
  ?await import('../tools/pavements.js'):null
const staged=!review&&mobile&&centralView(places[linkedIndex()])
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
await loading(15,'Building central Oxford…')
gradeNorthPlots()
gradeSouth()
gradeOsney()
gradeRail()
gradeFerry()
gradeHeadington()
gradeBackbone()
hall();streets();high();marketEast();cart()
radcliffe(s);highSouth(s);highNorth(s)
newCollege(s);holywell(s);longwallStreet(s);magdalenCollege(s)
rosePlots(s);botanic(s)
plainWest(s);plainSouth(s);plainEast(s);plainNorth(s);plainBacks(s)
await loading(35,'Building the colleges and streets…')
west(s)
if(!staged){
  northOxford(s)
  complete(outskirts(s))
}
s.finish()
south(scene)
await loading(55,'Laying out streets and terrain…')
paving(s)
traceBuildings(scene,s.footprints)
const {inPlot,pavement,footways,kerb}=plotscape(scene)
// Record static geometry before lighting replaces window batches and before
// moving actors enter the scene.
let streetSolids=review?.solids(scene)
await loading(70,'Adding people, fields and lighting…')
const {animate,carts,disturbance,crowded,addDoors,walkingRoutes}=life(s,elevation,free,air.uniforms,footways,pavement,kerb)
function free(x,z){
  const [a,b]=grid(x,z)
  if(!train.clear(x,z,elevation(x,z)))return false
  const central=(a>=-800&&a<=0&&b>=-950&&b<=350)||a>=-425&&a<=750&&b>=-640&&b<=(a<255?495:355)
  const east=a>750&&a<=1400&&b>=-120&&b<=588
  const ebbes=a>=-210&&a<255&&b>=495&&b<=960
  const westBank=a>=-1300&&a<=-210&&b>=-780&&b<=900||a>=-3250&&a< -1300&&b>=-200&&b<=1000
  const manor=a>=-650&&a<110&&b>=-1800&&b<=-640
  const parks=a>=110&&a<=1430&&b>=-1650&&b<=-120
  const marston=a>=0&&a<=2520&&b>=-2795&&b<=(a<1050?-1490:150)
  const plain=a>=1083&&a<=1586&&b>=356&&b<=824&&(a<1445||b<835-(a-1445)*.69)
  const approach=a>=1400&&a<=3000&&b>=-600&&b<=1400
  const southHinksey=b>=1500&&b<=3300&&a>=-1700&&a<=300
  const grandpont=b>=800&&b<=2200&&a>=-600&&a<=1400
  if(!southHinksey&&!grandpont&&!ebbes&&!approach&&!central&&!plain&&!east&&!westBank&&!parks&&!manor&&!marston&&!inSouth(a,b))return false
  if(inValleyWater(a,b)&&canalDeck(a,b)===null&&hayfieldDeck(a,b)===null&&aristotleDeck(a,b)===null&&backboneDeck(a,b)===null&&southDeck(a,b)===null&&parksBridgeHeight(a,b)===null&&osneyDeck(a,b)===null&&cherwellDeck(a,b)===null&&plainWestDeck(a,b)===null)return false
  return !inPlot(a,b)&&freeYards(a,b)&&clearSouth(a,b)&&clearSites(a,b)&&s.free(x,z)
}
const clearField=(a,b)=>freeYards(a,b)&&!inPlot(a,b)&&!osneyWalk(a,b)
const vegetation=growth(scene,(a,b,x,z)=>clearField(a,b)&&clearSites(a,b)&&clearSouth(a,b)
  &&s.free(x,z)&&!pavement(x,z))
let remaining
if(staged){
  // Reserve a root for the surface pass. Build into a detached group
  // until it can be lit and culled.
  const outer=new T.Group()
  scene.add(outer)
  remaining=surroundings(outer)
}else{
  complete(farmland(scene,clearField))
}
const {shadows,surfaces,extend}=daylight(scene,air.uniforms,renderer,staged)
function* surroundings(outer){
  const group=new T.Group(),builder=workshop(group,false,{blocks:s.blocks})
  northOxford(builder)
  yield
  yield* outskirts(builder)
  builder.finish()
  addDoors(builder)
  yield
  traceBuildings(group,builder.footprints)
  yield* farmland(group,clearField)
  outer.add(group)
  extend(outer)
  updateDetail.extend(outer)
  roof.clear()
}
// Spend spare time between frames on the next street. A jump outside
// the centre must finish construction before moving the camera there.
function buildMore(budget=Infinity){
  const end=performance.now()+budget
  while(remaining){
    if(remaining.next().done)remaining=null
    if(performance.now()>=end)return
  }
}
const flow=water(scene,air.uniforms)
renderer.shadowMap.needsUpdate=true
const touch=touchControls()
function elevation(x,z){
  const [a,b]=grid(x,z)
  if(b>950){
    const deck=backboneDeck(a,b)??southDeck(a,b)
    if(deck!==null)return deck
  }
  if(b< -2400){
    const landing=landingHeight(a,b)
    if(landing!==null)return landing
  }
  if(b< -140&&a>940&&a<1690){
    const deck=parksBridgeHeight(a,b)
    if(deck!==null)return deck
  }
  const canal=canalDeck(a,b)
  if(canal!==null)return canal
  const h=walkingHeight(a,b,surveyPoint(x,z)[2])
  if(Math.abs(.906*(a+548)-.423*(b+80))<2.25){
    const run=Math.abs(.423*(a+548)+.906*(b+80))
    if(run<34)return h+Math.min(2.35,(34-run)*.1175)
  }
  const surface=kebleHeight(a,b,h+pavement(x,z))
  if(a>500&&a<556&&b>68&&b<122)return schoolsHeight(a,b,surface)
  if(a< -350)return hayfieldDeck(a,b)??aristotleDeck(a,b)??osneyDeck(a,b)??railHeight(a,b,surface)
  return a>1050?headingtonDeck(a,b)??cherwellDeck(a,b)??plainWestDeck(a,b)??bridgeHeight(a,b,surface):broadHeight(a,b,surface)
}
const ground=scene.children.filter(o=>o.material?.name==='Oxford ground')
const nav=orbit(camera,canvas,elevation,ground)
function layout(){
  document.body.classList.toggle('mobile',!!getComputedStyle(document.body).getPropertyValue('--mobile'))
}
addEventListener('pointerdown',layout)
const display=graphics(renderer,air,resize,surfaces)
surfaces?.prepare(camera,sun)
let maxRatio,minRatio,frames=0,elapsed=0
function adaptResolution(ms){
  if(minRatio===maxRatio||ms<=0||ms>250)return
  elapsed+=ms
  if(++frames<30)return
  const average=elapsed/frames
  elapsed=frames=0
  const ratio=renderer.getPixelRatio()
  const next=average>24?Math.max(minRatio,ratio*.84)
    :average<18?Math.min(maxRatio,ratio*1.08):ratio
  if(Math.abs(next-ratio)>.01)renderer.setPixelRatio(next)
}
function resize(){
  layout()
  // Pin the CSS dimensions before resizing the backing store. Otherwise
  // a high-DPI canvas can expand the layout viewport during this pass.
  const {clientWidth:width,clientHeight:height}=document.documentElement
  canvas.style.width=width+'px'
  canvas.style.height=height+'px'
  ;[minRatio,maxRatio]=display.resolution(width,height)
  elapsed=frames=0
  renderer.setDrawingBufferSize(width,height,maxRatio)
  camera.aspect=width/height;nav.resize();camera.updateProjectionMatrix()
}
resize();addEventListener('resize',resize)
await loading(90,'Preparing the view…')
const updateDetail=sceneDetail(scene,surfaces)
const roof=skyline(updateDetail.nearby)
// An ArrayCamera with no colour views lets Three update the sun map
// without compiling and drawing a second, forward version of the city.
const shadowView=surfaces&&new T.ArrayCamera()
const patron=traveller(scene)
const ship=airship(scene,camera)
const mooringIndex=places.findIndex(place=>place[0]===mooring[0])
const menu=$('select'),pos=new T.Vector3(),mode=$('#mode')
const fly=$('#fly'),keys=new Set()
let yaw,pitch,drag,aircraft,flyerPosition,flying=false
const ruler=$('#ruler'),metres=$('#metres'),needle=$('#needle')
const distances=[1,2,5,10,20,25,50,100,200,250,500,1000,2000,5000]
const flyBirds=birds(scene,air.uniforms,updateDetail.nearby,elevation,free)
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
const train=shuttle(scene,camera,air.uniforms,audio)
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
  if(remaining)buildMore()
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
function walkable(x,z){
  return carts.clearForWalker(x,z)&&free(x,z)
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
  train.alight(pos)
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
  else train.nextTrain()
  canvas.focus()
}
$('#carriageView').onclick=()=>{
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
function visit(i,instant=false){
  i=(i+places.length)%places.length
  if(remaining&&!centralView(places[i]))buildMore()
  const [name,x,z,heading,y=1.7,tilt=0]=places[i]
  const indoor=theatreViews.includes(places[i])||libraryViews.includes(places[i])
  const [lat,lon]=coordinates(x,z)
  const bearing=T.MathUtils.degToRad(heading)
  if(name===mooring[0]){
    if(!$('#blend').hidden)$('#survey').click()
    setMode('orbit')
    nav.visit(x,z,elevation(x,z)+y,bearing,T.MathUtils.degToRad(tilt),0)
  }else if(indoor||schoolsWalkViews.some(v=>v[0]===name)){
    if(!$('#blend').hidden)$('#survey').click()
    pos.set(x,1.65,z)
    startWalking(indoor?y:undefined)
    yaw=bearing;pitch=T.MathUtils.degToRad(tilt)
  }else if(places[i]===stationView){
    if(!$('#blend').hidden)$('#survey').click()
    train.nextTrain()
    pos.set(x,y,z)
    yaw=bearing;pitch=0
    startWalking()
  }else if(flying){
    options(false)
    if(!$('#blend').hidden)$('#survey').click()
    aircraft.travelTo(x,z,bearing,y)
    canvas.focus()
  }else if(name===bodleianView[0]){
    // Look back at the pilot from the Arts End, low over the paving.
    board(x,z,bearing,{look:-2.36,tilt:.26})
  }else{
    setMode('orbit')
    nav.visit(x,z,elevation(x,z)+Math.max(y,1.7),bearing,T.MathUtils.degToRad(tilt),instant?0:1200)
  }
  menu.selectedIndex=i
  const anchor=name.toLowerCase().replace(/[^a-z0-9]+/g,'-')
  history.replaceState(null,'','#'+anchor)
  $('#street').href='https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+lat+','+lon+'&heading='+(heading+360-angle*180/Math.PI)%360
  $('#earth').href='https://earth.google.com/web/@'+lat+','+lon+',65a,225d,35y,346h,55t,0r'
}
places.forEach(([name])=>menu.add(new Option(name)))
menu.onchange=()=>visit(menu.selectedIndex)
const guide=atlas(places,visit)
$('#atlasButton').onclick=()=>{
  options(false)
  if(!$('#blend').hidden)$('#survey').click()
  keys.clear()
  touch.release()
  drag=null
  guide.show(nav.controls.enabled?nav.controls.target:pos,flying,cabs.busy&&!cabs.destination?cabs:null)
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
  indoorFloor=floor
  pos.x=x;pos.z=z
}
function move(a,b){
  if(!a&&!b)return
  const dx=Math.sin(yaw)*a+Math.cos(yaw)*b,dz=-Math.cos(yaw)*a+Math.sin(yaw)*b
  if(below||nearTheatre(pos.x,pos.z)||nearLibrary(pos.x,pos.z)){
    // Sample even a running diagonal more finely than the narrow winders.
    const steps=Math.ceil(Math.hypot(dx,dz)/.075)
    for(let i=0;i<steps;i++){
      indoorStep(pos.x+dx/steps,pos.z)
      indoorStep(pos.x,pos.z+dz/steps)
    }
    return
  }
  if(walkable(pos.x+dx,pos.z))pos.x+=dx
  if(walkable(pos.x,pos.z+dz))pos.z+=dz
  if(!cabs.busy&&train.entry(pos.x,pos.z,dx,dz))embark(true)
}
const k=key=>Number(keys.has(key))
let last=0
function linkedView(){
  visit(linkedIndex(),!last)
}
linkedView()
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
if(!enter.hidden)await loading(100,'Oxford is ready')
await entry
await loading(100,'Opening Oxford…')
let startEye
addEventListener('hashchange',linkedView)
if(!review?.batch)renderer.setAnimationLoop(t=>{
  if(guide.open){audio.quiet();last=t;return}
  if(last)adaptResolution(t-last)
  const seconds=last?Math.min(.25,(t-last)/1000):0
  const dt=Math.min(.05,seconds);last=t
  patron.hide()
  ship.step(seconds)
  train.step(seconds)
  const onStreet=!nav.controls.enabled&&!flying&&!train.riding&&!inCab&&!ship.aboard&&!below&&indoorFloor==null
  carts.advance(seconds,onStreet?pos:camera.position,air.uniforms.night.value,onStreet)
  if(cabs.riding&&!inCab){
    setMode('carriage')
    document.body.classList.add('riding','exterior')
    camera.near=.045;camera.fov=78;camera.updateProjectionMatrix()
    cab.reset()
    $('small').textContent='Drag to look around · C to switch views · Esc to alight'
  }
  let focus=pos,distance=0
  if(nav.controls.enabled){
    distance=nav.frame(t)
    const px=innerHeight/(2*Math.tan(T.MathUtils.degToRad(camera.fov/2))*distance)
    const span=distances.find(n=>n*px>63)||5000
    const label=span+' m'
    if(metres.textContent!==label)metres.textContent=label
    ruler.style.width=span*px+'px'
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
    yaw=aircraft.fly(dt,t*.001,forward,steer,rise,k('ShiftLeft')||k('ShiftRight'))
    pos.copy(aircraft.position)
    pos.y-=elevation(pos.x,pos.z)
    pitch=camera.rotation.x
    distance=pos.y
  }else{
    const d=dt*2.6*(k('ShiftLeft')?2.5:1)
    yaw+=dt*1.6*(k('ArrowRight')-k('ArrowLeft'))
    const forward=d*(touch.left.y+k('KeyW')+k('ArrowUp')-k('KeyS')-k('ArrowDown'))
    const side=d*(touch.left.x+k('KeyD')-k('KeyA'))
    if(!train.riding)move(forward,side)
    else if(train.walk(forward,side,yaw))alight()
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
  if(below){
    audio.frame(null,false,true,true,roof)?.finish()
    if(writer.open){
      const distance=Math.max(1.12,.99/camera.aspect)
      camera.position.set(0,-.25+distance*.49,-1.28+distance)
      camera.lookAt(0,-.25,-1.28)
    }
    renderer.render(basement.scene,camera)
    return
  }
  const visiting=inspectTown.update(seconds,t*.001,camera.position,walking&&indoorFloor==null&&$('#blend').hidden)
  flyerPosition=flying?aircraft.position:visiting?.source
  const street=audio.frame(flying?aircraft.motion:visiting??ship.motion,walking,train.enclosed,cabs.inside,roof)
  train.controls(pos,flying||cabs.busy,yaw)
  ship.controls(!flying&&!train.riding&&!cabs.busy&&$('#blend').hidden)
  const roadside=walking&&indoorFloor==null&&!cabs.busy&&$('#airship').hidden
  const waiting=roadside&&cabs.rank(pos)
  cab.controls(roadside&&(waiting||cabs.pickup(pos)),waiting)
  needle.setAttribute('transform','rotate('+T.MathUtils.radToDeg(angle-yaw)+' 24 24)')
  // A fast flight or an orbit can leave the centre without using Visit.
  if(remaining){
    if(!startEye)startEye=camera.position.clone()
    if(distance>100||camera.position.distanceToSquared(startEye)>280**2)buildMore()
  }
  const {x,z}=focus,height=elevation(x,z)
  flow(t*.001)
  const far=air.update(seconds,x,height,z,distance,camera,street)
  if(camera.far!==far){camera.far=far;camera.updateProjectionMatrix()}
  compare(pos,yaw,pitch,focus)
  train.display(sun.castShadow)
  if(sun.castShadow)vegetation(camera)
  graze(t*.001,camera.position)
  if(shadowView&&sun.castShadow&&renderer.shadowMap.needsUpdate&&display.range<=1){
    // Keep the viewer's distance switches and off-screen casters for
    // shadows, then select the ordinary visible batches for colour.
    sun.shadow.updateMatrices(sun)
    updateDetail(camera,true,buffer.height,display.range,true,sun.shadow.getFrustum())
    renderer.render(scene,shadowView.copy(camera,false))
  }
  const hidden=updateDetail(camera,sun.castShadow,buffer.height,display.range,renderer.shadowMap.needsUpdate)
  if(sun.castShadow){
    const lamps=shadows.select(camera)
    const walkers=animate(seconds,camera,lamps,street,walking,train.riders,hidden,buffer.height,flyerPosition)
    flyBirds(seconds,camera,nearbyActivity,buffer.height)
    shadows.render(camera,lamps,walkers)
  }
  street?.finish()
  display.render(scene,camera)
  if(splash.open){
    splash.close()
    splash.remove()
    canvas.focus()
  }
  if(remaining&&seconds)setTimeout(()=>buildMore(8),0)
})
