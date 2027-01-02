import * as T from 'three'
import {profile} from '../engine/profile.js'
import {scanCount,scanLayers,scanSheets,packScan} from './scanAtlas.js'
import {roomArt} from './roomArt.js'
import {roadMaterials} from '../landscape/sett.js'

// The WebGL ground pass uses all sixteen fragment samplers. Keep the
// three road finishes alongside the other minerals, before the rooms.
export const roadLayer=1+scanLayers
function roadPixels(pixels,n){
  const {data,width,depth}=roadMaterials().image
  const linear=Uint8Array.from({length:256},(_,i)=>Math.round(255*new T.Color(i/255,0,0).convertSRGBToLinear().r))
  // Repeat whole swatches at full resolution. Filtering and mipmaps
  // then wrap at precisely the original 512-pixel boundary.
  for(let k=0;k<depth;k++)for(let y=0;y<width;y++){
    const row=((roadLayer+k)*n+y)*n*4
    let src=(k*width+y)*width*4
    for(let i=row;i<row+width*4;i+=4,src+=4){
      pixels[i]=linear[data[src]]
      pixels[i+1]=linear[data[src+1]]
      pixels[i+2]=linear[data[src+2]]
      pixels[i+3]=data[src+3]
    }
    if(n>width)pixels.copyWithin(row+width*4,row,row+width*4)
    if(n>width)pixels.copyWithin(row+n*width*4,row,row+n*4)
  }
}

// Loose mineral, mortar and weathering. R carries the broken surface,
// G the finer inclusions, BA the slopes of the same relief. Filtering the
// signed slopes along with the colour lets distant grit settle to flat.
export function grainPixels(){
  const n=512,count=n*n,mask=n-1
  let seed=1876
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296-.5)
  const field=new Float32Array(count),sand=new Float32Array(count)
  const lattice=new Float32Array(count/4)
  function layer(target,size,weight){
    const step=n/size
    for(let i=0;i<size*size;i++)lattice[i]=random()*weight
    for(let y=0;y<n;y++){
      const row=Math.floor(y/step)*size,next=(row+size)%(size*size)
      const t=y%step/step,v=t*t*(3-2*t)
      for(let x=0,i=y*n;x<n;x+=step){
        const a=x/step,b=(a+1)%size
        const left=lattice[row+a]*(1-v)+lattice[next+a]*v
        const right=lattice[row+b]*(1-v)+lattice[next+b]*v
        for(let j=0;j<step;j++){
          const u=j/step
          target[i++]+=left+(right-left)*u*u*(3-2*u)
        }
      }
    }
  }
  for(const size of [4,8,16,32,64,128,256])layer(field,size,size<32?.28:.21)
  for(const size of [32,64,128,256])layer(sand,size,.36)
  // A broken inclusion has a lip on just part of its circumference.
  // Cut these into the height before differentiating it, so that a
  // pit catches the light on its far side as the sun moves. The same
  // sample represents small voids or longer flakes at the bedding scale.
  for(let i=0;i<1850;i++){
    const x=Math.floor((.5+random())*n),y=Math.floor((.5+random())*n)
    const a=2.1+7*(.5+random())**3,b=1.1+(.5+random())*1.9
    const angle=random()*1.45,s=Math.sin(angle),c=Math.cos(angle)
    const r=Math.ceil(a+b),depth=.13+.17*(.5+random())
    for(let j=-r;j<=r;j++)for(let k=-r;k<=r;k++){
      const u=(c*k+s*j)/a,v=(c*j-s*k)/b
      const at=((y+j)&mask)*n+((x+k)&mask)
      const t=u*u+v*v+.43*sand[at]
      if(t<1)field[at]-=depth*(1-t)
      else if(t<1.65&&v>u)field[at]+=.43*depth*(1.65-t)
    }
  }
  const pixels=new Uint8ClampedArray(4*count)
  for(let i=0;i<count;i++){
    // Irregular hollows and small pale grains, clustered in the softer beds.
    const g=sand[i]+.32*random(),bed=field[i]
    const pit=Math.max(0,-g-.17+.23*bed),chip=Math.max(0,g-.21)
    field[i]=bed+.16*g-1.15*pit+.39*chip
    pixels[4*i]=128+255*field[i]
    pixels[4*i+1]=128+178*g+268*(chip-pit)
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=y*n+x
    pixels[4*i+2]=128+325*(field[y*n+((x+1)&mask)]-field[y*n+((x-1)&mask)])
    pixels[4*i+3]=128+325*(field[((y+1)&mask)*n+x]-field[((y-1)&mask)*n+x])
  }
  return new Uint8Array(pixels.buffer)
}

