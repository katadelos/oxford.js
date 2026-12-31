import {stream} from '../src/core/stream.js'
import {grid,world} from '../src/survey/southRoads.js'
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
  await stream({op:'city',url:source.asset('full/atlas.bin').href,survey:true},page=>{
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

function barriers({blocks,fittings,plots,leaves}){
  const rows=[]
  // The walking survey already allows for the walker's shoulder. Rust
  // tests the radius of each moving body against solid dimensions.
  // Keeping both margins pinches the Eagle and Child shut at the latch.
  function boxes(p,inWorld,shoulder){
    for(let i=0;i<p.length;i+=6){
      const x=p[i],z=p[i+1],c=p[i+2],s=-p[i+3]
      const [a,b]=inWorld?survey(x,z):[mm(x),mm(z)]
      const [dx,dz]=inWorld?axis(c,s):[Math.round(c*1e6),Math.round(s*1e6)]
      const w=mm(p[i+4])-shoulder,d=mm(p[i+5])-shoulder
      if(w>0&&d>0)rows.push([a,b,dx,dz,w,d])
    }
  }
  for(const source of [blocks,siteBlocks,yardBlocks,southBlocks])
    for(const table of source.survey??[])boxes(table.values,source===blocks,230)
  // exposedFittings starts with the protected railway bed, then
  // projection rectangles with 240 mm of clearance on each side.
  boxes(fittings.subarray(0,6),true,0)
  boxes(fittings.subarray(6),true,240)
  rows.push(...leaves)
  // The high-resolution plan also contains irregular plots cut away
  // from the rectangular collision survey. Merge identical horizontal
  // runs vertically so a solid block needs just one physical record.
  const {west,north,scale,cols,rows:height}=plotGrid
  let prior=new Map()
  const cells=plots.index.cells
  const filled=i=>cells[i>>3]&(1<<(i&7))
  const half=500/scale
  for(let j=0;j<height;j++){
    const next=new Map()
    for(let i=0;i<cols;){
      if(!filled(j*cols+i)){i++;continue}
      const left=i
      while(i<cols&&filled(j*cols+i))i++
      const key=left*cols+i
      let row=prior.get(key)
      if(row){
        row[1]+=half;row[5]+=half
      }else{
        row=[mm(west)+half*(left+i),mm(north)+half*(j*2+1),1e6,0,half*(i-left),half]
        rows.push(row)
      }
      next.set(key,row)
    }
    prior=next
  }
  return rows
}

export async function access(ground,roof,road){
  const {elevation,streetClear,plots,fittings}=ground
  const space=walkingSpace(fittings)
  const free=(x,z)=>space(x,z)&&streetClear(x,z)
  // Survey the full skid radius on a single deck. Dynamic clearance belongs to Rust.
  function clear(x,z){
    if(!free(x,z))return false
    const y=elevation(x,z)
    if(roof(x,z)>y+.4)return false
    for(let i=0;i<12;i++){
      const a=x+1.45*Math.cos(i*Math.PI/6),b=z+1.45*Math.sin(i*Math.PI/6)
      if(!free(a,b)||Math.abs(elevation(a,b)-y)>.055)return false
    }
    return true
  }
  const landings=[]
  function offer(x,z){
    if(clear(x,z))landings.push([...survey(x,z),mm(elevation(x,z))])
  }
  // Aircraft::new takes the first landing. Keep the skid survey and
  // the protected opening in the skyline identical to a return flight.
  offer(...world(...mertonAircraft))
  if(!landings.length)throw Error('No clear landing in Merton Front Quad')
  const [v]=plots.index.walks
  for(let i=0;i<v.length;i+=6)if(v[i+2]>=2.9)offer(v[i],v[i+1])
  for(const p of road.nodes)if(p.width>=2900)offer(...world(p.x/1000,p.z/1000))
  const pitches=[],obstacles=barriers(ground),lamps=await lampPosts(pitches)
  if(!pitches.length)throw Error('Missing cricket pitch survey')
  return {terrain:ground.terrain,lamps,obstacles,landings,activities:activities(pitches,elevation,plots.tripods)}
}
