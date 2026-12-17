import * as T from 'three'
import {groundRange} from '../landscape/terrain.js'

function span(first,end,bounds,sphere=bounds.getBoundingSphere(new T.Sphere())){
  return {
    first,end,sphere,low:bounds.min.y,high:bounds.max.y,block:null,stop:0,
    frame:0,offset:-1,poses:null,colours:null,fixture:null
  }
}

// The workshop builds a frontage together. Keep adjacent fittings in
// small runs so a single visible sash needn't submit the entire street.
function runs(mesh){
  const matrix=new T.Matrix4(),point=new T.Vector3(),bounds=new T.Box3()
  const {geometry}=mesh
  if(!geometry.boundingBox)geometry.computeBoundingBox()
  const center=geometry.boundingBox.getCenter(new T.Vector3())
  const half=geometry.boundingBox.getSize(new T.Vector3()).multiplyScalar(.5)
  const size=geometry.type==='ExtrudeGeometry'?4:48
  const parts=[],blockBounds=new T.Box3()
  let blockStart=0,first=0
  for(const {count} of mesh.userData.levels){
    while(first<count){
      bounds.makeEmpty()
      let end=first
      for(;end<Math.min(first+size,count);end++){
        mesh.getMatrixAt(end,matrix)
        matrix.premultiply(mesh.matrixWorld)
        const m=matrix.elements
        point.copy(center).applyMatrix4(matrix)
        const {x,y,z}=point
        if(end-first>=8&&bounds.distanceToPoint(point)>4)break
        const w=half.x*Math.abs(m[0])+half.y*Math.abs(m[4])+half.z*Math.abs(m[8])
        const h=half.x*Math.abs(m[1])+half.y*Math.abs(m[5])+half.z*Math.abs(m[9])
        const d=half.x*Math.abs(m[2])+half.y*Math.abs(m[6])+half.z*Math.abs(m[10])
        bounds.expandByPoint(point.set(x-w,y-h,z-d))
        bounds.expandByPoint(point.set(x+w,y+h,z+d))
      }
      const sphere=bounds.getBoundingSphere(new T.Sphere())
      if(!mesh.userData.level){
        const [base,top]=groundRange(sphere)
        bounds.min.y+=base
        bounds.max.y+=top
        bounds.getBoundingSphere(sphere)
      }
      parts.push(span(first,end,bounds,sphere))
      // Nearby fittings usually become visible together. A coarse bound
      // lets us skip whole stretches of a street behind a wall.
      blockBounds.union(bounds)
      if(parts.length-blockStart===8||end===count){
        const start=parts[blockStart]
        if(parts.length-blockStart>=4){
          start.block=span(start.first,end,blockBounds)
          start.block.stop=parts.length
        }
        blockBounds.makeEmpty()
        blockStart=parts.length
      }
      first=end
    }
  }
  return parts
}

