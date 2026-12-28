// Both builds contain one ES module. Keep its decompressed bytes out of
// the JavaScript heap, including when opening the download from file://.
async function loadViewer(inline,packets){
  const controller=new AbortController()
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
  async function start(script){
    if(controller.signal.aborted)return
    const module=URL.createObjectURL(script)
    try{
      await import(module)
    }finally{
      URL.revokeObjectURL(module)
    }
  }
  const source=document.getElementById('terrain')
  function decode(encoded){
    const data=atob(encoded)
    const bytes=new Uint8Array(data.length)
    for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i)
    return bytes
  }
  if(inline){
    // The download already contains the exact compressed bytes. Avoid
    // parsing a multi-megabyte URL and sending it through fetch.
    source.payload=async key=>{
      const bytes=decode(packets[key])
      const body=new Response(bytes).body.pipeThrough(new DecompressionStream('gzip'))
      const result=new Uint8Array(await new Response(body).arrayBuffer())
      // The GL mineral array releases its decoded pixels after upload.
      // A restored context can reconstruct it from this same packet.
      if(key!=='scans.bin')delete packets[key]
      return result
    }
    const bytes=decode(inline.slice(inline.indexOf(',')+1))
    return start(await scriptBlob(new Response(bytes)))
  }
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
  // The module and horizon unblock the first terrain samples, choice
  // of landing streets and the Enter gesture. Let them finish first.
  const directory=mobile?'mobile/':'desktop/'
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
    if(!preload&&key==='scans.bin')pending.delete(key)
    return result
  }
  const script=request(source.asset(native?'webgpu.bin':'viewer.bin'),'high').then(scriptBlob)
  const catalogue=source.payload('catalogue.bin').then(bytes=>{
    Object.assign(worldFiles,JSON.parse(new TextDecoder().decode(bytes)))
    pending.delete('catalogue.bin')
  })
  const viewer=Promise.all([script,catalogue]).then(([blob])=>start(blob))
  // Start the rig and field grid while the viewer parses. Local soil follows the eye.
  source.payload('people.bin')
  source.payload(directory+'fields.bin')
  source.horizon=request(source.href,'high').then(response=>response.arrayBuffer())
  // Start the largest common material packet alongside module compilation.
  // Release its bytes as soon as the decoder takes ownership.
  source.payload('scans.bin',true)
  const tiles=Promise.all(['tiles.bin','packets.bin'].map(async name=>{
    const key=directory+name,bytes=await source.payload(key)
    pending.delete(key)
    return bytes
  }))
  // The shared geometry is one packet. Use the interval between the
  // horizon finishing and module evaluation to start that download.
  // The decoder fetches the multipage surveys and lighting directly.
  const shared=source.horizon.then(()=>request(source.asset(directory+'shared.bin')))
    .then(response=>response.arrayBuffer())
  source.city={directory,tiles,shared,asset:source.asset,packet:file=>new URL(file,source.href).href}
  try{
    await Promise.all([source.horizon,tiles,shared,viewer])
  }catch(error){
    controller.abort()
    throw error
  }
}
