import {paintRecord} from '../src/core/archivePaint.js'
import {attributeColumn,normalPage} from './geometry-packing.js'
import {compileAerial} from './aerial.js'
import {finishes} from './finishes.js'
import {visibility} from './visibility.js'
import {shareRelief,compileRelief,collectFrontages} from './relief.js'
import * as T from 'three'
import {taperSides,glazingGrid} from '../src/core/visible.js'
import {compileRuns,profiled} from '../src/core/instanceRuns.js'
import {extent} from '../src/data/heights.js'
import {surveyGrid} from '../src/landscape/terrain.js'
import {setts,deckMetal} from '../src/landscape/sett.js'
import {streetLayout} from './street-layout.js'
import {instancePage} from './instance-packing.js'
import {placementColumns} from '../src/world/placements.js'
import {compileJobs} from './compile-jobs.js'
import {post,store,emit,write,decoded,bytes,charge,finishWrites} from './city-packets.js'

export const fixtures=new WeakMap()
const programs=new Map()

// The renderer pads its bounding spheres for culling. Project the actual
// placements into the street directory instead. A tall spire or a long
// party wall should not reserve the neighbouring street on every approach.
function streetBounds({items}){
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
  const scratch=new Float64Array(12),centre=new T.Vector3(),half=new T.Vector3()
  function include(x,z,w,d){
    left=Math.min(left,x-w);top=Math.min(top,z-d)
    right=Math.max(right,x+w);bottom=Math.max(bottom,z+d)
  }
  for(const {o,x,z,r,animal} of items){
    // Keep the complete envelope for moving objects and LOD groups.
    if(animal||!o.isInstancedMesh||!o.userData.levels||o.children.length||o.userData.shimmer){
      include(x,z,r,r)
      continue
    }
    const {geometry,instanceMatrix:m}=o
    if(!geometry.boundingBox)geometry.computeBoundingBox()
    geometry.boundingBox.getCenter(centre)
    geometry.boundingBox.getSize(half).multiplyScalar(.5)
    const {values:v,column:c,start}=placementColumns({positions:m.array,stride:m.itemSize},o.matrixWorld.elements,scratch)
    for(let i=0;i<o.count;i++){
      const a=start(i),b=a+c,d=b+c,p=d+c
      include(v[p]+v[a]*centre.x+v[b]*centre.y+v[d]*centre.z,
        v[p+2]+v[a+2]*centre.x+v[b+2]*centre.y+v[d+2]*centre.z,
        Math.abs(v[a])*half.x+Math.abs(v[b])*half.y+Math.abs(v[d])*half.z,
        Math.abs(v[a+2])*half.x+Math.abs(v[b+2])*half.y+Math.abs(v[d+2])*half.z)
    }
  }
  if(!Number.isFinite(left+top+right+bottom))throw Error('Invalid street extent')
  return [Math.floor(left),Math.floor(top),Math.ceil(right),Math.ceil(bottom)]
}
// A district can introduce a new shader long after the first frame.
// Record the inputs that affect linking, without shipping any of its
// vertices, texture pixels or per-instance values ahead of the street.
export function recordProgram(mesh,variants){
  const {material:m,geometry:g,userData:d}=mesh
  if(!m.isMeshLambertMaterial)return
  const fixture=fixtures.has(mesh),taper=!!taperSides(g),grid=!!glazingGrid(g)
  const level=!!d.level,instanced=!!mesh.isInstancedMesh,coloured=!!mesh.instanceColor,stream=!!d.levels
  const box=g.type==='BoxGeometry',glass=g.type==='WindowGlass'
  // Material settings are fixed during the ownership walk. Only describe
  // a given set of mesh switches once for each material in that walk.
  if(variants){
    const mask=+level+2*instanced+4*coloured+8*stream+16*fixture+32*box+64*glass+128*grid+256*taper
    let seen=variants.get(m)
    if(!seen)variants.set(m,seen=new Set())
    if(seen.has(mask))return
    seen.add(mask)
  }
  const {defines,side,vertexColors,transparent,alphaTest,flatShading,fog,toneMapped}=m
  const paint={defines,side,vertexColors,transparent,alphaTest,flatShading,fog,toneMapped}
  const sample={paint,level,instanced,coloured,stream,mapped:!!m.map,fixture,box,glass,grid,taper}
  const key=JSON.stringify(sample)
  if(!programs.has(key))programs.set(key,sample)
}

