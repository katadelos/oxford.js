import {nearTrain} from '../../src/lighting/snow.js'

// Reuse the rain volume seeded by the weather system and the roof and vehicle
// shelter shader shared with falling snow. Only the shelter data changes per frame.
export async function rainfall(device,module,format,view,street){
  const pipeline=await device.createRenderPipelineAsync({
    label:'Rainfall',layout:'auto',
    vertex:{module,entryPoint:'rainVertex',buffers:[
      {arrayStride:12,stepMode:'instance',attributes:[{shaderLocation:0,offset:0,format:'float32x3'}]}
    ]},
    fragment:{module,entryPoint:'rainFragment',targets:[{format,blend:{
      color:{srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'},
      alpha:{srcFactor:'one',dstFactor:'one-minus-src-alpha'}
    }}]},
    primitive:{topology:'triangle-strip'},
    depthStencil:{format:'depth32float',depthWriteEnabled:false,depthCompare:'greater'}
  })
  const data=new Float32Array(104)
  const shelter=device.createBuffer({size:data.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})
  const group=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:[
    {binding:0,resource:{buffer:view}},
    {binding:6,resource:street},
    {binding:25,resource:{buffer:shelter}}
  ]})
  let drops,seeds
  return (pass,scene,camera,u)=>{
    if(!drops){
      drops=scene.children.find(o=>o.name==='Rain')
      if(!drops)return
      const positions=drops.geometry.attributes.origin.array
      seeds=device.createBuffer({size:positions.byteLength,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})
      device.queue.writeBuffer(seeds,0,positions)
    }
    if(!drops.visible)return
    u.cabFrame.value.toArray(data)
    const trains=u.trainFrames.value
    data[4]=Number(nearTrain(camera,trains))
    if(data[4])for(let i=0;i<trains.length;i++)trains[i].toArray(data,8+16*i)
    data[5]=u.storm.value
    data[6]=2/innerHeight
    device.queue.writeBuffer(shelter,0,data)
    pass.setPipeline(pipeline)
    pass.setBindGroup(0,group)
    pass.setVertexBuffer(0,seeds)
    pass.draw(4,drops.geometry.instanceCount)
  }
}
