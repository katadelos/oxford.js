import * as THREE from 'three'
import {random} from './random.js'

const tau=2*Math.PI
function barkMaterial(){
  const n=192,data=new Uint8Array(n*n*4)
  const grain=random(627)
  // Short, overlapping scales between long cambial fissures. Each
  // octave closes around a whole ring and between successive UV turns.
  function cracks(across,along){
    const field=Float32Array.from({length:across*along},()=>grain()-.5)
    const at=(u,v)=>field[(v%along)*across+u%across]
    return (x,y)=>{
      const u=(x/n+1)*across,v=y/n*along,i=Math.floor(u),j=Math.floor(v)
      const a=u-i,b=v-j
      return (1-b)*((1-a)*at(i,j)+a*at(i+1,j))+b*((1-a)*at(i,j+1)+a*at(i+1,j+1))
    }
  }
  const sweep=cracks(7,4),plates=cracks(24,7),splits=cracks(53,13)
  for(let i=0;i<n*n;i++){
    const x=i%n,y=Math.floor(i/n)
    const u=x+8*sweep(x,y)+1.14*Math.sin(tau*y/n)+.86*grain()
    const scale=plates(u,y),split=splits(u,y)
    const furrow=Math.max(0,1-9*Math.abs(scale+.22*split))
    const cut=Math.max(0,1-8*Math.abs(split+.1))
    const c=Math.min(248,190+scale*57+split*37+(grain()-.5)*43-79*furrow-29*cut)
    data.set([c+.8+6*scale,c,c-7+5*split,255],i*4)
  }
  const map=new THREE.DataTexture(data,n,n)
  map.wrapS=map.wrapT=THREE.RepeatWrapping
  map.generateMipmaps=true
  map.minFilter=THREE.LinearMipmapLinearFilter
  map.magFilter=THREE.LinearFilter
  map.needsUpdate=true
  return new THREE.MeshLambertMaterial({map})
}

export const bark=barkMaterial()
bark.defines={TREE:1}

export function canopyMaterial(map,deciduous,alphaTest){
  const material=new THREE.MeshLambertMaterial({map,vertexColors:true,side:THREE.DoubleSide,alphaTest})
  material.defines={TREE:1,CANOPY:1,LANDSCAPE_V2:1,DECIDUOUS:Number(deciduous)}
  return material
}
