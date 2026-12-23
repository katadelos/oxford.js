import * as T from 'three'
import {MeshoptSimplifier as simplify,MeshoptEncoder as encoder} from 'meshoptimizer'

await Promise.all([simplify.ready,encoder.ready])

// Relief is authored face by face. Weld only after computing normals,
// comparing all nine Float32 components bit for bit. Keep triangle order,
// sharp arrises and colour seams, even where the positions coincide.
function weldRelief(g){
  const {position,color,normal}=g.attributes
  if(!g.index||!position||!color||!normal||Object.keys(g.attributes).length!==3)return
  const n=position.count,attributes=[position,color,normal]
  if(n<32||attributes.some(a=>a.count!==n||a.itemSize!==3||!(a.array instanceof Float32Array)))return
  const columns=attributes.map(({array:a})=>new Uint32Array(a.buffer,a.byteOffset,a.length))
  const [p,c,v]=columns
  const table=new Uint32Array(2**Math.ceil(Math.log2(2*n))),mask=table.length-1
  const ids=new Uint32Array(n)
  let count=0
  for(let i=0;i<n;i++){
    const a=i*3
    let hash=Math.imul(p[a],31)+p[a+1]
    hash=Math.imul(hash,31)+p[a+2]
    let slot=Math.imul(hash^(hash>>>16),0x9e3779b1)&mask
    while(table[slot]){
      const b=(table[slot]-1)*3
      if(p[a]===p[b]&&p[a+1]===p[b+1]&&p[a+2]===p[b+2]&&
         v[a]===v[b]&&v[a+1]===v[b+1]&&v[a+2]===v[b+2]&&
         c[a]===c[b]&&c[a+1]===c[b+1]&&c[a+2]===c[b+2])break
      slot=(slot+1)&mask
    }
    if(!table[slot]){
      table[slot]=++count
      if(count<=i)for(const data of columns)data.copyWithin((count-1)*3,a,a+3)
    }
    ids[i]=table[slot]-1
  }
  if(count===n)return
  for(const [name,a] of Object.entries(g.attributes))
    g.setAttribute(name,new T.BufferAttribute(a.array.subarray(0,count*3),3,a.normalized))
  const index=g.index.array,Index=count<65536?Uint16Array:Uint32Array
  const remapped=new Index(index.length)
  for(let i=0;i<index.length;i++)remapped[i]=ids[index[i]]
  g.setIndex(new T.BufferAttribute(remapped,1))
}

// Keep the full resolution face order. Reorder only the derived index
// buffers, which share the original vertex attributes on the GPU.
function compact(indices,n){
  const [remap]=encoder.reorderMesh(indices,true,false)
  const original=new Uint32Array(n)
  for(let i=0;i<remap.length;i++)if(remap[i]<n)original[remap[i]]=i
  const Index=n<65536?Uint16Array:Uint32Array
  const out=new Index(indices.length)
  for(let i=0;i<out.length;i++)out[i]=original[indices[i]]
  return new T.BufferAttribute(out,1)
}

const errors=[.006,.024,.075,.18,.38]
// Reuse the same appearance columns for every simplification of this
// range. A dense building can have several independently selected cuts.
function appearance({attributes:{position,normal,color}}){
  const values=new Float32Array(position.count*6)
  for(let i=0;i<position.count;i++)for(let j=0;j<3;j++){
    values[i*6+j]=normal.array[i*3+j]
    values[i*6+j+3]=color.array[i*3+j]
  }
  return values
}
function reduce(g,error,shadow=false,values){
  const {position}=g.attributes
  const indices=new Uint32Array(g.index.array),target=3*Math.floor(indices.length/(error>=.18?60:15))
  const flags=['ErrorAbsolute','LockBorder','Permissive']
  if(shadow)return simplify.simplify(indices,position.array,3,target,error,flags)
  return simplify.simplifyWithAttributes(indices,position.array,3,values??appearance(g),6,
    [.08,.08,.08,.35,.35,.35],null,target,error,flags)
}

