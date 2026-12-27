import {packForms,unpackForms} from './form-columns.js'
import * as T from 'three'
import {useTreeLibrary} from '../src/landscape/v2/treeForms.js'
import {treeShape} from '../src/landscape/v2/treeShapes.js'

// Cache growth in tree coordinates. World bounds, placement, light
// competition and the selection of a growth variant remain live.
function encode(forms){
  const index=[]
  for(const [key,{height,width,map,shapes}] of forms){
    const model={height,width,shapes:shapes.map(g=>g.userData.treeShape)}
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
    return {height,width,map,shapes:shapes.map(({form,points})=>treeShape(form,points))}
  }
}

export async function treeArchive(post,writer){
  const response=await post('/trees')
  const read=response.status===200&&decode(await response.arrayBuffer())
  const forms=new Map()
  let reused=0
  useTreeLibrary({
    get(family,id,grow){
      const recipe=globalThis.treeRecipes[family]
      if(!recipe)throw Error('Unknown tree form family '+family)
      const key=family+'/'+recipe+'/'+id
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
