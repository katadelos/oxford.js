import * as THREE from 'three'
import {barkTiles} from '../../data/fieldBark.js'

// See assets/plants/credits.md. Share the grain of a comparable bole
// where no matching scan is available. The tree retains its own colour.
const panels={willow:1,pollard:1,plane:2,pine:3,yew:3,cedar:3,sequoia:3,
  beech:4,holly:4,hazel:4,maple:4,birch:5}
const extent=[[1,1],[1,1],[1.5,1.5],[1.7,1.7],[1,.5],[.7,.57]]
const field=new Map(),close=new Map()
let sheet

// The nursery only needs to read the sheet once for each surface. Pass
// each cut back with the same mip chain used by the individual blades.
export function setBarkSheet(image){
  sheet=image
}
export function specimenBark(species){
  const id=panels[species]??0
  if(!close.has(id)){
    const n=sheet.width/3
    const canvas=new OffscreenCanvas(n,n)
    canvas.getContext('2d').drawImage(sheet,id%3*n,Math.floor(id/3)*n,n,n,0,0,n,n)
    const map=new THREE.CanvasTexture(canvas)
    const [w,h]=extent[id]
    map.userData.triplanar=true
    map.repeat.set(1/w,-1/h)
    map.colorSpace=THREE.SRGBColorSpace
    map.wrapS=map.wrapT=THREE.RepeatWrapping
    close.set(id,map)
  }
  return close.get(id)
}

// In the archive, small greyscale cuts follow the sweep around each
// fork. Keep the long axis vertical even where a trunk divides in two.
export function fieldBark(species){
  const id=panels[species]??0
  if(!field.has(id)){
    const luma=atob(barkTiles[id]),pixels=new Uint8Array(luma.length*4)
    for(let i=0;i<luma.length;i++){
      const y=luma.charCodeAt(i)
      pixels[4*i]=pixels[4*i+1]=pixels[4*i+2]=y
      pixels[4*i+3]=255
    }
    const map=new THREE.DataTexture(pixels,128,128)
    map.colorSpace=THREE.SRGBColorSpace
    map.wrapS=map.wrapT=THREE.RepeatWrapping
    map.generateMipmaps=true
    map.minFilter=THREE.LinearMipmapLinearFilter
    map.magFilter=THREE.LinearFilter
    map.needsUpdate=true
    field.set(id,map)
  }
  return field.get(id)
}

function thornWood(){
  const material=new THREE.MeshLambertMaterial({map:fieldBark('blackthorn')})
  material.defines={TREE:1}
  return material
}
export const bark=/* @__PURE__ */ thornWood()

export function canopyMaterial(map,deciduous,alphaTest){
  const material=new THREE.MeshLambertMaterial({map,vertexColors:true,side:THREE.DoubleSide,alphaTest})
  material.defines={TREE:1,CANOPY:1,LANDSCAPE_V2:1,DECIDUOUS:Number(deciduous)}
  return material
}
