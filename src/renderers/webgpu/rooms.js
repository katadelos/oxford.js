import {roomWidth as width,roomHeight as height} from '../../lighting/roomArt.js'

export async function rooms(device){
  const url=document.getElementById('terrain').asset('rooms.bin')
  const response=await fetch(url)
  if(!response.ok)throw Error('Cannot load '+url)
  const reader=response.body.pipeThrough(new DecompressionStream('gzip')).getReader()
  const map=device.createTexture({label:'Room elevations and atmosphere',size:[width,height],
    format:'rgba8unorm',mipLevelCount:5,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST})
  // writeTexture snapshots each strip. Reuse 1 MiB even for the largest
  // level and let the GPU begin copying while the rest is inflating.
  const strip=new Uint8Array(128*width*4)
  let chunk,offset=0
  try{
    for(let i=0;i<5;i++){
      const w=width>>i,h=height>>i,bytesPerRow=4*w,rows=strip.length/bytesPerRow
      for(let y=0;y<h;y+=rows){
        const count=Math.min(rows,h-y),size=count*bytesPerRow
        for(let p=0;p<size;){
          if(!chunk||offset===chunk.length){
            chunk=(await reader.read()).value
            if(!chunk)throw Error('Incomplete room texture')
            offset=0
          }
          const n=Math.min(size-p,chunk.length-offset)
          strip.set(chunk.subarray(offset,offset+n),p)
          p+=n
          offset+=n
        }
        device.queue.writeTexture({texture:map,mipLevel:i,origin:[0,y]},strip.subarray(0,size),{bytesPerRow},[w,count])
      }
    }
    if(offset!==chunk.length||!(await reader.read()).done)throw Error('Unexpected room texture data')
    return map.createView()
  }catch(error){
    map.destroy()
    throw error
  }finally{
    reader.releaseLock()
  }
}
