import * as T from 'three'

// At flight height a large part of the valley is visible at once. The
// outermost terrain level references only the seams and a sparse interior
// grid. Copy just those vertices into a shared page and stream the visible
// index ranges. Finer levels and survey picking keep the original tiles.
export function valleyDraws(tiles){
  const shapes=new Map(),pages=[],ranges=new Map()
  for(const {mesh,levels} of tiles){
    const {index}=mesh.geometry
    const level=levels.at(-1)
    let shape=shapes.get(index)
    if(!shape){
      const vertices=[],offsets=new Map()
      const order=index.array.slice(level.start)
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
    let page=pages.at(-1)
    if(!page||page.size+shape.vertices.length>65535){
      page={first:mesh,size:0,capacity:0,count:0}
      pages.push(page)
    }
    const tile={page,mesh,shape,base:page.size,start:level.start}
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
    geometry.setAttribute('groundXZ',xz)
    geometry.setAttribute('position',y)
    geometry.setAttribute('normal',normals)
    const index=new T.BufferAttribute(new Uint16Array(page.capacity),1).setUsage(T.DynamicDrawUsage)
    geometry.setIndex(index.onUpload(()=>index.clearUpdateRanges()))
    // All tile bounds were already checked against the camera.
    geometry.boundingSphere=new T.Sphere()
    return batch
  }
  // A page can span several kilometres. Fill each slice on its
  // first use, after the tile has acquired its own height samples.
  function fill({mesh,shape,base},batch){
    const {groundXZ:xz,position:y,normal:normals}=batch.geometry.attributes
    const {position,normal,groundXZ}=mesh.geometry.attributes
    const x=mesh.position.x/batch.scale.x,z=mesh.position.z/batch.scale.z
    let i=base
    for(const v of shape.vertices){
      xz.setXY(i,x+groundXZ.getX(v),z+groundXZ.getY(v))
      y.setX(i,position.array[v])
      normals.array[3*i]=normal.array[3*v]
      normals.array[3*i+1]=normal.array[3*v+1]
      normals.array[3*i+2]=normal.array[3*v+2]
      i++
    }
    for(const attribute of [xz,y,normals]){
      attribute.addUpdateRange(base*attribute.itemSize,shape.vertices.length*attribute.itemSize)
      attribute.needsUpdate=true
    }
  }
  function add(mesh,draws){
    const tile=ranges.get(mesh)
    const {page,base,shape}=tile
    const {start,count}=mesh.geometry.drawRange
    if(start<tile.start)return false
    const batch=page.batch??=allocate(page)
    if(tile.frame===undefined)fill(tile,batch)
    const g=batch.geometry
    if(!page.count)draws.push(batch)
    const src=start-tile.start,offset=page.count
    if(tile.offset!==offset||tile.src!==src||tile.count!==count||tile.frame!==frame-1){
      for(let i=0;i<count;i++)g.index.array[offset+i]=shape.order[src+i]+base
      g.index.addUpdateRange(offset,count)
      g.index.needsUpdate=true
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
    for(const page of pages)page.count=0
  }
  return {add,clear}
}
