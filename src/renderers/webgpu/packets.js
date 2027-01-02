import {surfaceCodes} from '../../core/archivePaint.js'
import {archivePages} from './archive.js'
import {visibility} from './visibility.js'
import * as T from 'three'
import {profile} from '../../engine/profile.js'
import {uploadPage} from '../../core/staticInstances.js'
import {extent} from '../../data/heights.js'
import {setts} from '../../landscape/sett.js'

import {stride as motionWords} from '../../activity/people/rig.js'

const vertexWords=12,groundWords=6,instanceWords=20
// Freshly grown wood and many large static surfaces are already dense
// floats. Keep their hot copy loop independent of the attribute accessors
// for normalised colours, instance bindings and packed terrain.
function packedFloats(attr,size){
  return attr?.itemSize===size&&!attr.isInterleavedBufferAttribute&&attr.array instanceof Float32Array
}
function surfaceVertices(data,p,normal,color,uv){
  const n=normal.palette??normal.array,c=color.palette??color.array
  const ni=normal.palette&&normal.array,ci=color.palette&&color.array
  for(let i=0,k=0,t=0,j=0;i<p.length;i+=3,k+=vertexWords,t+=2,j++){
    const a=ni?3*ni[j]:i,b=ci?3*ci[j]:i
    data[k]=p[i];data[k+1]=p[i+1];data[k+2]=p[i+2]
    data[k+3]=n[a];data[k+4]=n[a+1];data[k+5]=n[a+2]
    data[k+6]=c[b];data[k+7]=c[b+1];data[k+8]=c[b+2]
    data[k+9]=uv?uv[t]:0;data[k+10]=uv?uv[t+1]:0;data[k+11]=0
  }
}
// A turn exposes several liveries at once. Coachwork and horse batches
// have dense float columns and four raw joint bytes per vertex.
function actorVertices(data,p,n,color,uv,bindings,weights){
  const words=new Uint32Array(data.buffer)
  const c=color.palette??color.array,ci=color.palette&&color.array
  for(let i=0,k=0,t=0,j=0;i<p.length;i+=3,k+=vertexWords,t+=2,j++){
    const a=ci?3*ci[j]:i
    data[k]=p[i];data[k+1]=p[i+1];data[k+2]=p[i+2]
    data[k+3]=n[i];data[k+4]=n[i+1];data[k+5]=n[i+2]
    data[k+6]=c[a];data[k+7]=c[a+1];data[k+8]=c[a+2]
    if(weights){
      // The fractional halves keep both edges of each UV island.
      const y=Math.round(weights[4*j+1]*255)
      data[k+9]=.5*uv[t]+y
      data[k+10]=.5*uv[t+1]+Math.min(255-y,Math.round(weights[4*j+2]*255))
    }else{
      data[k+9]=uv?uv[t]:0;data[k+10]=uv?uv[t+1]:0
    }
    words[k+11]=bindings[j]
  }
}
// Road cuts and the valley both store plan, height and signed-byte
// normals separately. Keep the signed bytes for native vertex fetch.
function groundVertices(data,xz,height,n,uv,first,end){
  const bytes=new Int8Array(data.buffer)
  for(let j=first,i=3*first,t=2*first,k=0;j<end;j++,i+=3,t+=2,k+=groundWords){
    data[k]=xz[t];data[k+1]=height[j];data[k+2]=xz[t+1]
    const p=k*4+12
    bytes[p]=n[i];bytes[p+1]=n[i+1];bytes[p+2]=n[i+2];bytes[p+3]=0
    data[k+4]=uv?uv[t]:0;data[k+5]=uv?uv[t+1]:0
  }
}
// A moving frustum can expose several tiles in one resident valley
// page. Coalesce their pending edits into a single queue write.
function changedSpan(attribute){
  let first=attribute.count,end=0
  for(const range of attribute.updateRanges){
    first=Math.min(first,range.start)
    end=Math.max(end,range.start+range.count)
  }
  return [first,end]
}
export const layout=[
  {arrayStride:vertexWords*4,attributes:['float32x3','float32x3','float32x3','float32x2','uint8x4'].map(
    (format,i)=>({format,offset:[0,12,24,36,44][i],shaderLocation:i}))},
  {arrayStride:instanceWords*4,stepMode:'instance',attributes:Array.from({length:5},(_,i)=>({
    format:'float32x4',offset:i*16,shaderLocation:6+i}))}
]
export const groundLayout=[{arrayStride:groundWords*4,attributes:[
  {format:'float32x3',offset:0,shaderLocation:0},
  {format:'snorm8x4',offset:12,shaderLocation:1},
  {format:'float32x2',offset:16,shaderLocation:3}
]},layout[1]]

// Keep shared vertex/index allocations across views. Geometry can exchange
// its index when a relief band changes, or replace attributes on residency.
export const positions={arrayStride:12,attributes:[layout[0].attributes[0]]}
export const shadowLayout=[positions,{arrayStride:48,stepMode:'instance',
  attributes:Array.from({length:4},(_,i)=>({format:'float32x3',offset:i*12,shaderLocation:6+i}))}]

// Key by resource identity (attribute, mesh, archive span or model key).
// Keep an intrusive recency list: touching thousands of visible attributes
// must not allocate iterators or rehash an entire Map on every orbit frame.
function residentBuffers(){
  const cache=new Map(),limit=profile.webgpuCacheMB*1024*1024
  let first,last,bytes=0,frame=0
  function unlink(item){
    const {older,newer}=item
    if(older)older.newer=newer
    else first=newer
    if(newer)newer.older=older
    else last=older
    item.older=item.newer=null
  }
  function touch(item){
    item.last=frame
    item.older=last
    item.newer=null
    if(last)last.newer=item
    else first=item
    last=item
  }
  function drop(key){
    const item=cache.get(key)
    if(!item)return
    unlink(item)
    cache.delete(key)
    bytes-=item.size
    item.buffer.destroy()
    item.batches?.destroy()
  }
  return {
    drop,
    get crowded(){return bytes>limit*2/3},
    get(key){
      const item=cache.get(key)
      if(item&&item.last!==frame){
        unlink(item)
        touch(item)
      }
      return item
    },
    set(key,item){
      const prior=cache.get(key)
      if(prior){
        unlink(prior)
        bytes-=prior.size
      }
      item.key=key
      item.size=item.buffer.size+(item.batches?.size??0)
      bytes+=item.size
      cache.set(key,item)
      touch(item)
      return item
    },
    // Reserve the current view including its shadow passes. Trim only
    // unused copies, in small batches rather than a periodic full sweep.
    advance(){
      frame++
      // The sun can be still for minutes. Age alone does not make its
      // casters cold. Real district disposal still releases them at once.
      for(let i=0;i<64&&bytes>limit&&first&&frame-first.last>2;i++)drop(first.key)
    }
  }
}

