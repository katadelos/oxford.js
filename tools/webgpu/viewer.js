import {nativeBuildings} from '../../src/core/staticInstances.js'
import * as T from 'three'
import shader from './viewer.wgsl'
import external from './external.wgsl'
import {nativeCity} from './native.js'

// Keep the photographic map, custom city materials and moving meshes in
// the existing scene. Transfer the colour and 24-bit depth on the GPU.
export async function createViewer(canvas){
  const adapter=await navigator.gpu?.requestAdapter({powerPreference:'high-performance'})
  if(!adapter||adapter.info.isFallbackAdapter)throw Error('This preview needs hardware WebGPU over HTTPS or localhost.')
  const packed='rg11b10ufloat-renderable'
  const requiredFeatures=nativeBuildings&&adapter.features.has(packed)?[packed]:[]
  const device=await adapter.requestDevice({requiredFeatures})
  let disposed=false,failed=false,pending=0,drain=false
  let lastProgress=0
  function stop(error){
    if(disposed||failed)return
    failed=true
    console.error('WebGPU stopped',error)
    const help=document.querySelector('small')
    help.textContent='Graphics stopped. Reload to try again.'
    help.classList.add('notice')
  }
  document.addEventListener('visibilitychange',()=>{lastProgress=performance.now()})
  device.lost.then(stop)
  device.addEventListener('uncapturederror',event=>stop(event.error))
  const context=canvas.getContext('webgpu')
  const format=navigator.gpu.getPreferredCanvasFormat(),srgb=format+'-srgb'
  const usage=GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT
  context.configure({device,format,usage,viewFormats:[srgb],alphaMode:'opaque'})
  const city=nativeBuildings
    ?await nativeCity(canvas,device,context,srgb):null
  const module=device.createShaderModule({code:shader+external})
  function pipeline(entryPoint){
    return device.createRenderPipelineAsync({layout:'auto',label:entryPoint,
      vertex:{module,entryPoint:'screen'},fragment:{module,entryPoint,targets:[{format:srgb}]}})
  }
  const [accumulate,composite]=await Promise.all([pipeline('accumulate'),pipeline('composite')])
  const params=new Float32Array(36)
  const uniforms=device.createBuffer({size:params.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})
  const linear=device.createSampler({minFilter:'linear',magFilter:'linear'})
  const screen=new T.OrthographicCamera()
  const material=new T.ShaderMaterial({
    uniforms:{image:{value:null},depth:{value:null}},
    depthTest:false,depthWrite:false,
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      uniform sampler2D image,depth;
      void main(){
        ivec2 p=ivec2(gl_FragCoord.xy);
        int width=textureSize(image,0).x;
        if(p.x>=width){
          p.x-=width;
          uint d=uint(round(texelFetch(depth,p,0).r*16777215.));
          gl_FragColor=vec4(vec3(uvec3(d>>16u,d>>8u,d)&255u)/255.,1.);
        }else{
          gl_FragColor=vec4(texelFetch(image,p,0).rgb,1.);
          #include <colorspace_fragment>
        }
      }
    `
  })
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),material)
  quad.frustumCulled=false
  let history=[],groups=[],index=0
  function resize({width,height}){
    if(canvas.width===width&&canvas.height===height&&history.length)return
    canvas.width=width;canvas.height=height
    for(const texture of history)texture?.destroy()
    const allocate=format=>device.createTexture({size:[width,height],format,usage:usage|GPUTextureUsage.TEXTURE_BINDING})
    history=[allocate(srgb),allocate(srgb)]
    groups=history.map(texture=>texture.createView())
  }
  function group(pipe,external,i){
    const entries=[{buffer:uniforms},external,groups[i]]
    if(pipe===accumulate)entries.push(linear)
    return device.createBindGroup({layout:pipe.getBindGroupLayout(0),
      entries:entries.map((resource,binding)=>({binding,resource}))})
  }
  const size=new T.Vector2(),viewport=new T.Vector4()
  function copy(source,texture){
    const frame=new VideoFrame(source,{timestamp:0})
    try{
      device.queue.copyExternalImageToTexture({source:frame},{texture},[source.width,source.height])
    }finally{frame.close()}
  }
  return {
    city,
    // Never spin waiting for a fence. After a major depth refresh or
    // attachment change, drain that frame before admitting another.
    begin(){
      if(disposed||failed)return false
      if(pending&&performance.now()-lastProgress>1500)stop(Error('GPU queue stopped advancing'))
      if(failed||pending>=2||drain&&pending)return false
      city?.begin()
      return true
    },
    end(){
      if(disposed||failed)return
      drain=city?.heavy
      if(!pending)lastProgress=performance.now()
      pending++
      device.queue.onSubmittedWorkDone().then(()=>{
        if(performance.now()-lastProgress>1500&&document.visibilityState==='visible')stop(Error('GPU queue stalled'))
        lastProgress=performance.now()
        pending--
      },stop)
    },
    get saturated(){return failed||disposed||pending>=2||drain&&pending>0},
    // The GL backbuffer is used only for transport. Leave the renderer's
    // logical size intact for projection, scene passes and adaptive scaling.
    prepare(renderer,temporal){
      renderer.getDrawingBufferSize(size)
      const width=size.x*(temporal?2:1)
      if(renderer.domElement.width!==width)renderer.domElement.width=width
      return size
    },
    present(source){
      resize(source)
      copy(source,context.getCurrentTexture())
    },
    resolve(renderer,colour,u,samples){
      const source=renderer.domElement
      resize(colour)
      renderer.setRenderTarget(null)
      material.uniforms.image.value=colour.texture
      material.uniforms.depth.value=colour.depthTexture
      renderer.getViewport(viewport)
      const ratio=renderer.getPixelRatio()
      renderer.setViewport(0,0,source.width/ratio,source.height/ratio)
      renderer.render(quad,screen)
      renderer.setViewport(viewport)
      u.reproject.value.toArray(params)
      u.lens.value.toArray(params,16)
      params.set([u.pixel.value.x,u.pixel.value.y,u.phase.value,u.weight.value],20)
      u.horizon.value.toArray(params,24)
      params.set([samples,u.cloud.value,u.haze.value,u.dusk.value,Math.max(u.snow.value,u.wetness.value)],27)
      device.queue.writeBuffer(uniforms,0,params)
      const frame=new VideoFrame(source,{timestamp:0})
      const external=device.importExternalTexture({source:frame})
      const encoder=device.createCommandEncoder()
      function draw(pipeline,group,view){
        const pass=encoder.beginRenderPass({colorAttachments:[{view,loadOp:'clear',storeOp:'store'}]})
        pass.setPipeline(pipeline)
        pass.setBindGroup(0,group)
        pass.draw(3)
        pass.end()
      }
      draw(accumulate,group(accumulate,external,1-index),groups[index])
      draw(composite,group(composite,external,index),context.getCurrentTexture().createView({format:srgb}))
      device.queue.submit([encoder.finish()])
      frame.close()
      index=1-index
    },
    dispose(){
      disposed=true
      material.dispose()
      quad.geometry.dispose()
      context.unconfigure()
      device.destroy()
    }
  }
}
