import * as T from 'three'
import {architecture,gradeOxford} from '../src/city.js'
import {workshop} from '../src/core/scene.js'
import {compileRuns,profiled} from '../src/core/instanceRuns.js'
import {captureCity} from '../src/core/cityState.js'
import {mobile} from '../src/core/device.js'
import {gradeDuckRoad} from '../src/districts/north/duckRoad.js'
import {gradeMarket} from '../src/districts/north/witneyHill.js'
import {gradeBridge} from '../src/districts/north/witneyBridge.js'
import {gradeWitneyStation} from '../src/districts/north/witneyStation.js'
import {lightPlan} from '../src/lighting/night.js'
import {farmland} from '../src/landscape/fields.js'
import {osneyWalk} from '../src/districts/west/osney.js'
import {buildWindrush,freeYards} from '../src/districts/west.js'
import {surveyGrid} from '../src/landscape/terrain.js'
import {captureGround} from '../src/landscape/ground.js'
import {setts} from '../src/landscape/sett.js'
import {traceBuildings,outlines,streets} from '../src/survey/plan.js'
import {plotscape} from '../src/survey/plotscape.js'
import {world} from '../src/survey/southRoads.js'
import {instancePage} from './instance-packing.js'

// Frame the gzip stream so WebKit can bind a street while later streets
// are in flight. Charge the tile budget for the decoded GPU buffers.
const encoder=new TextEncoder(),packets=[]
let bytes=0,parts=[],decoded=0
function store(array){
  const offset=bytes
  parts.push(array)
  const pad=(-array.byteLength)&7
  if(pad)parts.push(new Uint8Array(pad))
  bytes+=array.byteLength+pad
  return [array.constructor.name,offset,array.length]
}
function emit(record,metadata){
  const json=encoder.encode(JSON.stringify(record))
  decoded+=8+(record.packed?.size??bytes)+(metadata??json.length)
  packets.push(new Uint32Array([bytes,json.length]),...parts,json)
  parts=[]
  bytes=0
}
// Compress archives on the host while the next districts are assembled.
// Bound outstanding uploads so a slow disk cannot retain the entire city.
const pending=new Set()
async function post(path,body){
  const response=await fetch(path,{method:'POST',body})
  if(!response.ok)throw Error(path+' failed: '+response.status)
}
async function write(name){
  const data=new Blob(packets)
  const size=decoded
  decoded=0
  packets.length=0
  const task=post('/city/'+name+'.bin',data)
  pending.add(task)
  task.then(()=>pending.delete(task),()=>{})
  if(pending.size>=8)await Promise.race(pending)
  return size
}

// Repeated widths, bearings and successive paving coordinates compress
// together. Difference the bits, never the coordinates, for an exact
// round trip even at a threshold a long way from the survey origin.
function rectangles(key,rows,stride){
  const input=new Uint32Array(rows.buffer),output=new Uint32Array(input.length)
  let dst=0
  for(let j=0;j<stride*2;j+=2){
    let lo=0,hi=0
    for(let i=j;i<input.length;i+=stride*2){
      output[dst++]=input[i]-lo
      output[dst++]=input[i+1]-hi-(input[i]<lo)
      lo=input[i]
      hi=input[i+1]
    }
  }
  store(output)
  emit({key,rectangles:stride})
}

