import {paintSlots} from './district-paint.js'
import {surveyUnits} from './unit-survey.js'
import {lightContext} from './unit-light.js'
import {districtArchive} from './district-plans.js'
import {tree,shrub,standard} from '../src/landscape/trees.js'
import {houseArchive} from './house-plans.js'
import {constructionArchive} from './construction-forms.js'
import {treeArchive} from './tree-archive.js'
import {compileFieldMap} from '../src/landscape/v2/fieldMap.js'
import {packPhysical} from './pack-physical.js'
import {packLights} from '../src/lighting/lightArchive.js'
import {compileFields} from './field-plan.js'
import {gradeWindrush,gradeOxford,architecture,buildWindrush,resolveStreets,drawFields} from '../src/world/construction.js'
import {physicalPages} from './physical-pages.js'
import {doorLayout} from '../src/activity/doors.js'
import {porterPositions} from '../src/activity/quads.js'
import {walkingGround} from '../src/survey/walkingGround.js'
import {doorPages,resolveDoorAccess} from './door-pages.js'
import {fieldLines} from '../src/survey/mapFields.js'
import * as T from 'three'
import {workshop,compilePlacements} from '../src/core/scene.js'
import {PlacementList} from './placement-list.js'
import {compileOpenings} from '../src/core/reveals.js'
import {openingArchive} from './opening-archive.js'
import {captureCity,detachHerds} from '../src/core/cityState.js'
import {mobile} from '../src/core/device.js'
import {lightPlan,cells,townCells} from '../src/lighting/night.js'
import {bakeSurfaces} from './surfaces.js'
import {structuralSolids} from './transport.js'
import {gradeKey,writeGround,writeTerrain} from './ground-archive.js'
import {outlines,streets} from '../src/survey/plan.js'
import {clearSites} from '../src/world/obstacles.js'
import {fittingArchive} from './fitting-archive.js'
import {walkArchive} from './walk-archive.js'
import {post,store,emit,write,finishWrites} from './city-packets.js'
import {packCity,fixtures,recordProgram} from './pack-city.js'

function rectangles(key,rows,stride){
  store(packPhysical(rows,stride))
  emit({key,rectangles:stride})
}

// The same immutable wall columns light the lamps and the daylight
// probes. Only send measured columns to Rust on a changed job.
const measured=new WeakMap()
async function bake(path,columns){
  const keys=columns.map(column=>{
    if(!measured.has(column))measured.set(column,crypto.subtle.digest('SHA-256',column))
    return measured.get(column)
  })
  const saved=await post(path+'/match',new Blob(await Promise.all(keys)))
  return saved.status===200?saved:post(path,new Blob(columns))
}

