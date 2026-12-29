import * as T from 'three'
import {profile} from '../engine/profile.js'

// Draw the regular grid by instancing. Along the outer valley strips
// the sample spacing changes. Share a compact vertex buffer per block
// and resolution there, retaining the full seams between neighbours.
export function valleyDraws(){
  const shapes=new Map(),resident=new Set(),ranges=new WeakMap(),grids=new Set()
  function layout(index,level){
    const key=level??index
    let shape=shapes.get(key)
    if(!shape){
      const vertices=[],offsets=new Map()
      const order=level?index.array.slice(level.start,level.start+level.count):index.array.slice()
      for(let i=0;i<order.length;i++){
        const v=order[i]
        if(!offsets.has(v)){
          offsets.set(v,vertices.length)
          vertices.push(v)
        }
        order[i]=offsets.get(v)
      }
      shape={vertices,order}
      shapes.set(key,shape)
    }
    return shape
  }
  function prepare(group,index){
    let page
    for(const mesh of group.children){
      const {groundLevels,horizonIndex}=mesh.userData
      if(!groundLevels||mesh.userData.grid)continue
      const full=layout(mesh.userData.surveyIndex,groundLevels[index])
      const sparse=index===3&&horizonIndex?layout(horizonIndex):full
      if(!page||page.size+full.vertices.length>65535)
        page={first:mesh,size:0,capacity:0,count:0}
      if(!ranges.has(mesh))ranges.set(mesh,[])
      ranges.get(mesh)[index]={page,mesh,full,sparse,base:page.size}
      page.size+=full.vertices.length
      page.capacity+=full.order.length
    }
  }
  function allocate(page){
    const geometry=new T.BufferGeometry()
    if(profile.compact){
      geometry.setAttribute('groundXZ',new T.BufferAttribute(new Float32Array(page.size*2),2).onUpload(uploaded))
      geometry.setAttribute('position',new T.BufferAttribute(new Int16Array(page.size),1).onUpload(uploaded))
    }else geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(page.size*3),3).onUpload(uploaded))
    const normals=new T.BufferAttribute(new Int8Array(page.size*3),3,true)
    const first=page.first
    const batch=new T.Mesh(geometry,first.material)
    batch.receiveShadow=true
    batch.frustumCulled=false
    batch.scale.copy(first.scale)
    first.parent.add(batch)
    batch.updateMatrixWorld(true)
    geometry.setAttribute('normal',normals.onUpload(uploaded))
    const index=new T.BufferAttribute(new Uint16Array(page.capacity),1).setUsage(T.DynamicDrawUsage)
    geometry.setIndex(index.onUpload(uploaded))
    // All tile bounds were already checked against the camera.
    geometry.boundingSphere=new T.Sphere()
    return batch
  }
  function uploaded(){this.clearUpdateRanges()}
  // The tiles arrive in page order. A turn can shift every index after
  // the first newly visible tile. Submit the contiguous run just once.
  function dirty(attribute,start,count){
    const last=attribute.updateRanges.at(-1)
    if(last&&last.start+last.count===start)last.count+=count
    else{
      attribute.addUpdateRange(start,count)
      attribute.needsUpdate=true
    }
  }
  function fill({mesh,shape,base,revision},batch){
    const {groundXZ:xz,position:y,normal:normals}=batch.geometry.attributes
    mesh.userData.distant(shape.vertices,base,batch.geometry.attributes)
    const count=shape.vertices.length
    if(xz&&revision===undefined)dirty(xz,base*2,count*2)
    dirty(y,base*y.itemSize,count*y.itemSize)
    dirty(normals,base*3,count*3)
  }
  function activate(batch,count){
    const origins=batch.geometry.attributes.tileOrigin
    if(!batch.visible){
      grids.add(batch)
      batch.visible=true
      origins.clearUpdateRanges()
      origins.addUpdateRange(0,0)
      origins.needsUpdate=true
    }
    origins.updateRanges[0].count+=count
    return origins
  }
  // Cache the origin pairs in the same order as individual submissions.
  // On compact profiles a single block can use several boundary seam patterns.
  function block(patches,sparse){
    const key=sparse?'sparse':'full'
    let runs=patches[key]
    if(!runs){
      const groups=new Map()
      for(const {mesh} of patches){
        const {x,z,draws}=mesh.userData.grid
        const batch=draws[sparse?4:3]
        if(!groups.has(batch))groups.set(batch,[])
        groups.get(batch).push(x,z)
      }
      runs=patches[key]=Array.from(groups,([batch,xy])=>({batch,xy:new Uint16Array(xy)}))
    }
    for(const {batch,xy} of runs){
      const origins=activate(batch,xy.length)
      origins.array.set(xy,batch.geometry.instanceCount*2)
      batch.geometry.instanceCount+=xy.length/2
    }
  }
  function add(mesh,index,pass){
    const grid=mesh.userData.grid
    if(grid){
      const batch=grid.draws[pass&&index===3&&mesh.parent.userData.horizonOnly?4:index]
      activate(batch,2).setXY(batch.geometry.instanceCount++,grid.x,grid.z)
      return
    }
    if(!ranges.get(mesh)?.[index])prepare(mesh.parent,index)
    const tile=ranges.get(mesh)[index]
    const {page,base}=tile
    const shape=pass&&mesh.parent.userData.horizonOnly?tile.sparse:tile.full
    const count=shape.order.length
    if(!page.batch){
      resident.add(page)
      page.batch=allocate(page)
      page.created=frame
    }
    const batch=page.batch
    if(tile.frame<page.created||tile.shape!==shape){
      tile.shape=shape
      tile.revision=tile.offset=undefined
    }
    if(tile.revision!==mesh.userData.revision){
      fill(tile,batch)
      tile.revision=mesh.userData.revision
    }
    const g=batch.geometry
    if(!page.count){
      page.last=frame
      batch.visible=true
      pass?.include(batch)
    }
    const offset=page.count
    if(tile.offset!==offset||tile.frame!==frame-1){
      for(let i=0;i<count;i++)g.index.array[offset+i]=shape.order[i]+base
      dirty(g.index,offset,count)
      tile.offset=offset
    }
    tile.frame=frame
    page.count+=count
    g.setDrawRange(0,page.count)
  }
  let frame=0
  function clear(){
    frame++
    for(const batch of grids){
      batch.visible=false
      batch.geometry.instanceCount=0
    }
    grids.clear()
    // Keep pages through a turn, then release both their WebGL buffers
    // and CPU arrays. Avoid a burst of disposals after a jump.
    let expired
    for(const page of resident){
      page.count=0
      page.batch.visible=false
      if(frame-page.last>90)expired=page
    }
    if(expired){
      resident.delete(expired)
      expired.batch.removeFromParent()
      expired.batch.geometry.dispose()
      expired.batch=null
    }
  }
  return {add,block,clear}
}
