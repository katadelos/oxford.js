import {profile} from '../../engine/profile.js'

export async function aurora(device,module,view){
  const width=profile.auroraWidth,interval=1/profile.auroraHz
  // The sky and river both sample up to level five. Each successive
  // level is an exact 2x2 reduction at either panorama resolution.
  const format='rgba8unorm',mipLevelCount=6
  const image=device.createTexture({
    label:'Aurora',size:[width,width/6],format,mipLevelCount,
    usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING
  })
  const sampler=device.createSampler({
    addressModeU:'repeat',magFilter:'linear',minFilter:'linear',mipmapFilter:'linear'
  })
  const add={srcFactor:'one',dstFactor:'one'}
  const [sheets,reduction]=await Promise.all([
    device.createRenderPipelineAsync({
      label:'Aurora curtains',layout:'auto',
      vertex:{module,entryPoint:'curtainVertex',constants:{curtainWidth:width}},
      fragment:{module,entryPoint:'curtainColour',targets:[{format,blend:{color:add,alpha:add}}]},
      primitive:{topology:'triangle-strip'}
    }),
    device.createRenderPipelineAsync({
      label:'Aurora mipmaps',layout:'auto',
      vertex:{module,entryPoint:'screen'},
      fragment:{module,entryPoint:'curtainMip',targets:[{format}]}
    })
  ])
  const levels=Array.from({length:mipLevelCount},(_,baseMipLevel)=>
    image.createView({baseMipLevel,mipLevelCount:1}))
  const groups=levels.map((_,i)=>device.createBindGroup({
    layout:(i?reduction:sheets).getBindGroupLayout(0),
    entries:i?[{binding:26,resource:levels[i-1]},{binding:27,resource:sampler}]
             :[{binding:0,resource:{buffer:view}}]
  }))
  let last=-1
  function update(encoder,time){
    if(time-last<interval)return
    last=time
    for(let i=0;i<levels.length;i++){
      const pass=encoder.beginRenderPass({
        colorAttachments:[{view:levels[i],loadOp:'clear',storeOp:'store'}]
      })
      pass.setPipeline(i?reduction:sheets)
      pass.setBindGroup(0,groups[i])
      if(i)pass.draw(3)
      else pass.draw((width+1)*2,2)
      pass.end()
    }
  }
  return {texture:image.createView(),sampler,update}
}
