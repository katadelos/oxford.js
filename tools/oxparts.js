// Survey-only. A part owns its workshop batches and can be replaced without
// rebuilding the rest of the town. The renderer always uses the source scene.
import {Group} from 'three'
import {workshop} from '../src/core/scene.js'
import {withSite} from '../src/core/site.js'
import {outlines,traceBuildings,streets} from '../src/survey/plan.js'
import {grid,world} from '../src/survey/southRoads.js'
import {plates} from '../src/viewer/map.js'
import {errors,projection,owner} from './oxowners.js'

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
    root.traverse(o=>o.userData.surveyed=true)
    root.userData.footprints=[...lots.footprints,...rigid.footprints]
    // Most route probes are far outside this part. The half-diagonal
    // bounds each rotated collision rectangle at every heading.
    let a=Infinity,b=Infinity,A=-Infinity,B=-Infinity
    let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
    for(const [x,z,w,d] of [...rigid.blocks,...lots.blocks]){
      const r=Math.hypot(w,d)
      // Collision lookups use the survey grid, route bounds use world metres.
      const [u,v]=world(x,z)
      left=Math.min(left,u-r);top=Math.min(top,v-r);right=Math.max(right,u+r);bottom=Math.max(bottom,v+r)
      a=Math.min(a,x-r);b=Math.min(b,z-r);A=Math.max(A,x+r);B=Math.max(B,z+r)
    }
    const free=(x,z)=>x<a||x>A||z<b||z>B||rigid.free(x,z)&&lots.free(x,z)
    const touches=route=>route.right>=left-4&&route.left<=right+4&&route.bottom>=top-4&&route.top<=bottom+4
    return {root,free,touches,blocks:[...rigid.blocks,...lots.blocks],errors:errors.slice(start)}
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
  parts.set(path,{...part,name,args})
}

// Route construction samples free space to decide bends and offsets. If
// any of those decisions change, rerun life() before publishing a lint.
const probes=[]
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
  for(let i=0;i<probes.length;i+=3){
    if(clear(probes[i],probes[i+1])!==probes[i+2])return false
  }
  return true
}

// Central infill depends on the union of footprints in this rectangle.
// A move into or out of it requires running plotscape again.
function outside(polys){
  return polys.every(poly=>{
    const points=poly.map(p=>grid(...p))
    return points.every(([x])=>x< -425)||points.every(([x])=>x>750)||
      points.every(([,z])=>z< -640)||points.every(([,z])=>z>495)
  })
}

export async function replace(paths,routes){
  if(paths.some(path=>!parts.has(path)))return false
  const {streetFittings}=await import('../src/survey/streetFittings.js')
  const changes=[]
  for(const path of paths){
    const old=parts.get(path)
    const module=await import('/'+path+'?part='+(++revision))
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
    if(old.root.children.some(o=>o.userData.footprints)||next.root.children.some(o=>o.userData.footprints))return false
    if(!before.length||!after.length)return false
    if((!outside(before)||!outside(after))&&JSON.stringify(before)!==JSON.stringify(after))return false
    const index=outlines.indexOf(before[0])
    if(index<0||before.some((poly,i)=>poly!==outlines[index+i]))return false
    changes.push({index,before,after,old,next,parent})
  }
  for(const {index,before,after,old,next,parent} of changes.sort((a,b)=>b.index-a.index)){
    const previous=streetFittings(old.root)
    outlines.splice(index,before.length,...after)
    parent.children[parent.children.indexOf(old.root)]=next.root
    next.root.parent=parent
    old.root.parent=null
    for(const error of old.errors)errors.splice(errors.indexOf(error),1)
    errors.push(...next.errors)
    // A changed case or jamb can cut a different panel even when the
    // author has kept the same footprint and walking collision boxes.
    const current=streetFittings(next.root)
    if(previous.length!==current.length||previous.some((x,i)=>x!==current[i]))return false
    if(JSON.stringify(old.blocks)!==JSON.stringify(next.blocks))
      for(const route of routes)if(old.touches(route)||next.touches(route))return false
    Object.assign(old,next)
  }
  return true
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