// A short stream for each shared material and survey frame. Only colour
// draws use these buffers. Lamp and sun passes retain all original casters.
export function visibleInstances(scene){
  const streams=[]
  // Materials, survey frames and fixture attributes are final by this point.
  // Size buffers from their own group, especially the many sparse road shapes.
  const groups=new Map()
  function register(mesh){
    const shape=mesh.userData.stream
    if(shape===undefined)return
    for(let p=mesh.parent;p;p=p.parent)if(p.isLOD)return
    const key=mesh.material.id+':'+shape
    let group=groups.get(key)
    if(!group){
      group={count:0,batches:0,slots:[]}
      groups.set(key,group)
    }
    group.count+=mesh.count
    group.batches++
    return group
  }
  let frame=0
  function allocate(source,count){
    const n=Math.min(count,source.geometry.attributes.fixture?8192:4096)
    const shape=new T.BufferGeometry()
    shape.setIndex(source.geometry.index)
    for(const [name,attr] of Object.entries(source.geometry.attributes)){
      shape.setAttribute(name,name==='fixture'?new T.InstancedBufferAttribute(new Float32Array(n),1):attr)
    }
    const mesh=new T.InstancedMesh(shape,source.material,n)
    mesh.instanceColor=new T.InstancedBufferAttribute(new Uint8Array(3*n),3,true)
    mesh.count=0
    mesh.matrixAutoUpdate=false
    mesh.matrix.copy(source.matrixWorld)
    mesh.updateMatrixWorld(true)
    mesh.frustumCulled=false
    mesh.receiveShadow=true
    mesh.onBeforeRender=source.onBeforeRender
    mesh.onAfterRender=source.onAfterRender
    scene.add(mesh)
    const buffers=[mesh.instanceMatrix,mesh.instanceColor]
    if(shape.attributes.fixture)buffers.push(shape.attributes.fixture)
    for(const attr of buffers)attr.setUsage(T.DynamicDrawUsage)
    return {mesh,buffers,dirty:n,end:0}
  }
  function find(item){
    const source=item.mesh
    const {slots,count,batches}=item.stream
    if(batches<3)return null
    const {x,z}=item.sphere.center
    // Split dense streets across a few buffers. A single shop entering
    // the view should not force the entire city centre to be re-uploaded.
    const tile=count<16384?0:(Math.floor(x/80)+Math.floor(z/80))&3
    let stream=slots[tile]
    if(!stream){
      stream=allocate(source,count)
      slots[tile]=stream
      streams.push(stream)
    }
    return source.matrixWorld.equals(stream.mesh.matrixWorld)?stream:null
  }
  function append(stream,source,part){
    const {mesh}=stream
    const {first,end}=part
    const dst=mesh.count
    mesh.count+=end-first
    // A run can retain its old slots even beyond a local change.
    const same=part.frame===frame-1&&part.offset===dst
    part.frame=frame
    if(same)return
    part.offset=dst
    stream.dirty=Math.min(stream.dirty,dst)
    stream.end=mesh.count
    // Keep views of the static source arrays. Sliding the visible window
    // shouldn't allocate a new typed array for every copied range.
    if(!part.poses){
      part.poses=source.instanceMatrix.array.subarray(first*16,end*16)
      part.colours=source.instanceColor.array.subarray(first*3,end*3)
      part.fixture=source.geometry.attributes.fixture?.array.subarray(first,end)
    }
    mesh.instanceMatrix.array.set(part.poses,dst*16)
    mesh.instanceColor.array.set(part.colours,dst*3)
    if(part.fixture)mesh.geometry.attributes.fixture.array.set(part.fixture,dst)
  }
  function add(item,view,walls,eye){
    if(item.buffer===undefined)item.buffer=find(item)
    const stream=item.buffer
    if(!stream)return
    const source=item.mesh,{mesh}=stream
    if(source.count>mesh.instanceMatrix.count-mesh.count)return
    source.visible=false
    if(item.inside&&!walls){
      if(item.prefix?.end!==source.count)item.prefix={first:0,end:source.count,frame:0,offset:-1}
      append(stream,source,item.prefix)
      return
    }
    item.parts??=runs(source)
    const parts=item.parts
    for(let i=0;i<parts.length;){
      const part=parts[i++]
      const {first,sphere,low,high}=part
      if(first>=source.count)break
      const block=part.block
      if(block){
        const {center,radius}=block.sphere
        let full=!walls,out=false
        for(let j=0;j<6;j++){
          const d=view.planes[j].distanceToPoint(center)
          if(d< -radius){out=true;break}
          if(d<radius)full=false
        }
        if(out||walls&&walls.hidden(eye,block.sphere,block.low,block.high)){
          i=block.stop
          continue
        }
        if(full){
          append(stream,source,block)
          i=block.stop
          continue
        }
      }
      if(!view.intersectsSphere(sphere)||walls&&walls.hidden(eye,sphere,low,high))continue
      append(stream,source,part)
    }
  }
  function clear(){
    frame++
    for(const stream of streams){
      stream.mesh.visible=false
      stream.mesh.count=stream.end=0
      stream.dirty=stream.mesh.instanceMatrix.count
    }
  }
  function finish(pass){
    for(const {mesh,buffers,dirty,end} of streams){
      if(!mesh.count)continue
      mesh.visible=true
      pass?.add(mesh)
      if(!end)continue
      for(const attr of buffers){
        // Three clears these after upload. Preserve pending ranges if
        // more than one visibility update precedes the next draw.
        attr.addUpdateRange(dirty*attr.itemSize,(end-dirty)*attr.itemSize)
        attr.needsUpdate=true
      }
    }
  }
  return {register,add,clear,finish}
}
