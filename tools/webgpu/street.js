import {texture} from './texture.js'
import * as T from 'three'
import source from './street.wgsl'
import {pose,street} from './geometry.js'

const status=document.querySelector('#status'),button=document.querySelector('button')
const mode=document.querySelector('select'),output=document.querySelector('output')
const canvas=document.querySelector('canvas'),context=canvas.getContext('webgpu')
const adapter=await navigator.gpu.requestAdapter({powerPreference:'high-performance'})
if(!adapter||adapter.info.isFallbackAdapter)throw Error('No hardware WebGPU adapter available.')
const timers=adapter.features.has('timestamp-query'),visibility=adapter.features.has('primitive-index')
const device=await adapter.requestDevice({requiredFeatures:[...(timers?['timestamp-query']:[]),...(visibility?['primitive-index']:[])]})
let failed=false
function fail(error){
  failed=true
  status.textContent=error.message
  console.error(error)
  button.disabled=mode.disabled=true
}
device.addEventListener('uncapturederror',e=>fail(e.error))
device.lost.then(fail)
const format=navigator.gpu.getPreferredCanvasFormat(),colour=format+'-srgb'
context.configure({device,format,viewFormats:[colour],alphaMode:'opaque'})
const module=device.createShaderModule({code:source})
const errors=(await module.getCompilationInfo()).messages.filter(m=>m.type==='error')
if(errors.length)throw Error(errors.map(m=>m.lineNum+' '+m.message).join('\n'))
const idModule=visibility&&device.createShaderModule({code:`
  enable primitive_index;
  @fragment fn identify(@builtin(primitive_index) triangle:u32)->@location(0) u32{return triangle+1u;}
`})
const vertexLayout={arrayStride:32,attributes:[
  {shaderLocation:0,offset:0,format:'float32x4'},{shaderLocation:1,offset:16,format:'float32x4'}
]}
function pipeline(vertex,fragment,target=colour){
  const full=vertex==='fullscreen'
  return device.createRenderPipelineAsync({
    label:fragment??vertex,layout:'auto',
    vertex:{module,entryPoint:vertex,buffers:full?[]:[vertexLayout]},
    primitive:{topology:'triangle-list',cullMode:'back'},
    depthStencil:full?undefined:{format:'depth24plus',depthWriteEnabled:true,depthCompare:'less'},
    fragment:fragment?{module:fragment==='identify'?idModule:module,entryPoint:fragment,targets:[{format:target}]}:undefined
  })
}
const programs=Promise.all([pipeline('shadow'),pipeline('fullscreen','backdrop'),pipeline('forward','colour'),
  visibility&&pipeline('raster','identify','r32uint'),visibility&&pipeline('fullscreen','resolve')])
const data=await street(status)
const [shadow,sky,forward,raster,resolve]=await programs
const triangles=data.indices.length/3
function upload(array,usage){
  const buffer=device.createBuffer({size:array.byteLength,usage:usage|GPUBufferUsage.STORAGE,mappedAtCreation:true})
  new array.constructor(buffer.getMappedRange()).set(array)
  buffer.unmap()
  return buffer
}
const vertices=upload(data.vertices,GPUBufferUsage.VERTEX),indices=upload(data.indices,GPUBufferUsage.INDEX)
const uniforms=device.createBuffer({size:224,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})
function attachment(width,height,format){
  return device.createTexture({size:[width,height],format,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING})
}
const labels=device.createTexture({size:[2048,2048],format:'rgba8unorm-srgb',
  usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT})
device.queue.copyExternalImageToTexture({source:data.signs},{texture:labels},[2048,2048])
const sunlight=attachment(4096,4096,'depth24plus')
const resources=[{buffer:uniforms},sunlight.createView(),device.createSampler({compare:'less-equal',minFilter:'linear',magFilter:'linear'}),
  texture(device,data.mineral,512,'rgba8unorm'),texture(device,data.stone,512,'rgba8unorm-srgb'),labels.createView(),
  device.createSampler({addressModeU:'repeat',addressModeV:'repeat',minFilter:'linear',magFilter:'linear',mipmapFilter:'linear'}),
  {buffer:vertices},{buffer:indices}]
