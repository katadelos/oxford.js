import {archivePaint} from './archivePaint.js'
import {profile,rasterPath} from '../engine/profile.js'
import {unpackLights} from '../lighting/lightArchive.js'
import {pageDoors} from '../activity/doors.js'
import * as T from 'three'
import {AffineInstances} from './instanceGeometry.js'
import {PaletteAttribute} from './paletteAttribute.js'
import {lettering} from './signs.js'
import {tradePaper} from '../architecture/tradePaint.js'
import {windowShape} from './windowShapes.js'
import {textureReader} from './lazyTextures.js'
import {bindings as books} from '../university/libraryPaint.js'
import {canvasArt} from '../university/sheldonianPaint.js'
import {almanack,bindings as presses} from '../districts/radcliffe/cameraPaint.js'
import {emblem} from '../districts/north/eaglePaint.js'
import {restoreCity} from './cityState.js'
import {restoreGround} from '../landscape/ground.js'
import {setts,deckMetal} from '../landscape/sett.js'
import {treeShape} from '../landscape/v2/treeShapes.js'
import {thornSection} from '../landscape/v2/thornSections.js'
import {hedgeSprays} from '../landscape/v2/hedgeLeaves.js'
import {ivyGeometry} from '../landscape/ivyGeometry.js'
import {ivySprays} from '../landscape/ivyTexture.js'
import {cutPaving} from '../survey/flagstones.js'
import {installPlots} from '../survey/plotIndex.js'
import {installOutlines,mapFields} from '../survey/plan.js'
import {stream} from './stream.js'
import {attachFixtures} from '../lighting/night.js'

const restoreTexture=textureReader([lettering,tradePaper,books,canvasArt,almanack,presses,emblem])
const arrays={Float32Array,Float64Array,Int32Array,Uint32Array,Uint16Array,Uint8Array}
function sphere([x,y,z,r]){
  return new T.Sphere(new T.Vector3(x,y,z),r)
}

// Keep one geometry identity through registration, shadows and colour.
// A stand can use the measured boxes of three tiers but draw just one.
// Expand only on a vertex or index read, then restore plain properties.
function expandShape({joinery,tree,thorn,ivy,count,sphere:bounds,box},points,section){
  if(joinery)return windowShape(joinery,joinery.part)
  function build(){
    if(ivy)return ivyGeometry(points,count)
    if(!thorn)return treeShape(tree,points)
    const {management,variant,repeats,part}=thorn
    section.parts??=thornSection(management,variant,'near',repeats)
    return section.parts[part]
  }
  const lazy=import.meta.webgpu&&profile.compact&&tree?.kind!=='stand'&&tree?.kind!=='ashmolean'
  const g=lazy?new T.BufferGeometry():build()
  g.boundingSphere=sphere(bounds)
  if(lazy){
    g.boundingBox=new T.Box3().setFromArray(box)
    function expand(){
      const {attributes,index}=build()
      Object.defineProperties(g,{
        attributes:{value:attributes,writable:true},
        index:{value:index,writable:true}
      })
    }
    Object.defineProperties(g,{
      attributes:{configurable:true,get(){expand();return this.attributes}},
      index:{configurable:true,get(){expand();return this.index}}
    })
  }
  return g
}

// Each street needs only a fraction of the shared window patterns and
// stand crowns. Keep their recipes in the dictionary, but let the streets
// own the vertices. A short return can reuse recently released shapes.
const spareShapes=new Set()
let spareBytes=0
class SharedShape{
  constructor(recipe,points){
    this.recipe=recipe
    this.points=points
    this.users=0
  }
  acquire(){
    if(spareShapes.delete(this))spareBytes-=this.bytes
    if(!this.geometry){
      const g=expandShape(this.recipe,this.points)
      this.bytes=g.index.array.byteLength
      for(const a of Object.values(g.attributes))this.bytes+=a.array.byteLength
      this.geometry=g
    }
    this.users++
    return this.geometry
  }
  dispose(){
    if(--this.users)return
    spareShapes.add(this)
    spareBytes+=this.bytes
    while(spareBytes>8*1024*1024)spareShapes.values().next().value.evict()
  }
  evict(){
    if(!spareShapes.delete(this))return
    spareBytes-=this.bytes
    this.geometry.dispose()
    this.geometry=null
  }
}

