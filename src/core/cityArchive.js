import * as T from 'three'
import {AffineInstances} from './scene.js'
import {restoreTexture} from './lazyTextures.js'
import {restoreCity,restoreHerds} from './cityState.js'
import {restoreGround} from '../landscape/ground.js'
import {setts} from '../landscape/sett.js'
import {installPlots} from '../survey/plotscape.js'
import {outlines} from '../survey/plan.js'
import {stream} from './stream.js'
import {attachFixtures} from '../lighting/night.js'

const arrays={Float32Array,Float64Array,Uint32Array,Uint16Array,Uint8Array}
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
  if(map!==undefined)m.map=map===-1?setts():textures[map]
  return m
}

// Keep the survey and mesh transfers concurrent. The worker inflates
// bounded pages instead of retaining a second copy of the entire city.
export function cityArchive(url,download){
  const pages=[]
  let finished=false,error,wake
  function receive(bytes){
    return stream({op:'city',url,bytes},page=>{
      pages.push(page)
      wake?.()
    })
  }
  const request=download?download.then(receive):receive()
  request.then(()=>{finished=true;wake?.()},e=>{error=e;wake?.()})
  function* read(){
    while(!pages.length){
      if(error)throw error
      if(finished)return
      yield new Promise(resolve=>{wake=resolve})
      wake=null
    }
    const {bytes,record,consumed}=pages.shift()
    consumed()
    function view([type,offset,n]){
      return new arrays[type](bytes,offset,n)
    }
    return {record,view,bytes}
  }
  return function* unpack({group,builder,plots,western,lighting,shared,resources}){
    const {shapes,paints,textures}=resources??{
      shapes:shared?.shapes.slice(),paints:shared?.paints.slice(),textures:shared?.textures.slice()
    }
    const objects=[group],state={}
    if(shared)group.userData.buffers=[]
    let page
    while((page=yield* read())){
      const {record:r,view}=page
      if(shared&&page.bytes.byteLength)group.userData.buffers.push(page.bytes)
      if(r.ground)restoreGround(r.ground,view)
      else if(r.key){
        const rows=state[r.key]??=[]
        rows.push(...r.rows)
      }else if(r.flags){
        yield* installPlots(plots,r.cells&&view(r.cells),view(r.flags),r.paths)
      }else if(r.atlas){
        lighting.atlas=view(r.atlas)
        lighting.lamps=view(r.lamps)
        lighting.prismatic=view(r.prismatic)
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
        function attribute([data,size,normalized]){
          return new T.BufferAttribute(view(data),size,normalized)
        }
        for(const {width,height,data,repeat,offset,...settings} of r.textures){
          const t=Object.assign(new T.DataTexture(view(data),width,height),settings)
          t.repeat.fromArray(repeat)
          t.offset.fromArray(offset)
          t.needsUpdate=true
          textures.push(t)
        }
        for(const m of r.paints)paints.push(paint(m,textures))
        for(const g of r.shapes){
          const shape=new T.BufferGeometry()
          shape.type=g.type
          shape.parameters=g.parameters
          shape.groups=g.groups
          shape.boundingSphere=sphere(g.sphere)
          for(const [name,a] of Object.entries(g.attributes))shape.setAttribute(name,attribute(a))
          if(g.index)shape.setIndex(attribute(g.index))
          shapes.push(shape)
          if(shapes.length%32===0)yield
        }
        for(const node of r.nodes){
          const {type,pose,tint,data,flags,lod}=node
          const geometry=shapes[node.geometry],material=paints[node.material]
          let o
          if(type==='Group')o=new T.Group()
          else if(type==='LOD')o=new T.LOD()
          else if(!pose)o=new T.Mesh(geometry,material)
          else{
            const Instances=pose[1]===12?AffineInstances:T.InstancedMesh
            o=new Instances(geometry,material,0)
            function instances([dataRef,size,normalized]){
              return new T.InstancedBufferAttribute(view(dataRef),size,normalized)
            }
            o.instanceMatrix=instances(pose)
            o.count=o.instanceMatrix.count
            if(tint)o.instanceColor=instances(tint)
            if(node.sphere)o.boundingSphere=sphere(node.sphere)
          }
          if(node.matrix)o.applyMatrix4(new T.Matrix4().fromArray(node.matrix))
          if(node.name)o.name=node.name
          if(node.order)o.renderOrder=node.order
          o.castShadow=!!(flags&1)
          o.receiveShadow=!!(flags&2)
          o.visible=!!(flags&4)
          o.frustumCulled=!!(flags&8)
          o.userData=data
          if(data.stream!==undefined)data.stream=geometry.id
          if(data.horizonShape!==undefined)data.horizonShape=shapes[data.horizonShape]
          if(data.levels)for(const level of data.levels)level.range??=Infinity
          if(data.openings)for(const p of data.openings){
            p.centre=new T.Vector3().copy(p.centre)
            p.along=new T.Vector3().copy(p.along)
          }
          if(node.fixtures)attachFixtures(o,view(node.fixtures))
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
    if(state.blocks)yield* restoreCity(builder,group,state,western)
    if(shared){
      // The tile owns only the tail of each dictionary. All its views
      // leave memory together, without a second copy per instance array.
      group.userData.assets=[
        ...shapes.slice(shared.shapes.length),...paints.slice(shared.paints.length),
        ...textures.slice(shared.textures.length)
      ]
      yield* restoreHerds(group)
    }
  }
}
