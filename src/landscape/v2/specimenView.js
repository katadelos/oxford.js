import * as T from 'three'
import {profile} from '../../engine/profile.js'
import {heightAt,carriagewayHeight} from '../terrain.js'
import {grid} from '../../survey/southRoads.js'
import {shoreAt,bankHeight} from '../../water/bankSurface.js'
import {channelFoot} from './channel.js'
import {specimen} from './specimen.js'
import {setBarkSheet} from './treeMaterials.js'
import {flatShoot} from './leaves.js'
import {phenology,dressCanopy} from './season.js'

// Poly Haven, Jolcham Oak Bark 01 (CC0). Decode only on the approach
// to an oak. Keep the same projection and scale as the isolated study.
let bark,loading
async function loadOak(){
  const image=new Image()
  image.src=document.getElementById('oakBark').href
  await image.decode()
  const canvas=document.createElement('canvas')
  canvas.width=image.width;canvas.height=image.height
  canvas.getContext('2d').drawImage(image,0,0)
  bark=new T.CanvasTexture(canvas)
  bark.wrapS=bark.wrapT=T.RepeatWrapping
  bark.colorSpace=T.SRGBColorSpace
}

// Petioles, blades and midribs retain their botanical sizes even on a
// younger tree. The point of attachment follows the scaled shoot axis.
function foliageSize(geometry,ratio){
  const {position,twigOffset}=geometry.attributes
  if(!twigOffset||Math.abs(ratio-1)<.08)return geometry
  const shape=geometry.clone()
  const tip=shape.attributes.position.array,arm=shape.attributes.twigOffset.array
  for(let i=0;i<position.array.length;i++){
    tip[i]+=twigOffset.array[i]*(ratio-1)
    arm[i]*=ratio
  }
  shape.boundingSphere=null
  return shape
}

function nursery(source){
  const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}))
  const worker=new Worker(url,{type:'module'})
  URL.revokeObjectURL(url)
  const maps=new Map()
  function attribute(a,Type=T.BufferAttribute){
    return a&&new Type(a.array,a.itemSize,a.normalized)
  }
  return ({species,seed},ready,sheet)=>{
    worker.onmessage=({data:{textures,parts}})=>{
      for(const {uuid,repeat,userData,colorSpace,wrapS,wrapT,levels,size} of textures){
        const map=levels?new T.DataTexture(levels[0],size,size):bark
        map.repeat.copy(repeat)
        map.userData=userData
        if(levels){
          Object.assign(map,{wrapS,wrapT,flipY:true})
          if(import.meta.webgpu)map.preparedMips=levels
          map.colorSpace=colorSpace
          map.generateMipmaps=true
          map.minFilter=T.LinearMipmapLinearFilter
          map.magFilter=T.LinearFilter
          map.needsUpdate=true
        }
        maps.set(uuid,map)
      }
      const tree=new T.Group()
      for(const part of parts){
        const g=new T.BufferGeometry()
        for(const [key,a] of Object.entries(part.attributes))g.setAttribute(key,attribute(a))
        g.setIndex(attribute(part.index))
        if(part.blade)g.userData.blade=true
        const material=new T.MeshLambertMaterial({map:maps.get(part.map)??null,vertexColors:true,
          side:T.DoubleSide,alphaTest:part.alphaTest})
        if(part.defines)material.defines=part.defines
        const m=part.poses?new T.InstancedMesh(g,material,0):new T.Mesh(g,material)
        if(part.poses){
          m.instanceMatrix=attribute(part.poses,T.InstancedBufferAttribute)
          m.instanceColor=attribute(part.colors,T.InstancedBufferAttribute)
          m.count=m.instanceMatrix.count
        }
        m.position.copy(part.position)
        m.scale.copy(part.scale)
        m.name=part.name
        m.userData=part.userData
        tree.add(m)
      }
      worker.onmessage=null
      ready(tree)
    }
    worker.postMessage({species,seed,gpu:import.meta.webgpu,sheet},sheet?[sheet]:[])
  }
}

