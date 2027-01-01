import {deflateRawSync} from 'node:zlib'

// Metal copies one sheet at a time. Keep that boundary on disk so loading
// even the largest texture array needs only one sheet of scratch space.
export async function texturePages(write,name,pages){
  await write(name,new Uint32Array([pages.length]))
  for(const page of pages){
    const bytes=deflateRawSync(page)
    await write(name,new Uint32Array([bytes.byteLength]))
    await write(name,bytes)
  }
}

export function slices(data,size){
  if(data.length%size)throw Error('Incomplete texture layer')
  return Array.from({length:data.length/size},(_,i)=>data.subarray(i*size,(i+1)*size))
}
