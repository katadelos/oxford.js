import {Group} from 'three'
import {cityArchive} from '../src/core/cityArchive.js'
import {stream} from '../src/core/stream.js'
import {plotIndex} from '../src/survey/plotIndex.js'
import {siteBlocks,yardBlocks,residentObstacles,clearSites} from '../src/world/obstacles.js'
import {walkingGround} from '../src/survey/walkingGround.js'
import {doorStride} from '../src/activity/doors.js'
import {openLeaf,knobStation} from '../src/architecture/doorLeaf.js'
import {uses} from '../src/activity/walks.js'
import {heightAt,reserveTerrain} from '../src/landscape/terrain.js'
import {mm,survey,axis} from './survey-units.js'
export {mm,survey,axis}
import {world} from '../src/survey/southRoads.js'
import {surveyed} from '../src/survey/coverage.js'
import {crossesWater,randolphThreshold,survey as floors} from '../src/survey/levels.js'
import {publicHouses} from '../src/survey/publicHouses.js'
import {inValleyWater} from '../src/water/valley.js'
import {drivingTerrain} from './sim-terrain.js'
import {goodsLevel} from '../src/districts/west/goodsLevels.js'
import {canalLevel} from '../src/survey/lockSites.js'
import {eagleThreshold} from '../src/districts/north/eagleLevels.js'
import {lambThresholds} from '../src/districts/north/lambLevels.js'
import {receptionThreshold} from '../src/districts/central/roebuckLevels.js'

const source=document.getElementById('terrain')
async function read(key,options){
  const unpack=cityArchive(source.asset(key+'.bin').href,{survey:true})
  for(const job of unpack(options))if(job)await job
  return options.physical
}

// Keep the west and Oxford panel order at every overlap. A route may
// span any number of district pages without loading a single render tile.
export async function loadGround({withFittings=false}={}){
  const ready=reserveTerrain(0,0,true)
  const pages=[],blocks=[],herd=[],plots=plotIndex()
  let fittings
  plots.physical={register(directory,length){
    pages.push(...directory)
    if(withFittings&&length!==undefined)fittings=new Float32Array(length)
  }}
  for(const western of [true,false])
    await read(western?'western':'oxford',{group:new Group(),builder:{blocks},plots,western,physical:{herd}})
  const sites=[],yards=[]
  for(let i=0;i<pages.length;i+=12){
    const states=await Promise.all(pages.slice(i,i+12).map(({key})=>read('physics-'+key,{physical:{}})))
    for(const {sites:site,yards:yard,panels,order,fittings:rows,ids} of states){
      if(site)sites.push(site)
      if(yard)yards.push(yard)
      if(fittings&&rows)for(const [j,id] of ids.entries())fittings.set(rows.subarray(j*6,j*6+6),id*6)
      plots.index.install(panels,order)
    }
  }
  residentObstacles(siteBlocks,sites)
  residentObstacles(yardBlocks,yards)
  await ready
  return {...walkingGround(blocks,plots,clearSites),plots,herd,fittings}
}

export async function physicalSurvey(){
  const ground=await loadGround({withFittings:true})
  const {doors,thresholds,leaves}=await entrances()
  const terrain=drivingTerrain((a,b)=>{
    const [x,z]=world(a,b)
    if(!surveyed(a,b,x,z)||inValleyWater(a,b)&&!crossesWater(a,b))return null
    if(a> -110&&a< -80&&b>162&&b<183&&goodsLevel(a,b)!==undefined)return canalLevel+.54
    return ground.elevation(x,z)
  },[...doors,...thresholds].filter(d=>d.through),floors.bounds())
  return {...ground,terrain,doors,thresholds,leaves}
}

export function walkingGraph({plots,elevation}){
  const [vertices,links]=plots.index.walks
  if(vertices.length%6||links.length%3)throw Error('Invalid walking survey')
  const nodes=[],edges=[]
  for(let i=0;i<vertices.length;i+=6){
    const x=vertices[i],z=vertices[i+1],[a,b]=survey(x,z)
    nodes.push({x:a,z:b,y:mm(elevation(x,z)),width:mm(vertices[i+2]),
      kind:uses[vertices[i+3]]??'',groups:!!vertices[i+4],demand:Math.round(vertices[i+5]*1000)})
  }
  for(let i=0;i<links.length;i+=3)edges.push([links[i],links[i+1],mm(links[i+2])])
  return {nodes,edges}
}

// Door pages include all construction units. Read the resolved station
// directly from the hinge, before renderer batching or detail selection.
async function entrances(){
  const doors=[],thresholds=[]
  const tiles=source.streets.doors
  async function readDoors({packet}){
    const rows=[]
    await stream({op:'city',url:source.packet(packet),survey:true},page=>{
      const {record:{hinges,styles},bytes}=page
      page.consumed()
      if(!hinges)return
      const poses=new Float64Array(bytes,hinges[1],hinges[2])
      for(let i=0;i<poses.length;i+=doorStride){
        const [x,z]=survey(poses[i],poses[i+2]),[dx,dz]=axis(poses[i+3],poses[i+4])
        const style=styles[poses[i+7]],kind=style.kind==='clear'?'glazed':style.kind
        const y=mm(poses[i+1]-poses[i+6]/2),node=poses[i+8]
        rows.push({x,z,y,node,kind,dx,dz,width:mm(poses[i+5]),height:mm(poses[i+6]),
          through:!!style.walkThrough,right:style.walkThrough==='right'})
      }
    })
    return rows
  }
  for(let i=0;i<tiles.length;i+=12){
    for(const rows of await Promise.all(tiles.slice(i,i+12).map(readDoors)))
      for(const row of rows)(row.node>=0?doors:thresholds).push(row)
  }
  if(!doors.length)throw Error('No accessible doors in physical survey')
  // Keep the shoulder probe clear of the door and the projecting knob.
  // Use the same inward quarter-turn as the painted leaf and its glass.
  const leaves=[]
  for(const d of thresholds)if(d.through){
    const {x,z,s,c}=openLeaf(d.x/1000,d.z/1000,d.dx/1e6,d.dz/1e6,d.width/1000,d.right)
    const span=d.width-12
    const box=(u,v,w,h)=>leaves.push([Math.round(1000*x+c*u+s*v),Math.round(1000*z-s*u+c*v),
      Math.round(c*1e6),Math.round(-s*1e6),w,h])
    box(0,0,Math.round(span/2),30)
    box((d.right?-1:1)*span*(knobStation(d.kind)-.5),69,36,39)
  }
  // Bespoke and paired leaves already contribute their own obstacles.
  const paired=publicHouses.flatMap(({origin,rise,thresholds=[]})=>
    thresholds.map(t=>({...t,level:()=>heightAt(...world(...origin))+rise})))
  for(const t of [eagleThreshold,...lambThresholds,receptionThreshold,randolphThreshold,...paired]){
    const [x,z]=t.at.map(mm),[dx,dz]=t.normal.map(n=>Math.round(n*1e6))
    thresholds.push({x,z,y:mm(t.level()),dx,dz,width:mm(t.width),height:mm(t.height),
      node:-1,kind:t.kind,through:true})
  }
  const order=(a,b)=>a.x-b.x||a.z-b.z||a.y-b.y||a.dx-b.dx||a.dz-b.dz
  return {doors:doors.sort(order),thresholds:thresholds.sort(order),leaves}
}
