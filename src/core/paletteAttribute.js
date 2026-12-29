import * as T from 'three'
import {profile} from '../engine/profile.js'

export class PaletteAttribute extends T.BufferAttribute{
  constructor(indices,palette){
    super(indices,3)
    this.count=indices.length
    this.palette=palette
  }
  getX(i){return this.palette[3*this.array[i]]}
  getY(i){return this.palette[3*this.array[i]+1]}
  getZ(i){return this.palette[3*this.array[i]+2]}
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