export function prepareRelief(g){
  weldRelief(g)
  if(g.index.count<384)return
  const levels=[],values=appearance(g)
  let count=g.index.count
  for(const error of errors){
    const [indices]=reduce(g,error,false,values)
    if(!indices.length||indices.length>=count*.86)continue
    count=indices.length
    levels.push({index:compact(indices,g.attributes.position.count),error})
  }
  // The finest desktop projection spans 192 m across 4096 texels.
  // Shadow depth has no paint seams. Budget under a quarter texel.
  const [shadow]=reduce(g,.01,true)
  if(shadow.length&&shadow.length<g.index.count*.85)
    levels.push({index:compact(shadow,g.attributes.position.count),shadow:true})
  return levels
}

// Transfer the area-weighted surface finish to the distant mesh. Only
// average samples from the same side of the same material. This preserves
// the aggregate tint and normal of small bevels under changing daylight.
function bake(g,indices){
  const {position:p,normal:n,color:c}=g.attributes
  const cells=new Map(),samples=[],point=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3()
  // Group nearby face samples for a short-range ambient visibility bake.
  // Only shade creases inside a 10 cm cell. Never bake a sun or lamp
  // direction into the stone, or darken the original close-up material.
  const faces=g.index.array
  for(let i=0;i<faces.length;i+=3){
    point.fromBufferAttribute(p,faces[i])
    u.fromBufferAttribute(p,faces[i+1]).sub(point)
    v.fromBufferAttribute(p,faces[i+2]).sub(point)
    const area=u.cross(v).length()
    if(!area)continue
    for(let j=i;j<i+3;j++){
      const k=faces[j]
      let s=samples[k]
      if(!s){
        point.fromBufferAttribute(p,k).multiplyScalar(10).floor()
        const key=point.x+','+point.y+','+point.z
        let bucket=cells.get(key)
        if(!bucket)cells.set(key,bucket=[])
        u.fromBufferAttribute(n,k)
        v.fromBufferAttribute(c,k)
        s=bucket.find(t=>t.axis.dot(u)>.92&&t.tint.distanceToSquared(v)<.012)
        if(!s){
          s={axis:u.clone(),tint:v.clone(),normal:new T.Vector3(),colour:new T.Vector3(),
            centre:new T.Vector3(),area:0}
          bucket.push(s)
        }
        samples[k]=s
      }
      s.area+=area
      s.centre.addScaledVector(point.fromBufferAttribute(p,k),area)
      s.normal.addScaledVector(u.fromBufferAttribute(n,k),area)
      s.colour.addScaledVector(v.fromBufferAttribute(c,k),area)
    }
  }
  for(const bucket of cells.values()){
    for(const s of bucket){
      s.centre.divideScalar(s.area)
      s.normal.normalize()
      s.colour.divideScalar(s.area)
    }
    for(const s of bucket){
      let covered=0
      for(const t of bucket){
        if(s===t)continue
        u.subVectors(t.centre,s.centre)
        const d2=u.lengthSq()
        if(d2<1e-8||d2>.01)continue
        const facing=Math.max(0,u.dot(s.normal))*Math.max(0,-u.dot(t.normal))/d2
        // Triangle cross products give twice their area, shared by three corners.
        covered+=facing*t.area/(t.area+6*Math.PI*d2)
      }
      s.colour.multiplyScalar(1-.08*Math.min(1,covered))
    }
  }
  const [remap,count]=encoder.reorderMesh(indices,true,false)
  const data=new T.BufferGeometry()
  for(const key of ['position','normal','color'])data.setAttribute(key,new T.BufferAttribute(new Float32Array(count*3),3))
  for(let i=0;i<remap.length;i++){
    const dst=remap[i],s=samples[i]
    if(dst>=count)continue
    data.attributes.position.copyAt(dst,p,i)
    if(!s){
      data.attributes.normal.copyAt(dst,n,i)
      data.attributes.color.copyAt(dst,c,i)
      continue
    }
    s.normal.toArray(data.attributes.normal.array,dst*3)
    s.colour.toArray(data.attributes.color.array,dst*3)
  }
  data.setIndex(new T.BufferAttribute(count<65536?new Uint16Array(indices):indices,1))
  data.computeBoundingSphere()
  return data
}

