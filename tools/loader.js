async function loadViewer(){
  const controller=new AbortController()
  let worker
  async function request(url,priority='auto'){
    // Only immutable release objects use force-cache.
    const options={priority,cache:'force-cache',signal:controller.signal}
    let response=await fetch(url,options)
    // During deployment a cache can also contain a negative response.
    if(!response.ok)response=await fetch(url,{...options,cache:'reload'})
    if(!response.ok)throw Object.assign(new Error('Request failed: '+url),{status:response.status})
    return response
  }
  function scriptBlob({body}){
    return new Response(body.pipeThrough(new DecompressionStream('gzip')),
      {headers:{'Content-Type':'text/javascript'}}).blob()
  }
  // The physical city is the largest individual download. Inflate straight
  // into the worker while the viewer parses the catalogue and people. A
  // session still starts only when the viewer supplies its clock and weather.
  async function simulation(module){
    const script=await scriptBlob(await request(source.asset('simulation-worker.js'),'high'))
    if(controller.signal.aborted)return
    const url=URL.createObjectURL(script)
    try{worker=new Worker(url)}
    finally{URL.revokeObjectURL(url)}
    return new Promise((resolve,reject)=>{
      worker.onerror=event=>reject(Error(event.message||'Simulation worker failed'))
      worker.onmessage=({data})=>{
        if(data.error)return reject(Error(data.error))
        if(data.type==='module')module.resolve({...data,worker})
        if(data.type==='city'){
          source.inflated=data.offset
          source.onCityProgress?.(data.offset,data.size)
        }
        if(data.type==='prepared'){
          source.inflated=Number(source.dataset.cityBytes)
          source.onCityProgress?.(source.inflated,source.inflated)
        }
        if(data.type==='opened')resolve(data)
      }
      const size=Number(source.dataset.cityBytes),page=Number(source.dataset.cityPage)
      const city=Array.from({length:Math.ceil(size/page)},(_,i)=>source.asset('city-'+i+'.bin').href)
      worker.postMessage({op:'prepare',arg:{
        wasm:source.asset('simulation.wasm').href,city,size,page,
        roofs:{url:source.asset('roofs.bin').href,size:Number(source.dataset.roofBytes)}
      }})
    })
  }
  async function start(script){
    if(controller.signal.aborted)return
    document.getElementById('loading').stage('Preparing the street survey…')
    const module=URL.createObjectURL(script)
    try{
      await import(module)
    }finally{
      delete source.actors
      URL.revokeObjectURL(module)
    }
  }
  const source=document.getElementById('terrain')
  const toggle=document.getElementById('useWebGPU')
  const choice=new URLSearchParams(location.search).get('native')
  const native=choice===null?!!navigator.gpu:choice==='1'
  toggle.checked=native
  toggle.disabled=!native&&!navigator.gpu
  toggle.parentElement.hidden=false
  toggle.onchange=()=>{
    const url=new URL(location.href)
    if(toggle.checked)url.searchParams.delete('native')
    else url.searchParams.set('native','0')
    location.assign(url)
  }
  const capacity=viewerCapacity()
  source.asset=key=>{
    const file=worldFiles[key]
    if(!file)throw Error('Missing release resource '+key)
    return new URL(file,document.baseURI)
  }
  const pending=new Map()
  source.payload=(key,preload=false)=>{
    if(!pending.has(key)){
      const read=request(source.asset(key),preload?'low':'auto').then(async response=>{
        const body=response.body.pipeThrough(new DecompressionStream('gzip'))
        return new Uint8Array(await new Response(body).arrayBuffer())
      })
      pending.set(key,read)
      read.catch(()=>pending.delete(key))
    }
    const result=pending.get(key)
    if(!preload&&(key==='scans.bin'||key==='cattle.bin'||key==='nursery.bin'||
      key==='cat-close.bin'||key.startsWith('sound/')))pending.delete(key)
    return result
  }
  // The illustrated street plan, place search and travel choices have
  // no dependency on the renderer, terrain or physical simulation.
  const splash=document.getElementById('loading')
  splash.atlas=request(source.asset('places.bin'),'high').then(scriptBlob).then(async script=>{
    const url=URL.createObjectURL(script)
    try{return (await import(url)).createAtlas(capacity==='compact')}
    finally{URL.revokeObjectURL(url)}
  })
  // The menu needs only the illustrated plan. Start the rendering code as
  // soon as Explore opens, while the visitor is still choosing a street.
  const params=new URLSearchParams(location.search)
  if(!location.hash&&!params.has('lint')&&!params.has('scenario'))
    await Promise.all([splash.atlas,splash.intent])
  const script=request(source.asset(native?'webgpu.bin':'viewer.bin'),'high').then(scriptBlob)
  source.horizon=request(source.href,'high').then(response=>response.arrayBuffer())
  const people=source.payload('people.bin')
  const fields=source.payload(capacity+'/fields.bin')
  const module=Promise.withResolvers()
  source.module=module.promise
  source.simulation=simulation(module)
  source.simulation.catch(module.reject)
  const catalogue=source.payload('catalogue.bin').then(bytes=>{
    const {files,metadata,recordings}=JSON.parse(new TextDecoder().decode(bytes))
    Object.assign(worldFiles,files)
    source.metadata=metadata
    source.recordings=recordings
    pending.delete('catalogue.bin')
  })
  const actors=source.payload('actors.bin').then(bytes=>{
    source.actors=JSON.parse(new TextDecoder().decode(bytes))
    pending.delete('actors.bin')
  })
  // Let the viewer code arrive before the large texture sheets compete
  // with it on the mobile connection. Poses feed the geometry worker.
  const viewer=Promise.all([script,catalogue,actors]).then(([blob])=>{
    if(capacity==='compact')source.scans=request(source.asset('compact/scans.bin'),'low')
      .then(response=>response.body.pipeThrough(new DecompressionStream('gzip')))
    else source.payload('scans.bin',true)
    return Promise.all([start(blob),source.scans,people])
  })
  const tiles=source.payload('streets.bin').then(bytes=>{
    pending.delete('streets.bin')
    return JSON.parse(new TextDecoder().decode(bytes))
  })
  // The shared geometry is one packet. Use the interval between the
  // horizon finishing and module evaluation to start that download.
  // The decoder fetches the multipage surveys and lighting directly.
  const shared=source.horizon.then(()=>request(source.asset('shared.bin')))
    .then(response=>response.arrayBuffer())
  source.city={tiles,shared,asset:source.asset,packet:file=>new URL(file,source.href).href}
  try{
    await Promise.all([splash.atlas,source.horizon,fields,tiles,shared,source.module,source.simulation,viewer])
  }catch(error){
    controller.abort()
    worker?.terminate()
    throw error
  }
}
