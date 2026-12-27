import * as T from 'three'
import {mobile} from '../../core/device.js'
import {nativeBuildings} from '../../core/staticInstances.js'
import {heightAt} from '../terrain.js'
import {specimen} from './specimen.js'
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

function growModel({species,seed,height}){
  const model=specimen(species,seed,bark)
  model.scale.setScalar(1/height)
  for(const m of model.children){
    delete m.axes
    const mat=m.material
    if(m.isInstancedMesh){
      if(species==='birch')mat.alphaTest=.19
      mat.defines.LANDSCAPE_V2=1
      dressCanopy(m,species)
      if(!nativeBuildings){
        // WebGL uses the blade's coverage, with pigment in the shoot tint.
        const source=mat.map.image,canvas=document.createElement('canvas')
        canvas.width=source.width;canvas.height=source.height
        const g=canvas.getContext('2d')
        g.drawImage(source,0,0)
        g.globalCompositeOperation='source-in'
        g.fillStyle='white'
        g.fillRect(0,0,canvas.width,canvas.height)
        mat.map=new T.CanvasTexture(canvas)
        m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:mat.map,alphaTest:mat.alphaTest,side:T.DoubleSide})
      }
    }else if(!nativeBuildings&&mat.map?.userData.triplanar){
      mat.onBeforeCompile=shader=>{
        shader.vertexShader='varying vec3 barkPosition,barkNormal;\n'+shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\nbarkPosition=(modelMatrix*vec4(position,1.)).xyz;barkNormal=normalize(mat3(modelMatrix)*normal);')
        shader.fragmentShader='varying vec3 barkPosition,barkNormal;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
          vec3 w=pow(abs(barkNormal),vec3(4.));
          vec2 r=vec2(${mat.map.repeat.x},${mat.map.repeat.y});
          diffuseColor.rgb*=(texture2D(map,barkPosition.zy*r).rgb*w.x+
            texture2D(map,barkPosition.xz*r).rgb*w.y+texture2D(map,barkPosition.xy*r).rgb*w.z)/(w.x+w.y+w.z);`)
      }
    }
  }
  return model
}

export const leafSources=new Map()

// The library grows each specimen on a level bed. Fit just the root flare
// to the surveyed bank after applying the occurrence's tilt and aspect.
// Work in local metres so the crown keeps its original shoot positions.
function seatRoots(mesh){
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
    const surface=heightAt(point.x,point.z)+y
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
  function update(camera,visible){
    if(!sites.size)return
    const close=[]
    camera.getWorldDirection(direction)
    const halfHeight=camera.isPerspectiveCamera?Math.tan(camera.getEffectiveFOV()*Math.PI/360):0
    const edge=halfHeight?1/Math.hypot(1,halfHeight,halfHeight*camera.aspect):0
    for(const item of sites.values()){
      const {lod}=item
      const d=camera.position.distanceTo(position.setFromMatrixPosition(lod.matrixWorld))/camera.zoom
      lod.visible=visible&&d<1150
      if(!lod.visible)continue
      const [fine,mid,far]=lod.levels
      // Beyond the outer branches a touch screen resolves a spray,
      // not the folds of every leaflet. Keep the folded blades within
      // reach, allowing taller trees their overhang and the original
      // close study distance for the curated garden.
      const range=mobile&&!lod.userData.specimen.garden?8+.56*lod.scale.y:mid.distance
      const high=d<range*(fine.object.visible?1.08:1)
      if(high){
        // Score at crown height. Keep overhanging branches at the edge of
        // the frame, but give the limited close slots to trees in view.
        delta.subVectors(position,camera.position)
        delta.y+=lod.scale.y*.62
        const outside=edge*delta.length()-direction.dot(delta)
        item.range=d+1.5*Math.max(0,outside-.31*lod.scale.y)
        // A trunk at the edge of the ride can be prominent while its
        // crown is overhead. Keep a little overlap when looking away.
        item.inFrame=outside<=(item.inFrame?.07*lod.scale.y:0)
        item.distance=d
        close.push(item)
      }
      fine.object.visible=false
      far.object.visible=d>far.distance*(far.object.visible?.92:1)
      mid.object.visible=!far.object.visible
      mid.object.children[0].visible=true
    }
    close.sort((a,b)=>a.range-b.range)
    // A jump into a grove can bring several costly growth solves into
    // range together. Keep the matching reduced crown until its turn.
    let grew=false
    for(const item of close.slice(0,mobile?3:7)){
      const {lod,key,leaves,distance}=item
      const {species,garden}=lod.userData.specimen
      const touch=mobile&&!garden
      if(species==='oak'&&!bark){
        loading??=loadOak()
        continue
      }
      const [fine,mid]=lod.levels
      let model=fine.object.children[0]
      if(!model){
        if(!library.has(key)){
          if(grew)continue
          library.set(key,growModel(lod.userData.specimen))
          grew=true
        }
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
            if(mesh.count&&touch){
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
        for(const mesh of model.children)if(!mesh.isInstancedMesh)seatRoots(mesh)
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
      // On a ride, several trunks can frame the same view and the tips
      // of all their crowns can overlap. Keep their individual bark but
      // only resolve separate blades on the nearest foreground tree.
      const individual=!touch||item===close[0]&&(item.inFrame||distance<4.5)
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
    }
  }
  return {add,remove,update}
}
