import * as T from 'three'
import {profile} from '../engine/profile.js'
import {repeats} from './surfaceCuts.js'
import {roomArt} from './roomArt.js'
import {roadMaterials} from '../landscape/sett.js'

// The WebGL ground pass uses all sixteen fragment samplers. Keep the
// three road finishes alongside the other minerals, before the rooms.
const cuts=Object.keys(repeats).length
export const roadLayer=1+cuts+Math.ceil(cuts/4)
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

// A sheet is four 1024-square grey panels (value, height, dH/du, dH/dv)
// over four half-width ones (RGB residuals, roughness). Decode at the
// selected device scale. Data stays linear through upload and mips.
async function readScans(rooms,texture=new T.DataArrayTexture()){
  const bytes=await (import.meta.prebuilt?document.getElementById('terrain').payload('scans.bin'):sourceScans())
  let at=4+new DataView(bytes.buffer,bytes.byteOffset).getUint32(0,true)
  const directory=JSON.parse(new TextDecoder().decode(bytes.subarray(4,at))).scans
  const names=Object.keys(repeats),count=names.length
  const n=profile.mineralSize,half=n/2,stride=n*n*4
  const layers=roadLayer+(rooms?3+24*512*512*4/stride:0)
  const pixels=new Uint8Array(stride*layers)
  const canvas=new OffscreenCanvas(2*n,2*n+half)
  const ctx=canvas.getContext('2d',{willReadFrequently:true,alpha:false})
  function decode(name){
    const end=at+directory[name].bytes
    const blob=new Blob([bytes.subarray(at,end)],{type:'image/webp'})
    at=end
    return createImageBitmap(blob,{colorSpaceConversion:'none',
      resizeWidth:canvas.width,resizeHeight:canvas.height,resizeQuality:'high'})
  }
  let next=decode(names[0])
  const grit=grainPixels()
  if(n===512)pixels.set(grit)
  else{
    const to=new Uint32Array(pixels.buffer,0,n*n)
    const from=new Uint32Array(grit.buffer)
    for(let i=0;i<to.length;i++)to[i]=from[(i>>11)*512+((i>>1)&511)]
  }
  if(rooms){
    roadPixels(pixels,n)
    roomArt(pixels.subarray(-24*512*512*4),n)
  }
  for(let index=0;index<count;index++){
    const sheet=await next
    try{ctx.drawImage(sheet,0,0,canvas.width,canvas.height)}
    finally{sheet.close()}
    // Let the next sheet decode while interleaving this one. Only one
    // bitmap can be live in addition to the shared readback canvas.
    if(index+1<count)next=decode(names[index+1])
    const {data}=ctx.getImageData(0,0,canvas.width,canvas.height)
    const start=stride*(1+index),row=4*n
    for(let y=0;y<n;y++){
      let src=y*2*row,dst=start+y*row
      for(let x=0;x<n;x++,dst+=4,src+=4){
        pixels[dst]=data[src]
        pixels[dst+1]=data[src+row]
        pixels[dst+2]=data[src+2*stride]
        pixels[dst+3]=data[src+2*stride+row]
      }
    }
    // Four independently wrapped swatches share one array layer. Each
    // has its own border. Fade out before mip filtering can cross it.
    const base=stride*(1+count+(index>>2))+(index&1)*row/2+((index>>1)&1)*stride/2
    for(let y=0;y<half;y++){
      let src=4*stride+y*2*row,dst=base+y*row
      for(let x=0;x<half;x++,dst+=4,src+=4){
        pixels[dst]=data[src]
        pixels[dst+1]=data[src+row/2]
        pixels[dst+2]=data[src+row]
        pixels[dst+3]=data[src+row*1.5]
      }
    }
  }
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
  const value=await prepareMinerals()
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
