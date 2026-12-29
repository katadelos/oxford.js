import * as T from 'three'
import source from './auxiliary.wgsl'

// The cellar has its own metre grid and lighting. Keep its small draw
// list independent of the outdoor street and terrain streaming passes.
export async function auxiliary(canvas,device,context,format){
  const module=device.createShaderModule({label:'Cellar',code:source})
  const fs=GPUShaderStage.FRAGMENT,both=GPUShaderStage.VERTEX|fs
  const room=device.createBindGroupLayout({entries:[
    {binding:0,visibility:both,buffer:{}},{binding:1,visibility:both,buffer:{type:'read-only-storage'}}
  ]})
  const paint=device.createBindGroupLayout({entries:[
    {binding:0,visibility:fs,texture:{}},{binding:1,visibility:fs,sampler:{}}
  ]})
  const layout=device.createPipelineLayout({bindGroupLayouts:[room,paint]})
  const blend={color:{srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'},alpha:{srcFactor:'one',dstFactor:'one-minus-src-alpha'}}
  const buffers=[3,3,2].map((size,shaderLocation)=>({arrayStride:size*4,
    attributes:[{offset:0,shaderLocation,format:'float32x'+size}]}))
  const pipelines=await Promise.all([false,true].map(transparent=>device.createRenderPipelineAsync({
    label:'Cellar',layout,vertex:{module,entryPoint:'vertex',buffers},
    fragment:{module,entryPoint:'colour',targets:[{format,blend:transparent?blend:undefined}]},
    primitive:{cullMode:'back'},depthStencil:{format:'depth24plus',depthCompare:'less-equal',depthWriteEnabled:!transparent}
  })))
  const sampler=device.createSampler({addressModeU:'repeat',addressModeV:'repeat',magFilter:'linear',minFilter:'linear'})
  const images=new Map(),shapes=new WeakMap()
  function texture(map){
    let item=images.get(map)
    if(!item){
      const {width,height}=map?.image??{width:1,height:1}
      const texture=device.createTexture({size:[width,height],format:'rgba8unorm-srgb',
        usage:GPUTextureUsage.COPY_DST|GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT})
      const group=device.createBindGroup({layout:paint,entries:[
        {binding:0,resource:texture.createView()},{binding:1,resource:sampler}
      ]})
      if(!map)device.queue.writeTexture({texture},new Uint8Array([255,255,255,255]),{},[1,1])
      item={texture,group,version:-1}
      images.set(map,item)
    }
    // Typewriter paper is a live canvas. Only changed rolls need uploading.
    if(map&&map.version!==item.version){
      const {width,height}=map.image
      device.queue.copyExternalImageToTexture({source:map.image,flipY:map.flipY},{texture:item.texture},[width,height])
      item.version=map.version
    }
    return item.group
  }
  function buffer(array,usage){
    const result=device.createBuffer({size:Math.ceil(array.byteLength/4)*4,usage,mappedAtCreation:true})
    new array.constructor(result.getMappedRange(),0,array.length).set(array)
    result.unmap()
    return result
  }
  function shape(g){
    if(!shapes.has(g)){
      const vertices=['position','normal','uv'].map(key=>buffer(g.attributes[key].array,GPUBufferUsage.VERTEX))
      const index=g.index&&buffer(g.index.array,GPUBufferUsage.INDEX)
      shapes.set(g,{vertices,index,format:g.index?.array instanceof Uint32Array?'uint32':'uint16',
        count:(g.index??g.attributes.position).count})
    }
    return shapes.get(g)
  }
  const frame=new Float32Array(60),clip=new T.Matrix4(),normal=new T.Matrix3()
  const uniforms=device.createBuffer({usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST,size:frame.byteLength})
  const stride=36
  let depth,objects,storage,group
  function colour(c,power,offset){
    frame[offset]=c.r*power;frame[offset+1]=c.g*power;frame[offset+2]=c.b*power
  }
  return (scene,camera,{width,height})=>{
    if(depth?.width!==width||depth.height!==height){
      depth?.destroy()
      depth=device.createTexture({size:[width,height],format:'depth24plus',usage:GPUTextureUsage.RENDER_ATTACHMENT})
    }
    camera.updateMatrixWorld()
    scene.updateMatrixWorld()
    clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).toArray(frame)
    camera.position.toArray(frame,16)
    let lamp=28
    const opaque=[],glass=[]
    scene.traverseVisible(node=>{
      if(node.isPointLight){
        node.position.toArray(frame,lamp)
        frame[lamp+3]=node.distance
        colour(node.color,node.intensity,lamp+4)
        lamp+=8
      }else if(node.isHemisphereLight){
        colour(node.color,node.intensity,20)
        colour(node.groundColor,node.intensity,24)
      }else if(node.isMesh&&node.material.visible){
        const target=node.material.transparent?glass:opaque
        target.push(node)
      }
    })
    const words=(opaque.length+glass.length)*stride
    if(!storage||objects.length<words){
      storage?.destroy()
      objects=new Float32Array(words)
      storage=device.createBuffer({usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST,size:objects.byteLength})
      group=device.createBindGroup({layout:room,entries:[
        {binding:0,resource:{buffer:uniforms}},{binding:1,resource:{buffer:storage}}
      ]})
    }
    const encoder=device.createCommandEncoder()
    const pass=encoder.beginRenderPass({label:'Cellar',colorAttachments:[
      {view:context.getCurrentTexture().createView({format}),loadOp:'clear',storeOp:'store',clearValue:[0,0,0,1]}],
      depthStencilAttachment:{view:depth.createView(),depthLoadOp:'clear',depthClearValue:1,depthStoreOp:'discard'}})
    pass.setBindGroup(0,group)
    let id=0
    for(const list of [opaque,glass]){
      pass.setPipeline(pipelines[Number(list===glass)])
      for(const {geometry,material:m,matrixWorld:world} of list){
        const offset=stride*id
        world.toArray(objects,offset)
        normal.getNormalMatrix(world)
        for(let i=0;i<9;i++)objects[offset+16+i+Math.floor(i/3)]=normal.elements[i]
        m.color.toArray(objects,offset+28)
        objects[offset+31]=m.opacity
        objects.set([m.map?.repeat.x??1,m.map?.repeat.y??1,m.metalness??0,
          m.isMeshBasicMaterial?-1:m.roughness??.33],offset+32)
        const draw=shape(geometry)
        pass.setBindGroup(1,texture(m.map))
        draw.vertices.forEach((v,i)=>pass.setVertexBuffer(i,v))
        if(draw.index){
          pass.setIndexBuffer(draw.index,draw.format)
          pass.drawIndexed(draw.count,1,0,0,id)
        }else pass.draw(draw.count,1,0,id)
        id++
      }
    }
    pass.end()
    device.queue.writeBuffer(uniforms,0,frame)
    device.queue.writeBuffer(storage,0,objects,0,words)
    device.queue.submit([encoder.finish()])
  }
}
