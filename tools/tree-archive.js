import {packForms,unpackForms} from './form-columns.js'
import * as T from 'three'
import {useTreeLibrary} from '../src/landscape/v2/treeForms.js'
import {treeShape} from '../src/landscape/v2/treeShapes.js'

// Cache growth in tree coordinates. World bounds, placement, light
// competition and the selection of a growth variant remain live.
// The field and stand variants share one spray atlas per species.
// Restore the same texture identity so a warm build partitions shapes
// exactly as it would after growing all forms together.
function encode(forms){
  const index=[],images=new Map()
  for(const [key,{height,width,map,shapes}] of forms){
    const model={height,width,shapes:shapes.map(g=>g.userData.treeShape)}
    if(map){
      const species=model.shapes[0].form.species
      if(!images.has(species)){
        const {width,height,data}=map.image
        images.set(species,[width,height,data])
      }
      model.spray=species
    }
    index.push([key,model])
  }
  return packForms([['images',[...images]],...index])
}

function decode(bytes){
  const entries=unpackForms(bytes),maps=new Map()
  for(const [species,[w,h,data]] of entries.get('images')){
    const map=new T.DataTexture(data,w,h)
    map.flipY=true
    map.generateMipmaps=true
    map.minFilter=T.LinearMipmapLinearFilter
    map.magFilter=T.LinearFilter
    maps.set(species,map)
  }
  return key=>{
    const row=entries.get(key)
    if(!row)return
    const {height,width,spray,shapes}=row
    return {height,width,map:maps.get(spray),shapes:shapes.map(({form,points})=>treeShape(form,points))}
  }
}

export async function treeArchive(post,writer){
  const response=await post('/trees')
  const read=response.status===200&&decode(await response.arrayBuffer())
  const forms=new Map(),sprays=new Map()
  let reused=0
  useTreeLibrary({
    get(family,id,grow){
      const recipe=globalThis.treeRecipes[family]
      if(!recipe)throw Error('Unknown tree form family '+family)
      const key=family+'/'+recipe+'/'+id
      const saved=read&&read(key)
      if(saved)reused++
      const value=saved||grow()
      if(value.map){
        const species=value.shapes[0].userData.treeShape.form.species
        if(!sprays.has(species))sprays.set(species,value.map)
        value.map=sprays.get(species)
      }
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
