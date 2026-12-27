import {nativeBuildings} from '../core/staticInstances.js'
import {atlasView,groundRuns} from './groundRuns.js'
import {pageQueue,pageReader} from './pageReader.js'

let active,landing

// Record the destination before its atlas arrives. An Oxford expansion
// can be preparing its own sheet while Windrush is still on screen.
export function streamRoads(x,z,reserve,reach){
  if(reserve)landing=[x,z,true,reach]
  return active?.(x,z,reserve,reach)
}

// The projected road grid has a single origin and mip chain. Keep that
// alignment across page edges, including low-angle anisotropic samples.
// Allocate storage without a full-size JS raster, then clear the base
// level to bare ground (alpha 191 is dry ground with no contact shade).
function roadTexture(renderer,atlas,side){
  const gl=renderer.getContext(),state=renderer.state
  atlas.source.dataReady=false
  renderer.initTexture(atlas)
  const texture=renderer.properties.get(atlas).__webglTexture
  const target=gl.DRAW_FRAMEBUFFER,previous=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING)
  const framebuffer=gl.createFramebuffer()
  const scissor=gl.isEnabled(gl.SCISSOR_TEST)
  gl.bindFramebuffer(target,framebuffer)
  gl.framebufferTexture2D(target,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0)
  if(scissor)gl.disable(gl.SCISSOR_TEST)
  state.buffers.color.setMask(true)
  gl.clearBufferfv(gl.COLOR,0,new Float32Array([0,0,0,191/255]))
  if(scissor)gl.enable(gl.SCISSOR_TEST)
  gl.bindFramebuffer(target,previous)
  gl.deleteFramebuffer(framebuffer)

  const pixels=new Uint32Array(side*side),bytes=new Uint8Array(pixels.buffer)
  return pages=>{
    if(gl.isContextLost())return
    state.activeTexture(gl.TEXTURE0)
    state.bindTexture(gl.TEXTURE_2D,texture,gl.TEXTURE0)
    gl.pixelStorei(gl.UNPACK_ALIGNMENT,1)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)
    for(const {l,t,w,h,data} of pages){
      data.copy(pixels,0,0,w*h)
      gl.texSubImage2D(gl.TEXTURE_2D,0,l,t,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
    }
    gl.generateMipmap(gl.TEXTURE_2D)
    state.unbindTexture()
  }
}

export function roadPages({width,height,side,directory},bounds,regional){
  const columns=Math.ceil(width/side),dx=bounds.z/width,dz=bounds.w/height
  const pages=[],dirty=[]
  for(const [key,l,t,r,b] of directory){
    pages[key]={key,l,t,w:r-l,h:b-t,left:bounds.x+l*dx,top:bounds.y+t*dz,
      right:bounds.x+r*dx,bottom:bounds.y+b*dz}
  }
  const occupied=pages.filter(Boolean)
  let upload,revision=0,deadline=0
  const transfers=pageQueue(async page=>{
    const {road,view}=await pageReader((regional?'west-road-':'road-')+page.key)
    if(road.length!==page.w*page.h)throw Error('Wrong road extent')
    page.data=groundRuns(road,atlasView(view,road))
    if(!dirty.length)deadline=performance.now()+250
    dirty.push(page)
  })
  function publish(){
    if(!dirty.length)return
    if(active===request)upload?.(dirty)
    dirty.length=0
    revision++
  }

  // Native samples a moving 1024-pixel window. A row can start inside
  // a cropped page, cross bare ground and end in a different page.
  function copy(out,at,from,count){
    const y=Math.floor(from/width),x=from-y*width
    const row=Math.floor(y/side)*columns
    out.fill(0xbf000000,at,at+count)
    for(let i=Math.floor(x/side);i*side<x+count;i++){
      const page=pages[row+i]
      if(!page?.data||y<page.t||y>=page.t+page.h)continue
      const start=Math.max(page.l,x),end=Math.min(page.l+page.w,x+count)
      if(end>start)page.data.copy(out,at+start-x,(y-page.t)*page.w+start-page.l,end-start)
    }
  }

  let lastX,lastZ,lastRadius
  function request(x,z,reserve,reach){
    // Coalesce neighbouring transfers into a single mip update. Never
    // make a reserved landing wait for background paint to finish.
    if(!reserve&&dirty.length&&(!transfers.busy||performance.now()>=deadline))publish()
    const a=Math.floor(x/256)*256,b=Math.floor(z/256)*256
    const radius=Math.ceil(reach/256)*256
    if(!reserve){
      if(a===lastX&&b===lastZ&&radius===lastRadius&&!transfers.retry)return
      lastX=a;lastZ=b;lastRadius=radius
    }
    const needed=[]
    for(const p of occupied){
      if(p.data)continue
      const u=Math.max(0,p.left-a-256,a-p.right),v=Math.max(0,p.top-b-256,b-p.bottom)
      p.distance=u*u+v*v
      if(p.distance<=radius*radius)needed.push(p)
    }
    needed.sort((a,b)=>a.distance-b.distance)
    const ready=transfers.select(new Set(needed),reserve)
    if(reserve){
      if(ready)return ready.then(publish)
      publish()
    }
  }
  return {
    image:{width,height,pixels:nativeBuildings?{copy,get revision(){return revision}}:undefined},
    prime(){if(landing)return request(...landing)},
    install(renderer,atlas){
      active=request
      if(nativeBuildings)return
      upload=roadTexture(renderer,atlas,side)
      upload(occupied.filter(p=>p.data))
      dirty.length=0
    }
  }
}
