import {stream} from '../core/stream.js'
import {mobile} from '../core/device.js'

const arrays={Uint8Array,Uint16Array,Uint32Array,Float64Array}
export async function pageReader(name){
  const source=document.getElementById('terrain')
  const url=source.asset((mobile?'mobile/':'desktop/')+name+'.bin')
  const bytes=await stream({op:'cover',url:url.href})
  const [length,size]=new Uint32Array(bytes,0,2)
  if(bytes.byteLength!==8+length+size)throw Error('Invalid landscape page '+name)
  const record=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,8+length,size)))
  const view=([type,offset,count])=>new arrays[type](bytes,8+offset,count)
  return {...record,view}
}

// A camera and a booked destination can want different parts of the
// same sheet. Drop stale work before starting a transfer, prioritise
// arrivals, and keep decoded pages pinned until the next selection.
export function pageQueue(read,evict){
  const queue=[]
  let visible=new Set(),pinned=new Set(),busy=0,retryAt=Infinity
  function wanted(page){return visible.has(page)||pinned.has(page)}
  async function load(page){
    try{
      await read(page)
      page.pending.resolve()
    }catch(error){
      page.pending.reject(error)
      page.retry=performance.now()+2000
      retryAt=Math.min(retryAt,page.retry)
    }finally{
      page.pending=null
      busy--
      evict?.(wanted)
      pump()
    }
  }
  function pump(){
    while(busy<4&&queue.length){
      const page=queue.shift()
      if(!wanted(page)){
        page.pending.resolve()
        page.pending=null
        continue
      }
      busy++
      load(page)
    }
  }
  function select(needed,reserve){
    const now=performance.now(),waits=[]
    if(reserve)pinned=needed
    else{visible=needed;retryAt=Infinity}
    for(const page of needed){
      if(page.data)continue
      if(!reserve&&page.retry>now){
        retryAt=Math.min(retryAt,page.retry)
        continue
      }
      if(!page.pending){
        page.pending=Promise.withResolvers()
        page.pending.promise.catch(e=>console.warn('Ground page unavailable',e))
        queue.push(page)
      }
      if(reserve)waits.push(page.pending.promise)
    }
    queue.sort((a,b)=>Number(pinned.has(b))-Number(pinned.has(a)))
    evict?.(wanted)
    pump()
    if(waits.length)return Promise.all(waits)
  }
  return {select,get busy(){return !!busy},get retry(){return performance.now()>=retryAt}}
}
