// Standalone dedicated worker. Release builds load it from a blob URL, so
// the bootstrap supplies absolute URLs for the immutable release.
const encoder=new TextEncoder(),decoder=new TextDecoder()
const frames=[null,null,null]
let api,handle,layout,interest,waiter,rate=0,suspended=false
let timer,last,displayed=0,outstanding=0,needsFrame=false
const state=()=>({tick:BigInt.asUintN(64,api.ox_tick(handle)),generation:api.ox_generation(handle)})
const reply=(id,result,transfer=[])=>postMessage({id,...state(),result},transfer)
function unsigned(value){
  if(typeof value==='number'&&!Number.isSafeInteger(value))throw Error('Use BigInt for long ticks')
  const n=BigInt(value)
  if(n<0n||n>0xffffffffffffffffn)throw Error('Tick out of range')
  return n
}
function integer(value,min=0,max=0xffffffff){
  if(!Number.isInteger(value)||value<min||value>max)throw Error('Integer out of range')
  return value
}
function view(pointer,size){
  // Calling the core may have grown memory and detached any prior view.
  return new Uint8Array(api.memory.buffer,pointer>>>0,size)
}
function output(){
  return view(api.ox_output(handle),api.ox_length(handle)>>>0)
}
function read(){
  return JSON.parse(decoder.decode(output()),(key,value)=>{
    if(['tick','sequence','seed','start'].includes(key)&&/^\d+$/.test(value))return BigInt(value)
    return value
  })
}
function check(status){
  if(status<0)throw Error(decoder.decode(output()))
  return status
}
function allocate(size){
  integer(size,0,0x7fffffff)
  const pointer=api.ox_alloc(size)
  if(!pointer&&size)throw Error('Insufficient memory to load simulation data')
  return pointer
}
function input(data,call){
  if(data==null)return call(0,0)
  if(!(data instanceof Uint8Array)){
    data=encoder.encode(JSON.stringify(data,(_,value)=>{
      if(typeof value==='bigint')return unsigned(value).toString()
      if(typeof value==='number'&&!Number.isSafeInteger(value))throw Error('Expected an exact integer')
      return value
    }))
  }
  const size=data.byteLength,pointer=allocate(size)
  try{
    view(pointer,size).set(data)
    return call(pointer,size)
  }finally{
    api.ox_free(pointer,size)
  }
}
async function stream(url,priority='auto'){
  const response=await fetch(url,{cache:'force-cache',priority})
  if(!response.ok)throw Error('Could not load '+url+' ('+response.status+')')
  return response.body.pipeThrough(new DecompressionStream('gzip'))
}
async function compile(url){
  const response=new Response(await stream(url),{headers:{'Content-Type':'application/wasm'}})
  return WebAssembly.compileStreaming(response)
}
// Inflate directly into the allocation transferred to the solver. A running
// session may grow WASM memory between two chunks of the roof survey.
async function inflate(sources,size,page,progress){
  const pointer=allocate(integer(size,16,256*1024*1024+16))
  let received=0,next=0
  async function readPage(source,index){
    const start=index*page,length=Math.min(page,size-start)
    const reader=source.getReader()
    let offset=0
    try{
      for(;;){
        const {done,value}=await reader.read()
        if(done)break
        view(pointer+start,length).set(value,offset)
        offset+=value.length
        received+=value.length
        if(progress&&received>=next){
          progress(received)
          next=received+1024*1024
        }
      }
      if(offset!==length)throw Error('Incomplete physical survey')
    }catch(error){
      await reader.cancel()
      throw error
    }finally{
      reader.releaseLock()
    }
  }
  // No writer may outlive the shared allocation, including on failure.
  const results=await Promise.allSettled(sources.map(readPage))
  const failed=results.find(r=>r.status==='rejected')
  if(failed){
    api.ox_free(pointer,size)
    throw failed.reason
  }
  return pointer
}
let prepared,roofSurvey
async function prepare({wasm,city,size,page,roofs}){
  const [compiled,...sources]=await Promise.all([compile(wasm),...city.map(url=>stream(url,'high'))])
  api=(await WebAssembly.instantiate(compiled)).exports
  if(api.ox_abi()!==2)throw Error('Incompatible Oxford simulation module')
  handle=api.ox_create()
  check(api.ox_describe(handle))
  layout=read()
  postMessage({type:'module',compiled,layout})
  const pointer=await inflate(sources,size,page,offset=>postMessage({type:'city',offset,size}))
  prepared={pointer,size}
  roofSurvey=roofs
  postMessage({type:'prepared'})
}
// Keep the command queue ordered across the first flight or chauffeur
// request. Ordinary pedestrians and traffic continue on the live clock.
const usesRoofs=({verb})=>verb==='fly'||verb==='pilot'||verb==='land'||verb==='chauffeur'
async function installRoofs(){
  const {url,size}=roofSurvey
  const pointer=await inflate([await stream(url)],size,size)
  check(api.ox_roofs_owned(handle,pointer,size))
  roofSurvey=null
}
function open(config){
  const {pointer,size}=prepared
  prepared=null
  let owned=true
  try{
    input(config,(p,n)=>{
      owned=false
      check(api.ox_open_owned(handle,pointer,size,p,n))
    })
  }finally{
    if(owned)api.ox_free(pointer,size)
  }
}
async function restore(file,fork){
  const size=file.size,pointer=allocate(size)
  try{
    // Reading a user-selected file does not require a second whole session
    // in the web heap. A failed decode leaves the current world intact.
    for(let i=0;i<size;i+=1048576){
      const part=await file.slice(i,i+1048576).arrayBuffer()
      view(pointer+i,part.byteLength).set(new Uint8Array(part))
    }
    check(api.ox_restore(handle,pointer,size,Number(fork!=null),unsigned(fork??0n)))
  }finally{
    api.ox_free(pointer,size)
  }
}
function checkpoint(){
  check(api.ox_checkpoint(handle))
  try{
    const bytes=output(),parts=[]
    for(let i=0;i<bytes.length;i+=1048576)parts.push(bytes.subarray(i,i+1048576))
    return new Blob(parts,{type:'application/octet-stream'})
  }finally{
    api.ox_release_output(handle)
  }
}
function region({x,z,radius}){
  return [integer(x,-2147483648,2147483647),integer(z,-2147483648,2147483647),integer(radius,0,2147483647)]
}
function sample(area,pooled){
  check(api.ox_sample(handle,...area))
  const count=api.ox_count(handle),size=count*layout.stride*4
  let buffer=pooled?frames.pop():null
  if(!buffer||buffer.byteLength<size)buffer=new ArrayBuffer(pooled?Math.ceil(size/4096)*4096:size)
  new Uint8Array(buffer,0,size).set(view(api.ox_poses(handle),size))
  return {buffer,count,...state()}
}
function publish(force=false){
  const now=performance.now()
  // At normal speed the committed tick already limits delivery to 60 Hz.
  // A second wall-clock gate discards alternate ticks on jittery timers.
  const interval=!interest?250:rate===1?0:1000/60
  if(!force&&now-displayed<interval)return
  displayed=now
  needsFrame=false
  if(!interest)return postMessage({type:'progress',...state()})
  if(!frames.length){
    // Coalesce a stop or restore with the next returned buffer. Playback
    // may be paused, so there need not be another timer to publish it.
    needsFrame=true
    return
  }
  const frame=sample(interest,true)
  postMessage({type:'frame',...frame},[frame.buffer])
}
function events(){
  return check(api.ox_events(handle))===layout.OX_IDLE?[]:read()
}
function stop(reason='interrupted'){
  clearTimeout(timer)
  rate=0
  if(waiter){
    reply(waiter,{...state(),reason})
    waiter=null
  }
}
function schedule(delay=0){
  clearTimeout(timer)
  if(rate&&!suspended&&outstanding<2)timer=setTimeout(pump,delay)
}
function pump(){
  try{
    const now=performance.now(),ns=BigInt(Math.max(0,Math.round((now-last)*1e6)))
    last=now
    // A timer per eight ticks makes a quiet street wait mostly on browser
    // timers. In maximum playback spend a bounded slice here, checking for
    // the first stop after each pair of ticks. The bridge retains all events.
    let status=check(api.ox_pump(handle,ns,rate<0?2:8))
    if(rate<0){
      for(let i=1;i<256&&status!==layout.OX_STOPPED&&performance.now()-now<6;i++){
        status=check(api.ox_pump(handle,0n,2))
      }
    }
    if(status!==layout.OX_IDLE){
      const complete=status===layout.OX_STOPPED?read():null
      const batch=events()
      if(batch.length){
        outstanding++
        postMessage({type:'events',...state(),batch})
      }
      publish(!!complete)
      if(complete){
        if(waiter)reply(waiter,complete)
        waiter=null
        stop()
        postMessage({type:'stop',...state(),result:complete})
        return
      }
    }
    schedule(rate<0||status===layout.OX_YIELD?0:Math.max(1,8/rate))
  }catch(error){
    stop('error')
    postMessage({type:'error',error:error.message})
  }
}
async function request({id,op,arg}){
  switch(op){
    case 'prepare': return prepare(arg)
    case 'open':
      open(arg)
      postMessage({type:'opened',...state()})
      return
    case 'close':
      stop()
      reply(id)
      api.ox_destroy(handle)
      self.close()
      return
    case 'recycle':
      frames.push(arg)
      if(needsFrame)publish(true)
      return
    case 'received':
      outstanding--
      if(outstanding===1)schedule()
      return
    case 'suspend':
      suspended=arg
      last=performance.now()
      schedule()
      return
    case 'watch':
      interest=arg&&region(arg)
      publish(true)
      return reply(id)
    case 'sample': {
      const frame=sample(region(arg),false)
      return reply(id,frame,[frame.buffer])
    }
    case 'inspect':
      check(api.ox_inspect(handle,integer(arg)))
      return reply(id,read())
    case 'checkpoint':
      return reply(id,checkpoint())
    case 'jump':
      check(api.ox_jump(handle,integer(arg,0,1439)))
      stop()
      publish(true)
      return reply(id,state())
    case 'restore':
      if(roofSurvey)await installRoofs()
      clearTimeout(timer)
      try{
        await restore(arg.file,arg.fork)
      }catch(error){
        last=performance.now()
        schedule()
        throw error
      }
      stop()
      publish(true)
      return reply(id,state())
    case 'enqueue':
      if(roofSurvey&&arg.some(usesRoofs))await installRoofs()
      input(arg,(p,n)=>check(api.ox_enqueue(handle,p,n)))
      return reply(id,read())
    case 'advance': {
      input(arg.stop,(p,n)=>check(api.ox_advance(handle,unsigned(arg.through),integer(arg.maxWork,1),p,n)))
      stop()
      const result=read()
      result.events=events()
      publish(true)
      return reply(id,result)
    }
    case 'play':
      input(arg.stop,(p,n)=>check(api.ox_play(handle,integer(arg.rate,-1,8),p,n)))
      stop()
      rate=arg.rate
      if(rate===0)publish(true)
      last=performance.now()
      schedule()
      if(arg.stop)waiter=id
      else reply(id,state())
      return
    default: throw Error('Unknown simulation operation')
  }
}
// Serialise file operations with commands as well as with the timer.
let pending=Promise.resolve()
self.onmessage=({data})=>{
  pending=pending.then(()=>request(data)).catch(error=>postMessage({id:data.id,error:error.message}))
}