export async function packets(device,labelSheet,pageLayout,modelLayout,archiveLayout,paintGroup,maps){
  const resident=residentBuffers()
  const archive=archivePages(device,archiveLayout,resident)
  const orbit=await visibility(device)
  let raw=new Float32Array(12*(profile.compact?2048:65536)),rawBuffer,rawCount
  // A caster needs its original affine columns, never colour or finish data.
  // Batch the archive spans into a single upload per changed projection.
  function appendShadow(mesh,count,start,length){
    const matrix=mesh.matrixWorld
    const fixed=mesh.userData.level||mesh.material.defines?.LEVEL
    const key=(fixed?'L':'T')+matrix.elements.join(',')
    let model=resident.get(key)
    if(!model){
      const data=new Float32Array(matrix.elements)
      data[15]=fixed?1:0
      const buffer=store(null,data,GPUBufferUsage.UNIFORM)
      const group=device.createBindGroup({layout:modelLayout,entries:[{binding:1,resource:{buffer}}]})
      model=resident.set(key,{group,buffer})
    }
    const size=(rawCount+count)*12
    if(size>raw.length){
      const next=new Float32Array(Math.max(size,raw.length*2))
      next.set(raw);raw=next
    }
    raw.set(mesh.instanceMatrix.array.subarray(0,count*12),rawCount*12)
    const g=mesh.geometry
    enqueue(opaque,mesh,g,start,length,count,rawCount,null,0,true).model=model.group
    rawCount+=count
  }
  // The compiler stores four packed columns per rigid instance. Keep the
  // page in its district coordinate frame. A turn uploads only slot IDs.
  const pages=new WeakMap(),bindings=new WeakMap()
  function retirePage({target}){
    target.removeEventListener('dispose',retirePage)
    const gpu=pages.get(target)
    gpu.buffer.destroy()
    for(const {model} of gpu.groups.values())model.destroy()
    gpu.groups.clear()
    pages.delete(target)
  }
  function pageGroup(mesh){
    const page=mesh.recordPage,{texture}=page
    let gpu=pages.get(texture)
    if(!gpu){
      const buffer=device.createBuffer({size:texture.image.data.byteLength,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST})
      gpu={buffer,groups:new Map()}
      pages.set(texture,gpu)
      texture.addEventListener('dispose',retirePage)
    }
    const updates=texture.layerUpdates
    if(updates.size){
      const source=texture.image.data
      // Several arriving streets often fill adjacent 64 KiB layers.
      // Issue one write per contiguous run without recopying clean layers.
      for(let i=0;i<page.dirty.length;){
        if(!updates.has(i)){i++;continue}
        const first=i++
        while(updates.has(i))i++
        page.prepare?.(first,i)
        device.queue.writeBuffer(gpu.buffer,first*65536,source,first*16384,(i-first)*16384)
      }
      texture.clearLayerUpdates()
    }
    const binding=bindings.get(mesh)
    if(binding)return binding
    const key=mesh.matrixWorld.elements.join(',')
    let entry=gpu.groups.get(key)
    if(!entry){
      const model=device.createBuffer({size:64,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})
      device.queue.writeBuffer(model,0,new Float32Array(mesh.matrixWorld.elements))
      const group=device.createBindGroup({layout:pageLayout,entries:[
        {binding:0,resource:{buffer:gpu.buffer}},{binding:1,resource:{buffer:model}}]})
      gpu.groups.set(key,entry={model,group,users:0})
    }
    // Streams in other districts can keep this page alive for hours.
    // Retire an unused transform as soon as its last draw disappears.
    entry.users++
    mesh.geometry.addEventListener('dispose',function release({target}){
      target.removeEventListener('dispose',release)
      bindings.delete(mesh)
      if(!--entry.users&&gpu.groups.delete(key))entry.model.destroy()
    })
    bindings.set(mesh,entry.group)
    return entry.group
  }
  let forest
  const standGroups=new WeakMap()
  function standGroup(mesh,kind,flags){
    const p=mesh.stands
    if(!forest||forest.size<p.data.byteLength){
      forest?.destroy()
      forest=device.createBuffer({label:'Plant records',size:p.data.byteLength,
        usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST})
      p.first=0;p.last=p.end
    }
    if(p.last>p.first){
      device.queue.writeBuffer(forest,p.first*64,p.data,p.first*16,(p.last-p.first)*16)
      p.first=Infinity;p.last=0
    }
    let item=standGroups.get(mesh)
    if(!item){
      const model=device.createBuffer({size:64,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})
      item={model,data:new Float32Array(16)}
      standGroups.set(mesh,item)
      mesh.addEventListener('dispose',function release(){
        mesh.removeEventListener('dispose',release)
        standGroups.delete(mesh)
        model.destroy()
      })
    }
    if(item.buffer!==forest){
      item.buffer=forest
      item.group=device.createBindGroup({layout:pageLayout,entries:[
        {binding:0,resource:{buffer:forest}},{binding:1,resource:{buffer:item.model}}]})
    }
    const {data}=item,{color,opacity,transparent}=mesh.material,alpha=transparent?opacity:1
    if(!item.ready||data[4]!==kind||data[5]!==flags||data[6]!==Math.fround(alpha)||
       data[0]!==Math.fround(color.r)||data[1]!==Math.fround(color.g)||data[2]!==Math.fround(color.b)){
      color.toArray(data)
      data[4]=kind;data[5]=flags;data[6]=alpha
      device.queue.writeBuffer(item.model,0,data)
      item.ready=true
    }
    return item.group
  }
  // Owners release their own attributes before district backing stores
  // are detached. Borrowed indices and positions are removed by Three's
  // stream/terrain cleanup before dispatching the dispose event.
  function retireShape({target}){
    dropPart(surfaceKey(target))
    dropPart(target.attributes.position?.array)
    dropPart(target.index)
    target.removeEventListener('dispose',retireShape)
  }
  function retireMesh({target}){
    resident.drop(target)
    target.removeEventListener('dispose',retireMesh)
  }
  let frame=0,now=0
  function store(old,array,usage){
    const size=Math.ceil(array.byteLength/4)*4
    if(!old||old.size<size){
      old?.destroy()
      old=device.createBuffer({size:old?Math.max(size,Math.ceil(old.size/8)*12):size,usage:usage|GPUBufferUsage.COPY_DST})
    }
    device.queue.writeBuffer(old,0,array)
    return old
  }
  // First sight of a street can introduce thousands of little immutable
  // cuts. Share one allocation and queue write, including the index bytes.
  // Charge each page once to the LRU. Its last owner releases it immediately,
  // but a cold page can also be evicted while its CPU geometry is still live.
  const partsByKey=new WeakMap(),pendingParts=[],upload=new Uint8Array(65536)
  let pendingPage,filled=0
  function flushParts(){
    if(!filled)return
    const buffer=store(null,upload.subarray(0,filled),GPUBufferUsage.VERTEX|GPUBufferUsage.INDEX)
    for(const part of pendingParts)part.buffer=buffer
    resident.set(pendingPage,{buffer})
    pendingPage=null
    pendingParts.length=filled=0
  }
  function packPart(key,array,format){
    if(filled+array.byteLength>upload.length)flushParts()
    const page=pendingPage??={owners:0}
    page.owners++
    const part={page,offset:filled,size:array.byteLength,version:0,format}
    upload.set(new Uint8Array(array.buffer,array.byteOffset,array.byteLength),filled)
    filled+=array.byteLength
    pendingParts.push(part)
    partsByKey.set(key,part)
    return part
  }
  function dropPart(key){
    const part=partsByKey.get(key)
    if(!part)return resident.drop(key)
    partsByKey.delete(key)
    if(!--part.page.owners)resident.drop(part.page)
  }
  function partFor(key,version){
    const part=partsByKey.get(key)
    if(part){
      if(version===0&&(part.page===pendingPage||resident.get(part.page)))return part
      dropPart(key)
    }
    return resident.get(key)
  }
  function vertices(key,item,array,version){
    if(!item&&version===0&&array.byteLength<=16384)return packPart(key,array)
    return resident.set(key,{buffer:store(item?.buffer,array,GPUBufferUsage.VERTEX),version})
  }
  // The light can see over a thousand small cuts outside the camera.
  // On compact devices those cold copies rarely survive until the next
  // projection. Pack their original XYZ and index bytes into one upload.
  const cuts=new Map()
  let cutBytes=0,packCuts=false
  function smallCut(array){
    // Keep wide town projections from growing the shared staging area.
    return packCuts&&array.byteLength<=16384&&cutBytes+array.byteLength<=2560*1024
  }
  function casterCut(key,array){
    let cut=cuts.get(key)
    if(!cut){
      cut={array,offset:cutBytes,size:array.byteLength,format:array.BYTES_PER_ELEMENT===4?'uint32':'uint16'}
      cuts.set(key,cut)
      cutBytes+=Math.ceil(array.byteLength/4)*4
    }
    return cut
  }
  function flushCuts(){
    if(!cutBytes)return
    const data=new Uint8Array(stage(cutBytes/4,1).buffer,0,cutBytes)
    for(const {array,offset} of cuts.values()){
      data.set(new Uint8Array(array.buffer,array.byteOffset,array.byteLength),offset)
    }
    // Each projection submits before the next collect can refill this span.
    const buffer=store(resident.get(cuts)?.buffer,data,GPUBufferUsage.VERTEX|GPUBufferUsage.INDEX)
    resident.set(cuts,{buffer})
    for(const cut of cuts.values())cut.buffer=buffer
    cuts.clear()
    cutBytes=0
  }
  // An opaque caster needs only XYZ. The district already owns exactly
  // these bytes, even for an index cut sharing the full facade's vertices.
  // Keep cutouts, section offsets and animated leaves on their own layout.
  function depthShape(g){
    const p=g.attributes.position
    const version=p.version??p.data.version
    let item=partFor(p.array,version)
    if(!item||item.version!==version){
      let xyz=p.array
      if(!item&&smallCut(xyz)&&packedFloats(p,3))return casterCut(xyz,xyz)
      if(!(xyz instanceof Float32Array)||p.itemSize!==3||p.isInterleavedBufferAttribute||p.normalized){
        xyz=new Float32Array(p.count*3)
        for(let i=0;i<p.count;i++){
          xyz[3*i]=p.getX(i);xyz[3*i+1]=p.getY(i);xyz[3*i+2]=p.getZ(i)
        }
      }
      item=vertices(p.array,item,xyz,version)
      g.addEventListener('dispose',retireShape)
    }
    return item.page?item:item.buffer
  }
  // Several liveries share the same rest positions. Each colour stream
  // identifies one interleaved GPU buffer, shared by both index cuts.
  function surfaceKey(g){
    const {position,color,skinWeight}=g.attributes
    return skinWeight&&color?color:position
  }
  // writeBuffer copies synchronously. Share the interleaving space across
  // uploads instead of keeping a frame's worth of temporary vertex arrays.
  let staging=uploadPage??new Float32Array(0)
  function stage(count,stride){
    if(count*stride>staging.length)staging=new Float32Array(Math.ceil(count/16384)*16384*stride)
    return staging.subarray(0,count*stride)
  }
  function groundShape(g,item,version,prepare){
    const {position:p,normal:n,groundXZ,uv}=g.attributes
    // A prepared road is immutable. Keep the cursor on its resident
    // buffer so eviction also drops the partial upload. A sudden change
    // of course completes the remaining vertices on the first draw.
    let first=item?.pending??0,end=p.count
    if(!item){
      const buffer=device.createBuffer({size:p.count*groundWords*4,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})
      item=resident.set(p,{buffer})
      g.addEventListener('dispose',retireShape)
    }else if(p.updateRanges.length){
      // Valley height ranges cover the same vertices as plan and normal.
      [first,end]=changedSpan(p)
    }
    // Bound the scratch space even on a cold crossing of a busy junction.
    while(first<end){
      const next=Math.min(end,first+(prepare?8192:16384))
      const data=stage(next-first,groundWords)
      groundVertices(data,groundXZ.array,p.array,n.array,uv?.array,first,next)
      device.queue.writeBuffer(item.buffer,first*groundWords*4,data)
      first=next
      if(prepare)break
    }
    item.version=version
    item.pending=first<end?first:0
    // A valley page can extend adjacent dirty ranges without changing
    // the version. Acknowledge each upload before the next selection.
    p.clearUpdateRanges()
    n.clearUpdateRanges()
    groundXZ.clearUpdateRanges()
    return item.buffer
  }
  function shape(g,prepare=false){
    const {position:p,normal:n,color:c}=g.attributes
    const version=(p.version??p.data.version)+(n?.version??0)+(c?.version??0)
    const key=surfaceKey(g)
    let item=partFor(key,version)
    if(!item||item.version!==version||item.pending){
      const {uv,groundXZ,sectionOffset,binding,tileOrigin,twigOffset,wing,skinIndex,skinWeight}=g.attributes
      if(groundXZ)return groundShape(g,item,version,prepare)
      const data=stage(p.count,vertexWords)
      const bytes=new Uint8Array(data.buffer)
      // Each binding is four raw bytes. Copy a word at a time to avoid
      // creating a subarray for every vertex on each moving hide.
      const bindings=binding&&new Uint32Array(binding.array.buffer,binding.array.byteOffset,binding.count)
      const words=binding&&new Uint32Array(data.buffer)
      if(bindings&&!sectionOffset&&!tileOrigin&&packedFloats(p,3)&&packedFloats(n,3)&&(c?.palette||packedFloats(c,3))&&
         (!uv||packedFloats(uv,2))&&(!skinWeight||uv&&packedFloats(skinWeight,4))){
        actorVertices(data,p.array,n.array,c,uv?.array,bindings,skinWeight?.array)
      }else if(!sectionOffset&&!binding&&!tileOrigin&&!twigOffset&&!wing&&!skinIndex&&
        packedFloats(p,3)&&(n?.palette||packedFloats(n,3))&&(c?.palette||packedFloats(c,3))&&(!uv||packedFloats(uv,2))){
        surfaceVertices(data,p.array,n,c,uv?.array)
      }else for(let j=0,k=0;j<p.count;j++,k+=vertexWords){
        data[k]=p.getX(j)
        data[k+1]=tileOrigin?0:p.getY(j)
        data[k+2]=tileOrigin?p.getY(j):p.getZ(j)
        data[k+3]=n?n.getX(j):0;data[k+4]=n?n.getY(j):1;data[k+5]=n?n.getZ(j):0
        data[k+6]=c?c.getX(j):1;data[k+7]=c?c.getY(j):1;data[k+8]=c?c.getZ(j):1
        const coords=sectionOffset||uv
        data[k+9]=coords?coords.getX(j):0;data[k+10]=coords?coords.getY(j):0;data[k+11]=0
        // A horse needs two extra blend weights. The fractional halves
        // keep the full atlas UVs, including the 1.0 edges of islands.
        if(skinWeight){
          const y=Math.round(skinWeight.getY(j)*255)
          data[k+9]=.5*data[k+9]+y
          data[k+10]=.5*data[k+10]+Math.min(255-y,Math.round(skinWeight.getZ(j)*255))
        }
        if(c?.itemSize===4&&!binding)bytes[k*4+44]=Math.round(c.getW(j)*255)
        if(bindings)words[k+11]=bindings[j]
        else if(wing)bytes[k*4+44]=wing.getX(j)+2
        else if(skinIndex)bytes[k*4+44]=skinIndex.getX(j)
        // A spray has no skeleton. Store its local twig arm in tree
        // height units in the same four bytes as the crowd bindings.
        else if(twigOffset){
          for(let axis=0;axis<3;axis++){
            const offset=twigOffset.array[j*3+axis]
            bytes[k*4+44+axis]=Math.max(0,Math.min(255,128+Math.round(offset*256)))
          }
          bytes[k*4+47]=g.userData.blade?2:1
        }
      }
      item=vertices(key,item,data,version)
      g.addEventListener('dispose',retireShape)
      if(p.updateRanges?.length)for(const attr of [p,n])attr?.clearUpdateRanges?.()
    }
    return item.page?item:item.buffer
  }
  function elements(g,prepare=false){
    const index=g.index
    let item=partFor(index,index.version)
    if(!item||item.version!==index.version||item.pending){
      let a=index.array,offset=item?.pending??0
      const width=a.BYTES_PER_ELEMENT
      if(!item&&smallCut(a)&&width>=2)return casterCut(index,a)
      if(!item)g.addEventListener('dispose',retireShape)
      if(prepare){
        if(!item){
          const buffer=device.createBuffer({size:Math.ceil(a.byteLength/4)*4,usage:GPUBufferUsage.INDEX|GPUBufferUsage.COPY_DST})
          item=resident.set(index,{buffer,format:width===4?'uint32':'uint16'})
        }
        a=a.subarray(offset,offset+524288/width)
      }else if(offset)a=a.subarray(offset)
      else if(item&&a instanceof Uint16Array&&index.updateRanges.length){
        // Queue writes start and end on a four-byte boundary, including
        // pages where a changed run starts halfway through a word.
        const [first,end]=changedSpan(index)
        offset=first-first%2
        a=a.subarray(offset,end+end%2)
      }
      if(a.BYTES_PER_ELEMENT===1||a.byteLength%4){
        const padded=new Uint16Array(a.length+a.length%2)
        padded.set(a)
        a=padded
      }
      if(item&&(offset||prepare)){
        device.queue.writeBuffer(item.buffer,offset*width,a)
        item.version=index.version
        item.pending=prepare&&offset+a.length<index.count?offset+a.length:0
      }else if(!item&&index.version===0&&a.byteLength<=16384){
        item=packPart(index,a,a.BYTES_PER_ELEMENT===4?'uint32':'uint16')
      }else{
        item={buffer:store(item?.buffer,a,GPUBufferUsage.INDEX),format:a.BYTES_PER_ELEMENT===4?'uint32':'uint16',version:index.version}
        resident.set(index,item)
      }
      index.clearUpdateRanges()
    }
    return item
  }
  const signs=new Map(),canvas=document.createElement('canvas')
  const vacant=[]
  function releaseSign({target}){
    const entry=signs.get(target)
    if(entry)vacant.push(entry.slot)
    signs.delete(target)
    target.removeEventListener('dispose',releaseSign)
  }
  canvas.width=512;canvas.height=64
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  function sign(mesh,prepare=false){
    const map=mesh.material.map
    let entry=signs.get(map)
    if(!entry){
      let slot=vacant.pop()
      if(slot===undefined&&signs.size>=32&&signs.size%32===0){
        for(const [key,item] of signs){
          if(prepare&&frame-item.near<90||frame-item.last<=(signs.size===512?0:90))continue
          slot=item.slot
          signs.delete(key)
          key.removeEventListener('dispose',releaseSign)
          break
        }
        // Speculation must not grow the atlas or evict a recent sign.
        if(slot===undefined&&(signs.size===512||prepare))return 0
      }
      slot??=signs.size
      ctx.drawImage(mesh.onBeforeRender(),0,0,512,64)
      device.queue.writeTexture({texture:labelSheet(slot),origin:[slot%8*512,(slot>>3)*64]},
        ctx.getImageData(0,0,512,64).data,{bytesPerRow:2048},[512,64])
      entry={slot,near:frame}
      signs.set(map,entry)
      map.addEventListener('dispose',releaseSign)
    }
    entry.last=frame
    return 64+entry.slot
  }
  const matrix=new T.Matrix4(),identity=new T.Matrix4(),frustum=new T.Frustum(),projection=new T.Matrix4()
  const opaque=[],transparent=[],moving=[],ground=[]
  // A single packet can be used by colour, actor motion and the map.
  // Recycle its storage only after the last pass has encoded its draws.
  const pool=[]
  let used=0
  function packet(list){
    const draw=pool[used]??={page:null,model:null,archive:null,vehicle:null,resident:null}
    used++
    list.push(draw)
    return draw
  }
  function enqueue(list,mesh,g,start,length,count,base,map,cutoff,solid=false,emerging=false){
    const draw=packet(list)
    draw.vertices=solid?depthShape(g):shape(g)
    draw.index=g.index&&elements(g)
    draw.start=start;draw.length=length;draw.count=count;draw.base=base
    draw.side=mesh.material.side;draw.distance=list===opaque?0:depthOf(mesh)
    draw.map=map;draw.cutoff=cutoff;draw.solid=solid;draw.emerging=emerging
    draw.stand=draw.water=draw.packedGround=false
    draw.orbitBase=undefined
    return draw
  }
  function release(){
    while(used){
      const draw=pool[--used]
      draw.page=draw.model=draw.archive=draw.vehicle=draw.resident=null
      draw.map=draw.vertices=draw.index=null
    }
    opaque.length=transparent.length=moving.length=ground.length=0
  }
  let instances=new Float32Array(instanceWords*(profile.compact?2048:32768)),instanceBuffer,instanceCount
  const motions=new Float32Array(motionWords*4096)
  // A batch is compacted anew on every visibility change. Match the
  // actor in this body / accessory mesh, never last frame's slot number.
  // A newly visible actor or a change of geometry has no correspondence.
  const poseWords=12+motionWords,prior=new Float32Array(poseWords*4096)
  const parts=new Float32Array(12*4096),tracks=new WeakMap()
  let colourFrame=0,partCount=0,track=false
  function remember(mesh,j,k,rigged,joints=1){
    let actors=tracks.get(mesh)
    if(!actors)tracks.set(mesh,actors=new WeakMap())
    const actor=mesh.motionActors?.[j]??mesh
    const dst=rigged?prior:parts,start=rigged?people*poseWords:partCount*12
    let row=actors.get(actor)
    if(!row){
      row=new Float32Array(rigged?poseWords*joints:12)
      actors.set(actor,row)
    }
    if(row.frame===colourFrame-1)dst.set(row,start)
    else dst.fill(0,start,start+12)
    row.frame=colourFrame
    for(let i=0;i<12;i++)row[i]=instances[k+i]
    if(rigged)for(let b=0;b<joints;b++){
      const offset=(people+b)*motionWords
      for(let i=0;i<(joints===1?motionWords:12);i++)row[b*poseWords+12+i]=motions[offset+i]
    }
  }
  let people,rig,shadow,view
  // The archive and stream selector already use affine columns. Avoid
  // round-tripping these through Matrix4 for every selected fitting.
  // Six flag bits precede the optional signed fixture code. Reserve
  // zero for unlit glass, including a dark pane in an occupied batch.
  function fixtureBits(value,a,k,kind){
    if(kind===6&&value>1){
      // WindowGlass shares the existing grid channel. Reserve 5 bits for
      // lights and 6 for rows. All 24 bits stay exact in the vertex buffer.
      const chamber=Math.floor(value*.5)
      const grid=a[k+15]
      a[k+15]=-2048*chamber-64*Math.floor(grid/256)-grid%256
      value-=2*chamber
    }
    return value?(Math.round((value+3)*1024)+1)*64:0
  }
  function affine(a,k,src,c,first,end,e,scale,kind,flags,alpha,finishes,radii,paneGrid,fixture){
    for(let j=first,q=first*12;j<end;j++,k+=20,q+=12){
      for(let l=0,i=q;l<12;l+=4,i+=3){
        const x=src[i],y=src[i+1],z=src[i+2]
        a[k+l]=x*e[0]+y*e[4]+z*e[8]
        a[k+l+1]=x*e[1]+y*e[5]+z*e[9]
        a[k+l+2]=x*e[2]+y*e[6]+z*e[10]
      }
      const x=src[q+9],y=src[q+10],z=src[q+11]
      a[k+3]=x*e[0]+y*e[4]+z*e[8]+e[12]
      a[k+7]=x*e[1]+y*e[5]+z*e[9]+e[13]
      a[k+11]=x*e[2]+y*e[6]+z*e[10]+e[14]
      a[k+12]=c[3*j]*scale;a[k+13]=c[3*j+1]*scale;a[k+14]=c[3*j+2]*scale
      a[k+15]=radii?radii[j*2]:paneGrid?paneGrid[j*2]*256+paneGrid[j*2+1]*2:finishes?.[j]&63
      a[k+16]=kind;a[k+17]=flags+fixtureBits(fixture?.[j],a,k,kind);a[k+18]=alpha;a[k+19]=radii?-radii[j*2+1]:0
    }
  }
  let ids=new Uint32Array(32768),idBuffer,idCount
  function appendIds(array,count){
    if(idCount+count>ids.length){
      const next=new Uint32Array(Math.max(ids.length*2,idCount+count))
      next.set(ids);ids=next
    }
    ids.set(array.subarray(0,count),idCount)
    idCount+=count
  }
  function depthOf(mesh){
    const e=mesh.matrixWorld.elements,m=view.matrixWorldInverse.elements
    return e[14]*m[10]+e[12]*m[2]+e[13]*m[6]
  }
  // Traffic selects whole teams and the stable yard. The camera and
  // moving shadow can each see different horses in the same batch.
  const lightVolume=new T.Frustum(),bounds=new T.Sphere()
  function inVolume(volume,mesh,i){
    if(!mesh.isInstancedMesh)return volume.intersectsObject(mesh)
    mesh.getMatrixAt(i,matrix)
    matrix.premultiply(mesh.matrixWorld)
    if(mesh.horsePose){
      // The harness is in rear axle coordinates. Enclose the full stride,
      // including a lowered head and the swinging brush.
      bounds.center.set(2.91,1.15,0)
      bounds.radius=3.8
    }else{
      const geometry=mesh.geometry
      if(!geometry.boundingSphere)geometry.computeBoundingSphere()
      bounds.copy(geometry.boundingSphere)
    }
    return volume.intersectsSphere(bounds.applyMatrix4(matrix))
  }
  // Keep the original instance and pose slots for the other passes.
  function submitRange(pass,draw,volume){
    let start=0,end=draw.count
    if(volume&&draw.vehicle){
      while(start<end&&!inVolume(volume,draw.vehicle,start))start++
      if(start===end)return
      while(end>start+1&&!inVolume(volume,draw.vehicle,end-1))end--
    }
    if(draw.index)pass.drawIndexed(draw.length,end-start,draw.start,0,draw.base+start)
    else pass.draw(draw.length,end-start,draw.start,draw.base+start)
  }
  // Reuse the upload interval instead of capturing each mesh's draw
  // count and range in a closure during traversal.
  const dirty={first:0,end:0}
  function changed(attr,prior,count){
    if(!attr||attr.version===prior)return
    if(attr.version!==prior+1||!attr.updateRanges.length){
      dirty.first=0;dirty.end=count
      return
    }
    for(const range of attr.updateRanges){
      dirty.first=Math.min(dirty.first,Math.floor(range.start/attr.itemSize))
      dirty.end=Math.max(dirty.end,Math.min(count,Math.ceil((range.start+range.count)/attr.itemSize)))
    }
  }
  function add(mesh){
    if(mesh.isLOD&&mesh.autoUpdate)mesh.update(view)
    if(!mesh.isMesh||!mesh.layers.test(view.layers)||mesh.name==='Sky')return
    const g=mesh.geometry,m=mesh.material
    if(!m.visible||!m.colorWrite||m.opacity===0||shadow&&!mesh.castShadow)return
    const count=mesh.isInstancedMesh?mesh.count:g.isInstancedBufferGeometry?g.instanceCount:1
    if(!count||!Number.isFinite(count)||!g.drawRange.count)return
    const {position}=g.attributes
    if(!position?.count)return
    if(shadow&&mesh.casterBounds){
      if(!frustum.intersectsSphere(mesh.casterBounds))return
    }else if(mesh.frustumCulled&&!frustum.intersectsObject(mesh))return
    const start=g.drawRange.start
    const length=Math.min(g.drawRange.count,(g.index??position).count-start)
    const water=m.isShaderMaterial&&m.uniforms.clock&&m.uniforms.terrain
    if(length<3||m.isShaderMaterial&&!water&&!m.defines?.GROUND)return
    if(shadow){
      let root=mesh
      while(root&&!root.userData.assets)root=root.parent
      if(root)shadow.add(root,mesh.casterBounds)
    }
    let coverage=1
    if(!shadow&&mesh.arrival!==undefined){
      coverage=Math.min(1,(now-mesh.arrival)/220)
      if(coverage===1)delete mesh.arrival
    }
    if(!shadow&&mesh.reliefBounds){
      const range=mesh.userData.maxRange
      const remaining=range-mesh.reliefBounds.distanceToPoint(view.position)*mesh.reliefScale
      if(remaining<=0)return
      coverage=Math.min(coverage,remaining/Math.min(12,range*.06))
    }
    const {recordId,plantRange}=g.attributes
    const emerging=coverage<1||!!plantRange
    if(recordId){
      const group=pageGroup(mesh)
      const draw=enqueue(opaque,mesh,g,start,!shadow&&length===36?18:length,count,idCount)
      draw.page=group
      if(!shadow&&mesh.orbit?.sources.length)return orbit.add(draw,mesh.orbit)
      appendIds(recordId.array,count)
      recordId.clearUpdateRanges()
      return
    }
    const {tileOrigin,sectionOffset,cycle,radii,paneGrid,fixture,stroke}=g.attributes
    const d=m.defines??{},t=m.color
    let kind=(m.surface??=surfaceCodes(d)).webgpu
    if(water)kind=14
    else if(stroke)kind=19
    else if(mesh.horsePose||mesh.isSkinnedMesh&&d.ACTOR)kind=20
    else if(g.userData.coat||mesh.userData.animal)kind=17
    else if(d.AUDITORIUM||d.CROWD||d.ACTOR||mesh.userData.walkers||mesh.userData.dray)kind=11
    if(d.GROUND||mesh.userData.groundLevels||tileOrigin)kind=9
    if(m.map&&m.map===setts())kind=8
    if(mesh.railBody?.active)kind=23+mesh.railBody.slot
    if(mesh.railGlobe)kind=28
    if(mesh.railSteam)kind=29
    if(!shadow&&mesh.userData.lazyTexture){
      if(mesh.userData.lazyTexture[0]==='sign')kind=sign(mesh)
      // The native pass bypasses Three's draw callback. Start paintings
      // and draw book presses only after the mesh enters the camera.
      else if(!m.map.image&&!maps.has(m.map))mesh.onBeforeRender()
    }
    const image=m.map?.image
    const map=(!shadow||m.alphaTest>0)&&kind!==8&&(kind<=17||kind===20||kind>=23&&kind<=29)&&g.attributes.uv&&m.map&&
      (image&&(image.getContext||image.naturalWidth||image.data?.length===4*image.width*image.height)||maps.has(m.map))?m.map:null
    const cutoff=map&&m.alphaTest
    const solid=shadow&&!cutoff&&!sectionOffset
    if(map)kind+=32
    const level=water||mesh.userData.level||d.LEVEL||mesh.poseAtlas?1:0
    const colour=mesh.instanceColor
    const matrixWorld=mesh.matrixWorld
    const paired=!shadow&&d.BOX&&d.LEVEL&&!d.PROFILE&&mesh.userData.rigidBox&&!mesh.userData.dray&&length===36
    const flags=level+(sectionOffset?2:0)+(radii?4:0)+(g.attributes.color?.itemSize===4?8:0)+(paired?16:0)
    if(mesh.stands){
      const list=m.transparent?transparent:opaque
      const draw=enqueue(list,mesh,g,start,length,count,idCount,map,cutoff)
      draw.stand=true
      draw.page=standGroup(mesh,kind,flags)
      appendIds(mesh.slots,count)
      return
    }
    // Immutable districts keep their compiler layout across both light
    // projections, arbitrary view rotations and changes of LOD prefix.
    const poses=mesh.instanceMatrix
    if(!water&&mesh.archivePoses&&t&&!radii&&!cycle&&!tileOrigin&&!mesh.bindInstances&&
       count<=65536&&poses.version===0&&!colour?.version&&(shadow||!mesh.finishes)){
      const slot=archive.bind(mesh,kind,flags,coverage)
      const list=!shadow&&m.transparent?transparent:opaque
      const draw=enqueue(list,mesh,g,start,paired?18:length,count,slot.index*65536,map,cutoff,solid,emerging)
      draw.archive=slot.group
      return
    }
    if(shadow&&!cutoff&&poses?.itemSize===12&&!sectionOffset&&!radii){
      appendShadow(mesh,count,start,length)
      return
    }
    // Moving fittings and merged tree streams publish aligned attribute
    // ranges. Preserve resident prefixes on LOD changes. If more than one
    // version elapsed, the producer may have replaced the pending ranges.
    const stream=!shadow&&!cycle&&!mesh.motionActors&&t&&count>=32&&poses
    const previous=stream&&resident.get(mesh)
    const base=stream?0:instanceCount
    let first=0,end=count,vertexBuffer=previous?.buffer
    if(previous&&stream===previous.stream&&flags===previous.flags&&
       matrixWorld.equals(previous.world)&&previous.material===m&&kind===previous.kind&&
       previous.coverage===coverage&&previous.opacity===m.opacity&&previous.colour===colour&&previous.tint.equals(t)&&
       previous.radii===radii&&previous.fixture===fixture&&vertexBuffer.size>=count*instanceWords*4){
      dirty.first=Math.min(count,previous.count)
      dirty.end=count>dirty.first?count:0
      changed(stream,previous.version,count)
      changed(colour,previous.paintVersion,count)
      changed(radii,previous.radiiVersion,count)
      changed(fixture,previous.fixtureVersion,count)
      first=dirty.first;end=dirty.end
    }
    const offset=instanceCount*instanceWords
    if(!stream)instanceCount+=count
    if(mesh.poseAtlas&&cycle){
      rig=mesh.poseAtlas
      motions.set(cycle.data.array.subarray(0,count*motionWords),people*motionWords)
    }
    // Road horses carry one affine palette per instance. Towpath and
    // mill teams supply the same transforms through a Three skeleton.
    const horse=kind===20||kind===52
    const bones=horse?(mesh.horsePose?mesh.horsePose.width/3:mesh.skeleton.bones.length):0
    if(end>first){
      const size=(end-first)*instanceWords
      if(offset+size>instances.length){
        const larger=new Float32Array(Math.max(2*instances.length,offset+size))
        larger.set(instances)
        instances=larger
      }
      const a=instances
      // Road setts and plant batches already carry world-space matrices.
      // Pack their columns directly instead of multiplying by identity.
      const worldPoses=poses?.itemSize===16&&!tileOrigin&&matrixWorld.equals(identity)?poses.array:null
      if(mesh.instanceMatrix?.itemSize===12&&colour&&t?.r===1&&t.g===1&&t.b===1){
        affine(a,offset,poses.array,colour.array,first,end,matrixWorld.elements,
          colour.normalized?1/255:1,kind,flags,m.transparent?m.opacity:coverage,mesh.finishes,radii?.array,paneGrid?.array,fixture?.array)
      }else for(let j=first,k=offset;j<end;j++,k+=instanceWords){
        if(worldPoses){
          const q=16*j
          for(let l=0;l<12;l+=4){
            a[k+l]=worldPoses[q+l];a[k+l+1]=worldPoses[q+l+1];a[k+l+2]=worldPoses[q+l+2]
            a[k+l+3]=worldPoses[q+12+(l>>2)]
          }
        }else{
          let e=matrixWorld.elements
          if(tileOrigin){
            const [west,north,step]=extent
            e=matrix.makeScale(step,1,step).setPosition(west+tileOrigin.getX(j)*step,0,north+tileOrigin.getY(j)*step).elements
          }else if(mesh.isInstancedMesh){
            mesh.getMatrixAt(j,matrix)
            e=matrix.premultiply(matrixWorld).elements
          }
          for(let l=0;l<12;l+=4){
            a[k+l]=e[l];a[k+l+1]=e[l+1];a[k+l+2]=e[l+2];a[k+l+3]=e[12+(l>>2)]
          }
        }
        a[k+12]=(t?.r??1)*(colour?colour.getX(j):1)
        a[k+13]=(t?.g??1)*(colour?colour.getY(j):1)
        a[k+14]=(t?.b??1)*(colour?colour.getZ(j):1)
        // Each flock carries its palette on the mesh. The three instance
        // channels drive shoulder, wrist and tuck in both render passes.
        if(stroke){
          a[k+12]=stroke.getX(j);a[k+13]=stroke.getY(j);a[k+14]=stroke.getZ(j)
        }
        a[k+15]=radii?radii.getX(j):paneGrid?paneGrid.getX(j)*256+paneGrid.getY(j)*2:
          mesh.finishes?.[j]&63
        a[k+16]=kind
        a[k+17]=tileOrigin?32:flags+fixtureBits(fixture?.array[j],a,k,kind)
        a[k+18]=m.transparent?m.opacity:coverage
        // Ground flora uses the finish and coverage slots for the two
        // view limits. These update with the instance transforms.
        if(plantRange){
          a[k+15]=-plantRange.getX(j)
          a[k+18]=-plantRange.getY(j)
        }
        if(mesh.poseAtlas&&cycle){
          if(track)remember(mesh,j,k,true)
          a[k+19]=++people
        }else if(horse){
          a[k+19]=people+1
          for(let b=0;b<bones;b++){
            const dst=(people+b)*motionWords
            if(mesh.horsePose){
              const src=(j*bones+b)*12
              for(let i=0;i<12;i++)motions[dst+i]=mesh.horsePose.rows[src+i]
            }else{
              const e=mesh.skeleton.bones[b].matrix.elements
              for(let i=0;i<3;i++){
                motions[dst+4*i]=e[i];motions[dst+4*i+1]=e[i+4]
                motions[dst+4*i+2]=e[i+8];motions[dst+4*i+3]=e[i+12]
              }
            }
          }
          if(track)remember(mesh,j,k,true,bones)
          people+=bones
        }else if(track&&mesh.motionActors&&partCount*12<parts.length){
          remember(mesh,j,k,false)
          a[k+19]=-(++partCount)
        }else a[k+19]=radii?-radii.getY(j):0
      }
      if(stream){
        if(vertexBuffer&&vertexBuffer.size>=count*instanceWords*4){
          device.queue.writeBuffer(vertexBuffer,first*instanceWords*4,a,offset,size)
        }else vertexBuffer=store(vertexBuffer,a.subarray(offset,offset+size),GPUBufferUsage.VERTEX)
      }
    }
    if(stream){
      let item=previous
      if(!item){
        item={world:new T.Matrix4(),tint:new T.Color()}
        mesh.addEventListener('dispose',retireMesh)
      }
      if(item.buffer!==vertexBuffer){
        item.buffer=vertexBuffer
        resident.set(mesh,item)
      }
      item.world.copy(matrixWorld)
      item.tint.copy(t)
      item.stream=stream;item.version=stream.version;item.count=count;item.flags=flags
      item.coverage=coverage;item.material=m;item.kind=kind
      item.colour=colour;item.paintVersion=colour?.version;item.opacity=m.opacity
      item.radii=radii;item.radiiVersion=radii?.version
      item.fixture=fixture;item.fixtureVersion=fixture?.version
      stream.clearUpdateRanges()
      colour?.clearUpdateRanges()
      radii?.clearUpdateRanges()
      fixture?.clearUpdateRanges()
      paneGrid?.clearUpdateRanges()
    }
    const target=!shadow&&m.transparent?transparent:opaque
    if(g.reliefCut){
      const {levels,spans,size}=g.reliefCut
      for(let i=0;i<size;i+=3){
        const level=levels[spans[i]],first=spans[i+1]
        const draw=enqueue(target,mesh,level,first,spans[i+2]-first,count,base,map,0,false,emerging)
        draw.resident=vertexBuffer
        draw.distance=0
      }
      return
    }
    const draw=enqueue(target,mesh,g,start,paired?18:length,count,base,map,cutoff,solid,emerging)
    draw.water=!shadow&&!!water
    draw.packedGround=!!g.attributes.groundXZ
    draw.resident=vertexBuffer
    const road=g.userData.roadLevel
    if(road?.mask){
      // Use identical runs for the street and the survey overlay.
      const {mask,rows}=road
      let run=draw
      for(let i=0;i<16;){
        if(!(mask&(1<<i))){i++;continue}
        const first=rows[i++]
        while(mask&(1<<i))i++
        if(!run)run=Object.assign(packet(target),draw)
        run.start=first;run.length=rows[i]-first
        ground.push(run)
        run=null
      }
      return
    }
    if(!shadow&&kind===9)ground.push(draw)
    if(!shadow&&(mesh.userData.walkers||mesh.userData.animal||mesh.userData.dray||
      mesh.userData.motor||mesh.railBody?.active)){
      if(mesh.userData.motor||d.SADDLERY&&mesh.isInstancedMesh)draw.vehicle=mesh
      moving.push(draw)
    }
  }
  return {
    hasSign(map){
      const entry=signs.get(map)
      if(entry)entry.near=frame
      return !!entry
    },
    prepareSign(mesh){return sign(mesh,true)},
    prepareGround(g){
      const {position,groundXZ}=g.attributes
      if(!groundXZ||!g.userData.roadLevel)return true
      const item=resident.get(position)
      if(!item||item.pending){
        shape(g,true)
        return false
      }
      return !elements(g,true).pending
    },
    release,
    cull(encoder,pixel){orbit.encode(encoder,frustum,view,pixel)},
    collect(scene,camera,casters,temporal=false,region){
      orbit.reset()
      frame++
      if(!casters)colourFrame++
      track=temporal
      now=performance.now()
      view=camera;shadow=casters;people=partCount=idCount=rawCount=instanceCount=0
      if(region)frustum.copy(region)
      else frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
      packCuts=casters&&profile.compact&&resident.crowded
      scene.traverseVisible(add)
      flushParts()
      if(packCuts){
        flushCuts()
        packCuts=false
      }
      archive.flush()
      if(!casters)resident.advance()
      if(rawCount)rawBuffer=store(rawBuffer,raw.subarray(0,rawCount*12),GPUBufferUsage.VERTEX)
      if(idCount)idBuffer=store(idBuffer,ids.subarray(0,idCount),GPUBufferUsage.VERTEX)
      if(instanceCount)instanceBuffer=store(instanceBuffer,instances.subarray(0,instanceCount*instanceWords),GPUBufferUsage.VERTEX)
      if(people)device.queue.writeBuffer(this.motionBuffer,0,motions,0,people*motionWords)
      if(people&&track)device.queue.writeBuffer(this.priorBuffer,0,prior,0,people*poseWords)
      if(partCount)device.queue.writeBuffer(this.priorBuffer,prior.byteLength,parts,0,partCount*12)
      transparent.sort((a,b)=>a.distance-b.distance)
      return rig
    },
    motionBuffer:device.createBuffer({size:motions.byteLength,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),
    priorBuffer:device.createBuffer({size:prior.byteLength+parts.byteLength,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),
    get moving(){return moving.length>0},
    // Reuse the collected poses without a second traversal for actors.
    submitMoving(pass,pipe,group,light){
      if(light)lightVolume.setFromProjectionMatrix(projection.multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse))
      this.submitInstances(pass,pipe,group,moving,light)
    },
    submitGround(pass,pipe,group,sheets,terrain){
      pass.setBindGroup(1,sheets)
      this.submitInstances(pass,pipe,group,ground,null,terrain)
    },
    submitInstances(pass,pipe,group,draws,light,terrain){
      let current
      pass.setBindGroup(0,group)
      for(const draw of draws){
        const next=draw.packedGround?terrain:pipe
        if(next!==current){pass.setPipeline(next);current=next}
        pass.setVertexBuffer(0,draw.vertices.buffer??draw.vertices,draw.vertices.offset??0,draw.vertices.size)
        pass.setVertexBuffer(1,draw.resident??instanceBuffer)
        if(draw.index)pass.setIndexBuffer(draw.index.buffer,draw.index.format,draw.index.offset??0,draw.index.size)
        submitRange(pass,draw,light&&lightVolume)
      }
    },
    submit(pass,pipelines,group,recordPipeline,archivePipelines,leaves,stands,arrival,river,reflection,waterGroup,sky){
      pass.setBindGroup(0,group)
      let current,bound,vertices,index,detail,paint=group
      for(const list of [opaque,transparent]){
        if(list===transparent&&sky){
          sky()
          pass.setBindGroup(0,group)
          current=bound=vertices=index=detail=null
          paint=group
        }
        for(const draw of list){
          const next=draw.water?waterGroup:draw.map?paintGroup(draw.map,draw.cutoff,shadow):group
          if(next!==paint){pass.setBindGroup(0,next);paint=next}
          const side=list===transparent?3:draw.side
          const pipe=draw.cutoff?leaves[draw.stand?2:draw.archive?1:0]:
            shadow?draw.model?recordPipeline:(draw.archive?archivePipelines:pipelines)[Number(draw.solid)]:
            draw.packedGround?pipelines.ground:draw.water?river:draw.emerging?arrival[draw.archive?1:0]:draw.stand?stands[side]:draw.archive?archivePipelines[side]:draw.page?recordPipeline:pipelines[side]
          if(pipe!==current){pass.setPipeline(pipe);current=pipe}
          const binding=draw.water?reflection:draw.archive??draw.page??draw.model
          if(binding&&binding!==detail){pass.setBindGroup(1,binding);detail=binding}
          // Adjacent cuts often use different ranges of one resident shape.
          // The index entry carries both the buffer and its element format.
          if(draw.vertices!==vertices){
            vertices=draw.vertices
            pass.setVertexBuffer(0,vertices.buffer??vertices,vertices.offset??0,vertices.size)
          }
          if(draw.index&&draw.index!==index){
            index=draw.index
            pass.setIndexBuffer(index.buffer,index.format,index.offset??0,index.size)
          }
          if(draw.orbitBase!==undefined){
            orbit.draw(pass,draw)
            bound=null
            continue
          }
          const buffer=draw.model?rawBuffer:draw.page?idBuffer:draw.resident??instanceBuffer
          if(!draw.archive&&bound!==buffer){pass.setVertexBuffer(1,buffer);bound=buffer}
          // Temporal samples can fall just outside the unjittered planes.
          submitRange(pass,draw,!track&&draw.vehicle?.isInstancedMesh&&frustum)
        }
      }
    }
  }
}
