export async function rooms(device){
  const url=new URL('rooms.bin',document.getElementById('terrain').href)
  const response=await fetch(url)
  if(!response.ok)throw Error('Cannot load '+url)
  const bytes=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const map=device.createTexture({label:'Room elevations and atmosphere',size:[512,1024],
    format:'rgba8unorm',mipLevelCount:5,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST})
  let offset=0
  for(let i=0;i<5;i++){
    const w=512>>i
    device.queue.writeTexture({texture:map,mipLevel:i},bytes,{offset,bytesPerRow:4*w},[w,2*w])
    offset+=8*w*w
  }
  return map.createView()
}
