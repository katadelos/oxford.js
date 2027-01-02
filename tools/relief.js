import * as T from 'three'
import {geometry} from './geometry-packing.js'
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
  const parts=g.userData.buildings
  const sizes=parts?Uint32Array.from(parts,p=>p[1]):new Uint32Array([g.index.count])
  const data=geometry.weld(position.array,color.array,normal.array,g.index.array,sizes)
  if(!data)return
  const words=new Uint32Array(data),count=words[0]
  let offset=2+sizes.length
  for(const name of ['position','color','normal']){
    const values=new Float32Array(data,offset*4,count*3)
    g.setAttribute(name,new T.BufferAttribute(values,3,g.attributes[name].normalized))
    offset+=count*3
  }
  if(parts)g.userData.buildings=parts.map(([id],i)=>[id,words[i+2]]).filter(([,size])=>size)
  const ids=words.subarray(offset,offset+words[1])
  g.setIndex(new T.BufferAttribute(count<65536?new Uint16Array(ids):ids,1))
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
  return {values,locks:silhouette(position)}
}
function reduce(g,error,shadow=false,values){
  const {position}=g.attributes
  const indices=new Uint32Array(g.index.array),target=3*Math.floor(indices.length/(error>=.18?60:15))
  const flags=['ErrorAbsolute','LockBorder','Permissive']
  if(shadow)return simplify.simplify(indices,position.array,3,target,error,flags)
  const {values:data,locks}=values??appearance(g)
  return simplify.simplifyWithAttributes(indices,position.array,3,data,6,
    [.08,.08,.08,.35,.35,.35],locks,target,error,flags)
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
  // The finest full projection spans 192 m across 4096 texels.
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
  const {position,normal,color,uv}=g.attributes
  const [remap,count]=encoder.reorderMesh(indices,true,false)
  const buffer=geometry.frontage(position.array,normal.array,color.array,uv?.array??new Float32Array(),g.index.array,remap)
  const data=new T.BufferGeometry()
  let offset=0
  for(const key of ['position','normal','color','uv']){
    if(!g.attributes[key])continue
    const size=g.attributes[key].itemSize
    const column=new Float32Array(buffer,offset,count*size)
    data.setAttribute(key,new T.BufferAttribute(column,size))
    offset+=column.byteLength
  }
  data.setIndex(new T.BufferAttribute(count<65536?new Uint16Array(indices):indices,1))
  data.computeBoundingSphere()
  return data
}

// A tile owns both ends of each switch. Never merge across a room LOD,
// a different cut-off distance or a separately retiring district.
export function collectFrontages(items,geometry){
  const clusters=new Map(),groups=new Map()
  groups.proxies=[]
  for(const {o,x,z,r} of items){
    if(!o.userData.relief||!o.userData.level||!o.visible||r>18||o.isInstancedMesh||o.children.length||
       !o.castShadow||!o.receiveShadow||o.material.transparent||o.material.map||o.renderOrder)continue
    const key=[o.parent.id,o.material.id,!!o.geometry.attributes.uv,o.userData.maxRange,Math.floor(x/24),Math.floor(z/24)].join('/')
    if(!clusters.has(key))clusters.set(key,[])
    clusters.get(key).push(o)
  }
  for(const list of clusters.values()){
    if(list.length<2)continue
    const base=list[0],g=new T.BufferGeometry(),bounds=new T.Sphere()
    let n=0,m=0
    for(const o of list){
      const shape=geometry(o.geometry)
      n+=shape.attributes.position.count
      m+=shape.index.count
      bounds.union(o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld))
    }
    if(m<900||bounds.radius>30)continue
    const indices=new Uint32Array(m),inverse=base.matrixWorld.clone().invert()
    for(const key of ['position','normal','color'])g.setAttribute(key,new T.BufferAttribute(new Float32Array(n*3),3))
    // A timber run has its own continuous grain coordinates. Keep them
    // with the board when combining several buildings for the far view.
    if(base.geometry.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2))
    n=m=0
    for(const o of list){
      const part=geometry(o.geometry).clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld))
      for(const [key,a] of Object.entries(g.attributes))a.array.set(part.attributes[key].array,n*a.itemSize)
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
  weldRelief(g)
  const parts=g.userData.buildings,rows=[],roots=[]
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

// Mark the levels that fit in a shared skyline prefix. Keep the mesh in
// construction order for compression: splitting a sweep here separates
// neighbouring vertices and introduces long jumps in every index column.
// expandMeshPage derives the stable partition from these same triangles.
function skylineSize(g,levels){
  const n=g.attributes.position.count
  if(n<512||!levels?.length||!g.index)return
  const seen=new Uint8Array(n)
  let used=0,limit=0
  for(let i=levels.length-1;i>=0;i--){
    const level=levels[i]
    if(level.shadow)continue
    for(const id of level.index.array)if(!seen[id]){
      seen[id]=1
      if(++used*2>n)return limit||undefined
    }
    limit=used
    level.aerial=true
  }
  return limit||undefined
}

