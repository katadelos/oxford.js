import {resolveSchedule} from './datums.js'

// Named construction geometry in local metres. References are infinite,
// independent of the extent of the mesh ultimately placed against them.
// Plan coordinates are [x,z], elevation [x,y], spatial [x,y,z].
const eps=1e-10
const point=p=>Array.isArray(p)&&(p.length===2||p.length===3)&&p.every(Number.isFinite)
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
const cross=(a,b)=>a.map((_,i)=>a[(i+1)%3]*b[(i+2)%3]-a[(i+2)%3]*b[(i+1)%3])
const isReference=a=>a?.kind==='line'||a?.kind==='plane'
function pair(a,b){
  if(!point(a)||!point(b)||a.length!==b.length)throw Error('Expected matching 2D or 3D points')
}
function delta(a,b){
  pair(a,b)
  return a.map((x,i)=>x-b[i])
}
function unit(v){
  const n=Math.hypot(...v)
  if(n<eps)throw Error('Degenerate reference direction')
  return Object.freeze(v.map(x=>x/n))
}
export function offset(a,v,t=1){
  if(!Number.isFinite(t))throw Error('Invalid offset scale')
  if(Number.isFinite(a)&&Number.isFinite(v))return a+v*t
  if(isReference(a)){
    if(Number.isFinite(v)){
      if(!a.normal)throw Error('A spatial line needs a vector offset')
      return offset(a,a.normal,v*t)
    }
    return Object.freeze({...a,origin:Object.freeze(offset(a.origin,v,t))})
  }
  pair(a,v)
  return a.map((x,i)=>x+v[i]*t)
}
export function line(a,b){
  const direction=unit(delta(b,a))
  const normal=a.length===2?Object.freeze([-direction[1],direction[0]]):null
  return Object.freeze({kind:'line',origin:Object.freeze([...a]),direction,normal})
}
export function plane(origin,normal){
  pair(origin,normal)
  if(origin.length!==3)throw Error('Expected 3D plane')
  return Object.freeze({kind:'plane',origin:Object.freeze([...origin]),normal:unit(normal)})
}
export function through(a,b,c){
  return plane(a,cross(delta(b,a),delta(c,a)))
}
export function project(p,ref){
  const v=delta(p,ref.origin)
  return ref.kind==='plane'?offset(p,ref.normal,-dot(v,ref.normal))
    :offset(ref.origin,ref.direction,dot(v,ref.direction))
}
export function mirror(p,axis=0){
  if(Number.isFinite(p)&&Number.isFinite(axis))return 2*axis-p
  if(point(p)&&Number.isFinite(axis))return [2*axis-p[0],...p.slice(1)]
  const centre=isReference(axis)?project(p,axis):axis
  return offset(centre,delta(centre,p))
}
export function intersect(a,b){
  if(a.kind==='plane'&&b.kind==='line')return intersect(b,a)
  const v=delta(b.origin,a.origin)
  if(a.kind==='plane'&&b.kind==='plane'){
    // From a's origin, reach b by the shortest path within a.
    const direction=unit(cross(a.normal,b.normal))
    const across=cross(direction,a.normal)
    const p=offset(a.origin,across,dot(v,b.normal)/dot(across,b.normal))
    return line(p,offset(p,direction))
  }
  if(a.kind!=='line'||!b.normal)throw Error('Intersect two planar lines, a line and plane, or two planes')
  const slope=dot(a.direction,b.normal)
  if(Math.abs(slope)<eps)throw Error('Parallel construction references')
  return offset(a.origin,a.direction,dot(v,b.normal)/slope)
}

// Both endpoints are included. The same division works for a level,
// a sloping rake or an oblique survey line.
export function divide(a,b,n){
  if(!Number.isInteger(n)||n<1)throw Error('Expected positive division count')
  const d=Number.isFinite(a)&&Number.isFinite(b)?b-a:delta(b,a)
  return Array.from({length:n+1},(_,i)=>offset(a,d,i/n))
}
export function bays(widths,centre=0){
  if(!widths.length||!widths.every(w=>Number.isFinite(w)&&w>0)||!Number.isFinite(centre))
    throw Error('Invalid bay schedule')
  let right=centre-widths.reduce((a,b)=>a+b,0)/2
  return widths.map((width,index)=>{
    const left=right
    right+=width
    return {index,width,left,right,centre:(left+right)/2}
  })
}

// Directed constraints, with the same [name,offset] notation as datums.
// Resolve lazily so each bearing may depend on a later declaration.
// Checks receive the completed set and may reject an impossible variant.
export function settingOut(schedule,overrides={},checks={}){
  const values=resolveSchedule(schedule,overrides,
    (d,get)=>Array.isArray(d)&&typeof d[0]==='string'?offset(get(d[0]),d[1]):d,
    a=>Number.isFinite(a)||point(a)||isReference(a))
  for(const [name,test] of Object.entries(checks))if(!test(values))throw Error('Failed setting out: '+name)
  return values
}