// The valley is playable with its own terrain and atlas. Its plots and
// door markers are also part of the full world, so record them only once.
const fixtures=new Map()
const lights=lightPlan((mesh,values)=>fixtures.set(mesh,values))
const local=new T.Group(),windrush=workshop(local)
// Snapshot the same initial relief used by local construction, before
// the district builders start levelling their own streets and railways.
let initialRelief
if(mobile&&!import.meta.pagesOnly){
  const {field,valley}=surveyGrid()
  initialRelief=post('/survey/relief',new Blob([field,valley]))
}
gradeMarket()
gradeBridge()
gradeWitneyStation()
gradeDuckRoad()
buildWindrush(windrush)
windrush.finish()
traceBuildings(local,windrush.footprints)
const plots=plotscape(local,true)
const clear=(a,b)=>freeYards(a,b)&&!plots.inPlot(a,b)&&!osneyWalk(a,b)
for(const _ of farmland(local,clear,true)){}
let slabStart=0
function capture(group,builder,western){
  // Both layouts use identical walking geometry. Only the mobile
  // compiler writes it, while both still collect lamps and detach herds.
  const state=captureCity(builder,group,western)
  group.updateMatrixWorld(true)
  group.traverse(lights.collect)
  if(!mobile)return
  for(const key of ['blocks','yards','sites','southBlocks']){
    if(!state[key])continue
    const values=new Float64Array(state[key].length*6)
    let i=0
    for(const [x,z,w,d,c=1,t=0] of state[key]){
      values[i++]=x;values[i++]=z;values[i++]=c;values[i++]=t;values[i++]=w;values[i++]=d
    }
    rectangles(key,values,6)
    delete state[key]
  }
  for(const [key,rows] of Object.entries(state)){
    for(let i=0;i<rows.length||i===0;i+=1024)emit({key,rows:rows.slice(i,i+1024)})
  }
  const paths=[],flags=plots.index.slabs.slice(slabStart)
  slabStart=plots.index.slabs.length
  streets.forEach(([line],i)=>{
    if((line[0][0]<= -11000)===western&&plots.footways.has(line))paths.push([i,plots.footways.get(line)])
  })
  rectangles('flags',new Float64Array(flags),7)
  emit({cells:western?undefined:store(plots.index.cells),paths})
}
function atlas(regional){
  emit({ground:captureGround(regional,store)})
  emit({atlas:store(lights.lightMap()),lamps:store(new Float64Array(lights.lamps)),prismatic:store(new Uint8Array(lights.prismatic))})
}
capture(local,windrush,true)
if(mobile)await write('western')
atlas(true)
await write('windrush')
for(const _ of gradeOxford()){}
const group=new T.Group(),builder=workshop(group,false,{blocks:windrush.blocks})
for(const _ of architecture(builder,group,true)){}
traceBuildings(group,builder.footprints)
plotscape(group,false,plots)
for(const _ of farmland(group,clear)){}
capture(group,builder,false)
if(mobile){
  await write('oxford')
  // Maps and the visiting aircraft need polygons. Walking uses the
  // exact collision grid and can start without any map outlines.
  emit({sizes:store(new Uint32Array(outlines.map(p=>p.length))),vertices:store(new Float64Array(outlines.flat(2)))})
  await write('outlines')
}
// Both layouts share the finished survey. Capture it after the railways,
// banks, streets and foundations have been graded. Limit each transfer to
// one row of tiles, including the final partial row.
async function terrain(){
  const {field,valley,columns,size}=surveyGrid()
  await initialRelief
  await post('/survey/horizon',valley)
  for(let j=0;j*columns<field.length;j+=size){
    const body=field.subarray(j*columns,(j+size)*columns)
    await post('/survey/'+j+'/'+columns+'/'+size,body)
  }
}

const survey=mobile&&terrain()
atlas(false)
await write('atlas')

// Always keep LOD switches and their children together. Partition on
// measured world bounds, weighting dense streets by their instance data.
const tiles=[]
function partition(root){
  const streets=[],detail=[],skyline=[],wide=[],painted=new Map()
  function gather(o){
    if(o.userData.herd)for(const animal of o.userData.herd){
      const [x,z]=world(...animal)
      streets.push({o,x,z,r:0,cost:500,animal})
    }
    if(o.isGroup){
      o.children.forEach(gather)
      return
    }
    let cost=0
    const bounds=new T.Sphere(),part=new T.Sphere()
    o.traverse(mesh=>{
      cost+=750
      if(!mesh.isMesh)return
      const shape=mesh.isInstancedMesh?mesh:mesh.geometry
      if(!shape.boundingSphere)shape.computeBoundingSphere()
      bounds.union(part.copy(shape.boundingSphere).applyMatrix4(mesh.matrixWorld))
      if(mesh.isInstancedMesh)cost+=mesh.count*(mobile?51:76)
    })
    const {x,z}=bounds.center
    if(!Number.isFinite(x+z+bounds.radius))throw Error('Invalid district bounds at '+x+', '+z)
    const entry={o,x,z,r:bounds.radius,cost}
    const paint=o.material
    const local=paint?.defines?.LEADED_GLASS||paint?.map?.userData.local
    if(local||paint?.map?.image&&!paint.defines?.TREE&&!paint.defines?.MASONRY&&paint.map!==setts()){
      // Keep all users of the church glass and Minster limestone together.
      // Their tiles contain only the meshes using that exact texture, so
      // a wide bound never pulls in streets between the painted windows.
      const cell=local?paint.map:Math.floor(x/180)+1024*Math.floor(z/180)
      if(!painted.has(cell))painted.set(cell,[])
      painted.get(cell).push(entry)
    }else if(mobile&&!o.userData.field&&o.userData.levels?.[0]?.range>=1600)skyline.push(entry)
    else if(o.userData.fittings||o.userData.sign)detail.push(entry)
    else if(entry.r>=110)wide.push(entry)
    else streets.push(entry)
  }
  gather(root)
  function split(items,limit,kind){
    if(!items.length)return
    let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity,size=0
    for(const item of items){
      l=Math.min(l,item.x-item.r);r=Math.max(r,item.x+item.r)
      t=Math.min(t,item.z-item.r);b=Math.max(b,item.z+item.r)
      size+=item.cost
    }
    if(size>limit&&items.length>1){
      const key=r-l>b-t?'x':'z'
      items.sort((a,b)=>a[key]-b[key])
      let i=0
      while(size>0&&i<items.length-1)size-=2*items[i++].cost
      split(items.slice(0,i),limit,kind)
      split(items.slice(i),limit,kind)
    }else tiles.push({root,items,kind,bounds:[Math.floor(l),Math.floor(t),Math.ceil(r),Math.ceil(b)]})
  }
  // A long field hedge must not pull entire adjoining streets into view.
  // The fine fittings disappear at 380 m or closer at ordinary zoom.
  // Small packets let the phone retire one street without holding the
  // rest of the neighbourhood for a single visible building.
  split(streets,mobile?850000:2100000)
  split(wide,1400000)
  split(detail,mobile?850000:1800000,'near')
  split(skyline,1100000,'skyline')
  for(const items of painted.values())split(items,Infinity)
}
partition(local)
partition(group)