function group(pipe,count){
  return device.createBindGroup({layout:pipe.getBindGroupLayout(0),entries:resources.slice(0,count).map((resource,binding)=>({binding,resource}))})
}
const shadowGroup=group(shadow,1),skyGroup=group(sky,1),forwardGroup=group(forward,7)
const rasterGroup=visibility&&group(raster,1)
const light=new T.OrthographicCamera(-90,90,90,-90,1,320)
light.position.set(-38,84,39).add(data.centre)
light.lookAt(data.centre)
const camera=new T.PerspectiveCamera(68,1,.06,300)
const params=new Float32Array(56),matrix=new T.Matrix4()
const depthRange=new T.Matrix4().set(1,0,0,0,0,1,0,0,0,0,.5,.5,0,0,0,1)
function transform(c){
  c.updateMatrixWorld()
  return matrix.multiplyMatrices(depthRange,c.projectionMatrix).multiply(c.matrixWorldInverse)
}
transform(light).toArray(params,32)
let query=null
function draw(encoder,pipe,bindings,target,depth,mesh,load='clear'){
  const pass=encoder.beginRenderPass({
    timestampWrites:query===null?undefined:{querySet:queries,beginningOfPassWriteIndex:query++,endOfPassWriteIndex:query++},
    colorAttachments:target?[{view:target,loadOp:load,storeOp:'store',clearValue:[0,0,0,0]}]:[],
    depthStencilAttachment:depth?{view:depth,depthLoadOp:'clear',depthClearValue:1,depthStoreOp:target?'discard':'store'}:undefined
  })
  pass.setPipeline(pipe)
  pass.setBindGroup(0,bindings)
  if(mesh){
    pass.setVertexBuffer(0,vertices)
    pass.setIndexBuffer(indices,'uint32')
    pass.drawIndexed(triangles*3)
  }else pass.draw(3)
  pass.end()
}
device.queue.writeBuffer(uniforms,0,params)
const bake=device.createCommandEncoder()
draw(bake,shadow,shadowGroup,null,resources[1],true)
device.queue.submit([bake.finish()])
let depth,ids,resolveGroup,depthView
function size(){
  const w=Math.round(innerWidth*devicePixelRatio),h=Math.round(innerHeight*devicePixelRatio)
  canvas.width=w;canvas.height=h
  camera.aspect=w/h;camera.updateProjectionMatrix()
  depth?.destroy();ids?.destroy()
  depth=attachment(w,h,'depth24plus')
  depthView=depth.createView()
  if(visibility){
    ids=attachment(w,h,'r32uint')
    resources[9]=ids.createView()
    resolveGroup=group(resolve,10)
  }
  params.set([1/w,1/h,2/(h*camera.projectionMatrix.elements[5]),0],52)
}
size()
const info=adapter.info
const name=[info.vendor,info.architecture].join(' ')
const queries=timers&&device.createQuerySet({type:'timestamp',count:4})
const readback=timers&&device.createBuffer({size:32,usage:GPUBufferUsage.QUERY_RESOLVE|GPUBufferUsage.COPY_SRC})
const pool=timers?Array.from({length:5},()=>device.createBuffer({size:32,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ})):[]

function render(seconds,stats){
  pose(camera,seconds)
  transform(camera).toArray(params,0)
  matrix.invert().toArray(params,16)
  camera.position.toArray(params,48)
  device.queue.writeBuffer(uniforms,0,params)
  const encoder=device.createCommandEncoder()
  const target=context.getCurrentTexture().createView({format:colour})
  const sample=stats&&pool.pop()
  query=sample?0:null
  if(mode.value==='visibility'){
    draw(encoder,raster,rasterGroup,resources[9],depthView,true)
    draw(encoder,resolve,resolveGroup,target,null,false)
  }else{
    draw(encoder,sky,skyGroup,target,null,false)
    draw(encoder,forward,forwardGroup,target,depthView,true,'load')
  }
  if(sample){
    encoder.resolveQuerySet(queries,0,4,readback,0)
    encoder.copyBufferToBuffer(readback,0,sample,0,32)
  }
  device.queue.submit([encoder.finish()])
  if(sample)sample.mapAsync(GPUMapMode.READ).then(()=>{
    const [a,b,c,d]=new BigUint64Array(sample.getMappedRange())
    sample.unmap();pool.push(sample)
    if(d>=c&&b>=a&&d>a)stats.gpu.push([Number(b-a)/1e6,Number(d-c)/1e6,Number(d-a)/1e6])
  }).catch(fail)
}
let running=false
function describe(){
  status.textContent=name+' · '+canvas.width+' × '+canvas.height+' · '+triangles.toLocaleString()+' triangles · static daylight'
}
function present(){
  if(running||failed)return
  output.textContent=''
  size();render(0);describe()
}
window.addEventListener('resize',present)
mode.onchange=present
mode.options[1].disabled=!visibility
function summary(values){
  if(!values.length)return null
  values.sort((a,b)=>a-b)
  const q=p=>+values[Math.floor(p*(values.length-1))].toFixed(2)
  return {median:q(.5),p95:q(.95),p99:q(.99),max:q(1)}
}
async function walk(){
  running=button.disabled=mode.disabled=true
  output.textContent='Warming up…'
  size()
  const stats={gpu:[]},frames=[]
  const tick=()=>new Promise(requestAnimationFrame)
  let start=await tick(),now=start
  while(now-start<1500){render(0);now=await tick()}
  await device.queue.onSubmittedWorkDone()
  output.textContent='Walking…'
  start=await tick();now=start
  let pending=0,skips=0
  while(now-start<15000&&!failed){
    if(pending<2){
      frames.push(now)
      render((now-start)*.001,stats)
      pending++
      device.queue.onSubmittedWorkDone().then(()=>pending--)
    }else skips++
    now=await tick()
  }
  await device.queue.onSubmittedWorkDone()
  await tick()
  if(failed)return
  if(frames.length<2){
    running=button.disabled=mode.disabled=false
    output.textContent='Keep this tab visible and retry'
    return
  }
  const gaps=frames.slice(1).map((t,i)=>t-frames[i])
  const fps=+((frames.length-1)*1000/(frames.at(-1)-frames[0])).toFixed(2)
  const report={name,mode:mode.value,triangles,width:canvas.width,height:canvas.height,fps,frames:frames.length,skips,
    intervals:summary(gaps),over25:gaps.filter(d=>d>25).length,over50:gaps.filter(d=>d>50.5).length,
    samples:stats.gpu.length,passes:[0,1,2].map(i=>summary(stats.gpu.map(g=>g[i])))}
  console.log(JSON.stringify(report))
  if(failed)return
  output.textContent=fps+' fps · p95 '+report.intervals.p95+' ms'
  status.textContent=name+' · '+triangles.toLocaleString()+' triangles · '+report.over25+(report.over25===1?' gap':' gaps')+' over 25 ms'+
    (report.samples?' · GPU median '+report.passes[2].median+' ms':'')
  running=button.disabled=mode.disabled=false
}
button.onclick=()=>walk().catch(fail)
render(0)
await device.queue.onSubmittedWorkDone()
if(!failed){describe();button.disabled=mode.disabled=false}
