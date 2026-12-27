// A street reuses the production workshops. Probe their unculled meshes and
// collision masks before the renderer attaches materials and detail bands.
import {streetCost} from './oxbuildingcost.js'
import {sourceMeshes,Stamp} from './oxgeometry.js'
import {clearance,localFlags,probe} from './pavements.js'
import {outlines,streets,traceBuildings} from '/src/survey/plan.js'
import {grid,world} from '/src/survey/southRoads.js'
import {terraceFloor} from '/src/colleges/worcesterLevels.js'
import {heightAt} from '/src/landscape/terrain.js'
import {schoolsHeight} from '/src/survey/radcliffeSurvey.js'
import {collectFlags,recordFlag,laidFlags} from '/src/survey/streetProfile.js'
import {streetFittings} from '/src/survey/streetFittings.js'

let previous
function inside([a,b],[w,n,e,s]){return a>=w&&a<=e&&b>=n&&b<=s}

// Clip each segment independently. Never bridge a bend outside the window.
function clip([a,b],[A,B],[w,n,e,s]){
  let lo=0,hi=1
  const dx=A-a,dz=B-b
  for(const [p,q] of [[-dx,a-w],[dx,e-a],[-dz,b-n],[dz,s-b]]){
    if(!p&&q<0)return
    if(p<0)lo=Math.max(lo,q/p)
    if(p>0)hi=Math.min(hi,q/p)
  }
  if(hi>lo)return [[a+dx*lo,b+dz*lo],[a+dx*hi,b+dz*hi]]
}
function routes(bounds){
  const rows=[]
  for(const [id,[line]] of streets.entries()){
    for(let i=1;i<line.length;i++){
      const points=clip(line[i-1],line[i],bounds)
      if(points)rows.push({street:id,segment:i,points})
    }
  }
  return rows
}
function mark(x,z,yaw,length,width,side,line,raised=false){
  return {x,z,c:Math.cos(yaw),s:Math.sin(yaw),length,width,side,line,raised}
}
export function pave(root,plotscape,plan){
  const saved=laidFlags.splice(0),old=recordFlag
  const flags=plan.flags.slice()
  for(const {x,z,c,s,length,width,side} of flags)
    laidFlags.push([x,z,c,s,length/2+.01,width/2,side])
  collectFlags((...args)=>flags.push(mark(...args)))
  try{
    const result=plotscape(root,false,undefined,plan.worldBlocks,plan.blocks)
    root.userData.flags=flags
    root.userData.pavement=result.pavement
  }finally{
    collectFlags(old)
    laidFlags.length=0
    laidFlags.push(...saved)
  }
}

export function streetLevel(x,z,pavement){
  const [a,b]=grid(x,z)
  return terraceFloor(a,b)??schoolsHeight(a,b,heightAt(x,z)+pavement(x,z,0))
}

