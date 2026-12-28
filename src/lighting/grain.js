import * as T from 'three'
import {surfacePixels} from './surfaceCuts.js'
import {roomArt} from './roomArt.js'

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

export function surfaceGrain(rooms=!import.meta.webgpu){
  // WebGL shares one array sampler with the room elevations. WebGPU
  // has its own binding for the compiled interiors.
  const pixels=surfacePixels(grainPixels(),rooms?2:0)
  if(rooms)roomArt(pixels.subarray(-2*512*512*4))
  const texture=new T.DataArrayTexture(pixels,512,512,pixels.length/(512*512*4))
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.generateMipmaps=true
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.magFilter=T.LinearFilter
  texture.anisotropy=2
  texture.needsUpdate=true
  return texture
}
