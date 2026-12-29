import {rasterPath} from '../engine/profile.js'
import {unpackLights} from '../lighting/lightArchive.js'
import {pageDoors} from '../activity/doors.js'
import {mapFields} from '../survey/mapFields.js'
import * as T from 'three'
import {AffineInstances} from './instanceGeometry.js'
import {lettering} from './signs.js'
import {tradePaper} from '../architecture/tradePaint.js'
import {windowShape} from './windowShapes.js'
import {textureReader} from './lazyTextures.js'
import {bindings as books} from '../university/libraryPaint.js'
import {canvasArt} from '../university/sheldonianPaint.js'
import {almanack,bindings as presses} from '../districts/radcliffe/cameraPaint.js'
import {emblem} from '../districts/north/eaglePaint.js'
import {restoreCity,restoreHerds} from './cityState.js'
import {restoreGround} from '../landscape/ground.js'
import {setts,deckMetal} from '../landscape/sett.js'
import {treeShape} from '../landscape/v2/treeShapes.js'
import {cutPaving} from '../survey/flagstones.js'
import {installPlots} from '../survey/plotIndex.js'
import {outlines} from '../survey/plan.js'
import {stream} from './stream.js'
import {attachFixtures} from '../lighting/night.js'

const restoreTexture=textureReader([lettering,tradePaper,books,canvasArt,almanack,presses,emblem])
const arrays={Float32Array,Float64Array,Int32Array,Uint32Array,Uint16Array,Uint8Array}
const materials={MeshLambertMaterial:T.MeshLambertMaterial,MeshBasicMaterial:T.MeshBasicMaterial,
  MeshPhongMaterial:T.MeshPhongMaterial,MeshStandardMaterial:T.MeshStandardMaterial}

function sphere([x,y,z,r]){
  return new T.Sphere(new T.Vector3(x,y,z),r)
}
function paint({type,color,emissive,specular,map,...properties},textures){
  const m=Object.assign(new materials[type](),properties)
  m.color.fromArray(color)
  if(emissive)m.emissive.fromArray(emissive)
  if(specular)m.specular.fromArray(specular)
  if(map!==undefined)m.map=map===-1?setts():map===-2?deckMetal():textures[map]
  return m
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
export function cityArchive(url,{download,dependencies,survey,onReady}={}){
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
  // Inflate this street in parallel with its shared shapes. Do not take
  // a copy of the shape table until all of its referenced slots are live.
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
    function view([type,offset,n]){
      return new arrays[type](bytes,offset,n)
    }
    return {record,view,bytes,grid}
  }
  function* unpack({group,builder,plots,western,lighting,shared,resources,physical}){
    while(dependencies){
      if(error)throw error
      yield new Promise(resolve=>{wake=resolve})
      wake=null
    }
    let {shapes,paints,textures}=resources??{
      shapes:shared?.shapes.slice(),paints:shared?.paints.slice(),textures:shared?.textures.slice()
    }
    const objects=[group],state=physical??{}
    if(shared)group.userData.buffers=[]
    let page,independent=false
    while((page=yield* read())){
      const {record:r,view}=page
      if(shared&&page.bytes.byteLength)group.userData.buffers.push(page.bytes)
      if(r.hinges)group.userData.doors=pageDoors(group,view(r.hinges),r.styles)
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
        if(r.walks){
          plots.index.walks=r.walks.map(view)
          plots.index.porters=r.porters
        }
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
        const points=view(r.vertices)
        let i=0
        for(const size of view(r.sizes)){
          const line=[]
          for(let j=0;j<size;j++)line.push([points[i++],points[i++]])
          outlines.push(line)
          if(outlines.length%512===0)yield
        }
      }else{
        if(r.independent&&!independent){
          shapes=[];paints=[];textures=[]
          independent=true
        }
        function attribute([data,size,normalized]){
          return new T.BufferAttribute(view(data),size,normalized)
        }
        // A library can finish before the dictionary. Keep early pixels
        // until their descriptor arrives. A later library fills the same
        // texture already referenced by all its materials.
        if(r.pixels)for(const [slot,data] of r.pixels){
          const t=textures[slot]
          if(t){
            t.image.data=view(data)
            t.needsUpdate=true
          }else (resources.images??=new Map()).set(slot,view(data))
        }
        for(const {width,height,data,repeat,offset,...settings} of r.textures){
          const pixels=data?view(data):resources.images?.get(textures.length)
          if(!data&&pixels)resources.images.delete(textures.length)
          const t=Object.assign(new T.DataTexture(pixels,width,height),settings)
          t.repeat.fromArray(repeat)
          t.offset.fromArray(offset)
          if(pixels)t.needsUpdate=true
          textures.push(t)
        }
        for(const m of r.paints)paints.push(paint(m,textures))
        // Libraries may finish in any order. Reserve the entire shared
        // prefix so street-local IDs and disposal always start after it.
        if(r.shapeCount!==undefined)shapes.length=r.shapeCount
        let slot=r.first??shapes.length
        for(const g of r.shapes){
          if(g.deferred){slot++;continue}
          if(g.slot!==undefined)slot=g.slot
          if(g.paving){
            shapes[slot++]=cutPaving(view(g.paving))
            yield
            continue
          }
          if(g.tree){
            const shape=treeShape(g.tree,view(g.points))
            shape.boundingSphere=sphere(g.sphere)
            shapes[slot++]=shape
            yield
            continue
          }
          if(g.joinery){
            const shape=windowShape(g.joinery,g.joinery.part)
            shape.computeBoundingSphere()
            shapes[slot++]=shape
            if(slot%16===0)yield
            continue
          }
          const shape=new T.BufferGeometry()
          shape.type=g.type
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
                const slice=a.array.subarray(0,g.skyline*a.itemSize)
                skyline[name]=new T.BufferAttribute(slice,a.itemSize,a.normalized)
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
          const {type,batch,data,flags,lod}=node
          const geometry=shapes[node.geometry],material=paints[node.material]
          let o
          if(type==='Group')o=new T.Group()
          else if(type==='LOD')o=new T.LOD()
          else if(batch===undefined)o=new T.Mesh(geometry,material)
          else{
            const i=batch*4,offset=r.packed.offset+layout[i]
            const count=layout[i+1],stride=layout[i+2],rgb=layout[i+3]
            const Instances=stride===12?AffineInstances:T.InstancedMesh
            o=new Instances(geometry,material,0)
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
          if(node.matrix)o.applyMatrix4(new T.Matrix4().fromArray(node.matrix))
          if(node.name)o.name=node.name
          if(node.order)o.renderOrder=node.order
          o.castShadow=!!(flags&1)
          o.receiveShadow=!!(flags&2)
          o.visible=!!(flags&4)
          o.frustumCulled=!!(flags&8)
          o.userData=data
          if(data.nearShape!==undefined)data.nearShape=shapes[data.nearShape]
          if(data.horizonShape!==undefined)data.horizonShape=shapes[data.horizonShape]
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
          const parent=objects[node.parent]
          if(lod)parent.addLevel(o,...lod)
          else parent.add(o)
          objects.push(o)
          if(objects.length%48===0)yield
        }
      }
      yield
    }
    if(state.blocks)restoreCity(builder,group,state,western)
    if(shared){
      // The tile owns only the tail of each dictionary. All its views
      // leave memory together, without a second copy per instance array.
      group.userData.assets=independent?[...shapes,...paints,...textures]:[
        ...shapes.slice(shared.shapes.length),...paints.slice(shared.paints.length),
        ...textures.slice(shared.textures.length)
      ]
      yield* restoreHerds(group)
    }
  }
  return unpack
}