// Heavy shapes have consecutive IDs. Mixed libraries own sparse slots
// in the same dictionary. Both outlive their last street only until
// retirement. Keep the texture descriptors referenced by shared paints.
export function releaseLibrary({shapes,textures,images},{first,end,slots,pixels}){
  function release(i){
    const shape=shapes[i]
    if(shape instanceof SharedShape)shape.evict()
    else shape.dispose()
    shapes[i]=undefined
  }
  if(slots)for(const i of slots)release(i)
  else for(let i=first;i<end;i++)release(i)
  if(pixels)for(const i of pixels){
    const t=textures[i]
    if(t){
      t.dispose()
      t.image.data=null
    }else images.delete(i)
  }
}
function paint({map,...record},textures){
  const m=archivePaint(record)
  if(map!==undefined)m.map=map===-1?setts():map===-2?deckMetal():textures[map]
  return m
}

// Both projections consume the same shapes, instance columns and finishes.
// Only the interactive viewer needs a live Three.js hierarchy.
function sceneNode({type,matrix},geometry,material,stride){
  const Instances=stride===12?AffineInstances:T.InstancedMesh
  const node=type==='Group'?new T.Group():type==='LOD'?new T.LOD():
    stride?new Instances(geometry,material,0):new T.Mesh(geometry,material)
  if(matrix)node.applyMatrix4(new T.Matrix4().fromArray(matrix))
  return node
}

// These stand-ins only reach renderer.compile. The normal lighting and
// stream selectors choose their shaders just as they do on a live tile.
function programSample({paint,level,instanced,coloured,stream,mapped,fixture,box,glass,grid,taper}){
  const material=Object.assign(new T.MeshLambertMaterial(),paint)
  if(mapped)material.map=new T.Texture()
  const shape=taper?new T.CylinderGeometry(1,1,1,3):new T.BufferGeometry()
  if(box)shape.type='BoxGeometry'
  if(glass){
    shape.type='WindowGlass'
    shape.userData.joinery={kind:grid?'square':'plain'}
  }
  const mesh=instanced?new T.InstancedMesh(shape,material,0):new T.Mesh(shape,material)
  if(coloured)mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(0),3)
  if(fixture)attachFixtures(mesh,new Float32Array(0))
  mesh.userData.level=level
  if(stream)mesh.userData.levels=[]
  if(stream&&box&&coloured&&level){
    mesh.staticRuns=new Uint8Array(0)
    mesh.finishes=new Uint16Array(0)
  }
  return mesh
}