async function measure(units,flags,pavement,req){
  const {bounds}=req
  const elevation=(x,z)=>streetLevel(x,z,pavement)
  const free=(x,z)=>{
    const [a,b]=grid(x,z)
    return units.every(u=>u.free(x,z,a,b))
  }
  const gap=clearance(units.map(u=>u.root),flags,sourceMeshes)
  const paths=req.paths.map((points,i)=>({route:i+1,points}))
  for(const path of req.floorPaths)paths.push({...path,route:paths.length+1})
  const decks=req.floorPaths.length||req.poses.some(p=>p.datum!=null)||
    units.some(u=>u.key==='oldSchools'||u.key==='radcliffeCamera')
  const indoor=decks?(await import('./oxstreetroute.js')).indoorRoutes(units,elevation,paths,req.poses):null
  if(req.streets)paths.push(...routes(bounds))
  const issues=[],contacts=new Map()
  function sample(run,a,b,feet){contacts.set(run,{a,b,feet})}
  function address(unit){return {source:unit.file,function:unit.key}}
  function identify(issue,probePoint){
    // Attribute the worst sample before centimetre rounding. Another
    // builder can own the collision mask where a projecting bay clips it.
    const {a,b,feet}=probePoint,[x,z]=world(a,b),hit={}
    gap(x,z,feet,.23,hit)
    const masks=units.filter(u=>!u.free(x,z,a,b))
    const solid=units.find(u=>u.root===hit.root)
    const owner=issue.kind==='blocked'?masks[0]??solid:solid??masks[0]
    if(!owner)return
    issue.owner=address(owner)
    if(masks.length)issue.masks=masks.map(address)
    if(solid)issue.solid=address(solid)
    let distance=Infinity
    for(const m of owner.models){
      const d=Math.hypot(m.origin[0]-a,m.origin[1]-b)
      if(d<distance){issue.nearBuilding=m.id;distance=d}
    }
  }
  for(const row of paths){
    Object.assign(row,row.feet!=null?indoor.probe(row.points):probe(row.points,world,free,elevation,gap,sample))
    for(const hit of row.contacts){
      if(row.feet==null)identify(hit,contacts.get(hit))
      issues.push({...hit,reason:'Path '+hit.kind,route:row.route,street:row.street,segment:row.segment})
    }
  }
  const pathIssues=issues.length
  const samples=flags.filter(f=>inside(grid(f.x,f.z),bounds))
  for(const issue of localFlags(samples,gap,elevation))
    issues.push({...issue,kind:'pavement',street:issue.streetIndex})
  for(const [i,view] of req.poses.entries()){
    const issue=indoor?.camera(view)
    if(issue!==undefined){
      if(issue)issues.push({...issue,part:'camera-'+(i+1)})
      continue
    }
    const [x,z]=world(...view.at),ground=elevation(x,z)
    const feet=(view.datum??ground)+view.above-1.65
    if(feet<ground+.85&&!free(x,z)||gap(x,z,feet,0)<0){
      const hit={kind:'camera',reason:'Check camera inside obstacle',at:view.at,part:'camera-'+(i+1)}
      identify(hit,{a:view.at[0],b:view.at[1],feet})
      issues.push(hit)
    }
  }
  for(const issue of issues.slice(pathIssues)){
    if(issue.kind==='camera')continue
    const [a,b]=issue.at
    identify(issue,{a,b,feet:elevation(...world(a,b))})
  }
  return {issues,paths,flags:samples.length}
}

export async function streetReview(studio,units,req){
  // The pavement and footprint tests read the shared plan. A subsequent
  // isolated sheet in the same browser must not inherit these walls.
  const saved=outlines.splice(0)
  try{
    return await review(studio,units,req)
  }finally{
    outlines.length=0
    outlines.push(...saved)
  }
}
async function review(studio,units,req){
  const start=performance.now()
  const {bounds}=req
  const origin=[(bounds[0]+bounds[2])/2,(bounds[1]+bounds[3])/2]
  const same=previous&&units.length===previous.units.length&&units.every((u,i)=>u.root===previous.units[i].root)
  const scope=JSON.stringify([bounds,req.paths,req.floorPaths,req.streets,req.poses])
  const geometry=same?previous.geometry:prepare(units)
  const cost=same?previous.cost:streetCost(units)
  if(same)outlines.push(...geometry.footprints)
  const plan={...geometry,bounds,key:JSON.stringify([geometry.key,bounds])}
  const before=new Map(previous?.units.map(u=>[u.file+'#'+u.key,u.root]))
  const changedOwners=units.filter(u=>before.get(u.file+'#'+u.key)!==u.root).map(u=>u.key)
  for(const u of previous?.units??[])if(!units.some(v=>v.key===u.key&&v.file===u.file))changedOwners.push(u.key)
  const ground=await studio.prepare(origin,plan)
  const ready=performance.now()
  const cached=same&&previous.scope===scope
  const checks=cached?previous.checks:await measure(units,ground.userData.flags,ground.userData.pavement,req)
  const reviewed=performance.now()
  let physical
  if(req.physical)physical=(await import('./oxphysical.js')).physical(units,null,null,req.bounds)
  await studio.replace(units,{origin},null,plan)
  const lit=performance.now()
  const views=await studio.streetViews(req,plan)
  previous={scope,units,geometry,checks,cost}
  return {...checks,changedOwners,physical,...views,cost,checksCached:!!cached,
    groundMs:Math.round(ready-start),checkMs:Math.round(reviewed-ready),
    lightingMs:Math.round(lit-reviewed),viewMs:Math.round(performance.now()-lit)}
}
function prepare(units){
  outlines.length=0
  const flags=[]
  for(const u of units){
    traceBuildings(u.root,[])
    for(const row of u.marks)flags.push(mark(...row))
  }
  const worldBlocks=units.flatMap(u=>u.worldBlocks),blocks=units.map(u=>u.blocks)
  worldBlocks.fittings=streetFittings(units.map(u=>u.root))
  const stamp=new Stamp()
  stamp.value([outlines,worldBlocks,blocks,Array.from(worldBlocks.fittings),flags])
  return {flags,key:stamp.key(),footprints:outlines.slice(),worldBlocks,blocks}
}
