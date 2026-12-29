import {districtUnit} from '../src/architecture/constructionUnit.js'
import {useDistrictPlans} from '../src/architecture/districtPlan.js'
import {districtBytes,placeDistrict,unpack} from './house-plans.js'
import {post} from './city-packets.js'

// The worker records the planting decision. The live builder claims the
// ground and grows the actual tree in the original order among the walls.
export const tree=(s,...args)=>s.tree(...args)
export const shrub=(s,...args)=>s.shrub(...args)
export const standard=(s,...args)=>s.standard(...args)

// Publish from the worker while the survey thread is building the valley.
// Each completed district releases its own waiting drawing request. Transfer
// the same bytes to the survey without a second trip through the host.
export async function drawPlans(ids,drawings){
  for(const id of ids){
    try{
      const blob=districtBytes(id,drawings.get(id))
      const [bytes]=await Promise.all([blob.arrayBuffer(),post('/drawing/'+id,blob)])
      self.postMessage({id,bytes},[bytes])
    }catch(error){
      self.postMessage({id,error:String(error)})
      return
    }
  }
}

function install(plans,id,bytes){
  const plan=unpack(bytes).get(id)
  if(!plan)throw Error('Missing survey drawing '+id)
  plans.set(id,plan)
}

async function drawMissing(pending,plans){
  // Queue the entire assignment up front. The survey need not yield to
  // dispatch another district. Keep a lane free for each construction pass.
  const count=Math.min(3,pending.size,Math.max(1,globalThis.reliefWorkers))
  const lanes=Array.from({length:count},()=>[])
  let i=0
  for(const id of pending)lanes[i++%count].push(id)
  const workers=[]
  try{
    await Promise.all(lanes.map(ids=>new Promise((resolve,reject)=>{
      const worker=new Worker('/tools/district-worker.js',{type:'module'})
      workers.push(worker)
      let next=0
      worker.onmessage=({data:{id,bytes,error}})=>{
        if(error)return reject(Error(id+': '+error))
        if(id!==ids[next])return reject(Error('Unexpected district '+id))
        try{install(plans,id,bytes)}catch(e){return reject(e)}
        if(++next===ids.length)resolve()
      }
      worker.onerror=e=>reject(Error(e.message||'District worker failed'))
      worker.onmessageerror=()=>reject(Error('Unreadable district '+ids[next]))
      worker.postMessage(ids)
    })))
  }finally{for(const worker of workers)worker.terminate()}
}

export async function districtArchive(post,plants){
  const plans=new Map()
  const pending=new Set(globalThis.drawIds)
  const jobs=globalThis.districtIds.filter(id=>!pending.has(id)).map(async id=>{
    const response=await post('/district/'+id)
    install(plans,id,await response.arrayBuffer())
  })
  if(pending.size)jobs.push(drawMissing(pending,plans))
  await Promise.all(jobs)
  useDistrictPlans((s,id)=>{
    const plan=plans.get(id)
    if(!plan)throw Error('Missing survey drawing '+id)
    districtUnit(s,id,builder=>placeDistrict(builder,plan,s,plants))
  })
}
