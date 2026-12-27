import {compileAerial} from './aerial.js'
import {finishes} from './finishes.js'
import {visibility} from './visibility.js'
import {shareRelief,compileRelief,collectFrontages} from './relief.js'
import * as T from 'three'
import {architecture,gradeOxford} from '../src/city.js'
import {workshop} from '../src/core/scene.js'
import {taperSides,glazingGrid} from '../src/core/visible.js'
import {compileRuns,profiled} from '../src/core/instanceRuns.js'
import {captureCity} from '../src/core/cityState.js'
import {mobile} from '../src/core/device.js'
import {gradeDuckRoad} from '../src/districts/north/duckRoad.js'
import {gradeMarket} from '../src/districts/north/witneyHill.js'
import {gradeBridge} from '../src/districts/north/witneyBridge.js'
import {gradeWitneyStation} from '../src/districts/north/witneyStation.js'
import {lightPlan,cells,townCells} from '../src/lighting/night.js'
import {farmland} from '../src/landscape/fields.js'
import {osneyWalk} from '../src/districts/west/osney.js'
import {buildWindrush,freeYards} from '../src/districts/west.js'
import {extent} from '../src/data/heights.js'
import {bakeSurfaces} from './surfaces.js'
import {structuralSolids} from './transport.js'
import {surveyGrid} from '../src/landscape/terrain.js'
import {captureGround} from '../src/landscape/ground.js'
import {setts} from '../src/landscape/sett.js'
import {traceBuildings,outlines,streets} from '../src/survey/plan.js'
import {clearSites} from '../src/core/site.js'
import {walkingGround} from '../src/survey/walkingGround.js'
import {compileWalks} from '../src/activity/walks.js'
import {streetFittings} from '../src/survey/streetFittings.js'
import {plotscape} from '../src/survey/plotscape.js'
import {world} from '../src/survey/southRoads.js'
import {instancePage} from './instance-packing.js'

