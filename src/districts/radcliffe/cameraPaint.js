import * as T from 'three'
import {lazyTexture} from '../../core/lazyTextures.js'
import {paint,paintAlmanack} from './camera.pixels.js'

// The store and reading room switch independently. Share one lazy upload
// and let the district release the drawing when it leaves the scene.
let atlas
export const bindings=lazyTexture('radcliffe-presses',mesh=>{
  if(!atlas){
    atlas=new T.Texture()
    atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4
    atlas.addEventListener('dispose',e=>{if(e.target===atlas)atlas=null})
  }
  const map=mesh.material.map=atlas
  if(!import.meta.worldCompiler)mesh.onBeforeRender=()=>{
    if(!map.image){map.image=paint();map.needsUpdate=true}
  }
})

export const almanack=lazyTexture('camera-almanack',mesh=>{
  const texture=mesh.material.map=new T.Texture()
  texture.colorSpace=T.SRGBColorSpace
  if(!import.meta.worldCompiler)mesh.onBeforeRender=()=>{
    if(texture.image)return
    texture.image=paintAlmanack()
    texture.needsUpdate=true
  }
})
