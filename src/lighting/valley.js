import * as T from 'three'

// At flight height a large part of the valley is visible at once. The
// outermost terrain level references only the seams and a sparse interior
// grid. Copy just those vertices into a shared page and stream the visible
// index ranges. Finer levels and survey picking keep the original tiles.
export function valleyDraws(tiles){
  const shapes=new Map(),resident=new Set(),ranges=new Map()
  function layout(index,start){
    let shape=shapes.get(index)
    if(!shape){
      const vertices=[],offsets=new Map()
      const order=index.array.slice(start)
      for(let i=0;i<order.length;i++){
        const v=order[i]
        if(!offsets.has(v)){
          offsets.set(v,vertices.length)
          vertices.push(v)
        }
        order[i]=offsets.get(v)
      }
      shape={vertices,order}
      shapes.set(index,shape)
    }
    return shape
  }
  let page
  for(const {mesh,levels} of tiles){
    const level=levels.at(-1)
    const shape=layout(mesh.geometry.index,level.start)
    const sparse=layout(mesh.userData.horizonIndex,0)
    if(page?.first.parent!==mesh.parent||page.size+shape.vertices.length>65535){
      page={first:mesh,size:0,capacity:0,count:0}
    }
    const tile={page,mesh,full:shape,sparse,base:page.size,start:level.start}
    ranges.set(mesh,tile)
    page.size+=shape.vertices.length
    page.capacity+=level.count
  }
  function allocate(page){
    const geometry=new T.BufferGeometry()
    const y=new T.BufferAttribute(new Int16Array(page.size),1)
    const xz=new T.BufferAttribute(new Float32Array(page.size*2),2)
    const normals=new T.BufferAttribute(new Int8Array(page.size*3),3,true)
    const first=page.first
    const batch=new T.Mesh(geometry,first.material)
    batch.receiveShadow=true
    batch.frustumCulled=false
    batch.scale.copy(first.scale)
    batch.updateMatrixWorld(true)
    geometry.setAttribute('groundXZ',xz.onUpload(uploaded))
    geometry.setAttribute('position',y.onUpload(uploaded))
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
    if(revision===undefined)dirty(xz,base*2,count*2)
    dirty(y,base,count)
    dirty(normals,base*3,count*3)
  }
  function add(mesh,draws){
    const tile=ranges.get(mesh)
    const {page,base}=tile
    const {start}=mesh.geometry.drawRange
    if(start<tile.start)return false
    const sparse=mesh.parent.userData.horizonOnly
    const shape=sparse?tile.sparse:tile.full
    const count=sparse?shape.order.length:mesh.geometry.drawRange.count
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
      draws.push(batch)
    }
    const src=start-tile.start,offset=page.count
    if(tile.offset!==offset||tile.src!==src||tile.count!==count||tile.frame!==frame-1){
      for(let i=0;i<count;i++)g.index.array[offset+i]=shape.order[src+i]+base
      dirty(g.index,offset,count)
      tile.offset=offset
      tile.src=src
      tile.count=count
    }
    tile.frame=frame
    page.count+=count
    g.setDrawRange(0,page.count)
    return true
  }
  let frame=0
  function clear(){
    frame++
    // Keep pages through a turn, then release both their WebGL buffers
    // and CPU arrays. Avoid a burst of disposals after a jump.
    let expired
    for(const page of resident){
      page.count=0
      if(frame-page.last>90)expired=page
    }
    if(expired){
      resident.delete(expired)
      expired.batch.geometry.dispose()
      expired.batch=null
    }
  }
  return {add,clear}
}
