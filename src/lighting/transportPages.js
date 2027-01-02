import {stream} from '../core/stream.js'
import {profile} from '../engine/profile.js'
import {width,height,grid,layers,strips,slotsPerStrip} from './transportLayout.js'

const packet=slot=>Math.floor(slot/slotsPerStrip)
let request

// The last 25 slices hold the two halves of the walking volume, with
// a shared row of vertical samples so hardware trilinear filtering
// crosses the join. Use the existing sampler on both renderers.
export const localAtlas={slices:25}

// Count each strip once at every eye that can request it. The camera and
// the reserved landing street can be anywhere, including different towns.
function peak(packets,range){
  const seen=new Uint32Array(grid*grid),count=new Uint16Array(grid*grid)
  let most=0
  packets.forEach(({entries},id)=>{
    for(const index of entries){
      const x=index%grid,z=Math.floor(index/grid)
      for(let j=Math.max(0,z-range);j<=Math.min(grid-1,z+range);j++){
        for(let i=Math.max(0,x-range);i<=Math.min(grid-1,x+range);i++){
          const k=j*grid+i
          if(seen[k]===id+1)continue
          seen[k]=id+1
          most=Math.max(most,++count[k])
        }
      }
    }
  })
  return most
}

// The baker keeps a refined page in one strip. Publish its address
// only once sky, diffuse, solar and skyline layers are resident.
export async function transportPages(setup){
  const source=document.getElementById('terrain')
  const read=name=>stream({op:'transport',url:source.asset(name+'.bin').href})
  const table=new Uint32Array(await read('transport'))
  if(table.length!==grid*grid)throw Error('Invalid light directory')
  // WebGL uploads complete directory rows, including the last partial row.
  const active=new Uint32Array(Math.ceil(table.length/width)*width),packets=[]
  for(let i=0;i<table.length;i++){
    const value=table[i]
    if(!value)continue
    const scale=value>>>24,slot=value&0xffffff
    const id=packet(slot)
    if(id!==packet(slot+scale*scale-1))throw Error('Light page crosses strip boundary')
    ;(packets[id]??={entries:[]}).entries.push(i)
  }
  const viewRange=5,landingRange=2
  const capacity=profile.compact?Math.min(packets.length,peak(packets,viewRange)+peak(packets,landingRange)):packets.length
  const depth=Math.ceil(capacity/strips)*layers
  const gpu=setup(active,depth+localAtlas.slices,restore)
  localAtlas.write=data=>gpu.write(data,0,depth,width,localAtlas.slices)
  const slots=new Array(depth/layers*strips)
  let previous,nextRetry=Infinity,wanted=new Set(),pinned=new Set()
  // Reuse any transfers in flight when the GL context returned. Reload
  // only the two live neighbourhoods, leaving previously visited slots free.
  function restore(){
    active.fill(0)
    for(const id of slots)if(id!==undefined)packets[id].ready=false
    slots.fill(undefined)
    localAtlas.restore?.()
    return Promise.all(Array.from(new Set([...wanted,...pinned]),id=>packets[id].pending??=load(id)))
  }
  function allocate(){
    let slot=slots.findIndex(key=>key===undefined)
    if(slot<0){
      slot=slots.findIndex(key=>!wanted.has(key)&&!pinned.has(key))
      const old=packets[slots[slot]]
      for(const i of old.entries)active[i]=0
      gpu.publish(old.entries)
      old.ready=false
      slots[slot]=undefined
    }
    return slot
  }
  async function load(id){
    const part=packets[id]
    try{
      const data=new Uint8Array(await read('light-'+id))
      if(data.length!==width*height*layers*4)throw Error('Invalid light volume')
      if(!wanted.has(id)&&!pinned.has(id))return
      const slot=allocate()
      gpu.write(data,(slot%strips)*height,Math.floor(slot/strips)*layers)
      for(const i of part.entries)active[i]=table[i]+(slot-id)*slotsPerStrip
      gpu.publish(part.entries)
      slots[slot]=id
      part.ready=true
      part.failures=part.retryAfter=0
    }catch(error){
      if(wanted.has(id)){
        part.failures=(part.failures??0)+1
        part.retryAfter=part.failures<=3?performance.now()+2500*2**(part.failures-1):Infinity
        nextRetry=Math.min(nextRetry,part.retryAfter)
      }
      throw error
    }finally{
      part.pending=null
    }
  }
  request=(x,z,reserve)=>{
    const a=Math.floor(x/128)+256,b=Math.floor(z/128)+256,key=b*grid+a
    const now=performance.now()
    if(!reserve&&previous===key&&now<nextRetry)return
    const range=reserve?landingRange:viewRange,ids=new Set()
    for(let j=Math.max(0,b-range);j<=Math.min(grid-1,b+range);j++){
      for(let i=Math.max(0,a-range);i<=Math.min(grid-1,a+range);i++){
        const value=table[j*grid+i]
        if(!value)continue
        ids.add(packet(value&0xffffff))
      }
    }
    // A destination can demand its own packets immediately without moving
    // the active camera's retry window to a different neighbourhood.
    if(reserve)pinned=ids
    else{
      previous=key
      nextRetry=Infinity
      for(const id of wanted)if(!ids.has(id))packets[id].failures=packets[id].retryAfter=0
      wanted=ids
    }
    const waiting=[]
    for(const id of ids){
      const part=packets[id]
      if(part.ready)continue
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
