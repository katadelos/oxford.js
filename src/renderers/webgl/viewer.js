import * as T from 'three'
import {profile} from '../../engine/profile.js'
import {installTransport} from '../../lighting/transport.js'
import {mineralUniform} from '../../lighting/grain.js'
import {movingSun} from './movingSun.js'
import {framePasses} from './frame.js'
import {uploadTerrain} from '../../landscape/terrain.js'

export function createBackend(canvas,scene,onLost){
  // Let WebKit present completed frames independently of scene submission.
  // Keep layout and gestures on the original canvas element.
  const viewport=canvas.transferControlToOffscreen()
  const renderer=new T.WebGLRenderer({canvas:viewport})
  const gl=renderer.getContext(),inFlight=[]
  // An ArrayCamera without colour views updates the sun map without
  // compiling and drawing a second, forward version of the city.
  const shadowView=new T.ArrayCamera()
  // Detach Three's resource listeners while their context is lost. A
  // later district retirement or sign eviction would otherwise delete old
  // handles in the new context. Keep the CPU data for the first redraw.
  function releaseBuffers(){
    onLost()
    inFlight.length=0
    const resources=new Set()
    scene.traverse(mesh=>{
      if(mesh.isInstancedMesh)mesh.dispose()
      if(mesh.geometry)resources.add(mesh.geometry)
      if(mesh.material?.map)resources.add(mesh.material.map)
      // Include relief variants and detached source meshes of streamed runs.
      const assets=mesh.userData.assets
      if(assets)for(const asset of assets)if(asset.isBufferGeometry||asset.isTexture)resources.add(asset)
    })
    for(const resource of resources)resource.dispose()
  }
  viewport.addEventListener('webglcontextlost',releaseBuffers)
  let pace=false
  return {
    renderer,viewport,shadowView,
    get lost(){return gl.isContextLost()},
    onRestore(reset){viewport.addEventListener('webglcontextrestored',reset)},
    terrain(){uploadTerrain(renderer)},
    prepare(air){
      // Queue the atlas and mip chain while the streets are arriving.
      // Its CPU copy can then retire before the first shadow and colour passes.
      const materials=mineralUniform(renderer).then(uniform=>{
        air.uniforms.mineral=uniform
        if(!gl.isContextLost())renderer.initTexture(uniform.value)
      })
      return Promise.all([installTransport(air.uniforms,renderer),materials])
    },
    passes(air,surfaces){return framePasses(renderer,air,surfaces)},
    get pixelRatio(){return renderer.getPixelRatio()},
    setSize(width,height,ratio){renderer.setDrawingBufferSize(width,height,ratio)},
    snapshot(){return viewport.convertToBlob()},
    // A saturated GPU can accept several stale views in a burst, then
    // block the next frame. Poll the oldest fence without waiting.
    beginFrame(range,street){
      pace=!profile.compact&&range>1&&street
      if(inFlight.length===2){
        if(pace&&gl.clientWaitSync(inFlight[0],0,0)===gl.TIMEOUT_EXPIRED)return false
        gl.deleteSync(inFlight.shift())
      }
      return true
    },
    endFrame(){
      if(!pace)return
      const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
      if(fence)inFlight.push(fence)
      gl.flush()
    },
    shadow(scene,camera){renderer.render(scene,shadowView.copy(camera,false))},
    actorShadows(scene,air,freight,boats,castCattle){
      return movingSun(scene,renderer,air.uniforms,freight,boats,castCattle)
    },
    auxiliary(scene,camera){renderer.render(scene,camera)},
    dispose(){
      viewport.removeEventListener('webglcontextlost',releaseBuffers)
      renderer.dispose()
      renderer.forceContextLoss()
    }
  }
}