async function sourceScans(){
  const base=import.meta.webgpu?document.baseURI:new URL('../../',import.meta.url)
  const response=await fetch(new URL('assets/materials/scans.bin',base))
  if(!response.ok)throw Error('Cannot load surface scans: '+response.status)
  return new Uint8Array(await response.arrayBuffer())
}

async function decodeSheets(write,n){
  const bytes=await (import.meta.prebuilt?document.getElementById('terrain').payload('scans.bin'):sourceScans())
  const canvas=new OffscreenCanvas(2*n,2*n+n/2)
  const ctx=canvas.getContext('2d',{willReadFrequently:true,alpha:false})
  function decode(data){
    return createImageBitmap(new Blob([data],{type:'image/webp'}),{colorSpaceConversion:'none',
      resizeWidth:canvas.width,resizeHeight:canvas.height,resizeQuality:'high'})
  }
  // Decode the next scan while interleaving this one. Keep a single
  // bitmap in flight alongside the shared readback canvas.
  const pixels=new Uint8Array(4*n*n),residual=new Uint8Array(pixels.length)
  const sheets=scanSheets(bytes)
  let next=decode(sheets.next().value),index=0
  while(next){
    const sheet=await next
    try{ctx.drawImage(sheet,0,0,canvas.width,canvas.height)}
    finally{sheet.close()}
    const {value}=sheets.next()
    next=value&&decode(value)
    packScan(pixels,residual,ctx.getImageData(0,0,canvas.width,canvas.height).data,n,index)
    write(index+1,pixels)
    if((index&3)===3||!next)write(1+scanCount+(index>>2),residual)
    index++
  }
}

// Transfer each large scan immediately. Keep the residual until all
// four quadrants are complete.
function scanWorker(pack,n){
  const width=2*n,height=width+n/2
  let context,residual
  self.onmessage=async({data:{frame,index,count}})=>{
    try{
      context??=new OffscreenCanvas(width,height).getContext('2d',{willReadFrequently:true,alpha:false})
      const pixels=new Uint8Array(n*n*4)
      if(!index)residual=new Uint8Array(pixels.length)
      const sheet=await createImageBitmap(new Blob([frame],{type:'image/webp'}),{colorSpaceConversion:'none'})
      try{
        if(sheet.width!==width||sheet.height!==height)throw Error('Invalid mineral sheet')
        context.drawImage(sheet,0,0)
      }finally{sheet.close()}
      pack(pixels,residual,context.getImageData(0,0,width,height).data,n,index)
      if(index+1===count)self.postMessage({pixels,residual},[pixels.buffer,residual.buffer])
      else self.postMessage({pixels},[pixels.buffer])
    }catch(error){self.postMessage({error:error.message})}
  }
}

