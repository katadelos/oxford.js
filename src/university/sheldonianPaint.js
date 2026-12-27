import * as T from 'three'
import {lazyTexture} from '../core/lazyTextures.js'

// Do not decode the five canvases on a walk elsewhere in the city.
export const canvasArt=lazyTexture('painting',(mesh,url)=>{
  const map=mesh.material.map=new T.Texture()
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  mesh.onBeforeRender=()=>{
    mesh.onBeforeRender=()=>{}
    new T.ImageLoader().load(url,image=>{map.image=image;map.needsUpdate=true})
  }
})