// The worker and inline compiler use the same weld and simplification.
export function compileRelief(g){
  const variants=g.userData.buildings?buildingRelief(g):prepareRelief(g)
  const skyline=skylineSize(g,variants)
  return {attributes:g.attributes,index:g.index,variants,skyline,ranges:g.userData.ranges}
}

// Recognise independently built courses and repeated elevations before
// dictionary ownership is assigned. The key only narrows the search.
// Verify every attribute, triangle and building boundary before sharing.
export function shareRelief(roots){
  const groups=new Map(),seen=new WeakMap()
  let reused=0,vertices=0
  for(const root of roots)root.traverse(o=>{
    if(!o.isMesh||!o.userData.relief||o.children.length||o.userData.horizonShape||
      o.material.transparent||o.material.map)return
    const g=o.geometry,{position:p,normal:n,color:c}=g.attributes
    if(!g.index||!p||!n||!c||Object.keys(g.attributes).length!==3||g.groups.length||
      g.index.count<24||g.drawRange.count!==Infinity)return
    const rigid=!o.isInstancedMesh
    let match=seen.get(g)
    if(!match){
      const a=p.array
      const key=[p.count,g.index.count,JSON.stringify(g.userData.buildings)]
      for(let i=0;i<7;i++){
        const j=3*Math.floor((p.count-1)*i/6)
        key.push(Math.round(Math.hypot(a[j]-a[0],a[j+2]-a[2])*1000),
          Math.round((a[j+1]-a[1])*1000),c.array[j],n.array[j+1].toFixed(3))
      }
      const id=key.join('/')
      if(!groups.has(id))groups.set(id,[])
      const group=groups.get(id)
      for(const candidate of group){
        const pose=registration(candidate,g,rigid)
        if(pose!==undefined){
          match={geometry:candidate,pose}
          reused++
          vertices+=p.count
          break
        }
      }
      if(!match){
        group.push(g)
        match={geometry:g}
      }
      seen.set(g,match)
    }
    if(match.pose){
      if(!rigid)return
      if(o.matrixAutoUpdate)o.updateMatrix()
      o.matrixAutoUpdate=false
      o.matrix.multiply(match.pose)
      o.matrixWorld.multiply(match.pose)
    }
    o.geometry=match.geometry
  })
  return {reused,vertices}
}

function registration(source,target,rigid){
  const p=source.attributes.position.array,q=target.attributes.position.array
  const u=source.attributes.normal.array,v=target.attributes.normal.array
  const a=source.attributes.color.array,b=target.attributes.color.array
  const m=source.index.array,n=target.index.array
  for(let i=0;i<m.length;i++)if(m[i]!==n[i])return
  // Solve a horizontal rigid transform from the longest available arm.
  let x=1,z=0,r=0
  if(rigid)for(let i=3;i<p.length;i+=3){
    const dx=p[i]-p[0],dz=p[i+2]-p[2],d=dx*dx+dz*dz
    if(d<=r)continue
    r=d
    const ex=q[i]-q[0],ez=q[i+2]-q[2]
    x=dx*ex+dz*ez
    z=dz*ex-dx*ez
  }
  const length=Math.hypot(x,z)
  if(!length)return
  x/=length
  z/=length
  const tx=q[0]-x*p[0]-z*p[2],ty=q[1]-p[1],tz=q[2]+z*p[0]-x*p[2]
  const moved=tx||ty||tz||z||x!==1
  if(moved&&!rigid)return
  const e=moved?5e-6:0
  for(let i=0;i<p.length;i+=3){
    if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||
      Math.abs(x*p[i]+z*p[i+2]+tx-q[i])>e||Math.abs(p[i+1]+ty-q[i+1])>e||
      Math.abs(x*p[i+2]-z*p[i]+tz-q[i+2])>e||
      Math.abs(x*u[i]+z*u[i+2]-v[i])>e||Math.abs(u[i+1]-v[i+1])>e||
      Math.abs(x*u[i+2]-z*u[i]-v[i+2])>e)return
  }
  return moved?new T.Matrix4().makeRotationY(Math.atan2(z,x)).setPosition(tx,ty,tz):null
}

// Keep support points along the principal axes and plan diagonals. Lock
// the same extrema at every cut, even on closed finials without borders.
function silhouette(position){
  const lock=new Uint8Array(position.count),a=position.array
  for(const [x,y,z] of [[1,0,0],[0,1,0],[0,0,1],[1,0,1],[1,0,-1]]){
    let lo=Infinity,hi=-Infinity,left=0,right=0
    for(let i=0;i<a.length;i+=3){
      const d=x*a[i]+y*a[i+1]+z*a[i+2]
      if(d<lo){lo=d;left=i/3}
      if(d>hi){hi=d;right=i/3}
    }
    lock[left]=lock[right]=1
  }
  return lock
}
