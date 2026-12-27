import {stream} from '../core/stream.js'
import {width,height,grid,layers,strips,slotsPerStrip} from './transportLayout.js'

const packet=slot=>Math.floor(slot/slotsPerStrip)
let request

// A refined page can straddle two packets. Expose its lookup only after
// both uploads, so a route never samples an uninitialised layer.
export async function transportPages(setup){
  const source=document.getElementById('terrain')
  const read=async name=>stream({op:'transport',url:source.asset(name+'.bin').href})
  const table=new Uint32Array(await read('transport'))
  if(table.length!==grid*grid)throw Error('Invalid light directory')
  const active=new Uint32Array(table.length),packets=[]
  for(let i=0;i<table.length;i++){
    const value=table[i]
    if(!value)continue
    const scale=value>>>24,slot=value&0xffffff
    const first=packet(slot),last=packet(slot+scale*scale-1)
    const entry={i,first,last}
    for(let j=first;j<=last;j++)(packets[j]??={entries:[]}).entries.push(entry)
  }
  const gpu=setup(active,Math.ceil(packets.length/strips)*layers)
  let previous,nextRetry=Infinity,wanted=new Set()
  async function load(id){
    const part=packets[id]
    try{
      const data=new Uint8Array(await read('light-'+id))
      if(data.length!==width*height*layers*4)throw Error('Invalid light volume')
      gpu.write(data,(id%strips)*height,Math.floor(id/strips)*layers)
      part.ready=true
      let lo=table.length,hi=-1
      for(const {i,first,last} of part.entries){
        if(!packets[first].ready||!packets[last].ready)continue
        active[i]=table[i]
        lo=Math.min(lo,i)
        hi=Math.max(hi,i)
      }
      if(hi>=lo)gpu.publish(lo,hi-lo+1)
      part.failures=part.retryAfter=0
    }catch(error){
      part.ready=false
      part.pending=null
      if(wanted.has(id)){
        part.failures=(part.failures??0)+1
        part.retryAfter=part.failures<=3?performance.now()+2500*2**(part.failures-1):Infinity
        nextRetry=Math.min(nextRetry,part.retryAfter)
      }
      throw error
    }
  }
  request=(x,z,reserve)=>{
    const a=Math.floor(x/128)+256,b=Math.floor(z/128)+256,key=b*grid+a
    const now=performance.now()
    if(!reserve&&previous===key&&now<nextRetry)return
    const range=reserve?2:5,ids=new Set()
    for(let j=Math.max(0,b-range);j<=Math.min(grid-1,b+range);j++){
      for(let i=Math.max(0,a-range);i<=Math.min(grid-1,a+range);i++){
        const value=table[j*grid+i]
        if(!value)continue
        const slot=value&0xffffff,scale=value>>>24
        for(let id=packet(slot);id<=packet(slot+scale*scale-1);id++){
          if(!packets[id].ready)ids.add(id)
        }
      }
    }
    // A destination can demand its own packets immediately without moving
    // the active camera's retry window to a different neighbourhood.
    if(!reserve){
      previous=key
      nextRetry=Infinity
      for(const id of wanted)if(!ids.has(id))packets[id].failures=packets[id].retryAfter=0
      wanted=ids
    }
    const waiting=[]
    for(const id of ids){
      const part=packets[id]
      if(!reserve&&part.retryAfter>now){
        nextRetry=Math.min(nextRetry,part.retryAfter)
        continue
      }
      waiting.push(part.pending??=load(id))
    }
    if(waiting.length){
      const task=Promise.all(waiting)
      if(reserve)return task
      task.catch(error=>{
        if(previous===key)console.warn('Indirect lighting unavailable',error)
      })
    }
  }
  if(landing)await request(...landing,true)
}
let landing
export function streamTransport(x,z,reserve=false){
  if(reserve)landing=[x,z]
  return request?.(x,z,reserve)
}