export function prepareStreets(local,group,units){
  const reuse=shareRelief([local,group])
  console.log('Shared relief',reuse.reused,'shapes,',reuse.vertices,'vertices')
  const compiler=compileJobs()
  if(globalThis.freshDrawing&&globalThis.reliefWorkers){
    const shapes=new Set()
    const collect=o=>{
      if(o.userData.relief&&o.geometry?.index?.count>=384)shapes.add(o.geometry)
    }
    for(const root of [local,group,...units])root.traverse(collect)
    compiler.prepare(shapes)
  }
  return compiler
}

export async function packCity({local,group,relief,surfaceBake,atlasBake,skyline,mark}){
  // Layout fixes roof order. Compress it immediately while the atlas
  // still owns the packet writer, so the baker need not wait for meshes.
  const tiles=await streetLayout(local,group)
  const roofs=post('/city/skyline.bin',skyline())
  const [surfaces]=await Promise.all([surfaceBake,atlasBake])
  mark('bakes')
  const [,streets]=await Promise.all([roofs,packStreets(tiles,surfaces,relief,local,mark)])
  return streets
}

// A separately compiled range has no indices into the city dictionary.
// Its permanent fabric and close fittings can be loaded independently.
export function packUnit(tile,surfaces,prepared){
  return packStreets([tile],surfaces,{prepared})
}