// Frame the gzip stream so WebKit can bind a street while later streets
// are in flight. Charge the tile budget for the decoded GPU buffers.
const encoder=new TextEncoder(),packets=[]
const padding=Array.from({length:8},(_,n)=>new Uint8Array(n))
let bytes=0,parts=[],decoded=0
function store(array){
  const offset=bytes
  parts.push(array)
  const pad=(-array.byteLength)&7
  if(pad)parts.push(padding[pad])
  bytes+=array.byteLength+pad
  return [array.constructor.name,offset,array.length]
}
function emit(record,unbudgeted=0){
  const json=encoder.encode(JSON.stringify(record))
  decoded+=8+(record.packed?.size??bytes)+json.length-unbudgeted
  packets.push(new Uint32Array([bytes,json.length]),...parts,json)
  parts=[]
  bytes=0
}
// Compress archives on the host while the next districts are assembled.
// Bound outstanding uploads so a slow disk cannot retain the entire city.
const pending=new Set()
async function post(path,body,headers){
  const response=await fetch(path,{method:'POST',body,headers})
  if(!response.ok)throw Error(path+' failed: '+response.status)
  return response
}
async function write(name,info){
  const data=new Blob(packets)
  const size=decoded
  decoded=0
  packets.length=0
  const task=post('/city/'+name+'.bin',data,info&&{'X-Tile':JSON.stringify(info)})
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
const fixtures=new WeakMap(),programs=new Map()
let lights=lightPlan((mesh,values)=>fixtures.set(mesh,values))
const local=new T.Group(),windrush=workshop(local)
// Snapshot the same initial relief used by local construction, before
// the district builders start levelling their own streets and railways.
let initialRelief
if(mobile&&!import.meta.windrushOnly){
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
windrush.blocks.fittings=streetFittings(local)
const plots=plotscape(local,true,undefined,windrush.blocks)
const clear=(a,b)=>freeYards(a,b)&&!plots.inPlot(a,b)&&!osneyWalk(a,b)
for(const _ of farmland(local,clear,true)){}
let surfaceStart=0
function capture(group,builder,western){
  // Both layouts use identical walking geometry. Only the mobile
  // compiler writes it, while both still collect lamps and detach herds.
  const state=captureCity(builder,group,western,mobile?null:recordProgram)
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
  const paths=[],surfaces=plots.index.surfaces.slice(surfaceStart)
  surfaceStart=plots.index.surfaces.length
  streets.forEach(([line],i)=>{
    if((line[0][0]<= -11000)===western&&plots.footways.has(line))paths.push([i,plots.footways.get(line)])
  })
  const walks=western?undefined:compileWalks(plots,walkingGround(builder,plots,clearSites)).map(store)
  emit({cells:western?undefined:store(plots.index.cells),paths,surfaces:store(new Float64Array(surfaces)),walks})
}
async function atlas(regional,walls){
  // Share the structural survey with the daylight bake. Lamp records
  // precede the lists, so streamed tile addresses remain independent.
  const sources=new Float32Array(1+4*lights.kinds.length)
  sources[0]=lights.kinds.length
  for(let i=0;i<lights.kinds.length;i++){
    for(let j=0;j<3;j++)sources[1+4*i+j]=lights.lamps[3*i+j]
    sources[4+4*i]=lights.kinds[i]
  }
  // Paint the ground and index the lamps while the host bakes their field.
  const request=post('/lanterns',new Blob([sources,...walls]))
  const map=lights.lightMap()
  emit({ground:captureGround(regional,store)})
  const field=new Float32Array(await (await request).arrayBuffer())
  if(field.length!==4*1025+12*lights.kinds.length)throw Error('Incomplete lamp field')
  map.set(field,4*(cells*cells+townCells*townCells))
  emit({atlas:store(map),lamps:store(new Float64Array(lights.lamps)),prismatic:store(new Uint8Array(lights.prismatic))})
  await write(regional?'windrush':'atlas')
}
capture(local,windrush,true)
if(mobile)await write('western')
const westWalls=structuralSolids([local])
await atlas(true,[westWalls])
const group=new T.Group()
if(!import.meta.windrushOnly){
  for(const _ of gradeOxford()){}
  const builder=workshop(group,false,{blocks:windrush.blocks})
  for(const _ of architecture(builder,group,true)){}
  traceBuildings(group,builder.footprints)
  builder.blocks.fittings=streetFittings(group)
  plotscape(group,false,plots,builder.blocks)
  for(const _ of farmland(group,clear)){}
  capture(group,builder,false)
  if(mobile)await write('oxford')
}
if(mobile){
  // Maps and the visiting aircraft need polygons. Walking uses the
  // exact collision grid and can start without any map outlines.
  const sizes=Uint32Array.from(outlines,p=>p.length)
  const vertices=new Float64Array(2*sizes.reduce((a,b)=>a+b,0))
  let i=0
  for(const line of outlines)for(const [x,z] of line){
    vertices[i++]=x
    vertices[i++]=z
  }
  emit({sizes:store(sizes),vertices:store(vertices)})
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
const walls=[westWalls,structuralSolids([group])]
const lighting=mobile&&post('/transport',new Blob(walls))
const surfaceBake=bakeSurfaces([local,group],post)
const atlasBake=!import.meta.windrushOnly&&atlas(false,walls)

// Always keep LOD switches and their children together. Partition on
// measured world bounds, weighting dense streets by their instance data.
const tiles=[],families=[]
function partition(root){
  const streets=[],structure=new Map(),ornament=new Map(),detail=[],fine=[],skyline=[],wide=[],painted=new Map()
  const bounds=new T.Sphere(),part=new T.Sphere()
  function gather(o){
    if(o.userData.herd)for(const animal of o.userData.herd){
      const [x,z]=world(...animal)
      streets.push({o,x,z,r:0,cost:500,animal})
    }
    if(o.isGroup){
      o.children.forEach(gather)
      // Tiles own the leaves from here. Preserve their parent chains for
      // branch records, but don't pin retired streets through the root.
      o.children.length=0
      return
    }
    let cost=0
    bounds.makeEmpty()
    o.traverse(mesh=>{
      cost+=750
      if(!mesh.isMesh)return
      const shape=mesh.isInstancedMesh?mesh:mesh.geometry
      if(!shape.boundingSphere)shape.computeBoundingSphere()
      bounds.union(part.copy(shape.boundingSphere).applyMatrix4(mesh.matrixWorld))
      if(mesh.isInstancedMesh)cost+=mesh.count*(mobile?51:76)
      else if(mobile&&o.isMesh&&!o.userData.relief)cost+=mesh.geometry.attributes.position.count*36
    })
    const {x,z}=bounds.center
    if(!Number.isFinite(x+z+bounds.radius))throw Error('Invalid district bounds at '+x+', '+z)
    const entry={o,x,z,r:bounds.radius,cost}
    const paint=o.material
    const local=paint?.defines?.LEADED_GLASS||paint?.map?.userData.local
    // A swept roof or spire is part of the skyline even though it uses
    // the same vertex format as the carvings. Keep all its long-range
    // bands together spatially, including repeated turrets and supports.
    const {relief,maxRange}=o.userData
    // Free-standing masonry (including the three bands of the Radcliffe
    // Camera) has no detail cutoff. Keep it with its roof cell even when
    // the eye is above the street-detail ring.
    const solid=mobile&&o.isMesh&&!o.isInstancedMesh&&o.userData.level&&o.castShadow&&
      !o.userData.specimenPart&&!maxRange&&bounds.radius>=8
    if(!local&&!paint?.map&&(relief&&maxRange>=800||solid)){
      const cell=Math.round(x/64)+1024*Math.round(z/64)
      let packet=structure.get(cell)
      if(!packet)structure.set(cell,packet=[])
      packet.push(entry)
      return
    }
    if(local||paint?.map?.image&&!paint.defines?.TREE&&!paint.defines?.MASONRY&&paint.map!==setts()){
      // Keep all users of the church glass and Minster limestone together.
      // Their tiles contain only the meshes using that exact texture, so
      // a wide bound never pulls in streets between the painted windows.
      const cell=local?paint.map:Math.floor(x/180)+1024*Math.floor(z/180)
      if(!painted.has(cell))painted.set(cell,[])
      painted.get(cell).push(entry)
    }else if(relief&&maxRange>0){
      entry.cost+=o.geometry.attributes.position.count*36+o.geometry.index.array.byteLength
      // Desktop keeps the longer-range facades with the street. Count
      // their vertices too, or a single packet can span several colleges.
      if(!mobile&&maxRange>380){
        streets.push(entry)
        return
      }
      // Keep relief separate from shells. Group by reach so a distant
      // cornice cannot pull in all the joinery along the same street.
      const band=mobile?o.userData.maxRange:380
      if(!ornament.has(band))ornament.set(band,[])
      ornament.get(band).push(entry)
    }else if(!o.userData.field&&o.userData.levels?.[0]?.range>=1600)skyline.push(entry)
    else if(mobile&&o.userData.fittings&&o.userData.levels?.[0]?.range<=90)fine.push(entry)
    else if(o.userData.fittings||o.userData.sign)detail.push(entry)
    else if(entry.r>=110)wide.push(entry)
    else streets.push(entry)
  }
  gather(root)
  function split(items,limit,kind){
    if(items.length)families.push({root,items,limit,kind})
  }
  // A long field hedge must not pull entire adjoining streets into view.
  // The fine fittings disappear at 380 m or closer at ordinary zoom.
  // Small packets let the phone retire one street without holding the
  // rest of the neighbourhood for a single visible building.
  split(streets,mobile?850000:2100000)
  split(wide,1400000)
  split(detail,mobile?850000:1800000,'near')
  split(fine,360000,'fine')
  for(const items of ornament.values())split(items,mobile?1250000:2400000,'ornament')
  split(skyline,1100000,'skyline')
  // A cell is published as a unit. Never split a roof from the masonry
  // immediately below it to satisfy a per-packet byte target.
  for(const items of structure.values())split(items,Infinity,'structure')
  for(const items of painted.values())split(items,Infinity)
}
const reuse=shareRelief([local,group])
console.log('Shared relief',reuse.reused,'shapes,',reuse.vertices,'vertices')
partition(local)
partition(group)
async function layout(){
  const input=new Float64Array(families.reduce((n,f)=>n+3+4*f.items.length,0))
  let i=0
  for(const {items,limit,kind} of families){
    input[i++]=items.length
    input[i++]=limit
    // A sparse band of carvings can span kilometres despite fitting
    // under the byte limit. Keep single textures and roof cells intact.
    input[i++]=mobile&&kind==='ornament'?224:Infinity
    for(const {x,z,r,cost} of items){
      input[i++]=x;input[i++]=z;input[i++]=r;input[i++]=cost
    }
  }
  const reply=await post('/layout',input)
  const output=new Int32Array(await reply.arrayBuffer())
  i=0
  for(const {root,kind,items} of families){
    let remaining=items.length
    while(remaining){
      const count=output[i++]
      if(!(count>0&&count<=remaining))throw Error('Invalid compiled packet size')
      const bounds=Array.from(output.subarray(i,i+4))
      i+=4
      const selected=new Array(count)
      for(let j=0;j<count;j++)selected[j]=items[output[i++]]
      tiles.push({root,kind,items:selected,bounds})
      remaining-=count
    }
  }
  if(i!==output.length)throw Error('Unexpected packet layout')
  families.length=0
}
// The atlas owns the packet writer until this join.
const [surfaces]=await Promise.all([surfaceBake,layout(),atlasBake])
lights=null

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
const opaque=new Map(),aliases=new WeakMap()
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

// A district can introduce a new shader long after the first frame.
// Record the inputs that affect linking, without shipping any of its
// vertices, texture pixels or per-instance values ahead of the street.
function recordProgram(mesh){
  const {material:m,geometry:g,userData:d}=mesh
  if(!m.isMeshLambertMaterial)return
  const {defines,side,vertexColors,transparent,alphaTest,flatShading,fog,toneMapped}=m
  const paint={defines,side,vertexColors,transparent,alphaTest,flatShading,fog,toneMapped}
  const fixture=fixtures.has(mesh)
  const taper=!!taperSides(g)
  const sample={paint,level:!!d.level,instanced:!!mesh.isInstancedMesh,coloured:!!mesh.instanceColor,
    stream:!!d.levels,mapped:!!m.map,fixture,box:g.type==='BoxGeometry',glass:g.type==='WindowGlass',grid:!!glazingGrid(g),taper}
  const key=JSON.stringify(sample)
  if(!programs.has(key))programs.set(key,sample)
}

// Store repeated geometry, paints and textures in a shared dictionary.
// Single-tile resources travel with the street which actually uses them.
const relief=new WeakSet()
const owners=new WeakMap(),shared=new Set(),heavy=new WeakMap()
for(const [i,tile] of tiles.entries()){
  function use(asset){
    if(!asset)return
    if(!owners.has(asset)){
      owners.set(asset,i)
      if(asset.isBufferGeometry&&!asset.userData.joinery&&
        Object.values(asset.attributes).reduce((n,a)=>n+a.array.byteLength,0)>=65536)
        heavy.set(asset,new Set())
    }else if(owners.get(asset)!==i)shared.add(asset)
    heavy.get(asset)?.add(i)
  }
  for(const {o,animal} of tile.items)if(!animal)o.traverse(mesh=>{
    if(!mesh.isMesh)return
    if(!mobile)recordProgram(mesh)
    if(mesh.userData.relief)relief.add(mesh.geometry)
    use(mesh.geometry)
    use(mesh.userData.horizonShape)
    use(paintAsset(mesh))
    if(mesh.material.map?.image&&mesh.material.map!==setts())use(mesh.material.map)
  })
}
// One immutable dictionary per layout. Assign tile-local IDs after its
// last entry without cloning every shared asset for every probe and pack.
function catalogue(save){
  let shared,local=new Map(),base=0
  function id(item){
    const known=shared?.get(item)??local.get(item)
    if(known!==undefined)return known
    const key=base+local.size
    local.set(item,key)
    save(item)
    return key
  }
  id.seal=()=>{
    shared=local
    base=shared.size
    local=new Map()
    return ()=>local.clear()
  }
  return id
}
const sphere=s=>s&&[...s.center.toArray(),s.radius]
function attribute(a,index=false){
  let data=a.array
  // Difference neighbouring indices only for compression. The cache
  // key can consume the original index column directly.
  if(index&&!probing){
    data=data.slice()
    for(let i=data.length-1;i>0;i--)data[i]-=data[i-1]
  }
  return [store(data),a.itemSize,a.normalized]
}
const prepared=new WeakMap()
const frontageInputs=new Set()
let probing=null
let shapes=[],paints=[],textures=[],nodes=[],batches=instancePage()
const geometry=catalogue(g=>{
  // The window workshop already describes every vertex in these profiles.
  if(g.userData.joinery){
    shapes.push({joinery:g.userData.joinery})
    return
  }
  if(!g.boundingSphere)g.computeBoundingSphere()
  if(g.userData.crown){
    const {clusters,...crown}=g.userData.crown
    shapes.push({crown,clusters:store(clusters),sphere:sphere(g.boundingSphere)})
    // The decoded street budget includes the expanded vertices and indices.
    decoded+=g.index.array.byteLength-clusters.byteLength
    for(const a of Object.values(g.attributes))decoded+=a.array.byteLength
    return
  }
  // The sealed dictionary skips shared shapes on lookup. Each remaining
  // relief is visited once per tile, even if several meshes use it.
  let shape
  if(relief.has(g)){
    if(!probing)shape=prepared.get(g)??compileRelief(g)
    else if(globalThis.reliefWorkers&&g.index.count>=384)probing.push(g)
  }
  const {attributes:columns,index}=shape??g
  const attributes={}
  for(const [name,a] of Object.entries(columns))attributes[name]=attribute(a)
  const levels=shape?.variants?.map(({index,error,shadow,aerial})=>({index:attribute(index,true),error,shadow,aerial}))
  shapes.push({type:g.type,levels,skyline:shape?.skyline,buildings:probing?g.userData.buildings:shape?.ranges,attributes,index:index&&attribute(index,true),sphere:sphere(g.boundingSphere),
    parameters:g.type==='CylinderGeometry'?g.parameters:undefined,groups:g.groups})
})
const images=new WeakMap()
const texture=catalogue(map=>{
  const {width,height,data}=map.image
  const pixels=data??images.get(map)??map.image.getContext('2d').getImageData(0,0,width,height).data
  if(probing&&!data)images.set(map,pixels)
  else images.delete(map)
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
function flush(first,shapeCount){
  const packed=batches.finish(store)
  const page={shapes,paints,textures,nodes,packed,first,shapeCount}
  // Keep the mobile street budget independent of the visibility index.
  // Append the index after the compressed columns so it cannot change
  // a packet boundary, geometry offset or the cost of its metadata.
  let extra=0
  if(indices.length){
    // Both objects already have fields. Subtract the exact ASCII suffix
    // from the encoded length instead of serialising the whole page twice.
    function attach(record,length){
      record.runs=length
      extra+=',"runs":'.length+String(length).length
    }
    attach(packed,bytes)
    for(const [node,runs] of indices){
      attach(node,runs.byteLength)
      store(runs)
    }
    indices.length=0
  }
  emit(page,extra)
  shapes=[];paints=[];textures=[];nodes=[];batches=instancePage()
}
let count=0,instances=0
function visit(o,parent,lod,branch=false){
  const id=++count
  const {footprints,horizonShape,herd,...data}=o.userData
  if(horizonShape)data.horizonShape=geometry(horizonShape)
  // capture updated all matrices before partitioning. Relief registration
  // and frontage proxies write their local transforms directly.
  const node={parent,type:o.type,data,lod,name:o.name||undefined,
    matrix:o.matrix.equals(identity)?undefined:o.matrix.toArray(),
    flags:+o.castShadow+2*o.receiveShadow+4*o.visible+8*o.frustumCulled,order:o.renderOrder||undefined}
  if(o.isMesh){
    node.geometry=geometry(o.geometry)
    node.material=material(paintAsset(o))
    // A shared dictionary can change contents without changing the ids.
    // Include inputs read by visibility, surface finishes and frontage
    // proxies. Zero is an explicit bond, distinct from a missing define.
    if(probing){
      const {defines,transparent,alphaTest,map,depthWrite}=o.material
      node.bond=defines?.BOND
      node.placement=[o.matrixWorld.elements,!!o.bindInstances,!!defines?.BOX,transparent,alphaTest,
        !!map,depthWrite,o.geometry.type,sphere(o.geometry.boundingSphere)]
      const g=o.geometry
      if(o.userData.relief&&!o.isInstancedMesh&&shared.has(g)&&!frontageInputs.has(g)){
        // Local shapes already contribute their columns. A shared shape
        // can change paint or normals without moving its bounding sphere.
        frontageInputs.add(g)
        node.frontageInputs=[...Object.values(g.attributes),g.index].map(a=>attribute(a))
      }
    }
    if(o.isInstancedMesh){
      if(fixtures.has(o))node.fixtures=store(fixtures.get(o))
      if(surfaces.has(o))node.surface=store(surfaces.get(o))
      if(probing){
        const {count,instanceMatrix:m,instanceColor:c,geometry:g}=o
        if(!g.boundingBox)g.computeBoundingBox()
        node.source=[count,m.itemSize,c?.normalized,c?.array.constructor.name,sphere(o.boundingSphere),g.type,g.boundingBox,o.matrixWorld.elements,
          store(m.array.subarray(0,count*m.itemSize)),c&&store(c.array.subarray(0,count*c.itemSize)),o.surfaceIds&&store(o.surfaceIds)]
      }else{
        const clusters=o.geometry.type==='BoxGeometry'&&o.instanceColor?[]:null
        const runs=compileRuns(o,clusters)
        if(runs){
          const tags=finishes(o)
          if(tags)node.finishes=store(tags)
          // Explicit masonry has a compiler-assigned bond instead of
          // per-face classifications. It shares the same spatial index.
          if(clusters?.length&&(tags||o.material.defines?.BOND!==undefined)){
            node.orbit=store(new Float32Array(clusters))
            const aerial=compileAerial(o,clusters)
            if(aerial)node.aerial=store(aerial)
          }
          indices.push([node,runs])
        }
        batches.add(node,o)
      }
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
// A detailed tree model might be shared by just two neighbouring patches.
// Keep one geometry ID across both, but only ship it with those patches.
// Combine shapes with identical consumers into a single download.
const libraries=new Map()
let deferred=0
for(const asset of shared){
  const users=heavy.get(asset)
  if(users){
    const key=[...users].join(',')
    if(!libraries.has(key))libraries.set(key,{users,assets:[]})
    libraries.get(key).assets.push(asset)
    deferred++
  }else if(asset.isTexture)texture(asset)
  else if(asset.isBufferGeometry)geometry(asset)
  else material(asset)
}
flush(0,shapes.length+deferred)
if(!mobile){
  // Match the four heights of each survey cell, including the apron
  // across terrain packet boundaries. The surface still uses the NE-SW cut.
  const [west,north,step]=extent,{field,columns}=surveyGrid()
  const apron=new Uint16Array(257*257)
  for(let row=0;row<=256;row++){
    const offset=((-512-north)/step+row)*columns+(-512-west)/step
    apron.set(field.subarray(offset,offset+257),row*257)
  }
  const courses=await post('/courses',apron)
  emit({courses:store(new Float32Array(await courses.arrayBuffer()))})
}
if(!mobile)emit({programs:[...programs.values()]})
await write('shared')
let library=0
for(const {users,assets} of libraries.values()){
  const first=geometry(assets[0])
  for(let i=1;i<assets.length;i++)geometry(assets[i])
  flush(first)
  for(const i of users)(tiles[i].libraries??=[]).push(library)
  await write('shapes-'+library++)
}
const reset=[geometry.seal(),material.seal(),texture.seal()]
const manifest=[]
function assemble({root,items}){
  instances=0
  for(const clear of reset)clear()
  count=0
  const parents=new Map([[root,0]])
  function branch(o){
    if(!parents.has(o))parents.set(o,visit(o,branch(o.parent),undefined,true))
    return parents.get(o)
  }
  const herds=new Map()
  const frontages=probing?null:collectFrontages(items)
  for(const {o,animal} of items){
    if(animal){
      if(!herds.has(o))herds.set(o,[])
      herds.get(o).push(animal)
    }else{
      if(frontages?.has(o))o.userData.frontage=frontages.get(o)
      visit(o,branch(o.parent))
    }
  }
  if(frontages)for(const proxy of frontages.proxies)visit(proxy,branch(proxy.parent))
  for(const [o,herd] of herds)nodes.push({parent:branch(o),type:'Group',flags:12,data:{herd}})
  if(nodes.length)flush()
  return count+herds.size
}

// Fingerprint the actual uncompressed inputs, including local resource
// numbering, parent transforms and per-instance data. Global survey and
// shared dictionaries are emitted independently on every city change.
let scratch=new Uint8Array(0)
async function fingerprint(tile){
  probing=tile.relief=[]
  assemble(tile)
  frontageInputs.clear()
  probing=null
  // Digest the typed columns directly. Blob would snapshot every slice,
  // then copy the entire packet back from browser storage for hashing.
  let length=0
  for(const part of packets)length+=part.byteLength
  // WebCrypto snapshots its input on invocation. Reuse a single staging
  // buffer across all outstanding digests, sized for the largest tile.
  if(length>scratch.length)scratch=new Uint8Array(length)
  let offset=0
  for(const part of packets){
    scratch.set(new Uint8Array(part.buffer,part.byteOffset,part.byteLength),offset)
    offset+=part.byteLength
  }
  packets.length=decoded=0
  const digest=await crypto.subtle.digest('SHA-256',scratch.subarray(0,length))
  return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')
}

// Only send cache misses. Keep one chunk in flight per worker and give
// the longest ranges a head start. Completion order never assigns IDs.
const workers=[]
function startWorker(){
  return new Promise((resolve,reject)=>{
    const worker=new Worker('/tools/relief-worker.js',{type:'module'})
    worker.onerror=event=>reject(Error('Relief worker startup failed: '+event.message))
    worker.onmessage=()=>resolve(worker)
  })
}
async function simplify(tiles){
  const jobs=[]
  let chunk
  for(const tile of tiles)for(const g of tile.relief){
    if(!chunk||chunk.cost>=32768){
      chunk={cost:0,shapes:[]}
      jobs.push(chunk)
    }
    chunk.cost+=g.index.count
    chunk.shapes.push(g)
  }
  if(!jobs.length)return
  jobs.sort((a,b)=>a.cost-b.cost)
  const additional=Math.min(jobs.length,globalThis.reliefWorkers)-workers.length
  if(additional>0)workers.push(...await Promise.all(Array.from({length:additional},startWorker)))
  await Promise.all(workers.map(async worker=>{
    while(jobs.length){
      const {shapes}=jobs.pop()
      const results=await new Promise((resolve,reject)=>{
        worker.onmessage=({data})=>resolve(data)
        worker.onerror=event=>reject(Error('Relief worker failed: '+event.message))
        worker.onmessageerror=()=>reject(Error('Invalid relief worker response'))
        worker.postMessage(shapes.map(g=>({attributes:g.attributes,index:g.index,buildings:g.userData.buildings})))
      })
      for(let i=0;i<shapes.length;i++)prepared.set(shapes[i],results[i])
    }
  }))
}
const batchSize=24
async function lookup(first){
  if(first>=tiles.length)return
  const batch=tiles.slice(first,first+batchSize)
  const keys=await Promise.all(batch.map(async(tile,i)=>[first+i,await fingerprint(tile)]))
  const cached=await (await post('/tiles',JSON.stringify(keys))).json()
  return {first,batch,cached}
}
async function prepare({batch,cached}){
  const missing=batch.filter((_,i)=>!cached[i])
  await Promise.all([simplify(missing),!mobile&&visibility(missing,post)])
}
let population=0
async function pack({first,batch,cached}){
  for(const [i,tile] of batch.entries()){
    const {bounds,kind,root}=tile
    let info=cached[i]
    if(!info){
      const nodes=assemble(tile)
      info={bytes:decoded,nodes,instances}
      await write(first+i,info)
    }
    population+=info.instances
    const reach=kind==='ornament'||kind==='structure'?Math.max(...tile.items.map(({o})=>o.userData.maxRange??800)):kind==='fine'?90:undefined
    manifest.push({bounds,western:root===local,kind,reach,bytes:info.bytes,nodes:info.nodes,libraries:tile.libraries})
    tile.items.length=0
    for(const g of tile.relief)prepared.delete(g)
    tile.relief.length=0
  }
}
// One batch per stage. Dispatch work before fingerprinting the following
// batch. The packet writer is synchronous for both probing and packing,
// and only the oldest batch ever writes archives or manifest entries.
let next=await lookup(0),current
while(next){
  const [,following]=await Promise.all([prepare(next),lookup(next.first+batchSize),current&&pack(current)])
  current=next
  next=following
}
if(current)await pack(current)
for(const worker of workers)worker.terminate()
await Promise.all([...pending,survey,lighting])
await post('/city/tiles.json',JSON.stringify(manifest))
export const stats={tiles:tiles.length,instances:population}
