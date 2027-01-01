import {auxiliary} from './auxiliary.js'
import {nativeCity} from './native.js'

export async function createBackend(canvas){
  if(!navigator.gpu)throw Error(isSecureContext?'WebGPU is unavailable in this browser.':'WebGPU requires HTTPS or localhost.')
  const adapter=await navigator.gpu.requestAdapter()
  if(!adapter)throw Error('The browser could not provide a WebGPU adapter.')
  const packed='rg11b10ufloat-renderable'
  const requiredFeatures=adapter.features.has(packed)?[packed]:[]
  const device=await adapter.requestDevice({requiredFeatures})
  let disposed=false,failed=null,pending=0,drain=false
  function stop(error){
    if(disposed||failed)return
    failed=error
    const splash=document.getElementById('loading')
    if(splash?.open)return splash.failed(error)
    console.error('WebGPU stopped',error)
    const help=document.querySelector('small')
    help.textContent='Graphics stopped. Reload to try again.'
    help.classList.add('notice')
  }
  device.lost.then(stop)
  device.addEventListener('uncapturederror',event=>stop(event.error))
  const context=canvas.getContext('webgpu')
  const format=navigator.gpu.getPreferredCanvasFormat(),srgb=format+'-srgb'
  const usage=GPUTextureUsage.RENDER_ATTACHMENT
  context.configure({device,format,usage,viewFormats:[srgb],alphaMode:'opaque'})
  const viewport={width:1,height:1}
  let pixelRatio=1,drawAuxiliary
  // The environment keeps this reference while city pipelines compile
  // concurrently with the district worker restoring the survey.
  const city={capabilities:{maxTextureSize:device.limits.maxTextureDimension2D},shadowMap:{needsUpdate:true}}
  return {
    renderer:city,viewport,city,
    get lost(){return disposed||!!failed},
    async prepare(){
      const [native,draw]=await Promise.all([
        nativeCity(canvas,device,context,srgb),
        auxiliary(canvas,device,context,srgb)
      ])
      Object.assign(city,native)
      drawAuxiliary=draw
      if(failed)throw failed
    },
    passes(air){
      return {
        reset(){city.reset()},
        draw(scene,camera,forward,mode,shutter){
          city.draw(scene,camera,forward,viewport,air,mode.samples,shutter)
        }
      }
    },
    get pixelRatio(){return pixelRatio},
    snapshot(){return new Promise(resolve=>canvas.toBlob(resolve))},
    setSize(width,height,ratio){
      pixelRatio=ratio
      viewport.width=Math.floor(width*ratio)
      viewport.height=Math.floor(height*ratio)
    },
    // Never spin waiting for a fence. After a major depth refresh or
    // attachment change, drain that frame before admitting another.
    get saturated(){return disposed||!!failed||pending>=2||drain&&pending>0},
    beginFrame(){
      if(this.saturated)return false
      city.begin()
      return true
    },
    endFrame(){
      if(disposed||failed)return
      drain=city.heavy()
      pending++
      // A delayed callback can mean WebKit paused the tab or the main
      // thread was busy. Only a failed submission or device loss is fatal.
      device.queue.onSubmittedWorkDone().then(()=>{pending--},stop)
    },
    shadow(scene,camera,air){
      city.shadow(scene,air)
      city.shadowMap.needsUpdate=air.sun.shadow.needsUpdate=false
    },
    auxiliary(scene,camera){
      const {width,height}=viewport
      if(canvas.width!==width)canvas.width=width
      if(canvas.height!==height)canvas.height=height
      drawAuxiliary(scene,camera,viewport)
    },
    dispose(){
      disposed=true
      context.unconfigure()
      device.destroy()
    }
  }
}
