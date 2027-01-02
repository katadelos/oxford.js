// Boundary polygons are convex and wound outwards. Each split inherits
// its source so a cut through a shared wall retains a material and owner.
import {Vector3,Vector2,ShapeUtils} from 'three'
import {sweepSections} from './surfaces.js'

const eps=1e-7
const normal=row=>{
  const n=new Vector3()
  for(let i=2;i<row.length;i++)
    n.add(row[i-1].clone().sub(row[0]).cross(row[i].clone().sub(row[0])))
  return n.normalize()
}
const flip=({row,owner})=>({row:row.slice().reverse(),owner})

function cap(row){
  const n=normal(row),u=row[1].clone().sub(row[0]).normalize(),v=n.clone().cross(u)
  const flat=row.map(p=>new Vector2(p.dot(u),p.dot(v)))
  const triangles=ShapeUtils.triangulateShape(flat,[])
  if(triangles.length!==row.length-2)throw Error('Invalid solid section')
  return triangles.map(ids=>({row:ids.map(i=>row[i])}))
}

export function volume(faces){
  let sum=0
  for(const {row} of faces)for(let i=2;i<row.length;i++)
    sum+=row[0].dot(row[i-1].clone().cross(row[i]))
  return sum/6
}

export function solidLoft(rows,loop=false){
  return loftBoundary(rows,loop).faces
}

export function loftBoundary(rows,loop=false){
  const rings=rows.map(r=>r.map(p=>new Vector3(...p)))
  const first=rings[0],last=rings.at(-1)
  if(rings.length<2||first.length<3||rings.some(r=>r.length!==first.length||
    r.some((p,i)=>p.distanceTo(r[(i+1)%r.length])<eps)))throw Error('Invalid solid rings')
  const faces=loop?[]:[...cap(first.slice().reverse()),...cap(last)]
  const capCount=faces.length
  // Slots between slate and tile tails split the exposed edge. Along
  // the continuous bed, an intermediate station is redundant only if
  // BOTH adjacent faces are straight extrusions. Keep each station
  // beside a changing face so the two sides still share a whole edge.
  if(!loop&&rings.length>2&&rings.every((r,j)=>
    (!j||r[0].x>rings[j-1][0].x)&&r.every(p=>p.x===r[0].x))){
    const straight=first.map((p,i)=>rings.every(r=>r[i].y===p.y&&r[i].z===p.z))
    for(let i=0;i<first.length;i++){
      if(!straight.at(i-1)||!straight[i]||!straight[(i+1)%first.length])continue
      for(let j=1;j<rings.length-1;j++)rings[j][i]=first[i]
    }
  }
  if(loop)rings.push(first)
  for(let j=1;j<rings.length;j++)for(let i=0;i<first.length;i++){
    const k=(i+1)%first.length
    const a=rings[j-1][i],b=rings[j-1][k],c=rings[j][k],d=rings[j][i]
    if(a===d&&b===c)continue
    if(a===d)faces.push({row:[a,b,c]})
    else if(b===c)faces.push({row:[a,b,d]})
    else if(Math.abs(normal([a,b,c]).dot(d.clone().sub(a)))<eps)faces.push({row:[a,b,c,d]})
    else faces.push({row:[a,b,c]},{row:[a,c,d]})
  }
  const size=volume(faces)
  if(!Number.isFinite(size)||Math.abs(size)<eps**2)throw Error('Empty solid')
  return {faces:size<0?faces.map(flip):faces,capCount,reversed:size<0}
}

export function solidSweep(path,section,options={}){
  return solidLoft(sweepSections(path,section,options).rows,options.loop)
}

export function prism(plan,base,top){
  return solidLoft([base,top].map(y=>plan.map(([x,z])=>[x,y,z])))
}

export function block(x,z,width,depth,base,top){
  if(!(width>0&&depth>0&&top>base))throw Error('Invalid wall dimensions')
  return prism([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*width/2,z+j*depth/2]),base,top)
}

