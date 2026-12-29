import {Color} from 'three'

// These references exist in the survey only. Count placements before and
// after batching so a discarded, merged or exported colour can never be
// republished as if it belonged exclusively to one street.
const colours=new Map()
export function districtPaint(key,css){
  let c=colours.get(key)
  if(!c){
    c=new Color(css)
    const binding=c.districtPaint={uses:0,placed:0,slots:[]}
    c.toJSON=()=>{binding.blocked=true;return css}
    colours.set(key,c)
  }
  c.districtPaint.uses++
  return c
}

export function paintSlots(surveying){
  const result=Object.create(null)
  for(const [key,c] of colours){
    const {uses,placed,slots,blocked}=c.districtPaint
    if(blocked||placed<uses||(!surveying&&placed!==slots.length))result[key]=null
    else if(!surveying)result[key]=slots
  }
  return result
}