// Keep the survey and mesh transfers concurrent. The worker inflates
// bounded pages instead of retaining a second copy of the entire city.
export function cityArchive(url,{download,libraries,survey,onReady}={}){
  let dependencies=libraries?.map(library=>library.ready)
  const pages=[]
  let finished=false,error,wake
  function notify(){
    if(!unpack.ready&&(error||!dependencies&&(pages.length||finished))){
      unpack.ready=true
      onReady?.()
    }
    wake?.()
  }
  function failed(e){
    error=e
    // A failed shape library can strand an otherwise healthy street at
    // its credit limit. Release queued pages and drain the remaining ones.
    for(const page of pages)page.consumed()
    pages.length=0
    notify()
  }
  // Inflate this street in parallel with its shared shapes. Wait for
  // every referenced slot to be live before constructing any meshes.
  if(dependencies)Promise.all(dependencies).then(()=>{dependencies=null;notify()},failed)
  function receive(bytes){
    return stream({op:'city',url,bytes,survey},page=>{
      if(error)return page.consumed()
      pages.push(page)
      notify()
    })
  }
  const request=download?download.then(receive):receive()
  request.then(()=>{finished=true;notify()},failed)
  function* read(){
    while(!pages.length){
      if(error)throw error
      if(finished)return
      yield new Promise(resolve=>{wake=resolve})
      wake=null
    }
    const {bytes,record,consumed,grid}=pages.shift()
    consumed()
    const cuts=record.cuts
    function view([type,offset,n]){
      // Descriptors use original archive addresses. Each compacted
      // vertex column shifts all following views by the same byte count.
      if(cuts){
        let lo=0,hi=cuts.length/2
        while(lo<hi){
          const mid=(lo+hi)>>1
          if(cuts[2*mid]<=offset)lo=mid+1
          else hi=mid
        }
        if(lo)offset-=cuts[2*lo-1]
      }
      return new arrays[type](bytes,offset,n)
    }
    return {record,view,bytes,grid}
  }
  function* unpack(options){
    const acquired=new Set()
    try{
      yield* install(options,acquired)
    }finally{
      // A truncated archive never hands its assets to retireDistrict.
      for(const shape of acquired)shape.dispose()
      if(libraries)for(const library of libraries)library.dispose()
    }
  }
  function* install({group,draws,builder,plots,western,lighting,shared,resources,physical,library},acquired){
    while(dependencies){
      if(error)throw error
      yield new Promise(resolve=>{wake=resolve})
      wake=null
    }
    // A street appends its own shapes after the shared IDs. Keep only
    // that tail instead of copying thousands of references per packet.
    let base=shared?.shapes.length??0
    let {shapes,paints,textures}=resources??{
      shapes:[],paints:shared?.paints.slice(),textures:shared?.textures.slice()
    }
    let expanded=false
    function shapeAt(id){
      if(id===undefined)return
      const shape=id<base?shared.shapes[id]:shapes[id-base]
      if(!(shape instanceof SharedShape))return shape
      if(acquired.has(shape))return shape.geometry
      if(!shape.geometry)expanded=true
      const geometry=shape.acquire()
      acquired.add(shape)
      return geometry
    }
    const create=draws?.create??sceneNode,objects=[group],state=physical??{}
    if(shared&&group)group.userData.buffers=[]
    let page,thorns,independent=false
    while((page=yield* read())){
      const {record:r,view}=page
      if(shared&&group&&page.bytes.byteLength)group.userData.buffers.push(page.bytes)
      if(r.hinges)pageDoors(view(r.hinges),r.styles,mesh=>draws?draws.add(mesh):group.add(mesh))
      else if(r.courses)resources.courses=view(r.courses)
      else if(r.programs)resources.programs=r.programs.map(programSample)
      else if(r.ground){state.ground=r.ground;state.groundView=view}
      else if(r.roads)yield restoreGround(state.ground,state.groundView,r.roads,view)
      else if(r.physical)plots.physical.register(r.physical,r.fittingLength)
      else if(r.panels){
        state.panels=view(r.panels)
        state.order=view(r.order)
        if(r.fittings){state.fittings=view(r.fittings);state.ids=view(r.ids)}
      }
      else if(r.rectangles)state[r.key]=page.grid
      else if(r.key){
        const rows=state[r.key]??=[]
        rows.push(...r.rows)
      }else if(r.paths){
        installPlots(plots,r.cells&&view(r.cells),r.paths)
        if(survey&&r.walks)plots.index.walks=r.walks.map(view)
      }else if(r.evening){
        const source=document.getElementById('terrain')
        const url=source.asset(rasterPath(r.evening)).href
        lighting.evening=async()=>unpackLights(new Uint32Array(await stream({op:'lamps',url})))
        if(new URLSearchParams(location.search).get('world')==='full')
          yield lighting.evening().then(map=>{lighting.atlas=map})
        lighting.lamps=view(r.lamps)
        lighting.prismatic=view(r.prismatic)
      }else if(r.fieldLengths){
        const points=view(r.fieldPoints)
        let i=0
        mapFields.length=0
        for(const n of view(r.fieldLengths)){
          mapFields.push(points.subarray(i,i+n))
          i+=n
        }
      }else if(r.sizes){
        installOutlines(view(r.vertices),view(r.sizes))
      }else{
        if(r.independent&&!independent){
          base=0
          shapes=[];paints=[];textures=[]
          independent=true
        }
        function attribute([data,size,normalized,palette]){
          return palette?new PaletteAttribute(view(data),view(palette)):new T.BufferAttribute(view(data),size,normalized)
        }
        // A library can finish before the dictionary. Keep early pixels
        // until their descriptor arrives. A later library fills the same
        // texture already referenced by all its materials.
        if(r.pixels)for(const [slot,data] of r.pixels){
          if(library)(library.pixels??=[]).push(slot)
          const t=textures[slot]
          if(t){
            t.image.data=view(data)
            t.needsUpdate=true
          }else (resources.images??=new Map()).set(slot,view(data))
        }
        for(const {width,height,data,spray,repeat,offset,...settings} of r.textures){
          const pixels=data?view(data):resources?.images?.get(textures.length)
          if(!data&&pixels)resources.images.delete(textures.length)
          const t=Object.assign(new T.DataTexture(pixels,width,height),settings)
          if(import.meta.webgpu&&profile.compact)t.userData.archivePixels=true
          if(spray)t.userData.spray=spray
          t.repeat.fromArray(repeat)
          t.offset.fromArray(offset)
          if(pixels)t.needsUpdate=true
          textures.push(t)
        }
        for(const m of r.paints)paints.push(paint(m,textures))
        // Libraries may finish in any order. Reserve the entire shared
        // prefix so street-local IDs and disposal always start after it.
        if(r.shapeCount!==undefined)shapes.length=r.shapeCount
        if(library&&r.first!==undefined){
          library.first=r.first
          library.end=r.first+r.shapes.length
        }
        let slot=r.first??shapes.length
        for(const g of r.shapes){
          if(g.deferred){slot++;continue}
          if(g.slot!==undefined){
            slot=g.slot
            if(library)(library.slots??=[]).push(slot)
          }
          if(g.thorn){
            // The same section supplies the wood, shoots and ground ivy.
            // Keep them together only for the duration of this archive.
            const {management,variant,repeats}=g.thorn
            const key=management+':'+variant+':'+repeats
            thorns??=new Map()
            if(!thorns.has(key))thorns.set(key,{})
            shapes[slot++]=expandShape(g,null,thorns.get(key))
            yield
            continue
          }
          if(g.ivy){
            shapes[slot++]=expandShape(g,view(g.ivy))
            yield
            continue
          }
          if(g.paving){
            shapes[slot++]=cutPaving(view(g.paving))
            yield
            continue
          }
          if(g.tree||g.joinery){
            const points=g.tree&&view(g.points)
            if(resources&&!import.meta.nodeCompiler&&(g.joinery||profile.compact&&g.tree.kind==='stand')){
              shapes[slot++]=new SharedShape(g,points)
            }else{
              shapes[slot++]=expandShape(g,points)
              if(g.tree||slot%16===0)yield
            }
            continue
          }
          const shape=new T.BufferGeometry()
          shape.type=g.type
          if(g.strip)shape.userData.strip=g.strip
          shape.parameters=g.parameters
          shape.groups=g.groups
          shape.boundingSphere=sphere(g.sphere)
          for(const [name,a] of Object.entries(g.attributes))shape.setAttribute(name,attribute(a))
          if(g.index)shape.setIndex(attribute(g.index))
          if(g.levels?.length){
            shape.buildings=g.buildings
            shape.reliefLevels=[]
            let skyline
            if(g.skyline){
              skyline={}
              for(const [name,a] of Object.entries(shape.attributes)){
                skyline[name]=a.palette?new PaletteAttribute(a.indices.subarray(0,g.skyline),a.palette):
                  new T.BufferAttribute(a.array.subarray(0,g.skyline*a.itemSize),a.itemSize,a.normalized)
              }
            }
            for(const {index,error,shadow,aerial} of g.levels){
              const variant=new T.BufferGeometry()
              variant.attributes=aerial?skyline:shape.attributes
              variant.boundingSphere=shape.boundingSphere
              variant.setIndex(attribute(index))
              shape.addEventListener('dispose',()=>variant.dispose())
              if(shadow)shape.caster=variant
              else shape.reliefLevels.push({error,variant})
            }
          }
          shapes[slot++]=shape
          if(slot%32===0)yield
        }
        const layout=r.packed&&view(r.packed.layout),bounds=r.packed&&view(r.packed.bounds)
        const archivePoses=import.meta.webgpu&&r.packed?
          new Uint8Array(page.bytes,r.packed.offset,r.packed.size-r.packed.offset):null
        if(archivePoses)archivePoses.batches=layout.length/4
        let runs=r.packed?.size
        for(const node of r.nodes){
          const {batch,data,flags,lod}=node,parent=objects[node.parent]
          const i=batch*4,stride=batch===undefined?0:layout[i+2]
          const material=paints[node.material],map=material?.map
          // Use the original seeded painters on first use. A visit to a
          // treeless court need not draw every hedge in the dictionary.
          const spray=map?.userData.spray
          if(spray){
            const canvas=spray==='runner'?ivySprays():hedgeSprays(spray)
            const {width,height}=map.image
            const pixels=canvas.getContext('2d').getImageData(0,0,width,height).data
            map.image.data=new Uint8Array(pixels.buffer)
            map.needsUpdate=true
            delete map.userData.spray
            canvas.width=0
            expanded=true
          }
          const o=create(node,shapeAt(node.geometry),material,stride)
          if(stride){
            const offset=r.packed.offset+layout[i],count=layout[i+1],rgb=layout[i+3]
            const matrix=new Float32Array(page.bytes,offset,count*stride)
            o.instanceMatrix=new T.InstancedBufferAttribute(matrix,stride)
            if(archivePoses)o.archivePoses=archivePoses
            o.count=count
            if(node.finishes)o.finishes=view(node.finishes)
            if(node.surface)o.surfaceBake=view(node.surface)
            if(node.orbit)o.orbitClusters=view(node.orbit)
            if(node.aerial)o.aerial=view(node.aerial)
            if(node.runs){
              o.staticRuns=new Uint8Array(page.bytes,runs,node.runs)
              runs+=node.runs
            }
            if(rgb){
              const Colors=rgb===1?Uint8Array:Float32Array
              const colors=new Colors(page.bytes,offset+matrix.byteLength,count*3)
              o.instanceColor=new T.InstancedBufferAttribute(colors,3,rgb===1)
            }
            const p=batch*6
            o.boundingSphere=new T.Sphere(new T.Vector3().fromArray(bounds,p),bounds[p+3])
            if(bounds[p+4]<=bounds[p+5])data.vertical=[bounds[p+4],bounds[p+5]]
          }
          if(node.name)o.name=node.name
          if(node.order)o.renderOrder=node.order
          o.castShadow=!!(flags&1)
          o.receiveShadow=!!(flags&2)
          o.visible=!!(flags&4)
          o.frustumCulled=!!(flags&8)
          o.userData=data
          if(data.nearShape!==undefined)data.nearShape=shapeAt(data.nearShape)
          if(data.horizonShape!==undefined)data.horizonShape=shapeAt(data.horizonShape)
          if(data.levels)for(const level of data.levels)level.range??=Infinity
          if(data.openings)for(const p of data.openings){
            p.centre=new T.Vector3().copy(p.centre)
            p.along=new T.Vector3().copy(p.along)
          }
          if(node.fixtures){
            const fixtures=view(node.fixtures)
            attachFixtures(o,fixtures)
            if(archivePoses)archivePoses.fixtureCount=(archivePoses.fixtureCount??0)+fixtures.length
          }
          if(data.lazyTexture)restoreTexture(o)
          if(draws)draws.node(o,node,parent)
          else if(lod)parent.addLevel(o,...lod)
          else parent.add(o)
          objects.push(o)
          if(expanded||objects.length%48===0){expanded=false;yield}
        }
      }
      yield
    }
    if(state.blocks)restoreCity(builder,group,state,western)
    if(shared&&group){
      group.userData.assets=shapes
      if(independent)shapes.push(...paints,...textures)
      else shapes.push(...paints.slice(shared.paints.length),...textures.slice(shared.textures.length))
      group.userData.assets.push(...acquired)
      acquired.clear()
      if(libraries){
        group.userData.assets.push(...libraries)
        libraries=null
      }
    }
  }
  return unpack
}
