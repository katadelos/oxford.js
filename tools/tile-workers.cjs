const {spawn}=require('node:child_process')

// A single Rust process owns the compressors across batches. Each result
// names its request, so one large tile need not hold up its neighbours.
module.exports=function tileWorkers(binary,workers){
  const pending=new Map(),queue=[]
  const header=Buffer.allocUnsafe(12)
  let child,stopped,failure,closing=false,serial=0
  let target=header,used=0,id,adjustment

  function fail(error){
    if(failure)return
    failure=error
    for(const {reject} of pending.values())reject(error)
    pending.clear()
    queue.length=0
    child.stdin.destroy()
    child.kill()
  }

  // Pipe reads can split either the header or the gzip stream. Fill the
  // destination directly, without concatenating a growing response.
  function receive(chunk){
    for(let i=0;i<chunk.length&&!failure;){
      const copied=chunk.copy(target,used,i)
      i+=copied
      used+=copied
      if(used<target.length)return
      used=0
      if(target===header){
        id=header.readUInt32LE(0)
        const size=header.readUInt32LE(4)
        adjustment=header.readUInt32LE(8)
        if(!pending.has(id)||!size)return fail(Error('Invalid street worker reply'))
        target=Buffer.allocUnsafe(size)
      }else{
        pending.get(id).resolve({data:target,adjustment})
        pending.delete(id)
        target=header
      }
    }
  }

  function send(){
    const input=child.stdin
    if(failure||input.writableEnded)return
    while(queue.length&&!input.writableNeedDrain){
      const {prefix,raw}=queue.shift()
      input.cork()
      input.write(prefix)
      input.write(raw)
      input.uncork()
    }
    if(closing&&!queue.length)input.end()
  }

  function start(){
    child=spawn(binary,['streets',String(workers)],{stdio:['pipe','pipe','inherit']})
    stopped=new Promise(resolve=>child.once('close',(code,signal)=>{
      if(code!==0||!closing||pending.size||used)
        fail(Error('Street workers stopped ('+(signal??code)+') with '+pending.size+' tiles pending'))
      resolve()
    }))
    child.on('error',fail)
    child.stdin.on('error',fail)
    child.stdin.on('drain',send)
    child.stdout.on('error',fail)
    child.stdout.on('data',receive)
    child.stdout.on('end',()=>{
      if(!closing||pending.size||used)fail(Error('Incomplete street worker output'))
    })
  }

  function pack(raw,gzipOnly=false){
    return new Promise((resolve,reject)=>{
      if(failure||closing)return reject(failure??Error('Street workers closed'))
      if(!child)start()
      const prefix=Buffer.allocUnsafe(12)
      prefix.writeUInt32LE(++serial,0)
      prefix.writeUInt32LE(raw.length,4)
      prefix.writeUInt32LE(gzipOnly?1:0,8)
      pending.set(serial,{resolve,reject})
      queue.push({prefix,raw})
      send()
    })
  }

  async function close(){
    closing=true
    if(!child)return
    send()
    await stopped
    if(failure)throw failure
  }

  return {pack,close,gzip:raw=>pack(raw,true).then(reply=>reply.data)}
}
