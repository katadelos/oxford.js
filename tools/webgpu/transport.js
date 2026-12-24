import {stream} from '../../src/core/stream.js'

// Immutable across page eviction, camera modes, seasons and time of day.
export async function transport(device,resources){
  const url=new URL('transport.bin',document.getElementById('terrain').href)
  const bytes=await stream({op:'transport',url:url.href})
  const table=512*512*4,width=32*9,depth=(bytes.byteLength-table)/(4*width*width)
  if(!Number.isInteger(depth)||depth<7||depth%7)throw Error('Invalid indirect light atlas')
  const buffer=device.createBuffer({size:table,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST})
  device.queue.writeBuffer(buffer,0,bytes,0,table)
  const size=[width,width,depth]
  const texture=device.createTexture({size,dimension:'3d',format:'rgba8unorm',
    usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST})
  device.queue.writeTexture({texture},new Uint8Array(bytes,table),
    {bytesPerRow:width*4,rowsPerImage:width},size)
  resources[28]=texture.createView()
  resources[29]={buffer}
}
