// Either layout can arrive first. Identical measurements share the
// first solution. A layout-specific wall order gets a separate plan.
function readOpenings(data,accept){
  for(let i=0;i<data.length;){
    const key=data.toString('hex',i,i+32),length=data.readUInt32LE(i+32)
    i+=36
    if(!length||length%4||i+length>data.length)throw Error('Invalid opening plan')
    accept(key,data.subarray(i,i+length))
    i+=length
  }
}

module.exports=function openingJobs(source,peer){
  const jobs=new Map(),previous=new Map(),borrowed=new Map()
  if(source)readOpenings(source,(k,v)=>previous.set(k,v))
  if(peer)readOpenings(peer,(k,v)=>borrowed.set(k,v))

  function save(layout,data){
    readOpenings(data,(key,plan)=>{
      const job=jobs.get(key)
      if(job?.owner!==layout)throw Error('Unexpected opening plan')
      job.resolve(plan)
    })
  }

  async function lookup(layout,data){
    // Claim the whole request before awaiting any earlier batch. An
    // isolated light on a seam can give two cells identical inputs.
    if(data.length%32)throw Error('Incomplete opening addresses')
    const pending=[],claimed=new Set()
    for(let i=0;i<data.length;i+=32){
      const key=data.toString('hex',i,i+32)
      let job=jobs.get(key)
      if(!job){
        job=Promise.withResolvers()
        job.layouts=0
        jobs.set(key,job)
        const saved=previous.get(key)??borrowed.get(key)
        if(saved)job.resolve(saved)
        else{
          job.owner=layout
          claimed.add(key)
        }
      }
      job.layouts|=layout==='mobile'?1:2
      pending.push(claimed.has(key)?Buffer.alloc(0):job.promise)
    }
    const parts=await Promise.all(pending)
    if(parts.includes(null))throw Error('Opening plan interrupted')
    const sizes=Buffer.alloc(4*parts.length)
    parts.forEach((part,i)=>sizes.writeUInt32LE(part.length,4*i))
    return Buffer.concat([sizes,...parts])
  }
  function close(layout){
    for(const job of jobs.values())if(job.owner===layout)job.resolve(null)
  }

  async function finish(){
    const parts=[]
    let reused=0,shared=0,fromPeer=0
    for(const [key,job] of jobs){
      if(!job.owner){
        reused++
        if(!previous.has(key))fromPeer++
      }
      if(job.layouts===3)shared++
    }
    console.log('Opening cells',reused,'reused of',jobs.size,'/',fromPeer,'from other target /',shared,'shared between layouts')
    if(!fromPeer&&reused===jobs.size&&reused===previous.size)return
    // The two layouts can arrive in either order.
    for(const key of [...jobs.keys()].sort()){
      const data=await jobs.get(key).promise
      if(!data)throw Error('Missing opening plan')
      const header=Buffer.alloc(36)
      header.write(key,'hex')
      header.writeUInt32LE(data.length,32)
      parts.push(header,data)
    }
    return Buffer.concat(parts)
  }
  return {lookup,save,close,finish}
}