function paintRecord(m){
  const {type,name,userData,defines,side,vertexColors,opacity,transparent,alphaTest,depthWrite,depthTest,
    polygonOffset,polygonOffsetFactor,polygonOffsetUnits,flatShading,roughness,metalness,shininess,fog,toneMapped,blending}=m
  return {type,name,userData,defines,side,vertexColors,opacity,transparent,alphaTest,depthWrite,depthTest,
    forceSinglePass:m.forceSinglePass,
    polygonOffset,polygonOffsetFactor,polygonOffsetUnits,flatShading,roughness,metalness,shininess,fog,toneMapped,blending,
    color:m.color.toArray(),emissive:m.emissive?.toArray(),specular:m.specular?.toArray()}
}

// Workshops author the same plain paint independently. Intern the complete
// archive record before computing tile ownership so shared paint survives
// retirement of its first street. Keep the original materials untouched for
// animated meshes, textured surfaces and custom interior shaders.
const opaque=new Map(),aliases=new Map()
const workshopDefines=new Set(['BOX','BOND','MASONRY','PROFILE','JOINERY','PANE'])
function paintAsset(mesh){
  // Touch streaming selects streets by decoded packet size. Renumbering
  // materials would change which buildings fit at the edge of that budget.
  // Keep profiled window groups intact. Their size controls whether a
  // distant section is promoted to the nearby joinery profile.
  if(mobile||profiled(mesh.geometry))return mesh.material
  const {material:m,userData:d}=mesh
  if(!mesh.isInstancedMesh||mesh.bindInstances||!d.levels||d.plant||d.field||d.walkers||d.openings||d.lazyTexture||
    !m.isMeshLambertMaterial||m.transparent||!m.depthWrite||!m.depthTest||m.opacity!==1||m.map||
    m.blending!==T.NormalBlending||
    m.onBeforeCompile!==T.Material.prototype.onBeforeCompile)return m
  if(!aliases.has(m)){
    for(const key in m.defines)if(!workshopDefines.has(key))return m
    const record=paintRecord(m),key=JSON.stringify(record)
    if(!opaque.has(key))opaque.set(key,record)
    aliases.set(m,opaque.get(key))
  }
  return aliases.get(m)
}

