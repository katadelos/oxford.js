import * as T from 'three'
import {texturePages} from './textures.js'

// Keep the painter's native resolution and UV transform. A shared sheet
// holds dissimilar sizes, from a dial to a whole saloon's upholstery.
export function fabrics(){
  const size=2048,edge=8,labels=new Map(),pages=[],entries=[]
  const cutouts=new Set()
  let page,x=size,y=size,line=0
  function fabric(mesh){
    const map=mesh.material.map
    if(!map)return 0
    const key=mesh.userData.lazyTexture?JSON.stringify(mesh.userData.lazyTexture):map
    map.updateMatrix()
    if(labels.has(key))return labels.get(key)
    if(!map.image)mesh.onBeforeRender()
    const {width:w,height:h,data}=map.image
    // The two horse coats fill a complete row. Hardware clamps their
    // outside edges, so keep every painted texel at the original scale.
    const side=w===size && map.wrapS===T.ClampToEdgeWrapping ? 0 : edge
    if(!w||!h||w+2*side>size||h+2*edge>size)throw Error('Unsupported actor fabric '+w+' × '+h)
    if(x+w+2*side>size){x=0;y+=line;line=0}
    if(y+h+2*edge>size){
      page=new Uint8Array(size*size*4)
      pages.push(page)
      x=y=line=0
    }
    const pixels=data??map.image.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data
    const colour=new T.Color()
    const srgb=map.colorSpace===T.SRGBColorSpace
    const repeat=(map.wrapS===T.RepeatWrapping?1:0)|(map.wrapT===T.RepeatWrapping?2:0)
    for(let j=-edge;j<h+edge;j++){
      const row=map.flipY?h-1-j:j
      const v=repeat&2?(row+h)%h:Math.max(0,Math.min(h-1,row))
      for(let i=-side;i<w+side;i++){
        const u=repeat&1?(i+w)%w:Math.max(0,Math.min(w-1,i))
        const k=(v*w+u)*4,at=((y+edge+j)*size+x+side+i)*4
        colour.setRGB(pixels[k]/255,pixels[k+1]/255,pixels[k+2]/255,srgb?T.SRGBColorSpace:T.LinearSRGBColorSpace)
        page[at]=Math.round(255*colour.r)
        page[at+1]=Math.round(255*colour.g)
        page[at+2]=Math.round(255*colour.b)
        page[at+3]=pixels[k+3]
        if(pixels[k+3]<255)cutouts.add(entries.length/8+1)
      }
    }
    entries.push(x+side,y+edge,w,h,pages.length-1,repeat,0,0)
    line=Math.max(line,h+2*edge)
    x+=w+2*side
    const id=entries.length/8
    labels.set(key,id)
    return id
  }
  async function finish(write,store){
    await texturePages(write,'fabrics.bin',pages)
    console.log('Actor fabrics:',labels.size,'on',pages.length,'sheets')
    return store(new Uint16Array(entries))
  }
  return {fabric,finish,cutouts}
}
