import {packForms,unpackForms} from './form-columns.js'
import * as T from 'three'
import {useTreeLibrary} from '../src/landscape/v2/treeForms.js'
import {clusterCrown} from '../src/landscape/v2/trees.js'

// Cache growth in tree coordinates. World bounds, placement, light
// competition and the selection of a growth variant remain live.
function encode(forms){
  const index=[]
  function shape(g){
    if(g.userData.crown){
      const {clusters,...crown}=g.userData.crown
      return {crown,clusters}
    }
    const attrs=Object.entries(g.attributes).map(([key,a])=>[key,a.itemSize,a.array])
    return {attrs,index:g.index.array}
  }
  for(const [key,{height,width,map,shapes}] of forms){
    const model={height,width,shapes:shapes.map(shape)}
    if(map){
      const {width:w,height:h,data}=map.image
      const pixels=data??map.image.getContext('2d').getImageData(0,0,w,h).data
      model.image=[w,h,!!data,new Uint8Array(pixels.buffer,pixels.byteOffset,pixels.byteLength)]
    }
    index.push([key,model])
  }
  return packForms(index)
}

function decode(bytes){
  const entries=unpackForms(bytes)
  function shape({attrs,index,crown,clusters}){
    if(crown){
      const g=clusterCrown(crown,clusters)
      g.userData.crown={...crown,clusters}
      return g
    }
    const g=new T.BufferGeometry()
    for(const [key,size,values] of attrs)g.setAttribute(key,new T.BufferAttribute(values,size))
    g.setIndex(new T.BufferAttribute(index,1))
    return g
  }
  return key=>{
    const row=entries.get(key)
    if(!row)return
    const {height,width,image,shapes}=row
    let map
    if(image){
      const [w,h,field,data]=image
      // Only the compiler reads these images. Preserve straight alpha
      // without passing the texels through a second canvas.
      map=field?new T.DataTexture(data,w,h):new T.CanvasTexture({data,width:w,height:h})
      if(field){
        map.flipY=true
        map.generateMipmaps=true
        map.minFilter=T.LinearMipmapLinearFilter
        map.magFilter=T.LinearFilter
      }
    }
    return {height,width,map,shapes:shapes.map(shape)}
  }
}

export async function treeArchive(post,writer){
  const response=await post('/trees')
  const read=response.status===200&&decode(await response.arrayBuffer())
  const forms=new Map()
  let reused=0
  useTreeLibrary({
    get(key,grow){
      const saved=read&&read(key)
      if(saved)reused++
      const value=saved||grow()
      forms.set(key,value)
      return value
    }
  })
  return async()=>{
    useTreeLibrary(null)
    console.log('Tree forms',reused,'reused of',forms.size)
    if(writer&&forms.size!==reused)await post('/trees/save',encode(forms))
    forms.clear()
  }
}
