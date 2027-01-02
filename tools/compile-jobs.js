import {reuseForms} from './compiled-forms.js'
import {packets,post,resetPacket} from './city-packets.js'

// Shared shapes and streets each have ordered inputs, an optional
// relief pass and a packet writer. Keep their worker pool alive across
// both queues. The host can restore a file under a different number.
export function compileJobs(){
  const workers=[],prepared=new WeakMap(),pendingShapes=new WeakMap()
  function startWorker(){
    const worker=globalThis.compilerWorker('relief-worker')
    const queue=[]
    const lane={worker,queue,cost:0}
    worker.on('messageerror',error=>{throw error})
    worker.on('message',results=>{
      const {shapes,cost,resolve}=queue.shift()
      lane.cost-=cost
      for(let i=0;i<shapes.length;i++){
        prepared.set(shapes[i],results[i])
        pendingShapes.delete(shapes[i])
      }
      resolve()
    })
    return lane
  }

  // On a new survey the source meshes are complete well before the light
  // field. Give each worker an independent queue so synchronous atlas work
  // on the drawing thread cannot stall the next reduction.
  function prepare(shapes){
    const jobs=[]
    let chunk
    for(const g of shapes){
      if(pendingShapes.has(g))continue
      if(!chunk||chunk.cost>=32768){
        chunk={cost:0,shapes:[],...Promise.withResolvers()}
        jobs.push(chunk)
      }
      chunk.cost+=g.index.count
      chunk.shapes.push(g)
      pendingShapes.set(g,chunk.promise)
    }
    jobs.sort((a,b)=>b.cost-a.cost)
    while(workers.length<Math.min(jobs.length,globalThis.reliefWorkers))workers.push(startWorker())
    for(const job of jobs){
      const lane=workers.reduce((a,b)=>a.cost<=b.cost?a:b)
      lane.cost+=job.cost
      lane.queue.push(job)
      lane.worker.postMessage(job.shapes.map(g=>({attributes:g.attributes,index:g.index,buildings:g.userData.buildings})))
    }
  }

  async function simplify(path,batch){
    await reuseForms(path,batch,prepared)
    if(!globalThis.reliefWorkers)return
    const needed=new Set()
    for(const job of batch)for(const [g] of job.relief)if(!prepared.has(g))needed.add(g)
    prepare(needed)
    await Promise.all([...needed].map(g=>pendingShapes.get(g)))
  }
  async function lookup(path,list,probe,draw,first,size){
    const batch=list.slice(first,first+size)
    // Feed the existing views straight to Node, in packet order. No
    // concatenation or transfer of a second copy of the street.
    const keys=batch.map((job,i)=>{
      const bounds=probe(job,draw),hash=globalThis.packetDigest()
      if(bounds)hash.update(bounds)
      for(const part of packets)hash.update(part)
      resetPacket()
      return [first+i,hash.digest('hex')]
    })
    const cached=await (await post(path,JSON.stringify(keys))).json()
    return {first,batch,cached,missing:batch.filter((_,i)=>!cached[i])}
  }

  // A cold batch owns all its simplified meshes until the writer has
  // emitted them. With hits we can amortise more lookups per round trip.
  // Only the oldest batch writes files, in the original survey order.
  async function run(path,list,probe,draw,write,prepare){
    const cold=globalThis.reliefWorkers>3?72:24
    const depth=globalThis.reliefWorkers>3?4:2,pending=[]
    let writing=Promise.resolve(),reused=0,size=cold
    for(let first=0;first<list.length;){
      const job=await lookup(path,list,probe,draw,first,size)
      const {batch,missing}=job
      first+=batch.length
      size=missing.length?cold:Math.min(192,batch.length*2)
      reused+=batch.length-missing.length
      // Probe and reduce ahead of the writer. A synchronous assembly
      // always snapshots and resets the packet before yielding.
      writing=Promise.all([writing,simplify(path,missing),missing.length&&prepare?.(missing)])
        .then(()=>write(job))
      writing.catch(()=>{}) // Joined in order, including while the next lookup is in flight.
      pending.push(writing)
      if(pending.length===depth)await pending.shift()
    }
    await writing
    return reused
  }
  // Independent buildings are written just after the shared streets.
  function finish(){
    return Promise.all(workers.flatMap(({queue})=>queue.map(job=>job.promise)))
  }
  function close(){
    for(const {worker} of workers)worker.terminate()
  }
  return {run,finish,close,prepare,prepared}
}
