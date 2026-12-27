import * as T from 'three'
import {lazyTexture} from '../core/lazyTextures.js'
import {paint} from './library.pixels.js'

export const bindings=lazyTexture('library',mesh=>{
  const map=mesh.material.map=new T.Texture()
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  if(!import.meta.worldCompiler)mesh.onBeforeRender=()=>{
    if(!map.image){map.image=paint(map);map.needsUpdate=true}
  }
})
