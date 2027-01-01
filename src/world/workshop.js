// The atlas and interactive workshop must observe the same source scene.
// Stop at the physical street plan, before any camera-dependent culling.
import {Scene} from 'three'
import {gradeWindrush,gradeOxford,centre,westSteps,northOxfordSteps,
  outskirts,southSteps,resolveStreets} from './construction.js'
import {startup} from '../core/districts.js'
import {workshop,paving} from '../core/scene.js'
import {clearSites} from './obstacles.js'
import {places,viewpoint} from '../viewer/places.js'
import {walkingGround} from '../survey/walkingGround.js'
import {world,grid,angle} from '../survey/southRoads.js'
import {compileWalks} from '../activity/walks.js'
import {crossings} from '../rail/crossings.js'
import {crossingRoad,path,roundPoints} from '../activity/routes.js'

export async function workshopCity(scene=new Scene(),inspection){
  // Register the observer before emitting the first paving flag.
  const review=await import('../../tools/pavements.js')
  const build=steps=>startup(steps,Infinity)
  const s=workshop(scene)
  gradeWindrush()
  await build(gradeOxford())
  await build(centre(s))
  await build(westSteps(s))
  await build(northOxfordSteps(s))
  await build(outskirts(s))
  await build(s.finishSteps())
  await build(southSteps(scene))
  paving(s)
  const plots=await build(resolveStreets(scene,s,false))
  const {inPlot,pavement}=plots,parts=inspection?.parts
  const {elevation,streetClear:free}=walkingGround(s.blocks,plots,
    parts?(a,b)=>clearSites(a,b)&&parts.free(a,b):clearSites)

  // Survey every public link once, including unoccupied streets. Visit
  // incident edges in the same order as the walking graph's adjacency lists.
  function walkingRoutes(){
    const routes=new Set()
    for(const gate of crossings){
      const verge=gate.width/2-(gate.foot ? .4 : .48)
      routes.add(path(roundPoints(crossingRoad(gate),verge,gate.foot?verge:Math.max(3.55,verge))))
    }
    const [vertices,edges]=compileWalks(plots,{streetClear:free,elevation,blocks:s.blocks})
    const links=Array.from({length:vertices.length/6},()=>[])
    for(let i=edges.length-3;i>=0;i-=3){
      const a=edges[i],b=edges[i+1]
      links[Math.min(a,b)].push(Math.max(a,b))
    }
    for(const [id,others] of links.entries()){
      const x=vertices[id*6],z=vertices[id*6+1]
      for(const j of others){
        const u=vertices[j*6],v=vertices[j*6+1]
        if(Math.hypot(u-x,v-z)>=.01)routes.add(path([[x,z],[u,v]]))
      }
    }
    return routes
  }
  const routes=inspection?.phase==='render'?null:walkingRoutes()
  delete s.blocks.fittings
  let survey
  if(inspection?.phase==='survey'){
    const surveyPlaces=places.map(place=>{
      const {x,z,above,floor}=viewpoint(place,elevation)
      return [place[0],x,z,place[3],above,place[5],floor]
    })
    survey={places,world,grid,angle,elevation,free,parts,
      lint:review.survey(scene,routes,surveyPlaces,elevation)}
  }
  return {s,inPlot,pavement,elevation,routes,survey,review}
}
