import * as T from 'three'
import {mobile} from './device.js'
import {disposeInstanceShape} from './scene.js'
import {timberGlass,windowShape} from './windowShapes.js'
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
  // Wall occlusion works in plan, testing the vertical interval separately.
  // The height of a run of windows must not widen it across an alley.
  const dx=bounds.max.x-bounds.min.x,dz=bounds.max.z-bounds.min.z
  sphere.planRadius=.5*Math.sqrt(dx*dx+dz*dz)
  return {
    first,end,sphere,low:bounds.min.y,high:bounds.max.y,block:null,stop:0,
    frame:0,offset:-1,poses:null,colours:null,fixture:null
  }
}

const matrix=new T.Matrix4(),identity=new T.Matrix4(),point=new T.Vector3()
const bounds=new T.Box3(),blockBounds=new T.Box3(),center=new T.Vector3(),half=new T.Vector3()
function profiled({type}){
  return type==='WindowFrame'||type==='WindowSill'
}
function wallFitting(shape){
  return profiled(shape)||shape.type==='WindowGlass'||shape.type==='Spandrel'||shape.type==='Doorcase'
}

// Every detail band ends a block. Extend the index only as a closer
// view needs the next band, leaving unseen fittings in their packed form.
function extendRuns(mesh,parts,geometry){
  const {instanceMatrix}=mesh
  if(!geometry.boundingBox)geometry.computeBoundingBox()
  geometry.boundingBox.getCenter(center)
  geometry.boundingBox.getSize(half).multiplyScalar(.5)
  // A single profiled frame can cost more than a dozen boxes. Break at
  // gaps between frontages and keep the coarse index over eight runs.
  // A window has an opaque backing. Co-planar runs can reject the
  // opposite elevation even when its wall is too narrow for occlusion.
  const front=wallFitting(geometry)
  const fitting=front||geometry.type==='DoorLeaf'
  // A shop window is often a whole run by itself. Don't carry the
  // other side of a narrow street through the same visibility test.
  const close=mobile&&mesh.userData.level
  const size=geometry.type==='ExtrudeGeometry'?4:fitting?8:close?16:32
  const gap=close?2:4
  // Most shapes are centred and already in world space. Read their
  // compact affine columns directly, including the translation.
  const direct=mesh.matrixWorld.equals(identity)&&center.lengthSq()===0
  const m=direct?instanceMatrix.array:matrix.elements
  const column=direct?instanceMatrix.itemSize/4:4
  let blockStart=parts.length,first=parts.at(-1)?.end??0
  blockBounds.makeEmpty()
  for(const {count,range} of mesh.userData.levels){
    if(count>mesh.count)break
    while(first<count){
      bounds.makeEmpty()
      let end=first,nx,nz,plane
      for(;end<Math.min(first+size,count);end++){
        const a=direct?end*instanceMatrix.itemSize:0,b=a+column,c=b+column
        if(direct)point.fromArray(m,c+column)
        else{
          mesh.getMatrixAt(end,matrix)
          matrix.premultiply(mesh.matrixWorld)
          point.copy(center).applyMatrix4(matrix)
        }
        const {x,y,z}=point
        // Even a pair of adjacent entries in the colour stream can be
        // on opposite sides of the street, or in separate buildings.
        if(end>first&&(x<bounds.min.x-gap||x>bounds.max.x+gap||
          y<bounds.min.y-gap||y>bounds.max.y+gap||z<bounds.min.z-gap||z>bounds.max.z+gap))break
        if(front){
          const length=Math.hypot(m[c],m[c+2])
          const dx=m[c]/length,dz=m[c+2]/length
          if(first===end){
            nx=dx;nz=dz
            plane=x*dx+z*dz
          }else{
            if(Math.abs(dx-nx)+Math.abs(dz-nz)>.0001)break
            plane=Math.min(plane,x*nx+z*nz)
          }
        }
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
      const part=span(first,end,bounds,sphere)
      part.range=range
      if(front){
        part.nx=nx;part.nz=nz
        part.plane=plane-.24
      }
      parts.push(part)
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
  const {radiusTop,radiusBottom,radialSegments,height,heightSegments,openEnded,thetaStart,thetaLength}=parameters
  if(height!==1||heightSegments!==1||openEnded||thetaStart!==0||thetaLength!==2*Math.PI)return
  // A straight shaft is the equal-radii case. Pack it alongside the
  // other turned sections instead of issuing a second draw per cell.
  if(radiusTop>0&&radiusBottom>0)return radialSegments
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

// Flat lights share one sheet, and equal sashes share two offset
// sheets. Only the pane count and the fixture intensity vary per window.
function glazingGrid(g){
  if(g.type!=='WindowGlass')return
  const {kind,width,rows}=g.userData.joinery
  return kind==='square'?kind:timberGlass(kind,width,rows)
}
const gridded=new WeakMap()
function gridMaterial(source){
  if(gridded.has(source))return gridded.get(source)
  const material=source.clone()
  material.defines={...source.defines,PANE_GRID:1}
  material.onBeforeCompile=source.onBeforeCompile
  gridded.set(source,material)
  source.addEventListener('dispose',()=>material.dispose())
  return material
}

// A short stream for each shared material and survey frame. Only colour
// draws use these buffers. Lamp and sun passes retain all original casters.
export function visibleInstances(scene,nearest){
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
    const sides=taperSides(geometry),grid=glazingGrid(geometry)
    const transform=mesh.matrixWorld.equals(identity)?'':mesh.matrixWorld.elements.join(',')
    const key=mesh.material.id+':'+mesh.instanceMatrix.itemSize+':'+(sides?'shaft'+sides:grid??shape)+':'+transform
    let group=groups.get(key)
    if(!group){
      group={key,count:0,batches:0,slots:[],sides,grid}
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
      if(group.sides||group.grid)shape.dispose()
      else disposeInstanceShape(shape)
    }
  }
  let frame=0
  function allocate(source,{sides,grid},n,geometry){
    const shape=sides?new T.CylinderGeometry(1,1,1,sides):grid?
      windowShape({kind:grid,width:1,height:1,lights:1,rows:2},'glass'):new T.BufferGeometry()
    let material=source.material
    if(sides){
      shape.setAttribute('radii',new T.InstancedBufferAttribute(new Float32Array(2*n),2))
      material=tapered(material)
    }else if(grid){
      material=gridMaterial(material)
      shape.setAttribute('paneGrid',new T.InstancedBufferAttribute(new Float32Array(n*2),2))
      if(geometry.attributes.fixture)shape.setAttribute('fixture',new T.InstancedBufferAttribute(new Float32Array(n),1))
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
    if(grid)buffers.push(shape.attributes.paneGrid)
    for(const attr of buffers)attr.setUsage(T.DynamicDrawUsage)
    return {mesh,shape,buffers,dirty:n,end:0}
  }
  function find(item,group){
    const source=item.mesh
    const {slots,count,batches}=group
    // One building can own every instance of a fitting on opposite
    // elevations. Stream those runs independently so a single visible
    // window doesn't submit the tracery on both sides of a nave.
    if(batches<3&&!(count>1&&wallFitting(item.shape)))return null
    const {x,z}=item.sphere.center
    // Split dense streets across a few buffers. A single shop entering
    // the view should not force the entire city centre to be re-uploaded.
    const split=count>=65536&&!group.grid
    let tile=split?(Math.floor(x/80)+Math.floor(z/80))&1:0
    // High can reveal over 100,000 fittings in a turn. Grow in pages
    // only as the visible streets fill them, retaining the phone budget.
    const capacity=Math.min(count,source.geometry.attributes.fixture?16384:4096)
    if(source.count>capacity)return
    // Dense frame styles get a separate page for the distant section.
    // One close sash should not promote every sash along a street.
    if(count>=64&&profiled(item.shape)&&source.geometry!==item.shape)tile+=2
    // Only allocate overflow pages as needed, within the original
    // four-page limit for large groups on touch devices.
    const limit=mobile?(split?2:count>=16384?4:1):Infinity
    for(let page=0;page<limit;page++,tile+=4){
      let stream=slots[tile]
      if(!stream){
        stream=allocate(source,group,capacity,group===item.stream?item.shape:source.geometry)
        slots[tile]=stream
        streams.add(stream)
      }
      if(source.count<=stream.mesh.instanceMatrix.count-stream.mesh.count)return stream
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
    const {radii,paneGrid}=mesh.geometry.attributes
    if(paneGrid){
      const {lights,rows}=source.geometry.userData.joinery
      for(let i=dst;i<mesh.count;i++)paneGrid.setXY(i,lights,rows*.5)
    }
    if(radii){
      const {radiusTop,radiusBottom}=source.geometry.parameters
      for(let i=dst;i<mesh.count;i++)radii.setXY(i,radiusTop,radiusBottom)
    }
  }
  function add(item,view,walls,eye,margin,scale){
    const source=item.mesh
    const alternate=item.alternateStream&&source.geometry!==item.shape
    const distant=alternate&&!item.fine
    const stream=find(item,alternate?item.alternateStream:item.stream)
    // A rare traceried head may be the only instance of its shape.
    // It still benefits from the same rejection as a shared stream.
    const facing=margin!==undefined&&wallFitting(item.shape)
    if(!stream&&!facing&&(!walls||source.bindInstances||distant||source.count===1))return
    source.visible=false
    // Sparse styles share a draw. Prefer the near section when mixed.
    if(stream&&profiled(item.shape)){
      if(source.geometry===item.shape)stream.mesh.geometry=stream.shape
      else if(!stream.mesh.count)stream.mesh.geometry=source.geometry
    }
    // Moving hinges keep one contiguous range for direct updates. The
    // shared distant silhouette needs no runs of detailed geometry.
    if(source.bindInstances){
      source.bindInstances(stream.mesh,stream.mesh.count)
      moving.push(source)
    }
    // The close-up cylinders and spheres retain the whole selected detail
    // band. Only clip runs outside the view or hidden behind a wall.
    const fine=alternate&&item.fine
    const ranged=!fine&&source.userData.levels.at(-1).range<=380
    if(source.bindInstances||distant||!item.edges&&!walls&&!facing&&!ranged){
      if(item.prefix?.end!==source.count)item.prefix={first:0,end:source.count,frame:0,offset:-1}
      append(stream,source,item.prefix)
      return
    }
    const parts=item.parts??=[]
    if(!parts.length||parts.at(-1).end<source.count)extendRuns(source,parts,item.fine||item.shape)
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
        if(!edges&&!walls&&!facing&&part.range>380){
          append(stream,source,block)
          i=block.stop
          continue
        }
      }
      // Each run belongs to one detail band. A tile touching the eye
      // can still contain small fittings several streets away.
      if(!fine&&part.range<=380){
        // Only runs on the edge of their band need a segment projection.
        // A fitting due to enter range during the climb must already be in
        // the stream, even when it lies beyond the current eye's cutoff.
        const reach=part.range/scale+sphere.radius
        const d2=eye.distanceToSquared(sphere.center)
        if(d2>reach*reach&&(!margin||d2>(reach+margin)**2||nearest(eye,sphere)*scale>part.range))continue
      }
      if(facing&&part.nx*eye.x+part.nz*eye.z<part.plane-margin)continue
      if(edges&&clipSphere(view,sphere,edges)<0||walls&&walls.hidden(eye,sphere,low,high))continue
      if(!stream){
        source.visible=true
        return
      }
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
