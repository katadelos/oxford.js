// A changed placement or neighbouring mesh invalidates the containing
// packet. The previous packet is itself a cache of the expensive welded
// assemblies, their detail cuts, draw ranges and shadow indices.
import {post} from './city-packets.js'
import {expandMeshPage} from '../src/world/meshPage.js'
import {normalField} from '../src/core/normalField.js'

function signature(g){
  const hash=globalThis.packetDigest()
  hash.update(JSON.stringify(g.userData.buildings??null))
  for(const [name,a] of [...Object.entries(g.attributes),['index',g.index]]){
    hash.update(JSON.stringify([name,a.itemSize,a.normalized,a.array.constructor.name,a.array.length]))
    hash.update(a.array)
  }
  return hash.digest('hex')
}

function recover(bytes,{attributes,index,levels,skyline,buildings}){
  function column([[type,start,length],itemSize,normalized]){
    const array=new globalThis[type](bytes,start,length)
    return {array,count:length/itemSize,itemSize,normalized}
  }
  return {attributes:Object.fromEntries(Object.entries(attributes).map(([k,a])=>[k,column(a)])),
    index:column(index),variants:levels?.map(level=>({...level,index:column(level.index)})),skyline,ranges:buildings}
}

async function load(id,slots,inputs,prepared){
  const data=await (await post('/assemblies/'+id)).arrayBuffer()
  const view=new DataView(data),decoder=new TextDecoder()
  let first=0
  for(let start=0;start<data.byteLength;){
    const length=view.getUint32(start,true),size=view.getUint32(start+4,true)
    start+=8
    const page=JSON.parse(decoder.decode(new Uint8Array(data,start+length,size)))
    let bytes
    for(let i=0;i<page.shapes.length;i++){
      const key=slots[first+i]
      if(!key)continue
      bytes??=expandMeshPage(data.slice(start,start+length),page,false,normalField,true)
      const shape=recover(bytes,page.shapes[i])
      for(const g of inputs.get(key))prepared.set(g,shape)
    }
    first+=page.shapes.length
    start+=length+size
  }
}

export async function reuseForms(path,batch,prepared){
  const inputs=new Map(),request=[]
  for(const job of batch){
    if(!job.relief.length)continue
    const name=path==='/libraries'?'shapes-'+job.id:String(job.index)
    const forms=job.relief.map(([g,ordinal])=>{
      const key=signature(g)
      if(!inputs.has(key))inputs.set(key,[])
      inputs.get(key).push(g)
      return [ordinal,key]
    })
    request.push([name,forms])
  }
  if(!request.length)return
  const sources=await (await post('/assemblies',JSON.stringify(request))).json()
  for(const [id,slots] of Object.entries(sources))await load(id,slots,inputs,prepared)
}
