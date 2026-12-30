import {Group} from 'three'
import {pedestrianSurvey} from './pedestrianSurvey.js'
import {cityArchive} from '../../src/core/cityArchive.js'
import {plotIndex} from '../../src/survey/plotIndex.js'
import {captureLevels} from '../../src/survey/levelState.js'
import {siteBlocks,yardBlocks,southBlocks,clearSites} from '../../src/world/obstacles.js'
import {walkingGround} from '../../src/survey/walkingGround.js'
import {heightAt,surveyGrid} from '../../src/landscape/terrain.js'
import {extent,horizon} from '../../src/data/heights.js'
import {bounds} from '../../src/data/wallingfordTerrain.js'
import {world,angle} from '../../src/survey/southRoads.js'
import {garageView} from '../../src/survey/morris.js'
import {yardViews} from '../../src/rail/shunting.js'
import {mooring} from '../../src/viewer/airship.js'
import {townViews} from '../../src/viewer/registration.js'
import {northOxfordViews} from '../../src/survey/northOxfordViews.js'
import {bodleianView,radcliffeViews,schoolsWalkViews} from '../../src/survey/radcliffeViews.js'
import {highSouthViews,highNorthViews} from '../../src/districts/central/highViews.js'
import {eastViews} from '../../src/survey/eastSurvey.js'
import {botanicViews} from '../../src/survey/botanicSurvey.js'
import {plainViews,plainWestViews,plainSouthViews,plainEastViews} from '../../src/districts/east/plainViews.js'
import {southPlaces} from '../../src/survey/southPlaces.js'
import {libraryViews} from '../../src/university/libraryPlan.js'
import {cameraViews,cameraDatum} from '../../src/districts/radcliffe/cameraFloorWalk.js'
import {theatreViews} from '../../src/university/sheldonianPlan.js'
import {churchViews,churchBase} from '../../src/colleges/stPeterPlan.js'
import {stationViews} from '../../src/rail/shuttle.js'
import {crossingViews} from '../../src/rail/crossings.js'
import {westPlaces} from '../../src/survey/westPlaces.js'
import {millViews,anchorFor} from '../../src/survey/windrushPlaces.js'

// Match the viewer's bearing conversion and its distinction between a
// floor datum, a height above local paving and an elevated orbit camera.
function destinations({elevation,streetClear}){
  const rad=Math.PI/180
  const survey=[bodleianView,mooring,garageView,...townViews,...northOxfordViews,...radcliffeViews,
    ...highSouthViews,...highNorthViews,...eastViews,...botanicViews,
    ...plainViews,...plainWestViews,...plainSouthViews,...plainEastViews]
  const places=[
    ...survey.map(([name,a,b,h,...view])=>[name,...world(a,b),h+angle/rad,...view]),
    ...southPlaces.map(([name,x,z,h,,,y,tilt])=>[name,x,z,h,y,tilt]),
    ...libraryViews,...cameraViews,...theatreViews,...churchViews,...stationViews,...yardViews,...crossingViews,...westPlaces
  ]
  return places.filter(place=>!stationViews.some(view=>view!==place&&view[0]===place[0])).map(place=>{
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

// Retain the worker's rectangle indexes verbatim. Alignment allows
// Swift to read typed columns straight from a memory mapping.
async function saveSurvey(write,data){
  const chunks=[]
  let size=0
  const json=JSON.stringify(data,(_,v)=>{
    if(!ArrayBuffer.isView(v))return v
    const offset=size
    chunks.push(new Uint8Array(v.buffer,v.byteOffset,v.byteLength))
    size+=v.byteLength
    if(size%8){
      chunks.push(new Uint8Array(8-size%8))
      size+=8-size%8
    }
    return {type:v.constructor.name,offset,length:v.length}
  })
  await write('walk.json',json)
  await write('walk.bin',new Blob(chunks))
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
  let fittings
  plots.physical={register(directory,length){
    pages.push(...directory)
    if(length!==undefined)fittings=new Float32Array(length)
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
      if(state.fittings)for(const [i,id] of state.ids.entries())
        fittings.set(state.fittings.subarray(i*6,i*6+6),id*6)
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
  const places=destinations(ground)
  await write('navigation.json',JSON.stringify({grids,places}))
  await pedestrianSurvey(write,{porters:plots.index.porters})
  await saveSurvey(write,{
    tables:[blocks,siteBlocks,yardBlocks,southBlocks].map(rows=>rows.survey),
    levels:[captureLevels(true),captureLevels(false)],
    cells:plots.index.cells,panels:paving,walks:plots.index.walks,fittings
  })
  console.log('Navigation:',places.length,'places,',pages.length,'physical pages')
  return {...ground,plots,blocks,herd}
}
