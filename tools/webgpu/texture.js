import {mipChain} from '../../src/core/mipChain.js'

// Scan channels are linear. A bilinear sample halfway between four texel
// centres is their area mean. Build each level across every layer at once
// without keeping another copy of the entire mip pyramid in JavaScript.
export async function mineralTexture(device,source){
  const module=device.createShaderModule({code:`
    @group(0) @binding(0) var src:texture_2d_array<f32>;
    @group(0) @binding(1) var linear:sampler;
    @group(0) @binding(2) var dst:texture_storage_2d_array<rgba8unorm,write>;
    @compute @workgroup_size(8,8)
    fn reduce(@builtin(global_invocation_id) id:vec3u){
      let size=textureDimensions(dst);
      if(any(id.xy>=size)){return;}
      let uv=(vec2f(id.xy)+.5)/vec2f(size);
      textureStore(dst,id.xy,id.z,textureSampleLevel(src,linear,uv,id.z,0.));
    }`})
  const [pipeline,{image}]=await Promise.all([
    device.createComputePipelineAsync({label:'Material mips',layout:'auto',compute:{module,entryPoint:'reduce'}}),source])
  const {width,depth}=image
  const mipLevelCount=1+Math.log2(width)
  const array=device.createTexture({size:[width,width,depth],format:'rgba8unorm',mipLevelCount,
    usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.STORAGE_BINDING})
  const bytes=width*width*4
  for(let z=0;z<depth;z++){
    const slice=image.data.subarray(z*bytes,(z+1)*bytes)
    device.queue.writeTexture({texture:array,origin:[0,0,z]},slice,{bytesPerRow:width*4},[width,width])
  }
  image.data=null
  const sampler=device.createSampler({minFilter:'linear',magFilter:'linear'})
  const level=i=>array.createView({baseMipLevel:i,mipLevelCount:1})
  const encoder=device.createCommandEncoder()
  const pass=encoder.beginComputePass()
  pass.setPipeline(pipeline)
  let previous=level(0)
  for(let i=1;i<mipLevelCount;i++){
    const next=level(i),groups=Math.ceil((width>>i)/8)
    pass.setBindGroup(0,device.createBindGroup({layout:pipeline.getBindGroupLayout(0),
      entries:[{binding:0,resource:previous},{binding:1,resource:sampler},{binding:2,resource:next}]}))
    pass.dispatchWorkgroups(groups,groups,depth)
    previous=next
  }
  pass.end()
  device.queue.submit([encoder.finish()])
  return array.createView()
}

export function texture(device,bytes,size,format){
  return mipTexture(device,bytes,size,format).createView()
}
export function mipTexture(device,bytes,size,format,minimum=1,levels=mipChain(bytes,size,minimum)){
  const layers=bytes.byteLength/(size*size*4)
  const tex=device.createTexture({size:[size,size,layers],format,mipLevelCount:levels.length,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST})
  for(const [mipLevel,data] of levels.entries()){
    device.queue.writeTexture({texture:tex,mipLevel},data,{bytesPerRow:size*4,rowsPerImage:size},[size,size,layers])
    size/=2
  }
  return tex
}
