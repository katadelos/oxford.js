import {nearTrain} from '../../src/lighting/snow.js'

// Use the same world-space seeds and quality-dependent draw range as
// the city weather system. WebGPU expands each point into a four-corner
// triangle strip so the diameter can vary with distance.
export async function snowfall(device,module,format,view,street){
  const pipeline=await device.createRenderPipelineAsync({
    label:'Snowfall',layout:'auto',
    vertex:{module,entryPoint:'snowVertex',buffers:[
      {arrayStride:12,stepMode:'instance',attributes:[{shaderLocation:0,offset:0,format:'float32x3'}]}
    ]},
    fragment:{module,entryPoint:'snowFragment',targets:[{format,blend:{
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
  let flakes,seeds
  return (pass,scene,camera,u)=>{
    if(!flakes){
      flakes=scene.children.find(o=>o.isPoints&&o.material.uniforms?.lampRows===u.lampRows)
      if(!flakes)return
      const positions=flakes.geometry.attributes.position.array
      seeds=device.createBuffer({size:positions.byteLength,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})
      device.queue.writeBuffer(seeds,0,positions)
    }
    if(!flakes.visible)return
    u.cabFrame.value.toArray(data)
    const trains=u.trainFrames.value
    data[4]=Number(nearTrain(camera,trains))
    if(data[4])for(let i=0;i<trains.length;i++)trains[i].toArray(data,8+16*i)
    const lamps=u.lampRows.value
    for(let i=0;i<lamps.length;i++)lamps[i].toArray(data,88+4*i)
    device.queue.writeBuffer(shelter,0,data)
    pass.setPipeline(pipeline)
    pass.setBindGroup(0,group)
    pass.setVertexBuffer(0,seeds)
    const g=flakes.geometry
    pass.draw(4,Math.min(g.attributes.position.count,g.drawRange.count))
  }
}
