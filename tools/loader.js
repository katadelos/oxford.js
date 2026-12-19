// Inlined by build.py. Fetch the selected survey alongside the compressed
// module graph. Install the import map before starting any module scripts.
async function loadViewer(entry){
  async function request(url){
    const response=await fetch(url)
    if(!response.ok)throw Object.assign(new Error('Request failed: '+url),{status:response.status})
    return response
  }
  async function open(url){
    const response=await request(url)
    return new Response(response.body.pipeThrough(new DecompressionStream('gzip')))
  }
  const source=document.getElementById('terrain')
  source.horizon=request(source.href).then(response=>response.arrayBuffer())
  const viewer=open(new URL('viewer.bin',source.href))
  // Overlap the fixed survey records with module parsing. The worker
  // takes ownership of each compressed buffer when the scene starts.
  const directory=new URL(mobile?'mobile/':'desktop/',source.href)
  const tiles=request(new URL('tiles.json',directory)).then(response=>response.json())
  const initial=new Map()
  for(const name of ['shared','western',localWindrush?'windrush':'oxford']){
    initial.set(name,request(new URL(name+'.bin',directory)).then(response=>response.arrayBuffer()))
  }
  source.city={directory,tiles,initial}
  async function start(){
    const modules=await (await viewer).json()
    const imports={}
    for(const key in modules){
      imports[key]=URL.createObjectURL(new Blob([modules[key]],{type:'text/javascript'}))
    }
    const map=document.createElement('script')
    map.type='importmap'
    map.textContent=JSON.stringify({imports})
    document.head.append(map)
    try{
      await import(entry)
    }finally{
      for(const key in imports)URL.revokeObjectURL(imports[key])
    }
  }
  await Promise.all([source.horizon.then(()=>{}),tiles,...initial.values(),start()])
}