async function packStreets(tiles,surfaces,compiler,local,mark){
  const {prepared=new WeakMap()}=compiler
  const independent=!local

  // Workshops author the same plain paint independently. Intern the complete
  // archive record before computing tile ownership so shared paint survives
  // retirement of its first street. Keep the original materials untouched for
  // animated meshes, textured surfaces and custom interior shaders.
  const opaque=new Map(),aliases=new WeakMap()
  const workshopDefines=new Set(['BOX','BOND','MASONRY','PROFILE','JOINERY','PANE'])
  function paintAsset(mesh){
    // Keep profiled window groups intact. Their size controls whether a
    // distant section is promoted to the nearby joinery profile.
    if(profiled(mesh.geometry))return mesh.material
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
  const relief=new WeakSet()
  const variants=new WeakMap()
  const owners=new WeakMap(),shared=new Set(),heavy=new WeakMap(),fieldAssets=new Set()
  const pageable=new Map()
  for(const [i,tile] of tiles.entries()){
    function use(asset){
      if(!asset)return
      if(tile.kind==='field')fieldAssets.add(asset)
      const first=owners.get(asset)
      if(first===undefined){
        owners.set(asset,i)
        return
      }
      if(first===i)return
      if(!shared.has(asset)){
        shared.add(asset)
        // Large shapes keep their exact user sets. Pool medium shapes
        // and texture pixels to bound the requests from a single street.
        let size=0
        if(asset.isBufferGeometry&&!asset.userData.joinery){
          size=Object.values(asset.attributes).reduce((n,a)=>n+a.array.byteLength,0)
          if(size>=24576)heavy.set(asset,new Set([first]))
          else size+=asset.index?.array.byteLength??0
        }else if(asset.isTexture&&!asset.userData.spray)size=asset.image.width*asset.image.height*4
        if(!heavy.has(asset)&&size>=(asset.isTexture?16384:4096))
          pageable.set(asset,{asset,size,users:new Set([first])})
      }
      heavy.get(asset)?.add(i)
      pageable.get(asset)?.users.add(i)
    }
    for(const {o,animal} of tile.items)if(!animal)o.traverse(mesh=>{
      if(!mesh.isMesh)return
      recordProgram(mesh,variants)
      if(mesh.userData.relief)relief.add(mesh.geometry)
      use(mesh.geometry)
      use(mesh.userData.nearShape)
      use(mesh.userData.horizonShape)
      use(paintAsset(mesh))
      if(mesh.material.map?.image&&mesh.material.map!==setts()&&mesh.material.map!==deckMetal())use(mesh.material.map)
    })
  }
  // One immutable street dictionary. Assign tile-local IDs after its
  // last entry without cloning every shared asset for every probe and pack.
  function catalogue(save){
    let shared,local=new Map(),base=0
    function id(item){
      const known=shared?.get(item)??local.get(item)
      if(known!==undefined)return known
      const key=id.reserve(item)
      save(item,key)
      return key
    }
    id.reserve=item=>{
      const key=base+local.size
      local.set(item,key)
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
  const commands=[]
  function attribute(a,index=false){
    return attributeColumn(a,store,probing?null:commands,index?'index':null)
  }
  // Distant frontages use the welded high-detail faces of their shared
  // mouldings. A cached library supplies slots but no CPU-side meshes.
  // Materialise only the shapes needed by a street that is rebuilding.
  function reliefShape(g){
    if(!prepared.has(g)){
      if(!shared.has(g))return compileRelief(g)
      const source=g.clone()
      if(g.userData.buildings)source.userData={buildings:g.userData.buildings.map(pair=>pair.slice())}
      prepared.set(g,compileRelief(source))
    }
    return prepared.get(g)
  }
  const frontageShapes=new WeakMap()
  function frontageShape(g){
    if(!shared.has(g))return g
    if(!frontageShapes.has(g)){
      const {attributes,index}=reliefShape(g),shape=new T.BufferGeometry()
      const column=a=>new T.BufferAttribute(a.array,a.itemSize,a.normalized)
      for(const [name,a] of Object.entries(attributes))shape.setAttribute(name,column(a))
      shape.setIndex(column(index))
      frontageShapes.set(g,shape)
    }
    return frontageShapes.get(g)
  }
  const frontageInputs=new Set()
  let probing=null,street,ordinal
  let shapes=[],paints=[],textures=[],nodes=[],batches=instancePage(),normals=normalPage()
  const geometry=catalogue((g,slot)=>{
    const page=pageable.get(g)
    if(page){
      page.slot=slot
      if(probing)probing.shapeCount++
      shapes.push({deferred:true})
    }else saveShape(g)
  })
  // Visibility and tree-stand registration need the measured extents
  // independently of whether a single branch reaches a render pass.
  function plantBounds(g){
    if(!g.boundingBox)g.computeBoundingBox()
    const box=g.boundingBox.isEmpty()?[]:[...g.boundingBox.min.toArray(),...g.boundingBox.max.toArray()]
    return {box,sphere:sphere(g.boundingSphere)}
  }
  function saveShape(g){
    // Count every emitted shape across page boundaries so an unchanged
    // relief can be located within the previous street or library.
    const ordinalOfShape=probing?probing.shapeCount++:0
    // The window workshop already describes every vertex in these profiles.
    if(g.userData.joinery){
      shapes.push({joinery:g.userData.joinery})
      return
    }
    if(!g.boundingSphere)g.computeBoundingSphere()
    const {center,radius}=g.boundingSphere
    if(!Number.isFinite(center.x+center.y+center.z+radius))
      throw Error(`Invalid bounds for ${g.name||g.type} near ${center.toArray()}`)
    if(g.userData.thorn){
      shapes.push({thorn:g.userData.thorn,...plantBounds(g)})
      charge(g.index.array.byteLength)
      for(const a of Object.values(g.attributes))charge(a.array.byteLength)
      return
    }
    if(g.userData.ivy){
      const {values,count}=g.userData.ivy
      shapes.push({ivy:store(values),count,...plantBounds(g)})
      charge(g.index.array.byteLength-values.byteLength)
      for(const a of Object.values(g.attributes))charge(a.array.byteLength)
      return
    }
    if(g.userData.treeShape||g.userData.paving){
      const {form,points}=g.userData.treeShape??{points:g.userData.paving}
      if(form)shapes.push({tree:form,points:store(points),...plantBounds(g)})
      else shapes.push({paving:store(points)})
      // The decoded street budget includes the expanded vertices and indices.
      charge(g.index.array.byteLength-points.byteLength)
      for(const a of Object.values(g.attributes))charge(a.array.byteLength)
      return
    }
    // The sealed dictionary skips shared shapes on lookup. Each remaining
    // relief is visited once per tile, even if several meshes use it.
    let shape
    if(relief.has(g)){
      if(!probing)shape=reliefShape(g)
      else if(g.index.count>=384)probing.push([g,ordinalOfShape])
    }
    const {attributes:columns,index}=shape??g
    if(index&&columns.position){
      const limit=columns.position.count,ids=index.array
      for(let i=0;i<ids.length;i++)if(ids[i]>=limit)
        throw Error(`${g.name||g.type} index ${i} refers to vertex ${ids[i]} of ${limit} near ${center.toArray()}`)
    }
    const attributes={}
    for(const [name,a] of Object.entries(columns)){
      const field=name==='normal'&&!probing?normals.derive(columns,index):undefined
      attributes[name]=field??attributeColumn(a,store,probing?null:commands,name)
    }
    const levels=shape?.variants?.map(({index,error,shadow,aerial})=>({index:attribute(index,true),error,shadow,aerial}))
    shapes.push({type:g.type,strip:g.userData.strip,levels,skyline:shape?.skyline,buildings:probing?g.userData.buildings:shape?.ranges,attributes,index:index&&attribute(index,true),sphere:sphere(g.boundingSphere),
      parameters:g.type==='CylinderGeometry'?g.parameters:undefined,groups:g.groups})
  }
  const images=new WeakMap()
  function texturePixels(map){
    const {width,height,data}=map.image
    const pixels=data??images.get(map)??map.image.getContext('2d').getImageData(0,0,width,height).data
    if(probing&&!data)images.set(map,pixels)
    else images.delete(map)
    return store(new Uint8Array(pixels.buffer,pixels.byteOffset,pixels.byteLength))
  }
  const texture=catalogue((map,slot)=>{
    const {width,height}=map.image
    const page=pageable.get(map)
    if(page)page.slot=slot
    const {wrapS,wrapT,magFilter,minFilter,generateMipmaps,flipY,anisotropy,colorSpace,format,type}=map
    const {triplanar,leafOptics,spray}=map.userData
    textures.push({width,height,spray,data:page||spray?undefined:texturePixels(map),
      userData:triplanar||leafOptics?{triplanar,leafOptics}:undefined,
      repeat:map.repeat.toArray(),offset:map.offset.toArray(),wrapS,wrapT,magFilter,minFilter,generateMipmaps,flipY,anisotropy,colorSpace,format,type})
  })
  const material=catalogue(m=>{
    const record=m.isMaterial?paintRecord(m):m
    if(m.map?.image)record.map=m.map===setts()?-1:m.map===deckMetal()?-2:texture(m.map)
    paints.push(record)
  })
  const indices=[]
  function flush(first,shapeCount){
    const {packed,input}=batches.finish(store)??{}
    const field=normals.finish(store,charge)
    if(packed)Object.assign(packed,{offset:bytes,words:0,positions:0,size:bytes+batches.bytes})
    const page={shapes,paints,textures,nodes,packed,normals:field,first,shapeCount}
    if(independent)page.independent=true
    // Keep the street budget independent of the visibility index.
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
      attach(packed,0)
      for(const [node,runs] of indices){
        attach(node,runs.byteLength)
        store(runs)
      }
      indices.length=0
    }
    emit(page,extra,commands,input)
    shapes=[];paints=[];textures=[];nodes=[];batches=instancePage();normals=normalPage()
  }
  let count=0,instances=0,compactSaving=0
  // Probe pages retain their columns until the whole tile is copied to
  // scratch. The next synchronous assembly can then reuse those buffers,
  // even while the digest worker is still reading its private copy.
  const columns=[],used=new Uint32Array(31)
  // Keep probe transforms and bounds at their original precision without
  // formatting the same world matrix twice for every instance batch.
  function placement(o){
    const g=o.geometry,s=g.boundingSphere,b=o.isInstancedMesh&&o.boundingSphere
    const length=16+(s?4:0)+(b?4:0)+(o.isInstancedMesh?6:0)
    const pool=columns[length]??=[]
    const values=pool[used[length]++]??=new Float64Array(length)
    values.set(o.matrixWorld.elements)
    let at=16
    if(s){s.center.toArray(values,at);values[at+3]=s.radius;at+=4}
    if(b){b.center.toArray(values,at);values[at+3]=b.radius;at+=4}
    if(o.isInstancedMesh){
      if(!g.boundingBox)g.computeBoundingBox()
      g.boundingBox.min.toArray(values,at)
      g.boundingBox.max.toArray(values,at+3)
    }
    return [store(values),!!s,!!b]
  }
  function activeColumn(attribute,count){
    const {array,itemSize}=attribute,length=count*itemSize
    return store(length===array.length?array:array.subarray(0,length))
  }
  function visit(o,parent,lod,branch=false){
    const id=++count
    const {footprints,nearShape,horizonShape,herd,...data}=o.userData
    if(nearShape)data.nearShape=geometry(nearShape)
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
        node.placement=[placement(o),!!o.bindInstances,!!defines?.BOX,transparent,alphaTest,
          !!map,depthWrite,o.geometry.type]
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
          const {count,instanceMatrix:m,instanceColor:c}=o
          if(o.paintSlots)for(const [slot,paint] of o.paintSlots){
            if(c?.array instanceof Float32Array&&!c.normalized&&!o.userData.source)
              paint.slots.push([street,ordinal,slot])
            else paint.blocked=true
          }
          ordinal++
          node.source=[count,m.itemSize,c?.normalized,c?.array.constructor.name,
            activeColumn(m,count),c&&activeColumn(c,count),o.surfaceIds&&store(o.surfaceIds)]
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
          compactSaving+=batches.add(node,o)
        }
        instances+=o.count
      }
    }else if(!o.isGroup&&!o.isLOD)throw Error('Unsupported city object '+o.type)
    nodes.push(node)
    if(bytes+batches.bytes+normals.bytes>=512*1024||nodes.length>=256)flush()
    if(branch)return id
    for(const child of o.children){
      // A nested workshop inside a distance switch travels with that
      // switch. Flatten its frame here just as on an ordinary street.
      if(child.placementRecords){
        for(const record of child.placementRecords)visit(record,id)
        continue
      }
      const level=o.isLOD&&o.levels.find(l=>l.object===child)
      visit(child,id,level?[level.distance,level.hysteresis]:undefined)
    }
  }
  const identity=new T.Matrix4()
  // A detailed tree model might be shared by just two neighbouring patches.
  // Keep one geometry ID across both, but only ship it with those patches.
  // Combine shapes with identical consumers into a single download.
  const libraries=new Map()
  const jobs=[]
  function register(asset){
    const users=heavy.get(asset)
    if(users){
      const key=[...users].join(',')
      if(!libraries.has(key))libraries.set(key,{users,assets:[]})
      libraries.get(key).assets.push(asset)
    }else if(asset.isTexture)texture(asset)
    else if(asset.isBufferGeometry)geometry(asset)
    else material(asset)
  }
  function schedule(users,items,first){
    const id=jobs.length
    for(const i of users)(tiles[i].libraries??=[]).push(id)
    jobs.push({id,first,items})
  }
  function reserveLibraries(){
    let count=0
    for(const {users,assets} of libraries.values()){
      const first=geometry.reserve(assets[0])
      for(let i=1;i<assets.length;i++)geometry.reserve(assets[i])
      schedule(users,assets.map(asset=>({asset})),first)
      count+=assets.length
    }
    libraries.clear()
    return count
  }
  // Keep the dictionary slots independent of delivery order. A field
  // texture shared across the county should not bring a shop sign along
  // with it. Group by consuming tile kinds, then by breadth of use.
  function reservePages(){
    const current=new Map(),pages=[]
    for(const item of [...pageable.values()].sort((a,b)=>a.users.size-b.users.size)){
      const kinds=new Set()
      for(const id of item.users)kinds.add(tiles[id].kind??'street')
      const key=[...kinds].sort().join(',')
      let page=current.get(key)
      if(!page||page.size+item.size>1024*1024){
        page={items:[],users:new Set(),size:0}
        current.set(key,page)
        pages.push(page)
      }
      page.items.push(item)
      page.size+=item.size
      for(const id of item.users)page.users.add(id)
    }
    for(const {items,users} of pages)schedule(users,items)
    pageable.clear()
  }
  function assembleLibrary({items,first}){
    const pixels=[]
    for(const {asset,slot} of items){
      if(first===undefined&&slot===undefined)throw Error('Unregistered shared asset')
      if(asset.isTexture)pixels.push([slot,texturePixels(asset)])
      else{
        saveShape(asset)
        if(slot!==undefined)shapes.at(-1).slot=slot
        if(probing&&relief.has(asset))shapes.at(-1).relief=true
      }
    }
    if(first!==undefined)flush(first)
    else{
      emit({shapes,pixels,paints:[],textures:[],nodes:[],normals:normals.finish(store,charge)},0,commands)
      shapes=[]
      normals=normalPage()
    }
  }
  if(!independent){
    // Keep field shape and paint IDs stable across architectural edits.
    // Detailed boughs remain lazy libraries.
    // Their slots precede the small shared dictionary and can fill in any order.
    for(const asset of fieldAssets)if(shared.has(asset)&&heavy.has(asset))register(asset)
    const firstShared=reserveLibraries()
    for(const asset of fieldAssets)if(shared.has(asset)&&!heavy.has(asset))register(asset)
    for(const asset of shared)if(!fieldAssets.has(asset))register(asset)
    let deferred=0
    for(const {assets} of libraries.values())deferred+=assets.length
    flush(firstShared,firstShared+shapes.length+deferred)
    {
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
    emit({programs:[...programs.values()]})
    await write('shared')
    reserveLibraries()
    reservePages()
  }
  const reset=[geometry.seal(),material.seal(),texture.seal()]
  const manifest=[]
  function assemble({root,items,index}){
    street=index
    ordinal=0
    instances=compactSaving=0
    for(const clear of reset)clear()
    count=0
    const parents=new Map([[root,0]])
    function branch(o){
      if(!parents.has(o))parents.set(o,visit(o,branch(o.parent),undefined,true))
      return parents.get(o)
    }
    const herds=new Map()
    const frontages=probing?null:collectFrontages(items,frontageShape)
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

  if(independent){
    const tile=tiles[0],nodes=assemble(tile)
    return {bounds:streetBounds(tile),western:false,bytes:decoded,compactSaving,nodes}
  }

  // The same writer describes raw inputs for both queues. The layout
  // supplies field extents separately from the geometry columns.
  function probe(job,draw){
    probing=job.relief=[]
    probing.shapeCount=0
    used.fill(0)
    draw(job)
    frontageInputs.clear()
    probing=null
    return job.kind==='field'?new Int32Array(job.bounds):null
  }
  async function packLibraries({batch,cached}){
    for(const [i,job] of batch.entries()){
      if(cached[i]){
        for(const {asset} of job.items)if(asset.isTexture)images.delete(asset)
      }else{
        assembleLibrary(job)
        await write('shapes-'+job.id,true)
      }
    }
  }
  let population=0
  async function pack({first,batch,cached}){
    for(const [i,tile] of batch.entries()){
      const {kind,root}=tile
      let info=cached[i]
      if(!info){
        const nodes=assemble(tile)
        info={bytes:decoded,compactSaving,nodes,instances,bounds:kind==='field'?tile.bounds:streetBounds(tile)}
        await write(first+i,info)
      }
      population+=info.instances
      const reach=kind==='ornament'||kind==='structure'?Math.max(...tile.items.map(({o})=>o.userData.maxRange??800)):kind==='fine'?90:undefined
      manifest.push({bounds:info.bounds,western:root===local,kind,reach,bytes:info.bytes,compactSaving:info.compactSaving,nodes:info.nodes,libraries:tile.libraries})
      tile.items.length=0
      for(const [g] of tile.relief)prepared.delete(g)
      tile.relief.length=0
    }
  }
  try{
    const hits=await compiler.run('/libraries',jobs,probe,assembleLibrary,packLibraries)
    console.log('Shape libraries',hits,'reused of',jobs.length)
    mark('libraries')
    tiles.forEach((tile,index)=>tile.index=index)
    await compiler.run('/tiles',tiles,probe,assemble,pack,missing=>visibility(missing,post))
    await Promise.all([finishWrites(),compiler.finish()])
    mark('tiles')
    return {manifest,population}
  }finally{
    compiler.close()
  }
}