// Partition on a boundary plane. In a closed shell, empty back leaves
// are inside. Coplanar duplicates go to opposite sides by winding.
function partition(faces){
  if(!faces.length)return null
  const n=normal(faces[0].row),origin=faces[0].row[0]
  const front=[],back=[]
  function split(face,outside,inside,same,opposed){
    const {row,owner}=face
    const d=row.map(p=>n.dot(p.clone().sub(origin)))
    const pos=d.some(t=>t>eps),neg=d.some(t=>t< -eps)
    if(!pos&&!neg)return (normal(row).dot(n)>0?same:opposed).push(face)
    if(!pos||!neg)return (pos?outside:inside).push(face)
    const a=[],b=[]
    for(let i=0;i<row.length;i++){
      const j=(i+1)%row.length,u=d[i],v=d[j]
      if(u>= -eps)a.push(row[i])
      if(u<=eps)b.push(row[i])
      if((u>eps&&v< -eps)||(u< -eps&&v>eps)){
        const p=row[i].clone().lerp(row[j],u/(u-v))
        a.push(p)
        b.push(p)
      }
    }
    outside.push({row:a,owner})
    inside.push({row:b,owner})
  }
  const onPlane=[]
  for(const face of faces)split(face,front,back,onPlane,onPlane)
  const above=partition(front),below=partition(back)
  return function clip(input,inside,keepSame=false,keepOpposed=false){
    const a=[],b=[],keep=[],discard=[]
    for(const f of input)split(f,a,b,keepSame?keep:discard,keepOpposed?keep:discard)
    // Coplanar polygons still need clipping to the finite face boundary.
    if(keep.length)(inside?b:a).push(...keep)
    if(discard.length)(inside?a:b).push(...discard)
    return [...(above&&a.length?above(a,inside,keepSame,keepOpposed):inside?[]:a),
      ...(below&&b.length?below(b,inside,keepSame,keepOpposed):inside?b:[])]
  }
}

export function union(a,b){
  if(!a.length||!b.length)return [...a,...b]
  return [...partition(b)(a,false,true),...partition(a)(b,false)]
}
export function intersection(a,b){
  if(!a.length||!b.length)return []
  return [...partition(b)(a,true,true),...partition(a)(b,true)]
}
export function subtract(a,b){
  if(!a.length||!b.length)return a.slice()
  return [...partition(b)(a,false,false,true),...partition(a)(b,true).map(flip)]
}

// Insert matching vertices on both sides of BSP cuts before tessellation.
// Check edge multiplicity and direction, including open and pinched seams.
export function boundary(faces){
  const points=[],edges=new Map(),triangles=[]
  function index(p){
    let i=points.findIndex(q=>q.distanceToSquared(p)<eps*eps)
    if(i<0)i=points.push(p)-1
    return i
  }
  const rings=faces.map(f=>f.row.map(index))
  const links=points.map(()=>new Map())
  for(const [j,ring] of rings.entries()){
    const ids=[]
    for(let i=0;i<ring.length;i++){
      const a=ring[i],b=ring[(i+1)%ring.length]
      if(a===b)continue
      const start=points[a],axis=points[b].clone().sub(start),len=axis.length()
      axis.normalize()
      const cuts=[]
      points.forEach((p,k)=>{
        const d=p.clone().sub(start),t=d.dot(axis)
        if(t>eps&&t<len-eps&&d.addScaledVector(axis,-t).length()<eps)cuts.push([t,k])
      })
      ids.push(a,...cuts.sort((a,b)=>a[0]-b[0]).map(c=>c[1]))
    }
    const centre=ids.reduce((c,i)=>c.add(points[i]),new Vector3()).divideScalar(ids.length)
    for(let i=0;i<ids.length;i++){
      const a=ids[i],b=ids[(i+1)%ids.length],key=a<b?a+','+b:b+','+a
      links[a].set(ids.at(i-1),b)
      if(!edges.has(key))edges.set(key,[])
      edges.get(key).push(a<b?1:-1)
      if(ids.length>3||i===0)triangles.push({owner:faces[j].owner,
        row:[points[a],points[b],ids.length===3?points[ids[2]]:centre]})
    }
  }
  const faults=[]
  for(const [edge,uses] of edges)if(uses.length!==2||uses[0]===uses[1])
    faults.push({edge:edge.split(',').map(i=>points[i].toArray()),uses})
  // Two volumes touching only at a vertex have paired edges but
  // disconnected fans. The link at a manifold vertex is one cycle.
  for(const [i,fan] of links.entries()){
    if(!fan.size)continue
    const start=fan.keys().next().value
    let cursor=start
    while(fan.has(cursor)){
      const next=fan.get(cursor)
      fan.delete(cursor)
      cursor=next
    }
    if(fan.size||cursor!==start)faults.push({vertex:points[i].toArray()})
  }
  return {triangles,faults}
}
