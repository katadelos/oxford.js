import * as T from 'three'
import {lazyTexture} from '../../core/lazyTextures.js'
import {paintBoard} from './eagle.pixels.js'

export const emblem=lazyTexture('eagle',(panel,notices)=>{
  const map=panel.material.map=new T.Texture()
  map.colorSpace=T.SRGBColorSpace
  if(!import.meta.worldCompiler)panel.onBeforeRender=()=>{
    if(map.image)return
    map.image=paintBoard(notices)
    map.needsUpdate=true
  }
})
