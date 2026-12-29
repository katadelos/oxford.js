import {packets,post,resetPacket} from './city-packets.js'

// Shared shapes and streets each have ordered inputs, an optional
// relief pass and a packet writer. Keep their worker pool alive across
// both queues. The host can restore a file under a different number.
export function compileJobs(probe,prepared){
  // Hand off several streets per transfer. Each slice has its own digest
  // so a single shop edit cannot invalidate other streets in the message.
  function digestWorker(){
    self.onmessage=async({data:{buffer,ends}})=>{
      try{
        const hashes=await Promise.all(ends.map((end,i)=>
          crypto.subtle.digest('SHA-256',new Uint8Array(buffer,ends[i-1]??0,end-(ends[i-1]??0)))))
        self.postMessage({hashes,buffer},[buffer])
      }catch(error){
        self.postMessage({error:error.message})
      }
    }
  }
  const chunkSize=2*1024*1024
  function digesters(){
    if(!(globalThis.reliefWorkers>=2))return [{scratch:new Uint8Array(0)}]
    const url=URL.createObjectURL(new Blob(['(',digestWorker.toString(),')()'],{type:'text/javascript'}))
    const pool=Array.from({length:2},()=>({worker:new Worker(url),scratch:new Uint8Array(chunkSize)}))
    URL.revokeObjectURL(url)
    return pool
  }
  const hashes=digesters()
  function append(job,draw,lane,offset){
    const bounds=probe(job,draw)
    let length=offset+(bounds?.byteLength??0)
    for(const part of packets)length+=part.byteLength
    if(length>lane.scratch.length){
      const larger=new Uint8Array(length)
      if(offset)larger.set(lane.scratch.subarray(0,offset))
      lane.scratch=larger
    }
    const {scratch}=lane
    if(bounds){
      scratch.set(new Uint8Array(bounds.buffer),offset)
      offset+=bounds.byteLength
    }
    for(const part of packets){
      scratch.set(part instanceof Uint8Array?part:new Uint8Array(part.buffer,part.byteOffset,part.byteLength),offset)
      offset+=part.byteLength
    }
    resetPacket()
    return offset
  }
  function transfer(lane,ends){
    const {worker,scratch:{buffer}}=lane
    return new Promise((resolve,reject)=>{
      worker.onerror=e=>reject(Error(e.message))
      worker.onmessage=({data})=>{
        if(data.error)return reject(Error(data.error))
        lane.scratch=new Uint8Array(data.buffer)
        resolve(data.hashes)
      }
      worker.postMessage({buffer,ends},[buffer])
    })
  }

  // Only send cache misses. Keep one chunk in flight per worker and give
  // the longest ranges a head start. Completion order never assigns IDs.
  const workers=[]
  function startWorker(){
    return new Promise((resolve,reject)=>{
      const worker=new Worker('/tools/relief-worker.js',{type:'module'})
      worker.onerror=event=>reject(Error('Relief worker startup failed: '+event.message))
      worker.onmessage=()=>resolve(worker)
    })
  }
  async function simplify(batch){
    if(!globalThis.reliefWorkers)return
    const jobs=[]
    let chunk
    for(const job of batch)for(const g of job.relief){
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
          worker.onmessage=({data})=>resolve(data)
          worker.onerror=event=>reject(Error('Relief worker failed: '+event.message))
          worker.onmessageerror=()=>reject(Error('Invalid relief worker response'))
          worker.postMessage(shapes.map(g=>({attributes:g.attributes,index:g.index,buildings:g.userData.buildings})))
        })
        for(let i=0;i<shapes.length;i++)prepared.set(shapes[i],results[i])
      }
    }))
  }
  async function lookup(path,list,draw,first,size){
    if(first>=list.length)return
    const batch=list.slice(first,first+size)
    // Assembly is synchronous. Preserve traversal and key order regardless
    // of which worker hands its scratch buffer back first.
    let cursor=0
    const keys=new Array(batch.length)
    function key(i,bytes){
      keys[i]=[first+i,new Uint8Array(bytes).toHex()]
    }
    // WebCrypto snapshots the input synchronously without a transfer.
    if(!hashes[0].worker)await Promise.all(batch.map(async(job,i)=>{
      const lane=hashes[0],end=append(job,draw,lane,0)
      key(i,await crypto.subtle.digest('SHA-256',lane.scratch.subarray(0,end)))
    }))
    else await Promise.all(hashes.map(async lane=>{
      while(cursor<batch.length){
        const start=cursor,ends=[]
        let offset=0
        do{
          offset=append(batch[cursor++],draw,lane,offset)
          ends.push(offset)
        }while(cursor<batch.length&&offset<chunkSize&&ends.length<32)
        const digests=await transfer(lane,ends)
        for(let i=0;i<ends.length;i++)key(start+i,digests[i])
      }
    }))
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
      const size=missing.length||!hashes[0].worker?cold:Math.min(192,batch.length*2)
      reused+=batch.length-missing.length
      const [,following]=await Promise.all([
        simplify(missing),lookup(path,list,draw,first+batch.length,size),
        missing.length&&prepare?.(missing),current&&write(current)
      ])
      current=next
      next=following
    }
    if(current)await write(current)
    return reused
  }
  function close(){
    for(const {worker} of hashes)worker?.terminate()
    for(const worker of workers)worker.terminate()
  }
  return {run,close}
}
