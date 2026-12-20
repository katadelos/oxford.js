import * as T from 'three'
import {mobile} from './device.js'
import {disposeInstanceShape} from './scene.js'
import {groundRange} from '../landscape/terrain.js'

// Only planes which cut the parent bound can cut a child. Return -1
// outside, zero for a fully enclosed sphere, or the remaining plane bits.
export function clipSphere(view,{center,radius},mask=63){
  let edges=0
  for(let i=0;mask;i++,mask>>>=1){
    if(!(mask&1))continue
    const {normal,constant}=view.planes[i]
    const d=normal.x*center.x+normal.y*center.y+normal.z*center.z+constant
    if(d< -radius)return -1
    if(d<radius)edges|=1<<i
  }
  return edges
}

function span(first,end,bounds,sphere=bounds.getBoundingSphere(new T.Sphere())){
  return {
    first,end,sphere,low:bounds.min.y,high:bounds.max.y,block:null,stop:0,
    frame:0,offset:-1,poses:null,colours:null,fixture:null
  }
}

const matrix=new T.Matrix4(),identity=new T.Matrix4(),point=new T.Vector3()
const bounds=new T.Box3(),blockBounds=new T.Box3(),center=new T.Vector3(),half=new T.Vector3()
// Every detail band ends a block. Extend the index only as a closer
// view needs the next band, leaving unseen fittings in their packed form.
function extendRuns(mesh,parts,geometry){
  const {instanceMatrix}=mesh
  if(!geometry.boundingBox)geometry.computeBoundingBox()
  geometry.boundingBox.getCenter(center)
  geometry.boundingBox.getSize(half).multiplyScalar(.5)
  // A single profiled frame can cost more than a dozen boxes. Break at
  // gaps between frontages and keep the coarse index over eight runs.
  const profiled=geometry.type==='WindowFrame'||geometry.type==='Doorcase'||geometry.type==='DoorLeaf'
  const size=geometry.type==='ExtrudeGeometry'?4:profiled?8:48
  const minimum=profiled?1:8
  // Most shapes are centred and already in world space. Read their
  // compact affine columns directly, including the translation.
  const direct=mesh.matrixWorld.equals(identity)&&center.lengthSq()===0
  const m=direct?instanceMatrix.array:matrix.elements
  const column=direct?instanceMatrix.itemSize/4:4
  let blockStart=parts.length,first=parts.at(-1)?.end??0
  blockBounds.makeEmpty()
  for(const {count} of mesh.userData.levels){
    if(count>mesh.count)break
    while(first<count){
      bounds.makeEmpty()
      let end=first
      for(;end<Math.min(first+size,count);end++){
        const a=direct?end*instanceMatrix.itemSize:0,b=a+column,c=b+column
        if(direct)point.fromArray(m,c+column)
        else{
          mesh.getMatrixAt(end,matrix)
          matrix.premultiply(mesh.matrixWorld)
          point.copy(center).applyMatrix4(matrix)
        }
        const {x,y,z}=point
        if(end-first>=minimum&&bounds.distanceToPoint(point)>4)break
        const w=half.x*Math.abs(m[a])+half.y*Math.abs(m[b])+half.z*Math.abs(m[c])
        const h=half.x*Math.abs(m[a+1])+half.y*Math.abs(m[b+1])+half.z*Math.abs(m[c+1])
        const d=half.x*Math.abs(m[a+2])+half.y*Math.abs(m[b+2])+half.z*Math.abs(m[c+2])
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
}

// Workshop shafts use unit height and two independently scaled radii.
// Share a cylinder across tapers with the same facet count. Only its side
// normals acquire the slope, and the original caps stay horizontal.
const tapers=new WeakMap()
export function taperSides({type,parameters}){
  if(type!=='CylinderGeometry')return
  const {radiusTop,radiusBottom,radialSegments}=parameters
  if(radiusTop>0&&radiusBottom>0&&radiusTop!==radiusBottom)return radialSegments
}
export function tapered(source){
  if(tapers.has(source))return tapers.get(source)
  const material=source.clone()
  material.defines={...source.defines,TAPER:1}
  material.onBeforeCompile=shader=>{
    source.onBeforeCompile(shader)
    shader.vertexShader='attribute vec2 radii;\n'+shader.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        transformed.xz*=position.y>0.?radii.x:radii.y;
      `)
      .replace('#include <beginnormal_vertex>',`
        #include <beginnormal_vertex>
        if(normal.y==0.)objectNormal=normalize(vec3(normal.x,radii.y-radii.x,normal.z));
      `)
  }
  tapers.set(source,material)
  source.addEventListener('dispose',()=>material.dispose())
  return material
}

// A short stream for each shared material and survey frame. Only colour
// draws use these buffers. Lamp and sun passes retain all original casters.
export function visibleInstances(scene){
  const streams=new Set()
  const moving=[]
  // A travelling sun map uploads the original workshop instances as well
  // as the shared colour streams. Retire cold GPU copies and run bounds
  // gradually, keeping the survey arrays for the return trip.
  const visited=new Set(),origin=new T.Vector3()
  let sweep,region=0
  function uploaded(){this.resident=true}
  function touch(item){
    if(item.region===region)return
    item.region=region
    visited.add(item)
  }
  function travel(eye){
    if(origin.distanceToSquared(eye)>128*128){
      origin.copy(eye)
      region++
      sweep??=visited.values()
    }
    for(let i=0;sweep&&i<96;i++){
      const {value:item,done}=sweep.next()
      if(done){sweep=null;break}
      if(item.region>=region-1)continue
      visited.delete(item)
      item.parts=item.prefix=null
      const {mesh}=item
      if(!mesh.instanceMatrix.resident)continue
      mesh.dispose()
      // Fresh attribute identities make Three rebind the new buffers
      // even if the old shape is still the last one in a vertex array.
      const {array,itemSize}=mesh.instanceMatrix
      mesh.instanceMatrix=new T.InstancedBufferAttribute(array,itemSize).onUpload(uploaded)
      mesh.instanceColor=new T.InstancedBufferAttribute(mesh.instanceColor.array,3,mesh.instanceColor.normalized)
    }
  }
  // Materials, survey frames and fixture attributes are final by this point.
  // Size buffers from their own group, especially the many sparse road shapes.
  const groups=new Map()
  function register(mesh,geometry=mesh.geometry){
    // Fixture geometry wraps the same vertices with a separate attribute.
    const shape=geometry.attributes.position.id
    for(let p=mesh.parent;p;p=p.parent)if(p.isLOD)return
    mesh.instanceMatrix.onUpload(uploaded)
    const sides=taperSides(geometry)
    const transform=mesh.matrixWorld.equals(identity)?'':mesh.matrixWorld.elements.join(',')
    const key=mesh.material.id+':'+mesh.instanceMatrix.itemSize+':'+(sides?'shaft'+sides:shape)+':'+transform
    let group=groups.get(key)
    if(!group){
      group={key,count:0,batches:0,slots:[],sides}
      groups.set(key,group)
    }
    group.count+=mesh.count
    group.batches++
    return group
  }
  function remove(item,group=item.stream){
    visited.delete(item)
    group.count-=item.mesh.instanceMatrix.count
    if(--group.batches)return
    groups.delete(group.key)
    for(const stream of group.slots){
      if(!stream)continue
      streams.delete(stream)
      const {mesh,shape}=stream
      mesh.removeFromParent()
      mesh.dispose()
      if(group.sides)shape.dispose()
      else disposeInstanceShape(shape)
    }
  }
  let frame=0
  function allocate(source,sides,n,geometry){
    const shape=sides?new T.CylinderGeometry(1,1,1,sides):new T.BufferGeometry()
    let material=source.material
    if(sides){
      shape.setAttribute('radii',new T.InstancedBufferAttribute(new Float32Array(2*n),2))
      material=tapered(material)
    }else{
      shape.setIndex(geometry.index)
      for(const [name,attr] of Object.entries(geometry.attributes)){
        shape.setAttribute(name,name==='fixture'?new T.InstancedBufferAttribute(new Float32Array(n),1):attr)
      }
    }
    // Use the source workshop's matrix layout so runs copy directly.
    const mesh=new source.constructor(shape,material,n)
    mesh.count=0
    const tint=source.instanceColor
    mesh.instanceColor=new T.InstancedBufferAttribute(new tint.array.constructor(3*n),3,tint.normalized)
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
    if(sides)buffers.push(shape.attributes.radii)
    for(const attr of buffers)attr.setUsage(T.DynamicDrawUsage)
    return {mesh,shape,buffers,dirty:n,end:0}
  }
  function find(item,group){
    const source=item.mesh
    const {slots,count,batches,sides}=group
    if(batches<3)return null
    const {x,z}=item.sphere.center
    // Split dense streets across a few buffers. A single shop entering
    // the view should not force the entire city centre to be re-uploaded.
    let tile=count<16384?0:(Math.floor(x/80)+Math.floor(z/80))&3
    // High can reveal over 100,000 fittings in a turn. Grow in pages
    // only as the visible streets fill them, retaining the phone budget.
    const capacity=Math.min(count,source.geometry.attributes.fixture?16384:4096)
    if(source.count>capacity)return
    for(;;tile+=4){
      let stream=slots[tile]
      if(!stream){
        stream=allocate(source,sides,capacity,group===item.stream?item.shape:source.geometry)
        slots[tile]=stream
        streams.add(stream)
      }
      if(source.count<=stream.mesh.instanceMatrix.count-stream.mesh.count)return stream
      if(mobile)return
    }
  }
  function append(stream,source,part){
    const {mesh}=stream
    const {first,end}=part
    const dst=mesh.count
    mesh.count+=end-first
    // A run can retain its old slots even beyond a local change.
    const same=part.frame===frame-1&&part.offset===dst&&part.buffer===mesh
    part.frame=frame
    if(same)return
    part.buffer=mesh
    part.offset=dst
    stream.dirty=Math.min(stream.dirty,dst)
    stream.end=mesh.count
    // Keep views of the static source arrays. Sliding the visible window
    // shouldn't allocate a new typed array for every copied range.
    const stride=mesh.instanceMatrix.itemSize
    if(!part.poses){
      part.poses=source.instanceMatrix.array.subarray(first*stride,end*stride)
      part.colours=source.instanceColor.array.subarray(first*3,end*3)
      part.fixture=source.geometry.attributes.fixture?.array.subarray(first,end)
    }
    mesh.instanceMatrix.array.set(part.poses,dst*stride)
    mesh.instanceColor.array.set(part.colours,dst*3)
    if(part.fixture)mesh.geometry.attributes.fixture.array.set(part.fixture,dst)
    const radii=mesh.geometry.attributes.radii
    if(radii){
      const {radiusTop,radiusBottom}=source.geometry.parameters
      for(let i=dst;i<mesh.count;i++)radii.setXY(i,radiusTop,radiusBottom)
    }
  }
  function add(item,view,walls,eye){
    const source=item.mesh
    const distant=item.farStream&&source.geometry!==item.shape
    const stream=find(item,distant?item.farStream:item.stream)
    if(!stream)return
    source.visible=false
    // One draw for each frame style. Keep the full section if any part
    // of the visible row is close enough for the bevels to resolve.
    if(item.shape.type==='WindowFrame'){
      if(source.geometry===item.shape)stream.mesh.geometry=stream.shape
      else if(!stream.mesh.count)stream.mesh.geometry=source.geometry
    }
    // Moving hinges keep one contiguous range for direct updates. The
    // shared distant silhouette needs no runs of detailed geometry.
    if(source.bindInstances){
      source.bindInstances(stream.mesh,stream.mesh.count)
      moving.push(source)
    }
    if(source.bindInstances||distant||!item.edges&&!walls){
      if(item.prefix?.end!==source.count)item.prefix={first:0,end:source.count,frame:0,offset:-1}
      append(stream,source,item.prefix)
      return
    }
    const parts=item.parts??=[]
    if(!parts.length||parts.at(-1).end<source.count)extendRuns(source,parts,item.shape)
    let edges=item.edges,stop=0
    for(let i=0;i<parts.length;){
      if(i===stop)edges=item.edges
      const part=parts[i++]
      const {first,sphere,low,high}=part
      if(first>=source.count)break
      const block=part.block
      if(block){
        stop=block.stop
        edges=clipSphere(view,block.sphere,item.edges)
        if(edges<0||walls&&walls.hidden(eye,block.sphere,block.low,block.high)){
          i=block.stop
          continue
        }
        if(!edges&&!walls){
          append(stream,source,block)
          i=block.stop
          continue
        }
      }
      if(edges&&clipSphere(view,sphere,edges)<0||walls&&walls.hidden(eye,sphere,low,high))continue
      append(stream,source,part)
    }
  }
  function clear(casting){
    for(const source of moving)source.bindInstances(null,0)
    moving.length=0
    // Only colour passes write the streams. A sun refresh in between
    // leaves the previous offsets intact for the next colour pass.
    if(!casting)frame++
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
  return {register,remove,add,clear,finish,touch,travel}
}
