import * as T from 'three'
import {wildPlants} from '../../data/wildPlants.js'
import {fern} from '../../data/fern.js'
import {current} from './season.js'

const bytes=source=>Uint8Array.from(atob(source),c=>c.charCodeAt(0))

// Individual stems from the meadow and woodland studies, including folded
// leaves, tassels, flower heads and petioles. Keep branches that meet the
// same stem together in the gust. Heights and offsets are in metres.
export function wildPlant(kind,material){
  const {vertices,index,palette,pixels}=kind==='fern'?fern:wildPlants[kind]
  const stream=new DataView(bytes(vertices).buffer),count=stream.byteLength/16
  const p=new Float32Array(count*3),normal=new Float32Array(count*3)
  const uv=new Float32Array(count*2),tint=new Float32Array(count*3),binding=new Uint8Array(count*4)
  let radius=0
  for(let i=0;i<count;i++){
    const k=i*16
    const light=stream.getUint8(k+13)/255
    for(let j=0;j<3;j++){
      p[3*i+j]=stream.getInt16(k+2*j,true)/16384
      normal[3*i+j]=stream.getInt8(k+10+j)/127
      tint[3*i+j]=light
    }
    // Spent fronds lie over the crown through winter.
    if(kind==='fern'){
      const green=current.growth
      p[3*i+1]*=.21+.79*green
      tint[3*i]*=1+.73*(1-green)
      tint[3*i+1]*=.14+.86*green
      tint[3*i+2]*=.28+.72*green
    }
    uv[2*i]=stream.getUint16(k+6,true)/65535
    uv[2*i+1]=stream.getUint16(k+8,true)/65535
    binding[4*i]=stream.getUint8(k+14)
    binding[4*i+1]=stream.getUint8(k+15)
    binding[4*i+3]=3
    radius=Math.max(radius,Math.hypot(p[3*i],p[3*i+2])+.39*p[3*i+1]**2)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.BufferAttribute(p,3))
  geometry.setAttribute('normal',new T.BufferAttribute(normal,3))
  geometry.setAttribute('color',new T.BufferAttribute(tint,3))
  geometry.setAttribute('binding',new T.BufferAttribute(binding,4,true))
  geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
  geometry.setIndex(new T.BufferAttribute(new Uint16Array(bytes(index).buffer),1))
  geometry.userData.radius=radius

  const colours=new Uint32Array(bytes(palette).buffer)
  const rgba=Uint32Array.from(bytes(pixels),slot=>colours[slot])
  const map=new T.DataTexture(new Uint8Array(rgba.buffer),256,256)
  map.colorSpace=T.SRGBColorSpace
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.needsUpdate=true
  material.map=map
  material.alphaTest=.38
  material.defines={TREE:1,CANOPY:1,HERB:1,LANDSCAPE_V2:1}
  return geometry
}
