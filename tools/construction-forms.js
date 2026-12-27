import {useConstructionForms} from '../src/architecture/forms.js'
import {packForms,unpackForms} from './form-columns.js'

// Encode the exact numeric inputs. A function or class instance might
// read mutable model state, so it cannot identify a persistent pattern.
function keyPart(key,value){
  if(typeof value==='number'){
    if(Object.is(value,-0))return JSON.rawJSON('-0')
    if(Number.isFinite(value))return value
  }else if(value===null||typeof value==='string'||typeof value==='boolean'||Array.isArray(value))return value
  else if(value&&typeof value==='object'&&Object.getPrototypeOf(value)===Object.prototype)return value
  throw Error('Unsupported construction input at '+key)
}
export async function constructionArchive(post){
  const response=await post('/forms')
  const previous=response.status===200?unpackForms(await response.arrayBuffer()):new Map()
  const forms=new Map()
  let reused=0,drawing=false
  useConstructionForms((name,inputs,create)=>{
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
  })
  return async()=>{
    useConstructionForms(null)
    console.log('Construction forms',reused,'reused of',forms.size)
    if(forms.size!==reused||forms.size!==previous.size)await post('/forms/save',packForms([...forms]))
    forms.clear()
    previous.clear()
  }
}
