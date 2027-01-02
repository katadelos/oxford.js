export async function rooms(device){
  const url=document.getElementById('terrain').asset('rooms.bin')
  const response=await fetch(url)
  if(!response.ok)throw Error('Cannot load '+url)
  const reader=response.body.pipeThrough(new DecompressionStream('gzip')).getReader()
  let chunk,offset=0,map
  async function fill(dst){
    for(let p=0;p<dst.length;){
      if(!chunk||offset===chunk.length){
        chunk=(await reader.read()).value
        if(!chunk)throw Error('Incomplete room texture')
        offset=0
      }
      const n=Math.min(dst.length-p,chunk.length-offset)
      dst.set(chunk.subarray(offset,offset+n),p)
      p+=n
      offset+=n
    }
  }
  try{
    const size=new Uint32Array(2)
    await fill(new Uint8Array(size.buffer))
    const [width,height]=size
    map=device.createTexture({label:'Room elevations and atmosphere',size:[width,height],
      format:'rgba8unorm',usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST})
    // The directory, shared blocks and atmosphere form a single image.
    // writeTexture snapshots each strip while the next is inflating.
    const bytesPerRow=4*width,strip=new Uint8Array(128*bytesPerRow)
    for(let y=0;y<height;y+=128){
      const rows=Math.min(128,height-y),portion=strip.subarray(0,rows*bytesPerRow)
      await fill(portion)
      device.queue.writeTexture({texture:map,origin:[0,y]},portion,{bytesPerRow},[width,rows])
    }
    if(offset!==chunk.length||!(await reader.read()).done)throw Error('Unexpected room texture data')
    return map.createView()
  }catch(error){
    map?.destroy()
    throw error
  }finally{
    reader.releaseLock()
  }
}
