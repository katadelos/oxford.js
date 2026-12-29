const {availableParallelism}=require('node:os')
const {Worker,isMainThread,parentPort}=require('node:worker_threads')

// Each lane loads the compiler once per stage. Pass only the record being
// drawn: the other districts' ground and finish columns stay in the host.
async function draw({url,plan,record,ground,surveying}){
  const {compile}=await import(url)
  const packets=[]
  const edits=await compile([plan],{ground,records:[record]},(...args)=>packets.push(args))
  if(!edits)return null
  return {walls:edits[0].walls,packets,colors:surveying?record.doors.map(d=>d.color):undefined}
}

if(!isMainThread)parentPort.on('message',async job=>{
  const result=await draw(job)
  // Large concatenated street buffers own their allocation. Leave small
  // slices of Node's shared pool to structured clone.
  const transfer=[]
  if(result)for(const [,bytes] of result.packets){
    if(bytes.length>Buffer.poolSize)transfer.push(bytes.buffer)
  }
  parentPort.postMessage(result,transfer)
})

function start(){
  const worker=new Worker(__filename)
  let pending,failure
  function fail(error){
    failure=error
    pending?.reject(error)
  }
  worker.on('error',fail)
  worker.on('exit',code=>fail(Error('Unit worker stopped: '+code)))
  worker.on('message',result=>{
    pending.resolve(result)
    pending=null
  })
  return {
    draw:job=>new Promise((resolve,reject)=>{
      if(failure)return reject(failure)
      pending={resolve,reject}
      worker.postMessage(job)
    }),
    close:()=>worker.terminate()
  }
}

module.exports=function unitWorkers(){
  const workers=[]
  async function compile(url,stage,plans,context,save){
    // Amortise loading Three and the compiler over at least two districts
    // or four shopfronts. A single edit never starts worker threads.
    const work=plans.reduce((n,p)=>n+(p.bytes?2:1),0)
    const count=Math.min(3,availableParallelism()-1,Math.floor(work/4))
    if(count<1)return (await import(url)).compile(plans,context,save)
    while(workers.length<count)workers.push(start())
    const surveying=stage==='survey'
    const records=new Map(context.records.map(r=>[r.id,r]))
    // Start the long terraces first. The output slots below retain the
    // original plan order even when a small neighbour finishes earlier.
    const jobs=plans.map((plan,i)=>({plan,i,record:records.get(plan.id)}))
    const size=job=>job.record?.surface?.length??job.plan.bytes?.byteLength??0
    jobs.sort((a,b)=>size(b)-size(a))
    const edits=[],ready=[]
    let next=0,sent=0,valid=true
    async function lane(run){
      while(valid&&next<plans.length){
        const {i,plan,record}=jobs[next++]
        if(!record){valid=false;return}
        const ground=record.ground?undefined:context.ground
        const result=await run({url,plan,record,ground,surveying})
        if(!result){valid=false;return}
        const {walls,colors,packets}=result
        edits[i]={id:plan.id,walls:Buffer.from(walls.buffer,walls.byteOffset,walls.byteLength)}
        if(surveying)record.doors.forEach((d,j)=>d.color=colors[j])
        // Start compression as soon as the next consecutive unit arrives.
        ready[i]=packets
        while(ready[sent]){
          for(const packet of ready[sent])save(...packet)
          ready[sent++]=null
        }
      }
    }
    await Promise.all([lane(draw),...workers.map(worker=>lane(worker.draw))])
    if(!valid)return null
    if(surveying)await (await import(url)).compile([],context,save)
    return edits
  }
  return {compile,close:()=>Promise.all(workers.map(worker=>worker.close()))}
}