// The valley is playable with its own terrain and atlas. Its plots and
// door markers are also part of the full world, so record them only once.
compilePlacements(PlacementList)
compileOpenings(openingArchive)
let lights=lightPlan((mesh,values)=>fixtures.set(mesh,values))
const local=new T.Group(),windrush=workshop(local)
const phases={},mark=name=>{phases[name]=Math.round(performance.now())}
mark('source')
const fieldMap=globalThis.fieldsReady?null:compileFieldMap().then(bytes=>post('/city/fields.bin',bytes))
fieldMap?.catch(()=>{}) // Joined with the remaining writes before publication.
const drawings=import.meta.windrushOnly?null:districtArchive(post,{tree,shrub,standard})
drawings?.catch(()=>{}) // Joined before the first Oxford building.
const [saveTrees,saveForms,saveHouses]=await Promise.all([
  treeArchive(post,mobile),
  !import.meta.windrushOnly&&constructionArchive(post),
  houseArchive(post,mobile)
])
// Only pause at compiler dependencies. The interactive scheduler also
// yields between groups of masonry to keep the source viewer responsive.
async function build(steps){
  let value
  for(;;){
    const result=steps.next(value)
    if(result.done)return result.value
    value=result.value?.then?await result.value:undefined
  }
}
gradeWindrush()
await build(buildWindrush(windrush))
await build(windrush.finishSteps())
mark('westernBuildings')
// The page that writes the walking survey resolves the physical plans.
// The other page consumes them before batching its own drawing detail.
const readPlan=mobile?null:async path=>(await post('/plan'+path)).arrayBuffer()
function resolve(group,builder,western,previous){
  const fittings=mobile?fittingArchive(group,western,post):null
  return build(resolveStreets(group,builder,western,previous,{fittings,readPlan}))
}
const plots=await resolve(local,windrush,true)
mark('westernStreets')
const valleyGrade=gradeKey()
await compileFields(local,true,streets,plots,valleyGrade,post,drawFields,readPlan)
mark('westernFields')
const units=surveyUnits(),doorSurveys=[]
let surfaceStart=0
async function capture(group,builder,western){
  // Both layouts use identical walking geometry. Only the mobile
  // compiler writes it, while both still collect lamps and detach herds.
  detachHerds(group,mobile?null:recordProgram)
  group.updateMatrixWorld(true)
  group.traverse(lights.collect)
  if(!western)units.separate()
  if(!mobile)return
  const state=captureCity(builder,western)
  const doors=doorLayout(group)
  doorSurveys.push([western?doors:units.sharedDoors(doors),western])
  const surfaces=plots.index.surfaces.slice(surfaceStart)
  surfaceStart=plots.index.surfaces.length
  // Walking choices can involve a door or lodge outside the loaded
  // streets. Resolve them once against the complete collision survey.
  let graph,porters
  if(!western){
    const ground=walkingGround(builder.blocks,plots,clearSites)
    graph=await walkArchive(plots,ground,grade,post)
    const clear=(x,z)=>plots.index.space(x,z)&&ground.streetClear(x,z)
    porters=porterPositions(clear)
    resolveDoorAccess([...doorSurveys.flatMap(([doors])=>doors),...units.entries],graph,clear)
  }
  const pages=physicalPages(state,surfaces,western,graph?.[2])
  for(const page of pages){
    for(const key of ['yards','sites']){
      if(page[key].length)rectangles(key,new Float64Array(page[key]),6)
    }
    const order=western?new Int32Array(page.order):new Uint32Array(page.order)
    const panels=store(packPhysical(new Float64Array(page.panels),10))
    const fittings=page.ids.length?store(packPhysical(new Float32Array(page.fittings),6)):undefined
    const ids=page.ids.length?store(packPhysical(new Uint32Array(page.ids),1)):undefined
    emit({panels,order:store(packPhysical(order,1)),fittings,ids})
    await write('physics-'+page.key)
  }
  emit({physical:pages.map(({key,bounds})=>({key,bounds})),fittingLength:graph?.[2].length})
  for(const key of ['blocks','southBlocks']){
    if(!state[key])continue
    const values=new Float64Array(state[key].length*6)
    let i=0
    for(const [x,z,w,d,c=1,t=0] of state[key]){
      values[i++]=x;values[i++]=z;values[i++]=c;values[i++]=t;values[i++]=w;values[i++]=d
    }
    rectangles(key,values,6)
    delete state[key]
  }
  for(const [key,rows] of Object.entries(state)){
    for(let i=0;i<rows.length||i===0;i+=1024)emit({key,rows:rows.slice(i,i+1024)})
  }
  const paths=[]
  streets.forEach(([line],i)=>{
    if((line[0][0]<= -11000)===western&&plots.footways.has(line))paths.push(i)
  })
  const walks=graph?.slice(0,2).map((array,i)=>store(packPhysical(array,i===1?3:6)))
  emit({cells:western?undefined:store(plots.index.cells),paths,walks,porters})
}

