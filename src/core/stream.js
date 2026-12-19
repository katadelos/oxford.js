// The packed offline viewer also runs from file://. Build the worker from
// this self-contained function so neither build needs a second script URL.
function background(){
  const archives=new Map()
  async function read(stream){
    return new Response(stream.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  }
  // Undo tools/instance-packing.js in the same page before transferring
  // ownership. Only the largest individual batch needs scratch space.
  let scratch=new Uint32Array(0)
  function unpackInstances(bytes,[[,offset,length],stride]){
    if(length<=stride)return
    const words=new Uint32Array(bytes,offset,length)
    if(scratch.length<length)scratch=new Uint32Array(length)
    scratch.set(words)
    let src=0
    for(let j=0;j<stride*3/4;j++){
      for(let i=j;i<length;i+=stride)words[i]=scratch[src++]
    }
    for(let j=stride*3/4;j<stride;j++){
      let value=0
      for(let i=j;i<length;i+=stride){
        value=(value+scratch[src++])>>>0
        words[i]=value
      }
    }
  }
  // Keep decompression only a few packets ahead of mesh installation,
  // even over loopback or while a menu has paused animation.
  const readers=new Map()
  async function city(response,ticket){
    const reader={credits:10}
    readers.set(ticket,reader)
    const source=response.body.pipeThrough(new DecompressionStream('gzip')).getReader()
    const decoder=new TextDecoder()
    let chunk,offset=0
    async function take(n,eof=false){
      const data=new Uint8Array(n)
      for(let i=0;i<n;){
        if(!chunk||offset===chunk.length){
          chunk=(await source.read()).value
          if(!chunk){
            if(eof&&!i)return null
            throw Error('Truncated Oxford scene')
          }
          offset=0
        }
        const size=Math.min(n-i,chunk.length-offset)
        data.set(chunk.subarray(offset,offset+size),i)
        offset+=size
        i+=size
      }
      return data
    }
    for(;;){
      if(!reader.credits)await new Promise(resolve=>{reader.resume=resolve})
      reader.credits--
      const header=await take(8,true)
      if(!header)return
      const [length,size]=new Uint32Array(header.buffer)
      const bytes=(await take(length)).buffer
      const record=JSON.parse(decoder.decode(await take(size)))
      if(record.nodes)for(const node of record.nodes){
        if(node.pose)unpackInstances(bytes,node.pose)
      }
      self.postMessage({ticket,page:{bytes,record}},[bytes])
    }
  }
  async function run({op,url,id,bytes,ticket}){
    if(op==='pack'){
      const blob=new Blob([bytes])
      const packed=await new Response(blob.stream().pipeThrough(new CompressionStream('gzip'))).blob()
      archives.set(id,packed)
      return
    }
    if(op==='unpack')return read(archives.get(id).stream())
    const response=bytes?new Response(bytes):await fetch(url)
    if(!response.ok)throw Object.assign(new Error('Request failed: '+url),{status:response.status})
    if(op==='city')return city(response,ticket)
    const buffer=await read(response.body)
    if(op==='survey'){
      const samples=new Uint16Array(buffer)
      for(let i=1;i<samples.length;i++)samples[i]+=samples[i-1]
    }
    return buffer
  }
  self.onmessage=async({data})=>{
    const {ticket}=data
    if(data.consumed){
      const reader=readers.get(ticket)
      if(reader){
        reader.credits++
        reader.resume?.()
        reader.resume=null
      }
      return
    }
    try{
      const bytes=await run(data)
      self.postMessage({ticket,bytes},bytes?[bytes]:[])
    }catch(error){
      self.postMessage({ticket,error:error.message,status:error.status})
    }finally{
      readers.delete(ticket)
    }
  }
}
const url=URL.createObjectURL(new Blob(['(',background.toString(),')()'],{type:'text/javascript'}))
const worker=new Worker(url)
URL.revokeObjectURL(url)
let serial=0
const requests=new Map()
worker.onmessage=({data})=>{
  const {resolve,reject,onPage}=requests.get(data.ticket)
  if(data.page){
    const {ticket,page}=data
    page.consumed=()=>worker.postMessage({ticket,consumed:true})
    return onPage(page)
  }
  requests.delete(data.ticket)
  if(data.error)reject(Object.assign(new Error(data.error),{status:data.status}))
  else resolve(data.bytes)
}
worker.onerror=event=>{
  for(const {reject} of requests.values())reject(new Error(event.message))
  requests.clear()
}
export function stream(request,onPage){
  return new Promise((resolve,reject)=>{
    const ticket=++serial
    requests.set(ticket,{resolve,reject,onPage})
    worker.postMessage({ticket,...request},request.bytes?[request.bytes]:[])
  })
}
