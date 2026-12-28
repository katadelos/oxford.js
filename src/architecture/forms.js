// Only pure local geometry belongs here. Resolve colours, dimensions and
// options before the call. Leave the wall, aperture and placement live.
let library
export function useConstructionForms(stock){library=stock}
export function constructionForm(name,inputs,create){
  return import.meta.worldCompiler&&library?library(name,inputs,create):create()
}

// Three's Color.toJSON rounds to an sRGB hex value. Preserve the linear
// components instead, including colours in individual stages and lights.
function formInputs(value){
  if(value?.isColor)return {linear:value.toArray(),finishId:value.finishId??0}
  if(Array.isArray(value))return value.map(formInputs)
  if(!value||typeof value!=='object')return value
  const result={}
  for(const [name,input] of Object.entries(value))if(input!==undefined)result[name]=formInputs(input)
  return result
}

export function reliefForm(name,inputs,glass){
  return {name,keys:formInputs(inputs),glass}
}
