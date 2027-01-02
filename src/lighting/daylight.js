import {reflections} from './reflections.js'
import {wallDeposits} from './masonry.js'
import {mineralUniform} from './grain.js'
import {lampPools} from './lampPools.js'
import {streetLights} from './night.js'
import {pendants} from './pendants.js'
import {groundAtlas} from '../landscape/ground.js'
import {profile} from '../engine/profile.js'

export async function daylight(scene,air,renderer,staged,initial){
  air.pendants=pendants
  // OxfordSkids bounds, 24 contact strips and six pairs of road lamps.
  air.skids={value:new Float32Array(4+24*8+6*8)}
  // Workshop comparisons adjust these multipliers on the production pass.
  air.surfaceWear={value:1}
  air.glassStrength={value:1}
  air.localBounce={value:1}
  air.mineral??=await mineralUniform(renderer)
  const lights=streetLights(scene,air,staged,initial)
  const walls=wallDeposits(air,renderer),glass=reflections(air,renderer)
  const deposits={
    settleAt:glass.settleAt,
    update(eye,nearby,speed){walls.update(eye,nearby);glass.update(eye,nearby,speed)},
    invalidate(cell){walls.invalidate(cell);glass.invalidate(cell)}
  }
  const {atlas,cover,refresh}=groundAtlas(renderer)
  if(import.meta.webgpu)air.roads=atlas
  // Geometry flags, seasonal visibility and survey textures feed both
  // renderers. Only the Three renderer needs shader and depth variants.
  const gl=import.meta.webgpu?null:(await import('../renderers/webgl/materials.js')).materials(scene,air,renderer,atlas,cover,initial)
  const single=new WeakMap(),instanced=new WeakMap(),central=new WeakMap()
  function shade(o){
    if(!o.isMesh||o.name==='Sky'||o.name==='Rain')return
    if(o.material.userData.transmit)o.castShadow=false
    const skin=(o.horsePose||o.material.defines?.CROWD)&&o.material.onBeforeCompile
    if(o.userData.level){
      // Three retains one current program per material. Merged and
      // instanced reliefs share paint, but need different vertex inputs.
      const fixed=o.isInstancedMesh?instanced:gl?.centralPaving(o)?central:single
      const original=o.material
      if(!fixed.has(original)){
        const material=original.clone()
        material.defines={...original.defines,LEVEL:1}
        // One program per cut profile and vertex layout. The finish
        // varies by draw, even when two streets share the same profile.
        if(gl&&material.defines.FINISH){
          material.userData.finish=material.defines.FINISH
          material.defines.FINISH='cutFinish'
        }
        // The mesh already carries every terrain sample. Leave the extra
        // texture unit free for the OS plates on 16-sampler devices.
        if(original.name==='Oxford ground'){
          material.defines.GROUND=1
          material.defaultAttributeValues={uv:[0,0]}
        }
        if(fixed===central)material.defines.CENTRAL_PAVING=1
        fixed.set(original,material)
        original.addEventListener('dispose',()=>material.dispose())
      }
      o.material=fixed.get(original)
    }
    if(o.userData.walkers)o.material.defines.ACTOR=1
    const {material}=o
    if(material.defines?.BOX&&!material.defines.PROFILE&&o.geometry.type!=='Spandrel'&&o.userData.level&&o.userData.levels)
      o.userData.rigidBox=true
    // Streamed stands can arrive after the weather has changed. Hide
    // the leaf material in both the colour and shadow passes.
    if(material.defines?.DECIDUOUS&&!air.snow.deciduous.has(material)){
      air.snow.deciduous.add(material)
      material.visible=!air.snow.value
      material.addEventListener('dispose',()=>air.snow.deciduous.delete(material))
    }
    gl?.shade(o,skin)
  }
  // Leave hidden room paintings off the GPU on compact devices.
  const preload=!import.meta.webgpu&&!profile.compact
  scene.traverse(mesh=>{
    shade(mesh)
    const material=mesh.material
    if(preload&&material?.isMeshBasicMaterial&&material.map?.isDataTexture)renderer.initTexture(material.map)
  })
  if(gl&&initial?.programs)for(const sample of initial.programs)shade(sample)
  const pools=lampPools(air,lights)
  const shadows=gl?gl.lampPass(pools):pools
  const surfaces=gl?.surfaces()??null
  function* extend(group,lighting){
    // The same district list feeds fixture discovery, shading, shader
    // compilation and the visibility index before regrouping meshes.
    group.updateMatrixWorld(true)
    const pending=[]
    group.traverse(mesh=>pending.push(mesh))
    if(lighting!==null)yield* lights.extend(pending,lighting)
    yield
    // Upload painted surfaces while the district is still off screen.
    // Leave lazy sign textures alone until their lettering exists.
    const maps=new Set()
    for(let i=0;i<pending.length;i++){
      if(i%256===255)yield
      const mesh=pending[i]
      shade(mesh)
      const map=mesh.material?.map
      if(preload&&map?.isTexture&&map.image?.width)maps.add(map)
    }
    yield
    // Group small shop and college textures into the same upload.
    // Keep large canvases separate and let the CPU budget cut a batch short.
    let pixels=0
    for(const map of maps){
      const area=map.image.width*map.image.height
      if(pixels&&pixels+area>512*512){yield true;pixels=0}
      renderer.initTexture(map)
      pixels+=area
      yield
    }
    shadows.extend(group)
    return pending
  }
  return {shadows,surfaces,deposits,extend,refreshGround:refresh,coverReady:cover.value.ready,shadeActor:shade}
}
