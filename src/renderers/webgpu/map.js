import {slots,contours,mapOpacity} from '../../lighting/surveyShader.js'
import {C,S} from '../../survey/southRoads.js'
import {layout,groundLayout} from './packets.js'
import {profile} from '../../engine/profile.js'
import source from './map.wgsl'

// Reuse the exact terrain draws and depth of the city pass. Paper goes
// over the developed picture so auto-exposure cannot bleach the OS ink.
export async function mapOverlay(device,vertices,transforms,format){
  const fs=GPUShaderStage.FRAGMENT
  const sheets=device.createBindGroupLayout({entries:[
    {binding:0,visibility:fs,buffer:{}},{binding:1,visibility:fs,sampler:{}},
    ...slots.map((_,i)=>({binding:2+i,visibility:fs,texture:{}}))
  ]})
  const module=device.createShaderModule({code:`const rotation=mat2x2f(${C},-${S},${S},${C});\n`+source})
  const bindings=device.createPipelineLayout({bindGroupLayouts:[transforms,sheets]})
  const paper=(entryPoint,buffers)=>device.createRenderPipelineAsync({
    label:'Survey sheets',layout:bindings,
    vertex:{module:vertices,entryPoint,buffers},
    fragment:{module,entryPoint:'paper',targets:[{format,blend:{
      color:{srcFactor:'one',dstFactor:'one-minus-src-alpha'},alpha:{srcFactor:'one',dstFactor:'one-minus-src-alpha'}
    }}]},
    depthStencil:{format:'depth32float',depthCompare:'equal',depthWriteEnabled:false}
  })
  const [pipeline,terrain]=await Promise.all([paper('forward',layout),profile.compact&&paper('groundTile',groundLayout)])
  const sampler=device.createSampler({minFilter:'linear',magFilter:'linear'})
  const params=new Float32Array(20)
  const buffer=device.createBuffer({size:params.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})
  const usage=GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT
  const blank=device.createTexture({size:[1,1],format:'rgba8unorm-srgb',usage}).createView()
  const sheetsBySource=new WeakMap(),views=[]
  let group
  function view(sheet){
    if(!sheet)return blank
    if(!sheetsBySource.has(sheet)){
      const {image}=sheet,size=[image.width,image.height]
      const texture=device.createTexture({size,format:'rgba8unorm-srgb',usage})
      device.queue.copyExternalImageToTexture({source:image},{texture},size)
      image.close()
      sheetsBySource.set(sheet,texture.createView())
      sheet.addEventListener('dispose',()=>{
        texture.destroy()
        sheetsBySource.delete(sheet)
        group=null
      })
    }
    return sheetsBySource.get(sheet)
  }
  return (encoder,output,depth,batch,frame)=>{
    if(!mapOpacity.value&&!contours.value)return
    for(const [i,slot] of slots.entries()){
      slot.bounds.value.toArray(params,i*4)
      params[12+i]=Number(slot.cherwell.value)
      const next=view(slot.sheet.value)
      if(next!==views[i]){views[i]=next;group=null}
    }
    params[16]=mapOpacity.value
    params[17]=contours.value
    device.queue.writeBuffer(buffer,0,params)
    group??=device.createBindGroup({layout:sheets,entries:[{buffer},sampler,...views].map((resource,binding)=>({binding,resource}))})
    const pass=encoder.beginRenderPass({label:'Survey overlay',
      colorAttachments:[{view:output,loadOp:'load',storeOp:'store'}],
      depthStencilAttachment:{view:depth,depthReadOnly:true}})
    batch.submitGround(pass,pipeline,frame,group,terrain)
    pass.end()
  }
}
