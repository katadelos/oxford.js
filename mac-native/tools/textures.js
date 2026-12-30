// Metal copies one sheet at a time. Keep that boundary on disk so loading
// even the largest texture array needs only one sheet of scratch space.
export async function texturePages(write,name,pages){
  await write(name,new Uint32Array([pages.length]))
  for(const page of pages){
    const stream=new Blob([page]).stream().pipeThrough(new CompressionStream('deflate-raw'))
    const bytes=await new Response(stream).blob()
    await write(name,new Blob([new Uint32Array([bytes.size]),bytes]))
  }
}

export function slices(data,size){
  if(data.length%size)throw Error('Incomplete texture layer')
  return Array.from({length:data.length/size},(_,i)=>data.subarray(i*size,(i+1)*size))
}
