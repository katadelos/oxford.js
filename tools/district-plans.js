import {useDistrictPlans} from '../src/architecture/districtPlan.js'
import {placeDistrict,unpack} from './house-plans.js'

// The worker records the planting decision. The live builder claims the
// ground and grows the actual tree in the original order among the walls.
export const tree=(s,...args)=>s.tree(...args)
export const shrub=(s,...args)=>s.shrub(...args)
export const standard=(s,...args)=>s.standard(...args)

async function drawMissing(post,pending,plans){
  const worker=new Worker('/tools/district-worker.js',{type:'module'})
  try{
    const entries=await new Promise((resolve,reject)=>{
      worker.onmessage=e=>resolve(e.data)
      worker.onerror=e=>reject(Error(e.message||'District worker failed'))
    })
    await Promise.all(entries.map(async([id,blob])=>{
      if(!pending.delete(id))throw Error('Unexpected district '+id)
      await post('/drawing/'+id,blob)
      plans.set(id,unpack(await blob.arrayBuffer()).get(id))
    }))
    if(pending.size)throw Error('Missing district '+[...pending].join(', '))
  }finally{worker.terminate()}
}

export async function districtArchive(post,plants){
  const plans=new Map()
  const pending=new Set(globalThis.drawIds)
  const jobs=globalThis.districtIds.filter(id=>!pending.has(id)).map(async id=>{
    const response=await post('/district/'+id)
    plans.set(id,unpack(await response.arrayBuffer()).get(id))
  })
  if(pending.size)jobs.push(drawMissing(post,pending,plans))
  await Promise.all(jobs)
  useDistrictPlans((s,id)=>{
    const plan=plans.get(id)
    if(!plan)throw Error('Missing survey drawing '+id)
    placeDistrict(s,plan,plants)
  })
}
