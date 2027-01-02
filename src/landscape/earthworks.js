// Subtract closed floor projections from the land itself. The walls and
// boards close the excavation. No displaced bed, sloping verge or change
// to the survey heights used for doors, pedestrians and street grading.
import {ShapeUtils,Vector2,BufferAttribute} from 'three'
import {world} from '../survey/southRoads.js'
import {foundations} from '../survey/foundations.js'
import {perimeter} from '../survey/floorPlates.js'
import {combine,regions} from '../architecture/geometry/sketch.js'

const plots=foundations.map(paths=>{
  const loops=paths.map(path=>perimeter(path.map(e=>world(...e.a))))
  const points=loops.flat().map(e=>e.a)
  const xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
  return {loops,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)}
})
function overlaps(p,x,z,u,v){return x<p.x1&&z<p.z1&&u>p.x0&&v>p.z0}
export function intersectsFoundation(x,z,u,v){
  for(const p of plots)if(overlaps(p,x,z,u,v))return true
  return false
}

// Read a triangle from the original index and introduce only the points
// on its cut. The land archive stores 32 stations per metre. Round shared
// intersections once in that lattice, before the integer buffer truncates.
export function trimLand(lists,count,read,bounds,packed=false){
  const sites=plots.filter(p=>overlaps(p,...bounds))
  const extra=[],created=new Map()
  if(!sites.length)return {lists,extra}
  const resolution=packed?32:1e6
  const key=(x,z)=>Math.round(x*resolution)+','+Math.round(z*resolution)
  const coordinate=e=>new Vector2(...e.a)
  function index(x,z){
    const address=key(x,z)
    let id=created.get(address)
    if(id===undefined){
      id=count+extra.length
      extra.push([Math.round(x*resolution)/resolution,Math.round(z*resolution)/resolution])
      created.set(address,id)
    }
    return id
  }
  const position=i=>i<count?read(i):extra[i-count]
  const trimmed=lists.map(indices=>{
    const out=[]
    for(let i=0;i<indices.length;i+=3){
      const a=indices[i],b=indices[i+1],c=indices[i+2]
      const A=read(a),B=read(b),C=read(c)
      const w=Math.min(A[0],B[0],C[0]),e=Math.max(A[0],B[0],C[0])
      const n=Math.min(A[1],B[1],C[1]),s=Math.max(A[1],B[1],C[1])
      let loops
      for(const plot of sites)if(overlaps(plot,w,n,e,s)){
        loops=combine(loops??[perimeter([A,B,C])],plot.loops,'difference')
        if(!loops.length)break
      }
      if(!loops){out.push(a,b,c);continue}
      if(!loops.length)continue
      created.set(key(...A),a)
      created.set(key(...B),b)
      created.set(key(...C),c)
      for(const {outline,holes} of regions(loops)){
        const rim=outline.map(coordinate),voids=holes.map(loop=>loop.map(coordinate))
        const faces=ShapeUtils.triangulateShape(rim,voids)
        const ids=[...rim,...voids.flat()].map(p=>index(p.x,p.y))
        for(const [i,j,k] of faces){
          const u=ids[i],v=ids[j],t=ids[k]
          const [x,z]=position(u),[X,Z]=position(v),[r,q]=position(t)
          const area=(X-x)*(q-z)-(Z-z)*(r-x)
          if(area<0)out.push(u,v,t)
          if(area>0)out.push(u,t,v)
        }
      }
    }
    return out
  })
  return {lists:trimmed,extra}
}

// Use the identical contour operation on a workshop's survey patch.
export function trimSurvey(geometry,height){
  const p=geometry.attributes.position
  const bounds=[p.getX(0),p.getZ(0),p.getX(p.count-1),p.getZ(p.count-1)]
  if(!intersectsFoundation(...bounds))return
  const {lists,extra}=trimLand([geometry.index.array],p.count,i=>[p.getX(i),p.getZ(i)],bounds)
  const positions=new Float32Array(p.array.length+3*extra.length)
  positions.set(p.array)
  extra.forEach(([x,z],i)=>positions.set([x,height(x,z),z],3*(i+p.count)))
  geometry.setAttribute('position',new BufferAttribute(positions,3))
  geometry.setIndex(lists[0])
}