// Store repeated geometry, paints and textures in a shared dictionary.
// Single-tile resources travel with the street which actually uses them.
const owners=new Map(),shared=new Set()
for(const tile of tiles){
  function use(asset){
    if(!asset)return
    if(!owners.has(asset))owners.set(asset,tile)
    else if(owners.get(asset)!==tile)shared.add(asset)
  }
  for(const {o,animal} of tile.items)if(!animal)o.traverse(mesh=>{
    if(!mesh.isMesh)return
    use(mesh.geometry)
    use(mesh.userData.horizonShape)
    use(paintAsset(mesh))
    if(mesh.material.map?.image&&mesh.material.map!==setts())use(mesh.material.map)
  })
}
function catalogue(save){
  let ids=new Map()
  function id(item){
    if(!ids.has(item)){
      ids.set(item,ids.size)
      save(item)
    }
    return ids.get(item)
  }
  id.seal=()=>{
    const common=ids
    return ()=>{ids=new Map(common)}
  }
  return id
}
const sphere=s=>s&&[...s.center.toArray(),s.radius]
function attribute(a,index=false){
  let data=a.array
  // Adjacent triangles usually differ by just a few vertex indices.
  if(index){
    data=data.slice()
    for(let i=data.length-1;i>0;i--)data[i]-=data[i-1]
  }
  return [store(data),a.itemSize,a.normalized]
}
let shapes=[],paints=[],textures=[],nodes=[],batches=instancePage()
const geometry=catalogue(g=>{
  // The window workshop already describes every vertex in these profiles.
  if(g.userData.joinery){
    shapes.push({joinery:g.userData.joinery})
    return
  }
  if(!g.boundingSphere)g.computeBoundingSphere()
  const attributes={}
  for(const [name,a] of Object.entries(g.attributes))attributes[name]=attribute(a)
  shapes.push({type:g.type,attributes,index:g.index&&attribute(g.index,true),sphere:sphere(g.boundingSphere),
    parameters:g.type==='CylinderGeometry'?g.parameters:undefined,groups:g.groups})
})
const texture=catalogue(map=>{
  const {width,height,data}=map.image
  const pixels=data??map.image.getContext('2d').getImageData(0,0,width,height).data
  const {wrapS,wrapT,magFilter,minFilter,generateMipmaps,flipY,anisotropy,colorSpace,format,type}=map
  textures.push({width,height,data:store(new Uint8Array(pixels.buffer,pixels.byteOffset,pixels.byteLength)),
    repeat:map.repeat.toArray(),offset:map.offset.toArray(),wrapS,wrapT,magFilter,minFilter,generateMipmaps,flipY,anisotropy,colorSpace,format,type})
})
const material=catalogue(m=>{
  const record=m.isMaterial?paintRecord(m):m
  if(m.map?.image)record.map=m.map===setts()?-1:texture(m.map)
  paints.push(record)
})
const indices=[]
function flush(){
  const packed=batches.finish(store)
  const page={shapes,paints,textures,nodes,packed}
  // Keep the mobile street budget independent of the visibility index.
  // Append the index after the compressed columns so it cannot change
  // a packet boundary, geometry offset or the cost of its metadata.
  let metadata
  if(indices.length){
    metadata=encoder.encode(JSON.stringify(page)).length
    packed.runs=bytes
    for(const [node,runs] of indices){
      node.runs=runs.byteLength
      store(runs)
    }
    indices.length=0
  }
  emit(page,metadata)
  shapes=[];paints=[];textures=[];nodes=[];batches=instancePage()
}
let count=0,instances=0
function visit(o,parent,lod,branch=false){
  const id=++count
  const {footprints,horizonShape,herd,...data}=o.userData
  if(horizonShape)data.horizonShape=geometry(horizonShape)
  if(o.matrixAutoUpdate)o.updateMatrix()
  const node={parent,type:o.type,data,lod,name:o.name||undefined,
    matrix:o.matrix.equals(identity)?undefined:o.matrix.toArray(),
    flags:+o.castShadow+2*o.receiveShadow+4*o.visible+8*o.frustumCulled,order:o.renderOrder||undefined}
  if(o.isMesh){
    node.geometry=geometry(o.geometry)
    node.material=material(paintAsset(o))
    if(o.isInstancedMesh){
      if(fixtures.has(o))node.fixtures=store(fixtures.get(o))
      const runs=compileRuns(o)
      if(runs)indices.push([node,runs])
      batches.add(node,o)
      instances+=o.count
    }
  }else if(!o.isGroup&&!o.isLOD)throw Error('Unsupported city object '+o.type)
  nodes.push(node)
  if(bytes+batches.bytes>=512*1024||nodes.length>=256)flush()
  if(branch)return id
  for(const child of o.children){
    const level=o.isLOD&&o.levels.find(l=>l.object===child)
    visit(child,id,level?[level.distance,level.hysteresis]:undefined)
  }
}
const identity=new T.Matrix4()
for(const asset of shared){
  if(asset.isTexture)texture(asset)
  else if(asset.isBufferGeometry)geometry(asset)
  else material(asset)
}
flush()
await write('shared')
const reset=[geometry.seal(),material.seal(),texture.seal()]
const manifest=[]
for(const {root,items,bounds,kind} of tiles){
  for(const clear of reset)clear()
  count=0
  const parents=new Map([[root,0]])
  function branch(o){
    if(!parents.has(o))parents.set(o,visit(o,branch(o.parent),undefined,true))
    return parents.get(o)
  }
  const herds=new Map()
  for(const {o,animal} of items){
    if(animal){
      if(!herds.has(o))herds.set(o,[])
      herds.get(o).push(animal)
    }else visit(o,branch(o.parent))
  }
  for(const [o,herd] of herds)nodes.push({parent:branch(o),type:'Group',flags:12,data:{herd}})
  if(nodes.length)flush()
  const bytes=await write(manifest.length)
  manifest.push({bounds,western:root===local,kind,bytes,nodes:count+herds.size})
}
await Promise.all([...pending,survey])
await post('/city/tiles.json',JSON.stringify(manifest))
export const stats={tiles:tiles.length,instances}