// A tile owns both ends of each switch. Never merge across a room LOD,
// a different cut-off distance or a separately retiring district.
export function collectFrontages(items){
  const clusters=new Map(),groups=new Map()
  groups.proxies=[]
  for(const {o,x,z,r} of items){
    if(!o.userData.relief||!o.userData.level||!o.visible||r>18||o.isInstancedMesh||o.children.length||
       !o.castShadow||!o.receiveShadow||o.material.transparent||o.material.map||o.renderOrder)continue
    const key=[o.parent.id,o.material.id,o.userData.maxRange,Math.floor(x/24),Math.floor(z/24)].join('/')
    if(!clusters.has(key))clusters.set(key,[])
    clusters.get(key).push(o)
  }
  for(const list of clusters.values()){
    if(list.length<2)continue
    const base=list[0],g=new T.BufferGeometry(),bounds=new T.Sphere()
    let n=0,m=0
    for(const o of list){
      n+=o.geometry.attributes.position.count
      m+=o.geometry.index.count
      bounds.union(o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld))
    }
    if(m<900||bounds.radius>30)continue
    const indices=new Uint32Array(m),inverse=base.matrixWorld.clone().invert()
    for(const key of ['position','normal','color'])g.setAttribute(key,new T.BufferAttribute(new Float32Array(n*3),3))
    n=m=0
    for(const o of list){
      const part=o.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld))
      for(const key of Object.keys(g.attributes))g.attributes[key].array.set(part.attributes[key].array,n*3)
      for(const i of part.index.array)indices[m++]=n+i
      n+=part.attributes.position.count
    }
    g.setIndex(new T.BufferAttribute(indices,1))
    const [reduced]=reduce(g,.05)
    if(!reduced.length||reduced.length>indices.length*.7)continue
    const proxy=new T.Mesh(bake(g,reduced),base.material)
    proxy.parent=base.parent
    proxy.matrixAutoUpdate=false
    proxy.matrix.copy(base.matrix)
    proxy.castShadow=proxy.receiveShadow=true
    const frontage=[...bounds.center.toArray(),bounds.radius,base.matrixWorld.getMaxScaleOnAxis()*.05]
    proxy.userData={level:true,relief:true,proxy:true,frontage,maxRange:base.userData.maxRange}
    for(const o of list)groups.set(o,frontage)
    groups.proxies.push(proxy)
  }
  return groups
}

// Choose a spatial split between contiguous strips of the authored mesh.
// Evaluate surface area on both sides, with a balance constraint to keep
// the tree shallow. The original close-up triangle order stays intact.
const strip=128*3
function area(box){
  const {min,max}=box,x=max.x-min.x,y=max.y-min.y,z=max.z-min.z
  return x*y+y*z+z*x
}
function reliefTree(g,rows,first,end,depth=0){
  const p=g.attributes.position,ids=g.index.array,point=new T.Vector3()
  const bounds=new T.Box3(),bins=[]
  for(let i=first;i<end;i+=strip){
    const box=new T.Box3()
    for(let j=i;j<Math.min(i+strip,end);j++)box.expandByPoint(point.fromBufferAttribute(p,ids[j]))
    bins.push(box)
    bounds.union(box)
  }
  const sphere=bounds.getBoundingSphere(new T.Sphere())
  const row=[...sphere.center.toArray(),sphere.radius,0,first,end-first]
  rows.push(row)
  const node={row,first,end}
  if(bins.length>8&&depth<3){
    const suffix=new Float64Array(bins.length)
    bounds.makeEmpty()
    for(let i=bins.length-1;i>=0;i--)suffix[i]=area(bounds.union(bins[i]))
    bounds.makeEmpty()
    let best=Infinity,mid
    for(let i=1;i<=bins.length*2/3;i++){
      bounds.union(bins[i-1])
      if(i<bins.length/3)continue
      const cost=i*area(bounds)+(bins.length-i)*suffix[i]
      if(cost<best){best=cost;mid=first+i*strip}
    }
    node.left=reliefTree(g,rows,first,mid,depth+1)
    node.right=reliefTree(g,rows,mid,end,depth+1)
    node.height=1+Math.max(node.left.height,node.right.height)
  }else node.height=0
  row[4]=rows.length
  return node
}