// Admit one length-prefixed WebP at a time. The network can run ahead
// while the worker decodes, but only one bitmap is ever live.
async function compactSheets(write,n){
  const source=document.getElementById('terrain')
  const stream=source.scans
  delete source.scans
  const reader=(await stream).getReader()
  const stride=n*n*4
  let chunk,offset=0,worker
  async function take(size){
    const data=new Uint8Array(size)
    for(let i=0;i<size;){
      if(!chunk||offset===chunk.length){
        chunk=(await reader.read()).value
        if(!chunk)throw Error('Incomplete compact mineral atlas')
        offset=0
      }
      const length=Math.min(size-i,chunk.length-offset)
      data.set(chunk.subarray(offset,offset+length),i)
      offset+=length
      i+=length
    }
    return data
  }
  try{
    for(let i=0;i<scanCount;i++){
      const size=new DataView((await take(4)).buffer).getUint32(0,true)
      if(!size||size>2*stride)throw Error('Invalid compact mineral frame')
      const frame=await take(size)
      if(!worker){
        const url=URL.createObjectURL(new Blob(['(',scanWorker.toString(),')(',packScan.toString(),',',n,')'],{type:'text/javascript'}))
        try{worker=new Worker(url)}
        finally{URL.revokeObjectURL(url)}
      }
      const index=i%4,start=i-index,count=Math.min(4,scanCount-start)
      const {pixels,residual}=await new Promise((resolve,reject)=>{
        worker.onerror=event=>reject(Error(event.message))
        worker.onmessage=({data})=>data?.error?reject(Error(data.error)):resolve(data)
        worker.postMessage({frame,index,count},[frame.buffer])
      })
      write(i+1,pixels)
      if(residual)write(1+scanCount+(i>>2),residual)
    }
    if(offset!==chunk.length||!(await reader.read()).done)throw Error('Unexpected compact mineral data')
  }finally{
    worker?.terminate()
    reader.releaseLock()
  }
}

// WebGPU copies each layer directly into its final array as it arrives.
// The GL renderer needs contiguous storage for the combined room texture.
export function mineralLayers(write){
  const n=profile.mineralSize
  const reading=import.meta.prebuilt&&profile.compact?compactSheets(write,n):decodeSheets(write,n)
  const grit=grainPixels()
  if(n===512)write(0,grit)
  else{
    const to=new Uint32Array(n*n),from=new Uint32Array(grit.buffer)
    for(let i=0;i<to.length;i++)to[i]=from[(i>>11)*512+((i>>1)&511)]
    write(0,new Uint8Array(to.buffer))
  }
  return reading
}

async function readScans(rooms,texture=new T.DataArrayTexture()){
  const n=profile.mineralSize,stride=n*n*4
  const layers=roadLayer+(rooms?3+24*512*512*4/stride:0)
  const pixels=new Uint8Array(stride*layers)
  const reading=mineralLayers((layer,data)=>pixels.set(data,stride*layer))
  if(rooms){
    roadPixels(pixels,n)
    roomArt(pixels.subarray(-24*512*512*4),n)
  }
  await reading
  texture.image={data:pixels,width:n,height:n,depth:layers}
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.generateMipmaps=true
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.magFilter=T.LinearFilter
  texture.anisotropy=4
  texture.needsUpdate=true
  if(rooms)texture.onUpdate=()=>{texture.image.data=null}
  return texture
}

let scans
export function prepareMinerals(rooms=!import.meta.webgpu){
  return scans??=readScans(rooms)
}

// Context loss retires the GL copy after the CPU pixels have been
// released. Refill the same texture so every compiled material retains
// its binding, and share the decode across consecutive interruptions.
export async function mineralUniform(renderer){
  const value=import.meta.webgpu?null:await prepareMinerals()
  const uniform={value,restoring:false}
  if(!import.meta.webgpu){
    let loading
    renderer.domElement.addEventListener('webglcontextlost',()=>{
      uniform.restoring=true
      value.dispose()
    })
    renderer.domElement.addEventListener('webglcontextrestored',async()=>{
      if(loading)return
      try{
        if(import.meta.prebuilt&&profile.compact){
          const source=document.getElementById('terrain')
          source.scans=fetch(source.asset('compact/scans.bin')).then(response=>{
            if(!response.ok)throw Error('Cannot reload compact minerals: '+response.status)
            return response.body.pipeThrough(new DecompressionStream('gzip'))
          })
        }
        loading=readScans(true,value)
        await loading
        uniform.restoring=renderer.getContext().isContextLost()
      }catch(error){
        if(!uniform.onError)throw error
        uniform.onError(error)
      }finally{
        loading=null
      }
    })
  }
  return uniform
}
