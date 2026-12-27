// Survey-only. A part owns its workshop batches and can be replaced without
// rebuilding the rest of the town. The renderer always uses the source scene.
import {Group} from 'three'
import {workshop} from '../src/core/scene.js'
import {withSite} from '../src/core/site.js'
import {outlines,traceBuildings,streets} from '../src/survey/plan.js'
import {grid} from '../src/survey/southRoads.js'
import {plates} from '../src/survey/plates.js'
import {errors,projection,owner} from './oxowners.js'
import {districts,plotsChanged,blocksChanged,fittingsChanged} from './oxdependencies.js'

const parts=new Map()
let revision=0
function construct(build,args){
  const root=new Group()
  const rigid=workshop(root,true,{architecture:true})
  const lots=workshop(root)
  const start=errors.length
  try{
    withSite(rigid,()=>build(...args.map(arg=>arg?.footprints?lots:arg)))
    rigid.finish()
    lots.finish()
    let nested=false
    root.traverse(o=>{
      if(o.userData.footprints)nested=true
      o.userData.surveyed=true
    })
    root.userData.footprints=[...lots.footprints,...rigid.footprints]
    const blocks=root.userData.surveyBlocks=[...rigid.blocks,...lots.blocks]
    // Most route probes are far outside this part.
    let a=Infinity,b=Infinity,A=-Infinity,B=-Infinity
    for(const [x,z,w,d] of blocks){
      const r=Math.hypot(w,d)
      a=Math.min(a,x-r);b=Math.min(b,z-r);A=Math.max(A,x+r);B=Math.max(B,z+r)
    }
    const free=(x,z)=>x<a||x>A||z<b||z>B||rigid.free(x,z)&&lots.free(x,z)
    return {root,free,blocks,nested,errors:errors.slice(start)}
  }finally{
    errors.length=start
  }
}

export function register(path,name,build,args){
  if(parts.has(path))throw Error('Repeated survey builder '+path)
  const part=construct(build,args)
  // South owns its own rotated group, independent of the west site batch.
  if(path.startsWith('src/colleges/'))args[0].surveyParent.add(part.root)
  else withSite(null,parent=>parent.add(part.root))
  errors.push(...part.errors)
  parts.set(path,{...part,name,args,index:districts.push(part.blocks)-1})
}

export function roots(){
  return new Map([...parts].map(([path,part])=>[path,part.root]))
}

// Route construction samples free space to decide bends and offsets. If
// any of those decisions change, rerun life() before publishing a lint.
const probes=[],recheck=[]
let recording=true
function clear(x,z){
  for(const part of parts.values())if(!part.free(x,z))return false
  return true
}
export function free(x,z){
  const answer=clear(x,z)
  if(recording)probes.push(x,z,answer)
  return answer
}
export function modules(){
  recording=false
  return [...parts.keys()]
}
export function routesValid(){
  for(const [before,after] of recheck)for(let i=0;i<probes.length;i+=3){
    const x=probes[i],z=probes[i+1]
    if(before(x,z)!==after(x,z)&&clear(x,z)!==probes[i+2])return false
  }
  recheck.length=0
  return true
}

export async function replace(paths){
  if(paths.some(path=>!parts.has(path)))return {rebuild:'unknown owner'}
  const {streetFittings}=await import('../src/survey/streetFittings.js')
  const changes=[]
  revision++
  for(const path of paths){
    const old=parts.get(path)
    const module=await import('/'+path+'?part='+revision)
    const next=construct(module[old.name],old.args)
    // Reuse the actual parent matrix, including the survey grid rotation.
    const parent=old.root.parent
    parent.updateWorldMatrix(true,false)
    const project=root=>{
      const proxy=new Group()
      proxy.matrixAutoUpdate=false
      proxy.matrix.copy(parent.matrixWorld)
      proxy.userData.footprints=root.userData.footprints
      const length=outlines.length
      try{
        traceBuildings(proxy,[])
        return outlines.slice(length)
      }finally{outlines.length=length}
    }
    const before=old.root.userData.footprints.map(projection).filter(Boolean)
    const after=project(next.root)
    if(old.nested||next.nested||!before.length||!after.length)return {rebuild:'untracked footprint'}
    if(plotsChanged(before,after))return {rebuild:'infill or paving'}
    if(blocksChanged(old.blocks,next.blocks))return {rebuild:'walking mesh or paving'}
    const index=outlines.indexOf(before[0])
    if(index<0||before.some((poly,i)=>poly!==outlines[index+i]))return {rebuild:'split footprint group'}
    // Match the parent transform before measuring even an unattached
    // replacement. Compare raw fittings before containment across batches.
    next.root.parent=parent
    if(fittingsChanged(streetFittings(old.root,true),streetFittings(next.root,true)))return {rebuild:'street fitting'}
    changes.push({index,before,after,old,next,parent,path})
  }
  const replaced=[]
  for(const {index,before,after,old,next,parent,path} of changes.sort((a,b)=>b.index-a.index)){
    replaced.push({path,before:old.root,after:next.root})
    outlines.splice(index,before.length,...after)
    parent.children[parent.children.indexOf(old.root)]=next.root
    old.root.parent=null
    for(const error of old.errors)errors.splice(errors.indexOf(error),1)
    errors.push(...next.errors)
    if(JSON.stringify(old.blocks)!==JSON.stringify(next.blocks))recheck.push([old.free,next.free])
    districts[old.index]=next.blocks
    Object.assign(old,next)
  }
  return {changes:replaced}
}

// Send only the requested window. A 24 m border supplies fit's morphology,
// rotation and kerb samples. Preserve scene indices for drill-down queries.
export function windowPlan(bounds,source,includeStreets){
  const entries=[]
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity
  for(const [index,poly] of outlines.entries()){
    const points=poly.map(p=>grid(...p))
    if(points.length<3||points.some(([x,z])=>!Number.isFinite(x+z)))continue
    const origin=owner(poly)
    if(source&&origin?.frames.some(f=>f.source===source)){
      for(const [x,z] of points){
        x0=Math.min(x0,x);z0=Math.min(z0,z);x1=Math.max(x1,x);z1=Math.max(z1,z)
      }
    }
    entries.push([index,points,origin])
  }
  if(source){
    if(!Number.isFinite(x0))throw Error('No attributed footprints for '+source)
    bounds=[x0-6,z0-6,x1+6,z1+6].map(x=>Math.round(x*100)/100)
  }
  const [a,b,A,B]=bounds
  const nearby=entries.filter(([,p])=>!(p.every(([x])=>x<a-24)||p.every(([x])=>x>A+24)||
    p.every(([,z])=>z<b-24)||p.every(([,z])=>z>B+24)))
  return {bounds,streets:includeStreets?streets:undefined,indices:nearby.map(e=>e[0]),outlines:nearby.map(e=>e[1]),
    owners:nearby.map(([, ,o])=>o&&({source:o.source,line:o.line,function:o.function})),plates}
}
