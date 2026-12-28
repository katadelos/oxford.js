import {roomWidth as width,roomHeight as height} from '../../src/lighting/roomArt.js'

export async function rooms(device){
  const url=document.getElementById('terrain').asset('rooms.bin')
  const response=await fetch(url)
  if(!response.ok)throw Error('Cannot load '+url)
  const bytes=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const map=device.createTexture({label:'Room elevations and atmosphere',size:[width,height],
    format:'rgba8unorm',mipLevelCount:5,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST})
  let offset=0
  for(let i=0;i<5;i++){
    const w=width>>i,h=height>>i
    device.queue.writeTexture({texture:map,mipLevel:i},bytes,{offset,bytesPerRow:4*w},[w,h])
    offset+=4*w*h
  }
  return map.createView()
}
