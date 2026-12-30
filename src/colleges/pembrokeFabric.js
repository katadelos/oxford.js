import {material} from '../architecture/materials.js'

export const stone='#c4ae8b',pale='#e0cda9',buff='#b49c78',lead='#565458',ash='#d3bd99'
export const wall=material('ashlar',stone),iron='#302f28'
const source='Pembroke PMB/N/1/1 (2–4), Wheeler & Day c.1875. OS college plate and EA surface heights. '
export const old=source+'POX0119173 (1890–1900), POX0095946 and POX0095780 (1899).'
export const chapel=source+'POX0076368 (1890–1900), POX0076025 (1900–1950).'

export function spec(name,depth,eaves,rise,source){
  return {id:'pembroke/'+name,period:1907,depth,eaves,wall,source,
    inferred:'Rear openings, attic spacing and stack positions partly inferred. Stone colours estimated.',
    roof:{kind:'pitched',rise,cover:'#867c6b'}}
}
