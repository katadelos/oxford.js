import {stream} from '../core/stream.js'
import {width,height,grid,layers,strips,slotsPerStrip} from './transportLayout.js'

const packet=slot=>Math.floor(slot/slotsPerStrip)
let request

// The last 25 slices hold the two halves of the walking volume, with
// a shared row of vertical samples so hardware trilinear filtering
// crosses the join. Use the existing sampler on both renderers.
export const localAtlas={slices:25}

// The baker keeps a refined page in one strip. Publish its address
// only once sky, diffuse, solar and skyline layers are resident.
export async function transportPages(setup){
  const source=document.getElementById('terrain')
  const read=async name=>import.meta.prebuilt?stream({op:'transport',url:source.asset(name+'.bin').href}):
    (await source.payload(name+'.bin')).buffer
  const table=new Uint32Array(await read('transport'))
  if(table.length!==grid*grid)throw Error('Invalid light directory')
  const active=new Uint32Array(table.length),packets=[]
  for(let i=0;i<table.length;i++){
    const value=table[i]
    if(!value)continue
    const scale=value>>>24,slot=value&0xffffff
    const id=packet(slot)
    if(id!==packet(slot+scale*scale-1))throw Error('Light page crosses strip boundary')
    ;(packets[id]??={entries:[]}).entries.push(i)
  }
  const depth=Math.ceil(packets.length/strips)*layers
  const gpu=setup(active,depth+localAtlas.slices)
  localAtlas.write=data=>gpu.write(data,0,depth,width,localAtlas.slices)
  let previous,nextRetry=Infinity,wanted=new Set()
  async function load(id){
    const part=packets[id]
    try{
      const data=new Uint8Array(await read('light-'+id))
      if(data.length!==width*height*layers*4)throw Error('Invalid light volume')
      gpu.write(data,(id%strips)*height,Math.floor(id/strips)*layers)
      part.ready=true
      for(const i of part.entries)active[i]=table[i]
      gpu.publish(part.entries)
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
        const id=packet(value&0xffffff)
        if(!packets[id].ready)ids.add(id)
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
