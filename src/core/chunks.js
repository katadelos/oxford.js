import * as T from 'three'
import {profile} from '../engine/profile.js'
import {stream} from './stream.js'
import {registerBatch,unregisterBatch} from '../world/placements.js'

// One archive per street cell. Only plain, static workshop attributes
// participate. Levels, bounds, fixtures and collision records stay live.
let serial=0
const budget=profile.chunkBytes
const chunkSize=512*1024
const empty=new Float32Array(0),emptyColors=profile.compact?new Uint8Array(0):empty

function store(chunk){
  const bytes=new ArrayBuffer(chunk.size),data=new Uint8Array(bytes)
  for(const {item,offset} of chunk.entries){
    const {instanceMatrix:m,instanceColor:c}=item.mesh
    data.set(new Uint8Array(m.array.buffer,m.array.byteOffset,m.array.byteLength),offset)
    data.set(new Uint8Array(c.array.buffer,c.array.byteOffset,c.array.byteLength),offset+m.array.byteLength)
  }
  return stream({op:'pack',id:chunk.id,bytes})
}

// Three caches vertex bindings by attribute identity. Allocate fresh
// attributes only on return, when we know the street will be used again.
function bind(chunk,bytes){
  const archivePoses=import.meta.webgpu?new Uint8Array(bytes):null
  if(archivePoses)archivePoses.batches=chunk.entries.length
  for(const {item,offset,count} of chunk.entries){
    const {mesh}=item
    const m=mesh.instanceMatrix,c=mesh.instanceColor
    const poses=new Float32Array(bytes,offset,count*m.itemSize)
    const colors=new c.array.constructor(bytes,offset+poses.byteLength,count*3)
    mesh.instanceMatrix=new T.InstancedBufferAttribute(poses,m.itemSize).onUpload(m.onUploadCallback)
    mesh.instanceColor=new T.InstancedBufferAttribute(colors,3,c.normalized)
    registerBatch(mesh,{positions:poses,colours:colors,stride:m.itemSize,count},item.shape.type)
    if(archivePoses)mesh.archivePoses=archivePoses
    mesh.count=count
  }
  chunk.loaded=true
}

export function buildingChunks(){
  const chunks=[],last=new T.Vector3(Infinity,Infinity,Infinity)
  let lastScale=0,changed=false,working=0
  function register(cells){
    if(new URLSearchParams(location.search).has('lint'))return
    const groups=new Map()
    for(const cell of cells)for(const item of cell.items){
      const {mesh,sphere,levels}=item
      if(!mesh.userData.fittings||!levels||levels[0].range>=800||
         mesh.geometry.attributes.fixture||mesh.material.transparent||mesh.parent.parent?.isLOD)continue
      const {x,z}=sphere.center
      const key=Math.floor(x/128)+65536*Math.floor(z/128)
      const size=mesh.instanceMatrix.array.byteLength+mesh.instanceColor.array.byteLength
      let chunk=groups.get(key)
      // Small meshes still cost a disposal and two bindings each.
      // Bound callback work independently of the compressed byte count.
      if(!chunk||chunk.size+size>chunkSize||chunk.entries.length>=128){
        chunk={id:++serial,entries:[],sphere:new T.Sphere(),loaded:true,size:0,range:0}
        chunks.push(chunk)
        groups.set(key,chunk)
      }
      chunk.entries.push({item,offset:chunk.size,count:mesh.instanceMatrix.count})
      chunk.size+=Math.ceil(size/4)*4
      chunk.sphere.union(sphere)
      chunk.range=Math.max(chunk.range,levels[0].range)
      item.chunk=chunk
    }
    lastScale=0
  }
  let cold=[],hot=[]
  // Preload ahead of the camera in every direction, retaining a wider
  // ring on departure. A single zoom or teleport supersedes both queues.
  function plan(eye,scale){
    last.copy(eye)
    lastScale=scale
    hot=[];cold=[]
    // During cruise the eye can cross a planning interval every frame.
    // Only streets within the preload ring compete for the budget.
    const nearby=[]
    for(const chunk of chunks){
      const reach=chunk.range/scale+(chunk.loaded?100:55)
      if(chunk.sphere.center.distanceToSquared(eye)<(reach+chunk.sphere.radius)**2){
        chunk.distance=chunk.sphere.distanceToPoint(eye)
        nearby.push(chunk)
      }else{
        chunk.wanted=false
        if(chunk.loaded&&!chunk.busy&&!chunk.failed)cold.push(chunk)
      }
    }
    nearby.sort((a,b)=>a.distance-b.distance)
    let left=budget
    for(const chunk of nearby){
      chunk.wanted=chunk.size<=left||chunk.distance<95
      if(chunk.wanted){
        left-=chunk.size
        if(!chunk.loaded&&!chunk.busy)hot.push(chunk)
      }else if(chunk.loaded&&!chunk.busy&&!chunk.failed)cold.push(chunk)
    }
    hot.reverse()
  }
  function release(chunk){
    // A distant cell is already absent from the visible instance stream.
    // Avoid rebuilding the whole view for each background compression.
    if(chunk.sphere.distanceToPoint(last)*lastScale<=chunk.range+100)changed=true
    for(const {item} of chunk.entries){
      const {mesh}=item
      const m=mesh.instanceMatrix,c=mesh.instanceColor
      mesh.dispose()
      // The cold mesh stays in the visibility index. Drop its physical
      // views as well, so the weak key cannot pin the old buffers.
      unregisterBatch(mesh)
      m.resident=false
      if(import.meta.webgpu)mesh.archivePoses=null
      m.array=empty
      c.array=emptyColors
      m.count=c.count=mesh.count=0
      mesh.visible=false
      item.parts=item.prefix=null
    }
    chunk.loaded=false
  }
  async function transfer(chunk){
    chunk.busy=true
    working++
    try{
      if(chunk.loaded){
        await store(chunk)
        chunk.archived=true
        if(!chunk.wanted)release(chunk)
      }else{
        const bytes=await stream({op:'unpack',id:chunk.id})
        if(chunk.wanted){
          bind(chunk,bytes)
          changed=true
        }
      }
    }catch(error){
      // A failed write leaves the original attributes intact.
      chunk.failed=true
      console.error('Street detail transfer failed',error)
    }finally{
      working--
      chunk.busy=false
    }
  }
  function travel(eye,scale){
    if(last.distanceToSquared(eye)>24**2||Math.abs(lastScale-scale)>.1*scale)plan(eye,scale)
    // Limit both transfer concurrency and disposal work on a single frame.
    for(let i=0;i<8&&working<4;i++){
      const chunk=hot.pop()??cold.pop()
      if(!chunk)break
      if(chunk.archived&&chunk.loaded)release(chunk)
      else transfer(chunk)
    }
    const refresh=changed
    changed=false
    return refresh
  }
  return {register,travel}
}