function growModel(model,{species,height},canopy){
  model.scale.setScalar(1/height)
  for(const m of model.children){
    delete m.axes
    const mat=m.material
    if(m.isInstancedMesh){
      if(species==='birch')mat.alphaTest=.19
      mat.defines.LANDSCAPE_V2=1
      dressCanopy(m,species)
      if(!import.meta.webgpu){
        // These shoots arrive after the district lighting pass. Use the
        // same canopy shader and wind clock as their reduced crown.
        mat.defines={...mat.defines,TREE:1,LEVEL:1,LEAF_BLADE:1}
        mat.onBeforeCompile=canopy.onBeforeCompile
        m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:mat.map,alphaTest:mat.alphaTest,side:T.DoubleSide})
      }
    }else if(!import.meta.webgpu&&mat.map?.userData.triplanar){
      mat.onBeforeCompile=shader=>{
        shader.vertexShader='varying vec3 barkPosition,barkNormal;\n'+shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\nbarkPosition=(modelMatrix*vec4(position,1.)).xyz;barkNormal=normalize(mat3(modelMatrix)*normal);')
        shader.uniforms.barkRepeat={value:mat.map.repeat}
        shader.fragmentShader='varying vec3 barkPosition,barkNormal;\nuniform vec2 barkRepeat;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
          vec3 w=pow(abs(barkNormal),vec3(4.));
          vec2 r=barkRepeat;
          diffuseColor.rgb*=(texture2D(map,barkPosition.zy*r).rgb*w.x+
            texture2D(map,barkPosition.xz*r).rgb*w.y+texture2D(map,barkPosition.xy*r).rgb*w.z)/(w.x+w.y+w.z);`)
      }
    }
  }
  return model
}

export const leafSources=new Map()

// The channel lip and towing shelf can stand well above the foundation
// grid. Sample their visible upper surface once across each hand's breadth
// of the root plate. Dense bark rings share the same bank intersections.
function rootGround({a,b}){
  const bank=shoreAt(a,b)
  if(!bank||bank.distance>5)return heightAt
  const samples=new Map()
  function at(i,j){
    const key=i*1048576+j
    if(!samples.has(key)){
      const x=i/8,z=j/8,h=heightAt(x,z),[e,s]=grid(x,z)
      samples.set(key,bank.depth===undefined?
        bankHeight(x,z,h,e,s,heightAt,carriagewayHeight):channelFoot(e,s,h))
    }
    return samples.get(key)
  }
  return (x,z)=>{
    const i=Math.floor(x*8),j=Math.floor(z*8),u=8*x-i,v=8*z-j
    return (1-v)*((1-u)*at(i,j)+u*at(i+1,j))+v*((1-u)*at(i,j+1)+u*at(i+1,j+1))
  }
}

// The library grows each specimen on a level bed. Fit just the root flare
// to the surveyed bank after applying the occurrence's tilt and aspect.
// Work in local metres so the crown keeps its original shoot positions.
function seatRoots(mesh,ground){
  const g=mesh.geometry
  if(!g.boundingBox)g.computeBoundingBox()
  if(g.boundingBox.min.y>0)return
  const matrix=mesh.matrixWorld
  const inverse=matrix.clone().invert(),point=new T.Vector3()
  const shape=g.clone(),p=shape.attributes.position
  const unit=new T.Vector3().setFromMatrixColumn(matrix,1).length()
  for(let i=0;i<p.count;i++){
    const y=p.getY(i)*unit
    if(y>=1.2)continue
    point.fromBufferAttribute(p,i).applyMatrix4(matrix)
    const surface=ground(point.x,point.z)+y
    point.y=T.MathUtils.lerp(surface,point.y,T.MathUtils.smoothstep(y,.09,1.2))
    point.applyMatrix4(inverse)
    p.setXYZ(i,point.x,point.y,point.z)
  }
  shape.computeVertexNormals()
  shape.computeBoundingBox()
  shape.computeBoundingSphere()
  mesh.geometry=shape
}

// The compiler retains the scaffold and terminal-shoot distribution in
// the district. Only the closest crowns pay for folded individual leaves.
// Occurrences share the crown, blade and shoot buffers.
export function specimenView(){
  const sites=new Map(),library=new Map(),position=new T.Vector3()
  const direction=new T.Vector3(),delta=new T.Vector3()
  const blades=new WeakMap(),box=new T.Box3()
  let grow,starting,pending=false,sheet,decoded=false
  // An ImageBitmap can be transferred to just one nursery.
  async function loadSheet(){
    pending=true
    const image=new Image()
    image.src=document.getElementById('treeBark').href
    await image.decode()
    sheet=await createImageBitmap(image)
    if(!import.meta.nursery)setBarkSheet(sheet)
    decoded=true
    pending=false
  }
  // One solve in flight. Re-select from the live camera after each result,
  // so a jump never queues a whole abandoned grove.
  function request({lod,key,leaves}){
    if(pending)return
    if(import.meta.nursery&&!starting){
      starting=document.getElementById('terrain').payload('nursery.bin')
        .then(source=>{grow=nursery(source)}).catch(document.getElementById('loading').failed)
    }
    const spec=lod.userData.specimen
    if(spec.species==='oak'&&!bark){
      loading??=loadOak()
      return
    }
    if(spec.species!=='oak'&&!decoded){
      loadSheet()
      return
    }
    if(import.meta.nursery&&!grow)return
    pending=true
    function ready(tree){
      library.set(key,growModel(tree,spec,leaves.material))
      pending=false
    }
    if(import.meta.nursery){
      grow(spec,ready,sheet)
      sheet=undefined
    }else ready(specimen(spec.species,spec.seed,bark))
  }
  function add(lod){
    lod.autoUpdate=false
    const {species,seed}=lod.userData.specimen
    const leaves=lod.levels[1].object.children[1]
    dressCanopy(leaves,species)
    dressCanopy(lod.levels[2].object.children[1],species)
    sites.set(lod,{lod,key:species+seed,leaves,range:0})
  }
  function remove(lod){
    const {a,b}=lod.userData.specimen
    leafSources.delete(a+','+b)
    sites.delete(lod)
  }
  function update(camera,visible,pixels){
    if(!sites.size)return
    const close=[]
    let next,lead=12
    camera.getWorldDirection(direction)
    const halfHeight=camera.isPerspectiveCamera?Math.tan(camera.getEffectiveFOV()*Math.PI/360):0
    const edge=halfHeight?1/Math.hypot(1,halfHeight,halfHeight*camera.aspect):0
    // Distance below already includes camera.zoom. Keep the authored
    // ranges as minima. Large trees can otherwise change to sprays while
    // still several hundred pixels tall, particularly on a narrow lens.
    const focal=halfHeight?pixels/(2*halfHeight*camera.zoom):0
    for(const item of sites.values()){
      const {lod}=item
      const d=camera.position.distanceTo(position.setFromMatrixPosition(lod.matrixWorld))/camera.zoom
      lod.visible=visible&&d<1150
      if(!lod.visible)continue
      const [fine,mid,far]=lod.levels
      // Allow for overhanging branches. The garden uses the full
      // study distance even on compact screens.
      const compact=profile.compact&&!lod.userData.specimen.garden
      const near=compact?12+.8*lod.scale.y:mid.distance
      const size=lod.scale.y*focal
      const range=T.MathUtils.clamp(size/(compact?240:140),near,1.5*near)
      const kept=fine.object.visible&&fine.object.children.length>0
      const high=d<range*(kept?1.12:1)
      if(high){
        // Score at crown height. Keep overhanging branches at the edge of
        // the frame, but give the limited close slots to trees in view.
        delta.subVectors(position,camera.position)
        delta.y+=lod.scale.y*.62
        const outside=edge*delta.length()-direction.dot(delta)
        // A slight change in bearing must not swap two equally prominent
        // trees in and out of the last slot, or switch the closest shoots.
        item.range=(d+1.5*Math.max(0,outside-.31*lod.scale.y))*(kept?.85:1)*(item.individual?.85:1)
        // A trunk at the edge of the ride can be prominent while its
        // crown is overhead. Keep a little overlap when looking away.
        item.inFrame=outside<=(item.inFrame?.07*lod.scale.y:0)
        item.distance=d
        close.push(item)
      }else if(import.meta.nursery&&d-range<lead&&!fine.object.children.length){
        next=item
        lead=d-range
      }
      item.individual=false
      fine.object.visible=false
      const distant=T.MathUtils.clamp(size/42,far.distance,1.5*far.distance)
      far.object.visible=d>distant*(far.object.visible?1:1.12)
      mid.object.visible=!far.object.visible
      mid.object.children[0].visible=true
    }
    close.sort((a,b)=>a.range-b.range)
    const limit=profile.compact?3:7
    // Seat one tree ahead of the switch so a motorist can approach
    // while the nursery grows it. Avoid preparing an entire stand.
    if(next&&close.length<limit)close.push(next)
    // A jump into a grove can bring several costly growth solves into
    // range together. Keep the matching reduced crown until its turn.
    let grew=false,attached=false,shown=0
    for(const [rank,item] of close.entries()){
      const {lod,key,leaves,distance}=item
      const {species,garden}=lod.userData.specimen
      const thinLeaves=profile.compact&&!garden
      const [fine,mid]=lod.levels
      let model=fine.object.children[0]
      if(!model){
        // An incoming crown may still be in the nursery. Fill its place
        // with an already seated tree until the new one is ready.
        if(rank>=limit)continue
        if(!library.has(key)){
          if(grew)continue
          request(item)
          grew=true
          if(!library.has(key))continue
        }
        if(attached)continue
        attached=true
        const template=library.get(key)
        model=new T.Group()
        model.scale.copy(template.scale)
        for(const part of template.children){
          let mesh
          if(part.isInstancedMesh){
            const scale=T.MathUtils.clamp(lod.userData.specimen.height/lod.scale.y,.7,2.25)
            mesh=new T.InstancedMesh(foliageSize(part.geometry,scale),part.material,0)
            mesh.instanceMatrix=part.instanceMatrix
            mesh.instanceColor=part.instanceColor
            mesh.count=part.count
            if(mesh.count)mesh.computeBoundingSphere()
            if(mesh.count&&thinLeaves){
              // One set of bounds per shoot group, shared between sites.
              if(!part.boundingBox)part.computeBoundingBox()
              blades.set(mesh,{bounds:part.boundingBox,folded:mesh.geometry,flat:flatShoot(mesh.geometry)})
            }
          }else mesh=new T.Mesh(part.geometry,part.material)
          mesh.name=part.name
          mesh.customDepthMaterial=part.customDepthMaterial
          mesh.position.copy(part.position)
          mesh.scale.copy(part.scale)
          mesh.userData=part.userData
          mesh.receiveShadow=mesh.castShadow=true
          model.add(mesh)
        }
        fine.object.add(model)
        model.updateMatrixWorld(true)
        const ground=rootGround(lod.userData.specimen)
        for(const mesh of model.children)if(!mesh.isInstancedMesh)seatRoots(mesh,ground)
        if(phenology(species).fall){
          const {a,b}=lod.userData.specimen
          const sites=[]
          for(const mesh of model.children)if(mesh.isInstancedMesh){
            const stride=Math.max(1,Math.floor(mesh.count/64))
            for(let i=0;i<mesh.count;i+=stride){
              const x=new T.Vector3().fromArray(mesh.instanceMatrix.array,i*16+12)
              sites.push(x.applyMatrix4(mesh.matrixWorld))
            }
          }
          if(sites.length)leafSources.set(a+','+b,sites)
        }
      }
      if(item===next)continue
      // On a ride, several trunks can frame the same view and the tips
      // of all their crowns can overlap. Keep their individual bark but
      // only resolve separate blades on the nearest foreground tree.
      const individual=!thinLeaves||shown===0&&(item.inFrame||distance<4.5)
      item.individual=thinLeaves&&individual
      for(const mesh of model.children)if(mesh.isInstancedMesh||mesh.userData.deciduous){
        mesh.visible=individual&&leaves.material.visible&&phenology(species).leaf>0
        const shoot=blades.get(mesh)
        if(mesh.visible&&shoot){
          const gap=box.copy(shoot.bounds).applyMatrix4(mesh.matrixWorld).distanceToPoint(camera.position)
          mesh.geometry=distance<3&&gap<2.8*camera.zoom?shoot.folded:shoot.flat
        }
      }
      fine.object.visible=true
      mid.object.visible=!individual
      mid.object.children[0].visible=false
      if(++shown===limit)break
    }
  }
  return {add,remove,update}
}
