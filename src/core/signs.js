import * as T from 'three'
import {lazyTexture} from './lazyTextures.js'
import {signPainter} from './sign.pixels.js'

// Upload lettering as pixels. Importing a canvas during a draw forces
// WebKit to finish pending GPU work for each new sign.
export const signWidth=1024
const paintSign=import.meta.worldCompiler?null:signPainter(signWidth)
export const lettering=lazyTexture('sign',mesh=>{
  const map=mesh.material.map=new T.DataTexture()
  map.image=null
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=map.flipY=true
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  if(paintSign)mesh.onBeforeRender=paintSign
})
