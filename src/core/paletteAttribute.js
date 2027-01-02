import * as T from 'three'
import {profile} from '../engine/profile.js'

// Three reads an immutable attribute's array on first upload and after
// context restoration. bufferData copies it synchronously, so the next
// attribute can use the same scratch. Keep CPU reads on the palette.
let staging
function uploadArray(){
  const {indices,palette}=this
  const size=indices.length*3
  if(!staging||staging.length<size)staging=new Uint32Array(size)
  const words=new Uint32Array(palette.buffer,palette.byteOffset,palette.length)
  for(let i=0,k=0;i<indices.length;i++,k+=3){
    const j=3*indices[i]
    staging[k]=words[j];staging[k+1]=words[j+1];staging[k+2]=words[j+2]
  }
  return new Float32Array(staging.buffer,0,size)
}

export class PaletteAttribute extends T.BufferAttribute{
  constructor(indices,palette){
    super(indices,3)
    this.count=indices.length
    this.indices=indices
    this.palette=palette
    if(!import.meta.webgpu)Object.defineProperty(this,'array',{get:uploadArray})
  }
  getX(i){return this.palette[3*this.indices[i]]}
  getY(i){return this.palette[3*this.indices[i]+1]}
  getZ(i){return this.palette[3*this.indices[i]+2]}
}

// Coachwork and horse coats are immutable. Keep exact float triples,
// using the front of the new colour array as the palette while scanning.
export function vehicleColours(values){
  const dense=new T.Float32BufferAttribute(values,3),n=dense.count
  if(!import.meta.webgpu||!import.meta.prebuilt||!profile.compact||n<128||n>65535)return dense
  const words=new Uint32Array(dense.array.buffer),indices=new Uint16Array(n)
  const shift=Math.clz32(n-1)-1,slots=new Uint16Array(1<<(32-shift))
  let used=0
  for(let i=0,j=0;j<n;i+=3,j++){
    const a=words[i],b=words[i+1],c=words[i+2]
    let h=(Math.imul(a,73856093)^Math.imul(b,19349663)^Math.imul(c,83492791))>>>shift
    while(slots[h]){
      const p=3*(slots[h]-1)
      if(words[p]===a&&words[p+1]===b&&words[p+2]===c)break
      h=(h+1)&(slots.length-1)
    }
    if(!slots[h]){
      const p=3*used
      words[p]=a;words[p+1]=b;words[p+2]=c
      slots[h]=++used
    }
    indices[j]=slots[h]-1
  }
  if(12*used+indices.byteLength>=words.byteLength)return new T.Float32BufferAttribute(values,3)
  return new PaletteAttribute(used<=256?new Uint8Array(indices):indices,dense.array.slice(0,3*used))
}
