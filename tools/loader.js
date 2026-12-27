// Both builds contain one ES module. Keep its decompressed bytes out of
// the JavaScript heap, including when opening the download from file://.
async function loadViewer(inline){
  const controller=new AbortController()
  async function request(url,priority='auto'){
    // The world directory changes with both the compiled city and its viewer.
    const options={priority,cache:'force-cache',signal:controller.signal}
    let response=await fetch(url,options)
    // During deployment a cache can also contain a negative response.
    if(!response.ok)response=await fetch(url,{...options,cache:'reload'})
    if(!response.ok)throw Object.assign(new Error('Request failed: '+url),{status:response.status})
    return response
  }
  async function start({body}){
    const script=await new Response(body.pipeThrough(new DecompressionStream('gzip')),
      {headers:{'Content-Type':'text/javascript'}}).blob()
    if(controller.signal.aborted)return
    const module=URL.createObjectURL(script)
    try{
      await import(module)
    }finally{
      URL.revokeObjectURL(module)
    }
  }
  if(inline){
    // The download already contains the exact compressed bytes. Avoid
    // parsing a multi-megabyte URL and sending it through fetch.
    const data=atob(inline.slice(inline.indexOf(',')+1))
    const bytes=new Uint8Array(data.length)
    for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i)
    return start(new Response(bytes))
  }
  const toggle=document.getElementById('useWebGPU')
  const native=new URLSearchParams(location.search).get('native')==='1'
  toggle.checked=native
  toggle.disabled=!native&&!navigator.gpu
  toggle.parentElement.hidden=false
  toggle.onchange=()=>{
    const url=new URL(location.href)
    if(toggle.checked)url.searchParams.set('native','1')
    else url.searchParams.delete('native')
    location.assign(url)
  }
  const source=document.getElementById('terrain')
  // The module and horizon unblock the first terrain samples, choice
  // of landing streets and the Enter gesture. Let them finish first.
  const viewer=request(new URL(native?'webgpu.bin':'viewer.bin',source.href),'high').then(start)
  source.horizon=request(source.href,'high').then(response=>response.arrayBuffer())
  const directory=new URL(mobile?'mobile/':'desktop/',source.href)
  const tiles=request(new URL('tiles.json',directory)).then(response=>response.json())
  // The shared geometry is one packet. Use the interval between the
  // horizon finishing and module evaluation to start that download.
  // The decoder fetches the multipage surveys and lighting directly.
  const shared=source.horizon.then(()=>request(new URL('shared.bin',directory)))
    .then(response=>response.arrayBuffer())
  source.city={directory,tiles,shared}
  try{
    await Promise.all([source.horizon,tiles,shared,viewer])
  }catch(error){
    controller.abort()
    throw error
  }
}
