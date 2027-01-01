// The workshop and native exporter have no simulation worker. The
// published viewer lends its already compiled module to a mesh worker.
export async function loadLandscape(){
  if(import.meta.nodeCompiler)return globalThis.loadLandscape()
  const res=await fetch('/landscape.wasm')
  if(!res.ok)throw Error('Could not load the landscape engine')
  return WebAssembly.compile(await res.arrayBuffer())
}

// Self-contained for the worker. Keep two reusable buffers in Wasm and
// hand Three separate transferable arrays in its native attribute layout.
export function surfaceEngine(api){
  let input=0,output=0,inputBytes=0,outputBytes=0
  function measure(recipe){
    const size=recipe.byteLength
    if(size>inputBytes){
      if(input)api.ox_free(input,inputBytes)
      inputBytes=Math.ceil(size/4096)*4096
      input=api.ox_alloc(inputBytes)
      if(!input)throw Error('Could not allocate surface samples')
    }
    new Uint8Array(api.memory.buffer,input,size).set(recipe)
    const counts=api.ox_landscape_size(input,size)
    if(!counts)throw Error('Empty or invalid surface at '+new Float64Array(recipe.buffer,8,2))
    return {vertices:Number(counts&0xffffffffn),indices:Number(counts>>32n)}
  }
  function mesh(recipe){
    const {vertices,indices}=measure(recipe)
    const size=vertices*44+indices*4
    if(size>outputBytes){
      if(output)api.ox_free(output,outputBytes)
      outputBytes=Math.ceil(size/65536)*65536
      output=api.ox_alloc(outputBytes)
      if(!output)throw Error('Could not allocate landscape geometry')
    }
    if(api.ox_landscape_mesh(input,recipe.length,output,size,44)!==size)
      throw Error('Invalid landscape mesh')
    const fields=new Float32Array(api.memory.buffer,output,vertices*11)
    const attributes={}
    let at=0
    for(const [name,width] of [['position',3],['normal',3],['color',3],['uv',2]]){
      const values=attributes[name]=new Float32Array(vertices*width)
      for(let i=at,j=0;i<fields.length;i+=11){
        values[j++]=fields[i];values[j++]=fields[i+1]
        if(width===3)values[j++]=fields[i+2]
      }
      at+=width
    }
    const index=new Uint32Array(api.memory.buffer,output+fields.byteLength,indices).slice()
    return {attributes,index}
  }
  return {measure,mesh}
}

function surfaceWorker(engine){
  let ready
  self.onunhandledrejection=event=>self.postMessage({error:String(event.reason)})
  self.onmessage=async({data})=>{
    if(data.module){
      ready=WebAssembly.instantiate(data.module).then(instance=>engine(instance.exports))
      return
    }
    const {attributes,index}=(await ready).mesh(data.recipe)
    self.postMessage({attributes,index},[index.buffer,...Object.values(attributes).map(a=>a.buffer)])
  }
}
export function streamSurfaces(module,fail){
  const url=URL.createObjectURL(new Blob(['(',surfaceWorker.toString(),')(',surfaceEngine.toString(),')'],{type:'text/javascript'}))
  const worker=new Worker(url)
  URL.revokeObjectURL(url)
  const queue=[]
  worker.onmessage=({data})=>{
    if(data.error)return fail(Error(data.error))
    queue.shift()(data)
  }
  worker.onerror=e=>fail(e.error??Error(e.message))
  worker.postMessage({module})
  return {
    get busy(){return queue.length>=4},
    submit(recipe,accept){
      queue.push(accept)
      worker.postMessage({recipe},[recipe.buffer])
    }
  }
}
