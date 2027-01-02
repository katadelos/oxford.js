import {stream} from '../src/core/stream.js'
import {grid,world,C,S} from '../src/survey/southRoads.js'
import {mertonAircraft} from '../src/survey/southPlaces.js'
import {siteBlocks,yardBlocks,southBlocks} from '../src/world/obstacles.js'
import {plotGrid} from '../src/survey/plotIndex.js'
import {walkingSpace} from '../src/activity/walkingSpace.js'
import {mm,survey,axis} from './sim-survey.js'

import {millWorld,millFloor} from '../src/survey/witneyMill.js'

function activities(pitches,elevation,tripods){
  const sites=[]
  function site(kind,name,x,z,y,yaw,pitch=0){
    const [a,b]=survey(x,z),[dx,dz]=axis(Math.sin(yaw),Math.cos(yaw))
    sites.push({kind,name,x:a,z:b,y:mm(y),dx,dz,pitch:mm(pitch)})
  }
  for(const [i,{x,z,yaw}] of pitches.entries())site('cricket','Pitch '+(i+1),x,z,elevation(x,z),yaw)
  for(const {x,z,yaw,pitch} of tripods)site('photographer','Henry Taunt',x,z,elevation(x,z),yaw,pitch)
  site('mill','Witney blanket works',...millWorld(0,0),millFloor,0)
  return sites
}

const key=(x,z)=>Math.round(x*100)+','+Math.round(z*100)

// A gas lamp on a wall has no post. Match the free-standing bases in
// the assembled survey, at the same precision as the street flow plot.
async function lampPosts(pitches){
  const bases=new Map(),posts=new Set()
  for(const {values:p} of siteBlocks.survey)for(let i=0;i<p.length;i+=6){
    if(p[i+4]>=.6||p[i+5]>=.6)continue
    bases.set(key(p[i],p[i+1]),[mm(p[i]),mm(p[i+1]),mm(p[i+4])])
  }
  const source=document.getElementById('terrain')
  await stream({op:'city',bytes:await source.atlas,survey:true},page=>{
    page.consumed()
    if(page.record.ground)pitches.push(...page.record.ground.pitches)
    const lamps=page.record.lamps
    if(!lamps)return
    const p=new Float64Array(page.bytes,lamps[1],lamps[2])
    for(let i=0;i<p.length;i+=3){
      const base=bases.get(key(...grid(p[i],p[i+2])))
      if(base)posts.add(base)
    }
  })
  return [...posts]
}

// Keep source precision and survey order. The baker projects the world
// blocks, removes walking clearance and coalesces the plot raster.
export function* barrierColumns({blocks,fittings,plots,leaves}){
  const {west,north,scale,cols,rows}=plotGrid
  yield new Float64Array([C,S,west,north,scale,cols,rows])
  for(const sources of [[blocks],[siteBlocks,yardBlocks,southBlocks]]){
    const pages=sources.flatMap(source=>source.survey??[])
    const data=new Float64Array(pages.reduce((n,page)=>n+page.values.length,0))
    let offset=0
    for(const {values} of pages){
      data.set(values,offset)
      offset+=values.length
    }
    yield data
  }
  yield fittings
  yield new Int32Array(leaves.flat())
  yield plots.index.cells
}

export function access(ground,flight,road){
  const {elevation,streetClear,plots,fittings}=ground
  const space=walkingSpace(fittings)
  const free=(x,z)=>space(x,z)&&streetClear(x,z)
  // Survey the full skid radius on a single deck. Dynamic clearance belongs to Rust.
  function clear(x,z){
    if(!free(x,z))return false
    const y=elevation(x,z)
    for(let i=0;i<12;i++){
      const a=x+1.45*Math.cos(i*Math.PI/6),b=z+1.45*Math.sin(i*Math.PI/6)
      if(!free(a,b)||Math.abs(elevation(a,b)-y)>.055)return false
    }
    return true
  }
  const landings=[]
  function offer(x,z){
    if(!clear(x,z))return
    const y=elevation(x,z)
    flight.push(y)
    landings.push([...survey(x,z),mm(y)])
  }
  // Aircraft::new takes the first landing. Keep the skid survey and
  // the protected opening in the skyline identical to a return flight.
  offer(...world(...mertonAircraft))
  if(!landings.length)throw Error('No clear landing in Merton Front Quad')
  const [v]=plots.index.walks
  for(let i=0;i<v.length;i+=6)if(v[i+2]>=2.9)offer(v[i],v[i+1])
  for(const p of road.nodes)if(p.width>=2900)offer(...world(p.x/1000,p.z/1000))
  return landings
}

export async function lighting({elevation,plots}){
  const pitches=[],lamps=await lampPosts(pitches)
  if(!pitches.length)throw Error('Missing cricket pitch survey')
  return {lamps,activities:activities(pitches,elevation,plots.tripods)}
}