// A cut uses one representation per selected node. Simplify directly from
// the original faces at every tier, locking open edges so independently
// chosen neighbours agree. Never accumulate errors from a finer cut.
function compactRange(g,node){
  const ids=new Uint32Array(g.index.array.subarray(node.first,node.end))
  const [remap,count]=simplify.compactMesh(ids)
  const source=new T.BufferGeometry(),original=new Uint32Array(count)
  source.setIndex(new T.BufferAttribute(ids,1))
  for(const key of ['position','normal','color'])
    source.setAttribute(key,new T.BufferAttribute(new Float32Array(count*3),3))
  for(let i=0;i<remap.length;i++){
    const dst=remap[i]
    if(dst>=count)continue
    original[dst]=i
    for(const key of ['position','normal','color'])source.attributes[key].copyAt(dst,g.attributes[key],i)
  }
  return {source,original,values:appearance(source)}
}
function cut(g,node,tier,previous,out,start,spans){
  let end=start
  // Keep the first two cuts local. Merge one branch per coarser tier.
  if(node.left&&tier<=node.height){
    end=cut(g,node.left,tier,previous,out,start,spans)
    end=cut(g,node.right,tier,previous,out,end,spans)
  }else{
    const prior=node.row.at(-1)
    if(prior>=384){
      const {source,original,values}=node.local??=compactRange(g,node)
      const [indices]=reduce(source,errors[tier],false,values)
      if(indices.length&&indices.length<prior*.86){
        const local=compact(indices,original.length)
        for(const id of local.array)out[end++]=original[id]
      }
    }
    if(start===end){
      const offset=node.row.at(-2)
      out.set(previous.subarray(offset,offset+prior),start)
      end+=prior
    }
  }
  spans.push([node.row,start,end-start])
  return end
}

// Rows are in preorder. The skip offset bypasses a complete subtree and
// each pair following it addresses a contiguous span in a static level.
// Once a parent replaces its children, their rows stop at the finer tier.
export function buildingRelief(g){
  const parts=g.userData.buildings,rows=[],roots=[]
  weldRelief(g)
  let first=0
  for(const [,count] of parts){
    roots.push(reliefTree(g,rows,first,first+count))
    first+=count
  }
  const Index=g.index.array.constructor,levels=[]
  let previous=g.index.array
  for(let tier=0;tier<errors.length;tier++){
    const out=new Index(previous.length),spans=[]
    let end=0
    for(const root of roots)end=cut(g,root,tier,previous,out,end,spans)
    if(end===previous.length)continue
    previous=out.slice(0,end)
    levels.push({error:errors[tier],index:new T.BufferAttribute(previous,1)})
    for(const [row,start,count] of spans)row.push(start,count)
  }
  if(levels.length)g.userData.ranges=rows
  const [shadow]=reduce(g,.01,true)
  if(shadow.length&&shadow.length<g.index.count*.85)
    levels.push({index:compact(shadow,g.attributes.position.count),shadow:true})
  return levels
}

// Store the vertices needed for the skyline first. A distant district
// binds only this prefix, with identical positions, colours and normals.
// Keep the original index order at every level, including the caster.
export function aerialVertices(g,levels){
  const n=g.attributes.position.count
  if(n<512||!levels?.length||!g.index)return
  const map=new Uint32Array(n)
  let used=0,limit=0
  for(let i=levels.length-1;i>=0;i--){
    const level=levels[i]
    if(level.shadow)continue
    for(const id of level.index.array)if(!map[id])map[id]=++used
    if(used*2>n)break
    limit=used
    level.aerial=true
  }
  if(!limit)return
  // Preserve spatial and colour locality on both sides of the split.
  // The compiler writes delta-coded indices, so sorting by the order
  // of the simplifier's triangles would inflate the detailed levels.
  let next=0,tail=limit
  for(let i=0;i<n;i++)map[i]=map[i]&&map[i]<=limit?++next:++tail
  for(const attr of Object.values(g.attributes)){
    const a=attr.array,b=new a.constructor(a.length)
    for(let i=0;i<n;i++){
      const dst=(map[i]-1)*attr.itemSize
      for(let j=0;j<attr.itemSize;j++)b[dst+j]=a[i*attr.itemSize+j]
    }
    attr.array=b
  }
  for(const {index:{array}} of [g,...levels])
    for(let i=0;i<array.length;i++)array[i]=map[array[i]]-1
  return limit
}
