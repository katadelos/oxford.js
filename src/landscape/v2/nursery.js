import {setBarkSheet} from './treeMaterials.js'
import {Texture} from 'three'
import {specimen} from './specimen.js'
import {mipChain} from '../../core/mipChain.js'

// The scaffold, branch solve and distribution of shoots are identical to
// the study tree. Send the indexed surfaces, never the construction axes.
// The oak photograph is already decoded by the viewer.
const oak=new Texture(),sent=new WeakSet()
self.onmessage=({data:{species,seed,gpu,sheet}})=>{
  if(sheet)setBarkSheet(sheet)
  const tree=specimen(species,seed,oak)
  const transfers=new Set(),textures=[]
  function texture(map){
    if(!map)return null
    if(!sent.has(map)){
      sent.add(map)
      const {uuid,repeat,userData,colorSpace,wrapS,wrapT,image}=map
      let levels
      if(map!==oak){
        const {data}=image.getContext('2d').getImageData(0,0,image.width,image.height)
        const pixels=new Uint8Array(data.buffer)
        levels=gpu?mipChain(pixels,image.width,userData.leafOptics?4:1):[pixels]
        for(const level of levels)transfers.add(level.buffer)
        // Some species retain the same map across all growth variants.
        // Only its identity is needed here after the first transfer.
        map.image=null
      }
      textures.push({uuid,repeat,userData,colorSpace,wrapS,wrapT,levels,size:image?.width})
    }
    return map.uuid
  }
  function buffer(attr){
    if(!attr)return null
    const {array,itemSize,normalized}=attr
    transfers.add(array.buffer)
    return {array,itemSize,normalized}
  }
  const parts=tree.children.map(({name,position,scale,userData,geometry,material,instanceMatrix,instanceColor})=>{
    const {map,alphaTest,defines}=material,attributes={}
    for(const [key,value] of Object.entries(geometry.attributes))attributes[key]=buffer(value)
    return {name,position,scale,userData,attributes,index:buffer(geometry.index),blade:geometry.userData.blade,
      map:texture(map),alphaTest,defines,poses:buffer(instanceMatrix),colors:buffer(instanceColor)}
  })
  self.postMessage({textures,parts},[...transfers])
}
