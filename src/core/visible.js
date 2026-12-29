import {visibilityBuffer,writeVisibility} from './visibilityBuffer.js'
import * as T from 'three'
import {profile} from '../engine/profile.js'
import {disposeInstanceShape} from './instanceGeometry.js'
import {timberGlass,windowShape} from './windowShapes.js'
import {appendCompiledRuns,extendRuns,prepareCompiledRuns,profiled,wallFitting} from './instanceRuns.js'
import {appendAerial} from './aerial.js'
import {staticInstances,recordsPerPage,usesRecords,selectFinish} from './staticInstances.js'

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

const identity=new T.Matrix4()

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
function tapered(source){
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
export function glazingGrid(g){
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

// Preserve the colour vertex path, including the camera-facing box
// rotation and static record lookup. Cutouts cannot fill solid depth.
const depths=new WeakMap()
export function boxDepth(source){
  if(!source.defines?.BOX||!source.defines.LEVEL||!source.isMeshLambertMaterial||
    source.transparent||source.alphaTest||source.map||!source.depthWrite||
    source.depthFunc!==T.LessEqualDepth||source.polygonOffset)return
  if(!depths.has(source)){
    const depth=source.clone()
    depth.defines=source.defines
    if(visibilityBuffer)depth.glslVersion=T.GLSL3
    depth.colorWrite=!!(visibilityBuffer&&source.defines.STATIC_RECORDS)
    depth.onBeforeCompile=(shader,renderer)=>{
      source.onBeforeCompile(shader,renderer)
      shader.fragmentShader=depth.colorWrite?writeVisibility:visibilityBuffer?
        'layout(location=0) out highp uint winner; void main(){winner=0u;}':'void main(){gl_FragColor=vec4(0.);}'
    }
    depths.set(source,depth)
    source.addEventListener('dispose',()=>depth.dispose())
  }
  return depths.get(source)
}

// Prepare the shader a batch will actually use when it enters the view.
// A distant street may be the first to expose an unlit sash grid.
export function streamMaterial({geometry,material}){
  if(taperSides(geometry))return tapered(material)
  if(glazingGrid(geometry))return gridMaterial(material)
}

// A short stream for each shared material and survey frame. Only colour
// draws use these buffers. Lamp and sun passes retain all original casters.
export function visibleInstances(scene,nearest,invalidate){
  const streams=new Set(),records=staticInstances()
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
      item.parts=item.prefix=item.compiledRuns=null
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
    // A box can share a draw with any other box in the same record
    // page. Moving fittings and profiled shapes use their own attributes.
    const rigid=usesRecords(mesh)
    const page=rigid?':'+records.reserve(mesh):''
    const key=mesh.material.id+':'+mesh.instanceMatrix.itemSize+':'+(sides?'shaft'+sides:grid??shape)+':'+transform+page
    let group=groups.get(key)
    if(!group){
      group={key,count:0,batches:0,slots:[],sides,grid,rigid}
      groups.set(key,group)
    }else if(profiled(geometry)){
      // A newly arrived street can make a lone frame shareable, or
      // split near and distant profiles. Regroup the selected frames
      // before appending to a slot whose meaning has changed.
      if(group.count===1&&group.directFrame===frame||
        group.count<64&&group.count+mesh.count>=64&&group.slots[0]?.mesh.count)invalidate()
    }
    group.count+=mesh.count
    group.batches++
    return group
  }
  function remove(item,group=item.stream){
    visited.delete(item)
    if(group.rigid)records.release(item.mesh)
    group.count-=item.mesh.instanceMatrix.count
    if(--group.batches)return
    groups.delete(group.key)
    for(const stream of group.slots){
      if(!stream)continue
      streams.delete(stream)
      const {mesh,shape}=stream
      mesh.removeFromParent()
      if(group.rigid){
        records.dispose(stream)
        continue
      }
      mesh.dispose()
      if(group.sides||group.grid)shape.dispose()
      else disposeInstanceShape(shape)
    }
  }
  let frame=0
  function attributes(source,{sides,grid},n,geometry){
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
    const buffers=[mesh.instanceMatrix,mesh.instanceColor]
    if(shape.attributes.fixture)buffers.push(shape.attributes.fixture)
    if(sides)buffers.push(shape.attributes.radii)
    if(grid)buffers.push(shape.attributes.paneGrid)
    for(const attr of buffers)attr.setUsage(T.DynamicDrawUsage)
    return {mesh,shape,buffers,dirty:n,end:0}
  }
  function allocate(source,group,n,geometry){
    const stream=group.rigid?records.allocate(source,n,geometry):attributes(source,group,n,geometry)
    const {mesh}=stream
    mesh.matrixAutoUpdate=false
    mesh.matrix.copy(source.matrixWorld)
    mesh.updateMatrixWorld(true)
    mesh.frustumCulled=false
    mesh.receiveShadow=true
    mesh.onBeforeRender=source.onBeforeRender
    mesh.onAfterRender=source.onAfterRender
    // A whole new batch can face away from the eye. Keep it out of
    // the forward pass until finish() has actual instances to draw.
    mesh.visible=false
    scene.add(mesh)
    // The first bufferData uploads the whole store. Don't merge its
    // initial ranges into the first subsequent partial update.
    for(const attr of stream.buffers)attr.onUpload(attr.clearUpdateRanges)
    stream.capacity=n
    streams.add(stream)
    return stream
  }
  function find(item,group,walls){
    const source=item.mesh
    const {slots,count,batches}=group
    // One building can own every instance of a fitting on opposite
    // elevations. Stream those runs independently so a single visible
    // window doesn't submit the tracery on both sides of a nave.
    if(group.rigid){
      records.upload(source)
      // WebGPU orbit produces IDs on the device. Only street-level wall
      // culling needs a CPU list, often just a handful of a page's IDs.
      // WebGL still uploads a fixed-size attribute for each draw.
      const stream=slots[0]??=allocate(source,group,import.meta.webgpu?0:recordsPerPage,item.shape)
      if(import.meta.webgpu&&walls){
        const needed=stream.mesh.count+source.count
        if(needed>stream.capacity){
          const ids=stream.ids
          const next=new Uint32Array(Math.min(recordsPerPage,Math.max(needed,128,stream.capacity*2)))
          next.set(ids.array)
          ids.array=next
          ids.count=stream.capacity=next.length
        }
      }
      return stream
    }
    if(!item.row&&batches<3&&!(count>1&&wallFitting(item.shape))){
      if(count===1&&profiled(item.shape))group.directFrame=frame
      return null
    }
    const {x,z}=item.sphere.center
    // Split dense streets across a few buffers. A single shop entering
    // the view should not force the entire city centre to be re-uploaded.
    const split=count>=65536&&!group.grid
    let tile=split?(Math.floor(x/80)+Math.floor(z/80))&1:0
    // High can reveal over 100,000 fittings in a turn. Grow in pages
    // only as the visible streets fill them, retaining the phone budget.
    // Leave room for adjoining streets. The first district to arrive
    // often has only a handful of instances of an otherwise common shape.
    const needed=item.row?item.row.end-item.row.first:source.count
    const capacity=Math.min(Math.max(count,128),source.geometry.attributes.fixture?16384:profile.instanceBatch)
    if(needed>capacity&&!item.row)return
    // Dense frame styles get a separate page for the distant section.
    // One close sash should not promote every sash along a street.
    if(count>=64&&profiled(item.shape)&&source.geometry!==item.shape)tile+=2
    // Static batches can fall back to their own draw when the phone's
    // pages fill up. A door row always needs a slot for its visible copy.
    const limit=profile.compact&&!item.row?(split?2:count>=16384?4:1):Infinity
    for(let page=0;page<limit;page++,tile+=4){
      let stream=slots[tile]
      if(!stream){
        stream=allocate(source,group,Math.max(needed,capacity),group===item.stream?item.shape:source.geometry)
        slots[tile]=stream
      }
      if(needed<=stream.capacity-stream.mesh.count)return stream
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
    if(stream.ids){
      const ids=stream.ids.array,base=source.staticOffset+first
      if(stream.features)ids.set(stream.features.subarray(base,base+end-first),dst)
      else for(let i=0;i<end-first;i++)ids[dst+i]=base+i
      return
    }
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
  // Full precision masonry keeps its original draw and matrix attributes.
  // It can still use the compiled bounds and compact run history.
  function compiledAttributes({mesh,shape}){
    return mesh.staticRuns&&(wallFitting(shape)||!profile.compact&&mesh.userData.rigidBox)
  }
  // Build just the run bounds ahead of a skyline reveal. Never change
  // the current draw count, geometry or stream offsets during preparation.
  function prepare(item,distance){
    if(import.meta.webgpu&&item.stream.rigid)return
    if(item.row||!item.stream.rigid&&item.stream.batches<3&&!wallFitting(item.shape))return
    const levels=item.levels
    let i=levels.length-1
    while(i>=0&&levels[i].range<distance)i--
    if(i<0)return
    const count=levels[i].count
    const compiled=item.stream.rigid||compiledAttributes(item)
    if((compiled?item.compiledRuns?.end:item.parts?.at(-1)?.end)>=count)return
    touch(item)
    if(compiled){
      if(item.stream.rigid)records.upload(item.mesh,count,true)
      prepareCompiledRuns(item,count)
    }else extendRuns(item.mesh,item.parts??=[],item.fine||item.shape,count)
  }
  // On WebGL a fully accepted or rejected prefix never needs the CPU
  // leaf index. Descend on any ambiguous plane or range boundary.
  const parent=new T.Sphere()
  function classify(item,view,eye,margin,scale){
    const {mesh,edges}=item,a=mesh.orbitClusters
    let result
    for(let i=0;i<a.length&&a[i+4]<mesh.count;i+=7){
      parent.center.fromArray(a,i)
      parent.radius=a[i+3]
      let side=clipSphere(view,parent,edges)
      if(side>=0&&a[i+6]<=380){
        const d=parent.center.distanceTo(eye),reach=a[i+6]/scale
        if(d>reach+2*parent.radius+margin)side=-1
        else if(d+parent.radius>reach)return 0
      }
      if(side>0||result!==undefined&&side!==result)return 0
      result=side
    }
    return result===0?1:result
  }
  function add(item,view,walls,eye,margin,scale){
    const source=item.mesh
    const alternate=item.alternateStream&&source.geometry!==item.shape
    const distant=alternate&&!item.fine
    const stream=find(item,alternate?item.alternateStream:item.stream,walls)
    // A rare traceried head may be the only instance of its shape.
    // It still benefits from the same rejection as a shared stream.
    const facing=margin!==undefined&&wallFitting(item.shape)
    if(!stream&&!facing&&(!walls||distant||source.count===1))return
    source.visible=false
    // A moving leaf can update its visible copy between selections.
    // Never draw the shared store directly, even for a single street.
    if(item.row){
      item.row.target=stream.mesh
      moving.push(item.row)
      append(stream,source,item.row)
      return
    }
    if(import.meta.webgpu&&stream?.ids&&!walls){
      // Keep page-local source spans until the next selection. A reused
      // selection can still be culled against the current orbit camera.
      const target=stream.mesh
      const orbit=target.orbit??={sources:[],counts:[],revision:0}
      // Source counts are mutable. Keep the prefix that was selected
      // for this draw even if another pass changes the original mesh.
      orbit.sources.push(source)
      orbit.counts.push(source.count)
      orbit.scale=scale
      orbit.revision++
      target.count+=source.count
      return
    }
    if(stream?.ids&&!walls&&source.aerial&&margin!==undefined&&
      appendAerial(item,stream,view,eye,margin,scale,clipSphere))return
    // Sparse styles share a draw. Prefer the near section when mixed.
    if(stream&&profiled(item.shape)){
      if(source.geometry===item.shape)stream.mesh.geometry=stream.shape
      else if(!stream.mesh.count)stream.mesh.geometry=source.geometry
    }
    // The close-up cylinders and spheres retain the whole selected detail
    // band. Only clip runs outside the view or hidden behind a wall.
    const fine=alternate&&item.fine
    const ranged=!fine&&source.userData.levels.at(-1).range<=380
    const coarse=stream?.ids&&!walls&&source.orbitClusters&&(item.edges||ranged)
      ?classify(item,view,eye,margin||0,scale):0
    if(coarse<0)return
    if(coarse>0||distant||!item.edges&&!walls&&!facing&&!ranged){
      if(item.prefix?.end!==source.count)item.prefix={first:0,end:source.count,frame:0,offset:-1}
      append(stream,source,item.prefix)
      return
    }
    if(stream?.ids||compiledAttributes(item))
      return appendCompiledRuns(item,stream,view,eye,margin,scale,nearest,clipSphere,walls,frame)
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
        // The whole block shares one range. If its far edge is
        // already inside the band, omit the eight per-run tests.
        if(!edges&&!walls&&!facing&&(part.range>380||fine||
          eye.distanceTo(block.sphere.center)+block.sphere.radius<=part.range/scale)){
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
    for(const row of moving)row.target=null
    moving.length=0
    // Only colour passes write the streams. A sun refresh in between
    // leaves the previous offsets intact for the next colour pass.
    if(!casting)frame++
    for(const stream of streams){
      if(stream.mesh.orbit)stream.mesh.orbit.sources.length=stream.mesh.orbit.counts.length=0
      stream.mesh.visible=false
      stream.mesh.count=stream.end=0
      stream.dirty=stream.capacity
    }
  }
  function finish(pass){
    for(const stream of streams){
      const {mesh,buffers,dirty,end}=stream
      if(!mesh.count)continue
      mesh.visible=true
      if(mesh.orbit?.sources.length)stream.shape.instanceCount=mesh.count
      else if(stream.ids)selectFinish(stream)
      pass?.add(mesh)
      if(!end)continue
      for(const attr of buffers){
        // Three clears these after upload. Preserve pending ranges if
        // more than one visibility update precedes the next draw.
        attr.addUpdateRange(dirty*attr.itemSize,(end-dirty)*attr.itemSize)
        attr.needsUpdate=true
      }
      stream.dirty=stream.capacity
      stream.end=0
    }
  }
  return {register,remove,prepare,add,clear,finish,touch,travel,preparePage:records.preparePage}
}
