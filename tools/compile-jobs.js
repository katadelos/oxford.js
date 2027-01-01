import {reuseForms} from './compiled-forms.js'
import {packets,post,resetPacket} from './city-packets.js'

// Shared shapes and streets each have ordered inputs, an optional
// relief pass and a packet writer. Keep their worker pool alive across
// both queues. The host can restore a file under a different number.
export function compileJobs(probe,prepared){
  // Only send cache misses. Keep one chunk in flight per worker and give
  // the longest ranges a head start. Completion order never assigns IDs.
  const workers=[]
  function startWorker(){
    return new Promise((resolve,reject)=>{
      const worker=globalThis.compilerWorker('relief-worker')
      worker.once('error',reject)
      worker.once('message',()=>{worker.off('error',reject);resolve(worker)})
    })
  }
  async function simplify(path,batch){
    await reuseForms(path,batch,prepared)
    if(!globalThis.reliefWorkers)return
    const jobs=[]
    let chunk
    for(const job of batch)for(const [g] of job.relief){
      if(prepared.has(g))continue
      if(!chunk||chunk.cost>=32768){
        chunk={cost:0,shapes:[]}
        jobs.push(chunk)
      }
      chunk.cost+=g.index.count
      chunk.shapes.push(g)
    }
    if(!jobs.length)return
    jobs.sort((a,b)=>a.cost-b.cost)
    const additional=Math.min(jobs.length,globalThis.reliefWorkers)-workers.length
    if(additional>0)workers.push(...await Promise.all(Array.from({length:additional},startWorker)))
    await Promise.all(workers.map(async worker=>{
      while(jobs.length){
        const {shapes}=jobs.pop()
        const results=await new Promise((resolve,reject)=>{
          worker.once('message',data=>{
            worker.off('error',reject)
            worker.off('messageerror',reject)
            resolve(data)
          })
          worker.on('error',reject)
          worker.on('messageerror',reject)
          worker.postMessage(shapes.map(g=>({attributes:g.attributes,index:g.index,buildings:g.userData.buildings})))
        })
        for(let i=0;i<shapes.length;i++)prepared.set(shapes[i],results[i])
      }
    }))
  }
  async function lookup(path,list,draw,first,size){
    if(first>=list.length)return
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
  async function run(path,list,draw,write,prepare){
    const cold=globalThis.reliefWorkers>3?72:24
    let next=await lookup(path,list,draw,0,cold),current,reused=0
    while(next){
      const {first,batch,missing}=next
      const size=missing.length?cold:Math.min(192,batch.length*2)
      reused+=batch.length-missing.length
      const [,following]=await Promise.all([
        simplify(path,missing),lookup(path,list,draw,first+batch.length,size),
        missing.length&&prepare?.(missing),current&&write(current)
      ])
      current=next
      next=following
    }
    if(current)await write(current)
    return reused
  }
  function close(){
    for(const worker of workers)worker.terminate()
  }
  return {run,close}
}