async function atlas(regional,walls,grade){
  // Share the structural survey with the daylight bake. Lamp records
  // precede the lists, so streamed tile addresses remain independent.
  const sources=new Float32Array(1+4*lights.kinds.length)
  sources[0]=lights.kinds.length
  for(let i=0;i<lights.kinds.length;i++){
    for(let j=0;j<3;j++)sources[1+4*i+j]=lights.lamps[3*i+j]
    sources[4+4*i]=lights.kinds[i]
  }
  // Paint the ground and index the lamps while the host bakes their field.
  const request=bake(regional?'/west-lanterns':'/lanterns',[sources,...walls])
  const map=lights.lightMap()
  await writeGround(regional,grade)
  const field=new Float32Array(await (await request).arrayBuffer())
  if(field.length!==4*1025+12*lights.kinds.length)throw Error('Incomplete lamp field')
  if(!regional&&unitWalls.length)
    await post('/unit-light',lightContext(mainWalls,unitWalls,sources,field))
  map.set(field,4*(cells*cells+townCells*townCells))
  // The positions also drive the fixture geometry. Only the evening
  // shaders need the large per-cell lists of lamps and lit windows.
  const evening=regional?'west-lamps.bin':'lamps.bin'
  const lists=post('/city/'+evening,packLights(map,lights.lamps.length))
  emit({evening,lamps:store(new Float64Array(lights.lamps)),prismatic:store(new Uint8Array(lights.prismatic))})
  await Promise.all([lists,write(regional?'windrush':'atlas')])
}
await capture(local,windrush,true)
if(mobile)await write('western')
const westWalls=structuralSolids([local])
await atlas(true,[westWalls],valleyGrade)
mark('valley')
const group=new T.Group()
let grade=valleyGrade
if(!import.meta.windrushOnly){
  for(const _ of gradeOxford()){}
  mark('grade')
  const builder=workshop(group,false,{blocks:windrush.blocks})
  await drawings
  await build(architecture(builder,group,true))
  mark('buildings')
  await resolve(group,builder,false,plots)
  mark('streets')
  grade=gradeKey()
  await compileFields(group,false,streets,plots,grade,post,drawFields,readPlan)
  mark('fields')
  await capture(group,builder,false)
  if(mobile)await write('oxford')
  mark('city')
}
if(mobile){
  // Maps and the visiting aircraft need polygons. Walking uses the
  // exact collision grid and can start without any map outlines.
  const sizes=Uint32Array.from(outlines,p=>p.length)
  const vertices=new Float64Array(2*sizes.reduce((a,b)=>a+b,0))
  let i=0
  for(const line of outlines)for(const [x,z] of line){
    vertices[i++]=x
    vertices[i++]=z
  }
  emit({sizes:store(sizes),vertices:store(vertices)})
  const lines=fieldLines()
  const lengths=Uint32Array.from(lines,line=>line.length)
  const points=new Float64Array(lengths.reduce((n,len)=>n+len,0))
  let cursor=0
  for(const line of lines){points.set(line,cursor);cursor+=line.length}
  emit({fieldLengths:store(lengths),fieldPoints:store(points)})
  await write('outlines')
}

const trees=saveTrees(),forms=saveForms&&saveForms(),houses=saveHouses()
const survey=mobile&&writeTerrain(grade)
const mainWalls=[westWalls,structuralSolids([group])]
const unitWalls=units.walls()
const walls=[...mainWalls,...unitWalls.filter(unit=>!unit.shared).map(unit=>unit.walls)]
const lighting=mobile&&bake('/transport',walls)
const surfaceBake=!mobile&&bakeSurfaces([local,group,...units.roots()],bake)
const atlasBake=(import.meta.windrushOnly?Promise.resolve():atlas(false,walls,grade)).then(()=>{lights=null})

// The survey supplies the physical world, doors and compact lighting.
// Publish the full architectural meshes and placement streams just once.
let doorStart,tiles=0,instances=0
if(mobile){
  await atlasBake
  mark('bakes')
  const index=[]
  for(const [doors,western] of doorSurveys){
    for(const {poses,styles,tile} of doorPages(doors,western)){
      emit({hinges:store(poses),styles})
      await write('doors-'+index.length)
      index.push(tile)
    }
  }
  doorStart=index.length
  await units.packEntries(units.entries,async tile=>{
    await write('doors-'+index.length)
    index.push(tile)
  })
  await post('/city/doors.json',JSON.stringify(index))
}else{
  const {manifest,population}=await packCity({local,group,surfaceBake,atlasBake,mark})
  tiles=manifest.length
  instances=population
  await post('/city/tiles.json',JSON.stringify(manifest))
}
await units.save(await surfaceBake,doorStart)
if(!import.meta.windrushOnly)await post('/paint-slots',JSON.stringify(paintSlots(mobile)))
await Promise.all([finishWrites(),survey,lighting,trees,forms,houses,fieldMap])
export const stats={phases,tiles,instances}
