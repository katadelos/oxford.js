import {stream} from '../core/stream.js'
import {mobile} from '../core/device.js'

const arrays={Uint8Array,Uint16Array,Uint32Array,Float64Array}
export async function pageReader(name){
  const source=document.getElementById('terrain')
  const url=source.asset((mobile?'mobile/':'desktop/')+name+'.bin')
  const bytes=await stream({op:'cover',url:url.href})
  const [length,size]=new Uint32Array(bytes,0,2)
  if(bytes.byteLength!==8+length+size)throw Error('Invalid landscape page '+name)
  const {cover}=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,8+length,size)))
  const view=([type,offset,count])=>new arrays[type](bytes,8+offset,count)
  return {cover,view}
}
