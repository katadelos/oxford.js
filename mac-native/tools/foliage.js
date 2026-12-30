import * as T from 'three'
import {texturePages} from './textures.js'

// Store the same species sheets for the display, sun and street reflection.
// Pack the alpha threshold per placement since several tiers share a sheet.
export function foliage(){
  const sheets=[], labels=new WeakMap(), side=512
  const linear=Uint8Array.from({length:256},(_,i)=>Math.round(255*new T.Color(i/255,0,0).convertSRGBToLinear().r))
  function label({map}){
    if(!map?.image)return 0
    if(labels.has(map))return labels.get(map)
    const {width,height}=map.image
    const src=map.image.data??map.image.getContext('2d').getImageData(0,0,width,height).data
    const data=new Uint8Array(side*side*4)
    const srgb=map.colorSpace===T.SRGBColorSpace
    if(src.length!==width*height*4)throw Error('Expected an RGBA tree sheet')
    for(let j=0;j<side;j++){
      const row=Math.floor(((map.flipY?side-1-j:j)+.5)*height/side)
      for(let i=0;i<side;i++){
        const k=4*(row*width+Math.floor((i+.5)*width/side)),o=(j*side+i)*4
        for(let c=0;c<3;c++)data[o+c]=srgb?linear[src[k+c]]:src[k+c]
        data[o+3]=src[k+3]
      }
    }
    sheets.push(data)
    const id=sheets.length | (map.userData.leafOptics?0x8000:0) | (map.userData.triplanar?0x4000:0)
    labels.set(map,id)
    return id
  }
  async function finish(write){
    console.log('Tree and planting sheets',sheets.length)
    await texturePages(write,'foliage.bin',sheets)
  }
  return {label,finish}
}
