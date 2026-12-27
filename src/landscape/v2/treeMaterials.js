import * as THREE from 'three'
import {random} from './random.js'

const tau=2*Math.PI
function barkMaterial(){
  const n=128,data=new Uint8Array(n*n*4)
  const grain=random(627)
  for(let i=0;i<n*n;i++){
    const x=i%n,y=Math.floor(i/n)
    const u=x+.95*Math.sin(tau*y/n)+.42*Math.sin(tau*(x*4+y*3)/n)
    const furrow=Math.sin(tau*u*12/n)+.56*Math.cos(tau*u*21/n)
    const c=151+grain()*74+Math.min(.4,furrow)*51
    data.set([c,c,c,255],i*4)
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
