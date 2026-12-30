import {Group} from 'three'
import {cityArchive} from '../../src/core/cityArchive.js'
import {plotIndex} from '../../src/survey/plotIndex.js'
import {siteBlocks,yardBlocks,clearSites} from '../../src/world/obstacles.js'
import {walkingGround} from '../../src/survey/walkingGround.js'
import {heightAt,surveyGrid} from '../../src/landscape/terrain.js'
import {extent,horizon} from '../../src/data/heights.js'
import {bounds} from '../../src/data/wallingfordTerrain.js'
import {places} from '../../src/viewer/places.js'
import {garageView} from '../../src/survey/morris.js'
import {yardViews} from '../../src/rail/shunting.js'
import {schoolsWalkViews} from '../../src/survey/radcliffeViews.js'
import {libraryViews} from '../../src/university/libraryPlan.js'
import {cameraViews,cameraDatum} from '../../src/districts/radcliffe/cameraFloorWalk.js'
import {theatreViews} from '../../src/university/sheldonianPlan.js'
import {churchViews,churchBase} from '../../src/colleges/stPeterPlan.js'
import {stationViews} from '../../src/rail/shuttle.js'
import {crossingViews} from '../../src/rail/crossings.js'
import {millViews,anchorFor} from '../../src/survey/windrushPlaces.js'

// Match the viewer's bearing conversion and its distinction between a
// floor datum, a height above local paving and an elevated orbit camera.
function destinations({elevation,streetClear}){
  const rad=Math.PI/180
  return places.map(place=>{
    const [name,x,z,h,eye=1.7,tilt=0]=place
    const street=elevation(x,z)
    let y=street+Math.max(1.7,eye),walking=eye<=1.8&&streetClear(x,z)
    if(libraryViews.includes(place)||theatreViews.includes(place)){y=eye+1.65;walking=true}
    if(churchViews.includes(place)){y=heightAt(...churchBase)+eye+1.65;walking=true}
    if(cameraViews.includes(place)){y=cameraDatum()+eye+1.65;walking=true}
    if(millViews.some(v=>v[0]===name)){y=street+eye;walking=true}
    if(crossingViews.includes(place)||stationViews.includes(place)||yardViews.includes(place)||
       name===garageView[0]||schoolsWalkViews.some(v=>v[0]===name)){
      y=street+1.65
      walking=true
    }
    if(!Number.isFinite(x+y+z+h+tilt))throw Error('Invalid location '+name)
    return {name,anchor:anchorFor(name),x,y,z,heading:h*rad,pitch:tilt*rad,flying:!walking}
  })
}

export async function navigation(write){
  const {field,town,valley}=surveyGrid()
  const grids=[extent,[...bounds,bounds[3]],horizon]
  for(const [i,values] of [field,town,valley].entries()){
    if(values.length!==grids[i][3]*grids[i][4])throw Error('Incomplete terrain '+i)
    await write('terrain.bin',values)
  }
  const source=document.getElementById('terrain')
  async function load(key,options){
    const unpack=cityArchive(source.asset(key+'.bin').href,{survey:true})
    for(const task of unpack(options))if(task)await task
  }
  const blocks=[],plots=plotIndex(),pages=[],panels=[],herd=[]
  plots.physical={register(directory){
    pages.push(...directory)
  }}
  for(const western of [true,false]){
    await load(western?'western':'oxford',{group:new Group(),builder:{blocks},plots,western,physical:{herd}})
  }
  for(let i=0;i<pages.length;i+=8){
    const states=await Promise.all(pages.slice(i,i+8).map(async ({key})=>{
      const physical={}
      await load('physics-'+key,{physical})
      return physical
    }))
    for(const state of states){
      if(state.sites)(siteBlocks.survey??=[]).push(state.sites)
      if(state.yards)(yardBlocks.survey??=[]).push(state.yards)
      panels.push([state.panels,state.order])
    }
  }
  // A page can contain both streets of a junction. Recover web kerb
  // precedence before serialising, so device startup can append linearly.
  const paving=new Float64Array(panels.reduce((n,[values])=>n+values.length,0))
  const west=panels[0][0]
  paving.set(west)
  for(const [values,order] of panels.slice(1)){
    for(let i=0;i<order.length;i++)
      paving.set(values.subarray(i*10,i*10+10),west.length+order[i]*10)
  }
  plots.index.install(paving)
  const ground=walkingGround(blocks,plots,clearSites)
  const locations=destinations(ground)
  await write('navigation.json',JSON.stringify({grids,places:locations}))
  console.log('Navigation:',locations.length,'places,',pages.length,'physical pages')
  return {...ground,plots,blocks,herd}
}
