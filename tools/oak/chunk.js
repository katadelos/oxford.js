// Use the native shader's contiguous terrain grid for the whole 40 m plot.
export const side=401
export const heights=new Uint16Array(side*side+1)
export function survey(device){
  const buffer=device.createBuffer({size:heights.byteLength,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST})
  device.queue.writeBuffer(buffer,0,heights.buffer)
  const constants=`
    const townOrigin=vec2f(-20.);
    const spacing=.1;
    const townSize=${side}u;
    const townBase=0u;
    const origin=townOrigin;
    const step=spacing;
    const lastCell=vec2i(400);
    const columns=1u;
    const valleyOrigin=origin;
    const interval=step;
    const valleySize=vec2u(townSize);
  `
  return {buffer,constants,update(){}}
}

// No built-up skyline or room lighting in the study. An empty probe table
// selects the renderer's open-sky irradiance everywhere.
export function transport(device,resources){
  resources[28]=device.createTexture({size:[1,1,1],dimension:'3d',format:'rgba8unorm',
    usage:GPUTextureUsage.TEXTURE_BINDING}).createView()
  resources[29]={buffer:device.createBuffer({size:512*512*4,usage:GPUBufferUsage.STORAGE})}
}
export function heightAt(x,z){
  return heights[Math.round((z+20)*10)*side+Math.round((x+20)*10)]/256-32
}
