// The live construction workshop inspects the static city. Exploration and
// moving services use the packaged session viewer in simulation.js.
import * as T from 'three'
import {workshopCity} from './world/workshop.js'
import {farmland} from './world/construction.js'
import {startup} from './core/districts.js'
import {sceneDetail} from './core/detail.js'
import {growth} from './landscape/growth.js'
import {aggregate} from './landscape/aggregate.js'
import {profile,qualityModes} from './engine/profile.js'
import {createRenderer} from './renderers/index.js'
import {graphics} from './lighting/quality.js'
import {environment} from './lighting/environment.js'
import {daylight} from './lighting/daylight.js'
import {osneyWalk} from './districts/west/osneyStreets.js'
import {clearSites,freeYards} from './world/obstacles.js'
import {orbit} from './viewer/orbit.js'
import {places,viewpoint} from './viewer/places.js'
import {anchorFor,landscapeVisit} from './survey/windrushPlaces.js'
import {world,grid,angle} from './survey/southRoads.js'
import {clearSouth} from './survey/southGround.js'
import {river} from './water/waterways.js'
import {loadLandscape,surfaceEngine} from './landscape/surfaceEngine.js'

const inspection=globalThis.oxWorkshop
const canvas=document.getElementById('view'),loading=document.getElementById('loading')
const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.25,28000)
const backend=await createRenderer(canvas,scene,()=>{})
const {renderer,viewport,city,shadowView}=backend
const air=environment(scene,renderer,city,landscapeVisit?'Scattered':undefined)
const quality=document.getElementById('quality')
for(const name in qualityModes)quality.add(new Option(name))
quality.value=profile.quality
const {s,inPlot,pavement,elevation,routes,survey,review}=await workshopCity(scene,inspection)
if(survey)await inspection.ready(survey)
const build=steps=>startup(steps,Infinity)
const solids=inspection?null:review.solids(scene)
const clearField=(a,b)=>freeYards(a,b)&&!inPlot(a,b)&&!osneyWalk(a,b)&&clearSites(a,b)&&clearSouth(a,b)
const unsurfaced=(a,b,x,z)=>clearField(a,b)&&s.free(x,z)&&!pavement(x,z)
const vegetation=growth(scene,unsurfaced,pavement)
const gravel=aggregate(scene,unsurfaced,elevation)
await build(farmland(scene,clearField,true))
await build(farmland(scene,clearField))
const {shadows,surfaces,deposits}=await daylight(scene,air.uniforms,renderer,false)
air.uniforms.mineral.onError=loading.failed
const landscape=surfaceEngine((await WebAssembly.instantiate(await loadLandscape())).exports)
const {flow}=river(scene,air.uniforms,{synchronous:true,submit(recipe,apply){apply(landscape.mesh(recipe))}})
renderer.shadowMap.needsUpdate=true
const ground=scene.children.filter(o=>o.userData.groundBounds)
  .flatMap(group=>group.userData.patches?[group,...group.children]:group.children)
const nav=orbit(camera,canvas,elevation,ground)
const display=graphics(backend,air,resize,surfaces)
function resize(){
  const {clientWidth:width,clientHeight:height}=document.documentElement
  canvas.style.width=width+'px'
  canvas.style.height=height+'px'
  display.setSize(width,height)
  camera.aspect=width/height;nav.resize();camera.updateProjectionMatrix()
}
resize()
addEventListener('resize',resize)
const updateDetail=sceneDetail(scene,surfaces,deposits,air)
if(inspection?.phase==='render'){
  await inspection.ready({places,viewpoint,world,grid,angle,elevation,T,scene,renderer,updateDetail,
    shadows,vegetation,flow,air,deposits,display,shadowView,camera,nav,anchorFor})
}
const start=places.find(([name])=>anchorFor(name)===location.hash.slice(1))??places[0]
const {x,y,z,heading,pitch}=viewpoint(start,elevation)
nav.visit(x,z,y,heading,pitch,0)
review.inspect(solids,routes,places,elevation,(x,z,heading,focus)=>{
  nav.visit(x,z,elevation(x,z)+1.7,heading,-.09,0)
  nav.controls.target.set(focus.x,elevation(focus.x,focus.z)+1.05,focus.z)
  nav.controls.update()
})
if(!review.batch){
  loading.close()
  backend.animate(t=>{
    if(backend.lost||air.uniforms.mineral.restoring||!backend.beginFrame(display.range,air.sun.castShadow))return
    try{
      const distance=nav.frame(t),{x,z}=nav.controls.target
      flow(t*.001,camera.position)
      camera.far=air.update(0,x,elevation(x,z),z,distance,camera,null)
      camera.updateProjectionMatrix()
      vegetation(camera)
      gravel(camera)
      if(air.sun.castShadow&&renderer.shadowMap.needsUpdate){
        updateDetail(camera,true,viewport.height,display.range,air.shadowVolume())
        backend.shadow(scene,camera,air)
      }
      updateDetail(camera,air.sun.castShadow,viewport.height,display.range)
      deposits.update(camera.position,updateDetail.nearby)
      shadows.render(camera,shadows.select(camera),[])
      display.render(scene,camera,updateDetail.forward)
    }finally{backend.endFrame()}
  })
}
