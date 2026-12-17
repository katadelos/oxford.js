import {southDeck} from './survey/grandpontSurvey.js'
import {sceneDetail} from './core/detail.js'
import {inValleyWater} from './water/valley.js'
import {environment} from './lighting/environment.js'
import {parksBridgeHeight} from './university/universityParks.js'
import {gradeFerry,landingHeight} from './districts/east/marstonFerry.js'
import {gradeRail,railHeight} from './districts/west/railStation.js'
import {gradeOsney,osneyDeck} from './districts/west/osney.js'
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
import {broadHeight} from './districts/radcliffe/radcliffeBroad.js'
import {radcliffe,radcliffeViews} from './districts/radcliffe/radcliffe.js'
import {townViews} from './viewer/registration.js'
import {clearSites} from './core/site.js'
import {orbit} from './viewer/orbit.js'
import {traceBuildings} from './survey/plan.js'
import {plotscape} from './survey/plotscape.js'
import {surveyMap,coordinates} from './viewer/map.js'
import {world,grid,angle} from './survey/southRoads.js'
import {south,water,inSouth,clearSouth,southPlaces,walkingHeight} from './districts/south.js'
import {west,westPlaces,freeYards} from './districts/west.js'
import {touchControls} from './viewer/touch.js'
import {daylight} from './lighting/daylight.js'
import {surveyPoint} from './landscape/terrain.js'
import * as T from 'three'
import {workshop,paving} from './core/scene.js'
import {hall} from './districts/central/hall.js'
import {high} from './districts/central/high.js'
import {streets} from './districts/central/streets.js'
import {cart} from './activity/cart.js'
import {life} from './activity/life.js'
const $=q=>document.querySelector(q),canvas=$('canvas')
const renderer=new T.WebGLRenderer({canvas})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.25,28000)
const air=environment(scene,renderer),{sun}=air
const s=workshop(scene)
gradeSouth()
gradeOsney()
gradeRail()
gradeFerry()
hall();streets();high();cart()
radcliffe(s);highSouth(s);highNorth(s)
newCollege(s);holywell(s);longwallStreet(s);magdalenCollege(s)
rosePlots(s);botanic(s)
plainWest(s);plainSouth(s);plainEast(s);plainNorth(s);plainBacks(s)
// Yield between construction passes so the browser can paint and reclaim
// temporary instance buffers before allocating terrain and textures.
await new Promise(requestAnimationFrame)
west(s)
s.finish()
south(scene)
await new Promise(requestAnimationFrame)
paving(s)
traceBuildings(scene,s.footprints)
const {inPlot,pavement}=plotscape(scene)
await new Promise(requestAnimationFrame)
const animate=life(s,elevation)
function free(x,z){
  const [a,b]=grid(x,z)
  const central=(a>=-800&&a<=0&&b>=-950&&b<=350)||a>=-425&&a<=750&&b>=-640&&b<=(a<255?495:355)
  const east=a>750&&a<=1242&&b>=-120&&b<=588
  const ebbes=a>=-210&&a<255&&b>=495&&b<=960
  const westBank=a>=-1240&&a<=-210&&b>=-780&&b<=825
  const manor=a>=-12&&a<110&&b>=-1250&&b<=-750
  const parks=a>=110&&a<=1430&&b>=-1650&&b<=-120
  const marston=a>=0&&a<=2520&&b>=-2795&&b<=(a<1050?-1490:150)
  const plain=a>=1083&&a<=1586&&b>=356&&b<=824&&(a<1445||b<835-(a-1445)*.69)
  const approach=b>150&&b<518&&a>1535&&a<1860&&Math.abs(a-1814+.76*(b-150))<168
  const grandpont=b>=800&&b<=2200&&a>=-600&&a<=1400
  if(!grandpont&&!ebbes&&!approach&&!central&&!plain&&!east&&!westBank&&!parks&&!manor&&!marston&&!inSouth(a,b))return false
  if(inValleyWater(a,b)&&southDeck(a,b)===null&&parksBridgeHeight(a,b)===null&&osneyDeck(a,b)===null&&plainWestDeck(a,b)===null)return false
  return !inPlot(a,b)&&freeYards(a,b)&&clearSouth(a,b)&&clearSites(a,b)&&s.free(x,z)
}
const shadows=daylight(scene,air.uniforms,renderer)
const flow=water(scene,air.uniforms)
renderer.shadowMap.needsUpdate=true
const touch=touchControls()
function elevation(x,z){
  const [a,b]=grid(x,z)
  if(b>950){
    const deck=southDeck(a,b)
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
  const h=walkingHeight(a,b,surveyPoint(x,z)[2])
  if(Math.abs(.906*(a+548)-.423*(b+80))<2.25){
    const run=Math.abs(.423*(a+548)+.906*(b+80))
    if(run<34)return h+Math.min(2.35,(34-run)*.1175)
  }
  const surface=h+pavement(x,z)
  if(a< -350)return osneyDeck(a,b)??railHeight(a,b,surface)
  return a>1050?plainWestDeck(a,b)??bridgeHeight(a,b,surface):broadHeight(a,b,surface)
}
const ground=scene.children.filter(o=>o.material?.name==='Oxford ground')
const nav=orbit(camera,canvas,elevation,ground)
function layout(){
  document.body.classList.toggle('mobile',!!getComputedStyle(document.body).getPropertyValue('--mobile'))
}
addEventListener('pointerdown',layout)
// Cap the drawing buffer at two megapixels. Adjust after sustained frame
// times while keeping pointer coordinates and controls at CSS resolution.
let maxRatio,frames=0,elapsed=0
function adaptResolution(ms){
  if(ms<=0||ms>250)return
  elapsed+=ms
  if(++frames<30)return
  const average=elapsed/frames
  elapsed=frames=0
  const ratio=renderer.getPixelRatio()
  const next=average>24?Math.max(maxRatio*.65,ratio*.84)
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
  maxRatio=Math.min(devicePixelRatio,1.5,Math.sqrt(2073600/(width*height)))
  elapsed=frames=0
  renderer.setDrawingBufferSize(width,height,maxRatio)
  camera.aspect=width/height;nav.resize();camera.updateProjectionMatrix()
}
resize();addEventListener('resize',resize)
const places=[
  ...[...townViews,...radcliffeViews,...highSouthViews,...highNorthViews,...eastViews,...botanicViews,...plainViews,...plainWestViews,...plainSouthViews,...plainEastViews].map(([name,a,b,h,...view])=>[name,...world(a,b),h+angle*180/Math.PI,...view]),
  ...southPlaces.map(([name,x,z,h,,,y,tilt])=>[name,x,z,h,y,tilt]),
  ...westPlaces
]
const menu=$('select'),pos=new T.Vector3(),mode=$('#mode')
let yaw,pitch,drag
const ruler=$('#ruler'),metres=$('#metres'),needle=$('#needle')
const distances=[1,2,5,10,20,25,50,100,200,250,500,1000,2000,5000]
const compare=surveyMap(scene,sun,renderer)
const updateDetail=sceneDetail(scene)
function walking(on){
  nav.controls.enabled=!on
  document.body.classList.toggle('walking',on)
  mode.textContent=on?'Fly':'Walk'
  $('small').textContent=on?'Drag to look · WASD to move · Shift to hurry':'Drag to orbit · Right drag to pan · Scroll to zoom · Double-click to fly'
  drag=null
  canvas.focus()
}
function visit(i,instant=false){
  i=(i+places.length)%places.length
  const [name,x,z,heading,y=1.7,tilt=0]=places[i]
  const [lat,lon]=coordinates(x,z)
  walking(false)
  nav.visit(x,z,elevation(x,z)+Math.max(y,1.7),heading*Math.PI/180,tilt*Math.PI/180,instant?0:1200)
  menu.selectedIndex=i
  const anchor=name.toLowerCase().replace(/[^a-z0-9]+/g,'-')
  history.replaceState(null,'','#'+anchor)
  $('#street').href='https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+lat+','+lon+'&heading='+(heading+360-angle*180/Math.PI)%360
  $('#earth').href='https://earth.google.com/web/@'+lat+','+lon+',65a,225d,35y,346h,55t,0r'
}
places.forEach(([name])=>menu.add(new Option(name)))
menu.onchange=()=>visit(menu.selectedIndex)
function enableOrbit(){
  if(nav.controls.enabled)return
  walking(false)
  nav.visit(pos.x,pos.z,camera.position.y,yaw,pitch,0)
}
mode.onclick=()=>{
  if(!nav.controls.enabled)return enableOrbit()
  if(!free(pos.x,pos.z)){
    const {x,z}=nav.controls.target
    let landing=free(x,z)?[x,z]:null
    // A roof or yard wall can be under the orbit target. Look for a nearby
    // open point before dropping the eye to pedestrian height.
    for(let radius=1;!landing&&radius<=24;radius++){
      for(let j=0;j<24;j++){
        const a=x+Math.cos(j*Math.PI/12)*radius,b=z+Math.sin(j*Math.PI/12)*radius
        if(free(a,b)){landing=[a,b];break}
      }
    }
    if(!landing){
      $('small').textContent='Move closer to the modelled streets to walk'
      return
    }
    pos.set(landing[0],1.65,landing[1])
  }
  walking(true)
  scene.fog.density=.00044
  pitch=T.MathUtils.clamp(pitch,-.46,.46)
  camera.near=.06;camera.fov=68;camera.updateProjectionMatrix()
}
$('#plan').onclick=()=>{enableOrbit();nav.north(true)}
$('#north').onclick=()=>{enableOrbit();nav.north(false)}
$('#closer').onclick=()=>{enableOrbit();nav.zoom(.67)}
$('#farther').onclick=()=>{enableOrbit();nav.zoom(1.5)}
const keys=new Set()
addEventListener('keydown',e=>{
  if(e.target.tagName==='SELECT'||e.target.id==='mix'||e.ctrlKey||e.altKey||e.metaKey)return
  const action={m:'survey','+':'closer','=':'closer','-':'farther'}[e.key]
  if(action){if(!e.repeat)$('#'+action).click();e.preventDefault();return}
  if(e.key==='Home'){visit(0);return}
  if(nav.controls.enabled){
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      visit(menu.selectedIndex+(e.key==='ArrowLeft'?-1:1));e.preventDefault()
    }
  }else keys.add(e.code)
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',()=>keys.clear())
canvas.onpointerdown=e=>{if(nav.controls.enabled||drag)return;canvas.focus();canvas.setPointerCapture(e.pointerId);drag=e}
canvas.onlostpointercapture=()=>drag=null
canvas.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.pointerId)return
  yaw+=(e.clientX-drag.clientX)*.0035
  pitch=T.MathUtils.clamp(pitch+(drag.clientY-e.clientY)*.0035,-1.54,1.54);drag=e
}
function move(a,b){
  if(!a&&!b)return
  const dx=Math.sin(yaw)*a+Math.cos(yaw)*b,dz=-Math.cos(yaw)*a+Math.sin(yaw)*b
  if(free(pos.x+dx,pos.z))pos.x+=dx
  if(free(pos.x,pos.z+dz))pos.z+=dz
}
const k=key=>Number(keys.has(key))
let last=0
function linkedView(){
  visit(Math.max(0,places.findIndex(([name])=>name.toLowerCase().replace(/[^a-z0-9]+/g,'-')===location.hash.slice(1))),!last)
}
linkedView()
addEventListener('hashchange',linkedView)
renderer.setAnimationLoop(t=>{
  if(last)adaptResolution(t-last)
  else $('#loading')?.remove()
  const dt=Math.min(.05,(t-last)/1000);last=t
  let focus=pos,distance=0
  if(nav.controls.enabled){
    distance=nav.frame(t)
    const px=innerHeight/(2*Math.tan(T.MathUtils.degToRad(camera.fov/2))*distance)
    const span=distances.find(n=>n*px>63)||5000
    const label=span+' m'
    if(metres.textContent!==label)metres.textContent=label
    ruler.style.width=span*px+'px'
    needle.setAttribute('transform','rotate('+T.MathUtils.radToDeg(nav.controls.getAzimuthalAngle()+angle)+' 24 24)')
    focus=nav.controls.target
    const {x,y,z}=camera.position
    pos.set(x,y-elevation(x,z),z)
    yaw=-nav.controls.getAzimuthalAngle()
    pitch=nav.controls.getPolarAngle()-Math.PI/2
  }else{
    const d=dt*2.6*(k('ShiftLeft')?2.5:1)
    yaw+=dt*1.6*(k('ArrowRight')-k('ArrowLeft'))
    move(d*(touch.forward+k('KeyW')+k('ArrowUp')-k('KeyS')-k('ArrowDown')),d*(touch.right+k('KeyD')-k('KeyA')))
    pos.y=1.65
    camera.position.set(pos.x,pos.y+elevation(pos.x,pos.z),pos.z)
    camera.rotation.set(pitch,-yaw,0,'YXZ')
  }
  const {x,z}=focus,height=elevation(x,z)
  flow(t*.001)
  if(sun.castShadow){
    const lamps=shadows.select(camera)
    const walkers=animate(t*.001,camera,lamps)
    shadows.render(camera,lamps,walkers)
  }
  air.update(dt,x,height,z,distance)
  compare(pos,yaw,pitch,focus)
  updateDetail(camera,sun.castShadow,canvas.height)
  renderer.render(scene,camera)
})
