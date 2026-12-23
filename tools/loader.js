// Both builds contain one ES module. Keep its decompressed bytes out of
// the JavaScript heap, including when opening the download from file://.
async function loadViewer(inline){
  async function request(url){
    const response=await fetch(url)
    if(!response.ok)throw Object.assign(new Error('Request failed: '+url),{status:response.status})
    return response
  }
  async function start(url){
    const {body}=await request(url)
    const script=await new Response(body.pipeThrough(new DecompressionStream('gzip')),
      {headers:{'Content-Type':'text/javascript'}}).blob()
    const module=URL.createObjectURL(script)
    try{
      await import(module)
    }finally{
      URL.revokeObjectURL(module)
    }
  }
  if(inline)return start(inline)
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
  source.horizon=request(source.href).then(response=>response.arrayBuffer())
  const viewer=start(new URL(native?'webgpu.bin':'viewer.bin',source.href))
  const directory=new URL(mobile?'mobile/':'desktop/',source.href)
  const tiles=request(new URL('tiles.json',directory)).then(response=>response.json())
  const initial=new Map()
  const region=localWindrush?['windrush']:['../oxford','atlas']
  for(const name of ['shared','../western',...region]){
    initial.set(name,request(new URL(name+'.bin',directory)).then(response=>response.arrayBuffer()))
  }
  source.city={directory,tiles,initial}
  await Promise.all([source.horizon,tiles,...initial.values(),viewer])
}
