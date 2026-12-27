import {width,height,grid,layers} from '../../src/lighting/transportLayout.js'
import {transportPages} from '../../src/lighting/transportPages.js'

export function transport(device,resources){
  return transportPages((table,depth)=>{
    const buffer=device.createBuffer({size:grid*grid*4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST})
    const texture=device.createTexture({size:[width,width,depth],dimension:'3d',format:'rgba8unorm',
      usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST})
    resources[28]=texture.createView()
    resources[29]={buffer}
    return {
      write(data,y,z){
        device.queue.writeTexture({texture,origin:[0,y,z]},data,
          {bytesPerRow:width*4,rowsPerImage:height},[width,height,layers])
      },
      publish(start,count){device.queue.writeBuffer(buffer,start*4,table,start,count)}
    }
  })
}
