import {Texture,SRGBColorSpace,ImageLoader} from 'three'
import {lazyTexture} from '../core/lazyTextures.js'

// Clothing, tins and paper share a sheet across all the street cells.
// Start decoding when the first shop is unpacked, before its first draw.
let sheet
export const tradePaper=lazyTexture('trade-print',mesh=>{
  if(!sheet){
    sheet=new Texture()
    sheet.colorSpace=SRGBColorSpace
    sheet.anisotropy=4
  }
  const map=mesh.material.map=sheet
  if(!import.meta.worldCompiler&&!map.ready){
    const src=import.meta.prebuilt?document.getElementById('tradePaper').href:'assets/props/trade.webp'
    map.ready=new ImageLoader().loadAsync(src).then(image=>{
      const canvas=document.createElement('canvas')
      canvas.width=image.width
      canvas.height=image.height
      canvas.getContext('2d').drawImage(image,0,0)
      map.image=canvas
      map.userData.tradePrint=true
      map.needsUpdate=true
    })
  }
})
