import {useConstructionForms} from '../src/architecture/forms.js'
import {packForms,unpackForms} from './form-columns.js'

// Encode the exact numeric inputs. A function or class instance might
// read mutable model state, so it cannot identify a persistent pattern.
export function keyPart(key,value){
  // A tagged survey colour serialises to the author's literal and marks
  // itself dependent on this drawing. Only the literal enters the key.
  if(this[key]?.toJSON&&!this[key].districtPaint)throw Error('Use plain construction inputs at '+key)
  if(typeof value==='number'){
    if(Object.is(value,-0))return JSON.rawJSON('-0')
    if(Number.isFinite(value))return value
  }else if(value===null||typeof value==='string'||typeof value==='boolean'||Array.isArray(value))return value
  else if(value&&typeof value==='object'&&Object.getPrototypeOf(value)===Object.prototype)return value
  throw Error('Unsupported construction input at '+key)
}
export async function stock(post,path,{pack=packForms,unpack=unpackForms}={}){
  const response=await post(path)
  const previous=response.status===200?unpack(await response.arrayBuffer()):new Map()
  const forms=new Map()
  let reused=0,drawing=false
  function get(name,inputs,create){
    // A complete Gothic plate already contains its spandrels. A warm
    // plate never asks for those subparts, so don't store them twice.
    if(drawing)return create()
    const key=JSON.stringify([name,inputs],keyPart)
    if(forms.has(key))return forms.get(key)
    let value
    if(previous.has(key)){
      value=previous.get(key)
      reused++
    }else{
      drawing=true
      try{value=create()}finally{drawing=false}
    }
    forms.set(key,value)
    return value
  }
  async function finish(label,save){
    console.log(label,reused,'reused of',forms.size)
    if(save&&(forms.size!==reused||forms.size!==previous.size))await post(path+'/save',pack([...forms]))
    forms.clear()
    previous.clear()
  }
  return {get,finish}
}
export async function constructionArchive(post){
  const library=await stock(post,'/forms')
  const recipes=globalThis.formRecipes
  useConstructionForms((name,inputs,draw)=>{
    const recipe=recipes[name.split('#')[0]]
    if(!recipe)throw Error('Unknown construction form owner '+name)
    return library.get(name,[recipe,inputs],draw)
  })
  return ()=>{
    useConstructionForms(null)
    return library.finish('Construction forms',true)
  }
}
