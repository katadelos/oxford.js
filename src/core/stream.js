import {expandMeshPage,meshPageDecoder} from '../world/meshPage.js'
import {normalField} from './normalField.js'
import {unpackPhysical} from './physicalColumns.js'
import {bucket} from './spatial.js'
import {profile} from '../engine/profile.js'

// Compile the decoder with the viewer so both use the same packet layout.
function background(bucket,unpackPhysical,expandMeshPage,normalField,lowMemory,local){
  // Whole runs of masonry repeat the same paint and face normals. Retain
  // the exact three IEEE words once per distinct triple. Both renderers
  // expand the palette indices while preparing the GPU upload.
  let slots=new Uint16Array(0),palette=new Uint32Array(0),indices=new Uint16Array(0)
  function compress(column,bytes){
    const [[,start,n]]=column
    const count=n/3,words=new Uint32Array(bytes,start,n)
    const limit=Math.min(65535,count),shift=Math.clz32(limit-1)-1
    const width=1<<(32-shift),mask=width-1
    if(slots.length<width){
      slots=new Uint16Array(width)
      palette=new Uint32Array(3*width/2)
    }else slots.fill(0,0,width)
    if(indices.length<count)indices=new Uint16Array(count)
    let used=0
    for(let i=0,j=0;i<n;){
      const a=words[i],b=words[i+1],c=words[i+2]
      let h=(Math.imul(a,73856093)^Math.imul(b,19349663)^Math.imul(c,83492791))>>>shift
      while(slots[h]){
        const p=3*(slots[h]-1)
        if(palette[p]===a&&palette[p+1]===b&&palette[p+2]===c)break
        h=(h+1)&mask
      }
      if(!slots[h]){
        if(used===limit)return 0
        const p=3*used
        palette[p]=a;palette[p+1]=b;palette[p+2]=c
        slots[h]=++used
      }
      const slot=slots[h]-1
      do{
        indices[j++]=slot
        i+=3
      }while(i<n&&words[i]===a&&words[i+1]===b&&words[i+2]===c)
    }
    const size=12*used,Index=used<=256?Uint8Array:Uint16Array
    const saved=(words.byteLength-size-count*Index.BYTES_PER_ELEMENT)&~7
    if(saved<256)return 0
    words.set(palette.subarray(0,3*used))
    new Index(bytes,start+size,count).set(indices.subarray(0,count))
    column[0]=[Index.name,start+size,count]
    column[3]=['Float32Array',start,3*used]
    return saved
  }
  function compactVertices(bytes,record){
    const columns=[]
    for(const {attributes} of record.shapes)if(attributes){
      for(const field of [attributes.color,attributes.normal]){
        if(field?.[0][0]==='Float32Array'&&field[1]===3&&!field[2]&&field[0][2]>=384)columns.push(field)
      }
    }
    columns.sort((a,b)=>a[0][1]-b[0][1])
    const data=new Uint8Array(bytes),cuts=[]
    let saved=0,from=0
    for(const column of columns){
      const [,start,n]=column[0],end=start+n*4
      const removed=compress(column,bytes)
      if(!removed)continue
      if(saved)data.copyWithin(from-saved,from,end-removed)
      from=end
      saved+=removed
      cuts.push(end,saved)
    }
    if(!saved)return bytes
    data.copyWithin(from-saved,from)
    record.cuts=cuts
    // All geometry precedes the contiguous instance and run tables.
    if(record.packed){
      record.packed.offset-=saved
      record.packed.size-=saved
    }
    return bytes.transfer(data.length-saved)
  }
  // Both the pavement and wall grids store [x,z,cos,sin,halfW,halfD].
  function rectangles(bytes,stride){
    const values=unpackPhysical(new Float64Array(bytes),stride),size=stride===7?2.5:6
    let west=Infinity,north=Infinity,east=-Infinity,south=-Infinity
    // Count references, prefix-sum the buckets, then fill backwards so
    // the original priority of overlapping kerbs survives the transfer.
    const count=values.length/stride
    let capacity=1
    while(capacity<count)capacity*=2
    const starts=new Uint32Array(capacity+1)
    function insert(items){
      for(let i=values.length-stride;i>=0;i-=stride){
        const x=values[i],z=values[i+1],c=values[i+2],t=values[i+3],w=values[i+4],d=values[i+5]
        const u=Math.abs(c*w)+Math.abs(t*d),v=Math.abs(t*w)+Math.abs(c*d)
        if(!items){
          west=Math.min(west,x-u);east=Math.max(east,x+u)
          north=Math.min(north,z-v);south=Math.max(south,z+v)
        }
        const right=Math.floor((x+u)/size),bottom=Math.floor((z+v)/size)
        for(let a=Math.floor((x-u)/size);a<=right;a++)for(let b=Math.floor((z-v)/size);b<=bottom;b++){
          const key=bucket(a,b,capacity-1)
          if(items)items[--starts[key]]=i
          else starts[key]++
        }
      }
    }
    insert()
    for(let i=1;i<=capacity;i++)starts[i]+=starts[i-1]
    const items=new Uint32Array(starts[capacity])
    insert(items)
    return {values,starts,items,size,west,east,north,south}
  }
  function restorePhysical(bytes,record){
    // The offline baker needs the walk graph and street fittings. In the
    // viewer the simulation owns them. Keep just the plot mask and paving
    // so their views don't pin the rest of the page for the whole visit.
    if(!local&&record.walks){
      const [,offset,n]=record.cells
      record.cells[1]=0
      record.walks=undefined
      return bytes.slice(offset,offset+n)
    }
    if(!local&&record.fittings){
      const [,offset,n]=record.order,end=record.fittings[1]
      new Uint8Array(bytes).copyWithin(end,offset,offset+4*n)
      record.order[1]=end
      record.fittings=record.ids=undefined
      bytes=bytes.slice(0,end+4*n)
    }
    function restore(Type,[,offset,n],stride){
      const view=new Type(bytes,offset,n)
      view.set(unpackPhysical(view,stride))
    }
    if(record.panels){
      restore(Float64Array,record.panels,10)
      restore(Uint32Array,record.order,1)
    }
    if(record.fittings){
      restore(Float32Array,record.fittings,6)
      restore(Uint32Array,record.ids,1)
    }
    if(record.walks)record.walks.forEach((part,i)=>restore(Float32Array,part,i===1?3:6))
    return bytes
  }
  const archives=new Map()
  async function read(stream){
    return new Response(stream.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  }
  // Keep decompression only a few packets ahead of mesh installation,
  // even over loopback or while a menu has paused animation.
  const readers=new Map()
  function consume(ticket){
    const reader=readers.get(ticket)
    if(reader){
      reader.credits++
      reader.resume?.()
      reader.resume=null
    }
  }
  async function city(response,ticket,onPage){
    const reader={credits:lowMemory?3:10}
    readers.set(ticket,reader)
    const source=response.body.pipeThrough(new DecompressionStream('gzip')).getReader()
    const decoder=new TextDecoder()
    let chunk,offset=0
    async function take(n,eof=false){
      const data=new Uint8Array(n)
      for(let i=0;i<n;){
        if(!chunk||offset===chunk.length){
          chunk=(await source.read()).value
          if(!chunk){
            if(eof&&!i)return null
            throw Error('Truncated Oxford scene')
          }
          offset=0
        }
        const size=Math.min(n-i,chunk.length-offset)
        data.set(chunk.subarray(offset,offset+size),i)
        offset+=size
        i+=size
      }
      return data
    }
    for(;;){
      if(!reader.credits)await new Promise(resolve=>{reader.resume=resolve})
      const header=await take(8,true)
      if(!header)return
      const [length,size]=new Uint32Array(header.buffer)
      let bytes=(await take(length)).buffer
      const record=JSON.parse(decoder.decode(await take(size)))
      // The shared dictionary ends with full-profile shader warmup and bond data.
      if(lowMemory&&(record.courses||record.programs))continue
      reader.credits--
      if(record.shapes)bytes=expandMeshPage(bytes,record,lowMemory,normalField)
      if(!local&&lowMemory&&record.shapes)bytes=compactVertices(bytes,record)
      if(record.panels||record.walks)bytes=restorePhysical(bytes,record)
      if(record.rectangles){
        const grid=rectangles(bytes,record.rectangles)
        if(onPage)onPage({record,grid,consumed:()=>consume(ticket)})
        else self.postMessage({ticket,page:{record,grid}},[grid.values.buffer,grid.starts.buffer,grid.items.buffer])
      }else if(onPage)onPage({bytes,record,consumed:()=>consume(ticket)})
      else self.postMessage({ticket,page:{bytes,record}},[bytes])
    }
  }
  // A brief loss of connectivity should not strand a walk. Retry once
  // before publishing any pages, never replay an already consumed stream.
  async function download(url,immutable){
    if(local&&!url.startsWith('data:'))return new Response(await local(url))
    for(let attempt=0;;attempt++){
      try{
        const response=await fetch(url,{cache:attempt?'reload':immutable?'force-cache':'default'})
        if(response.ok)return response
        throw Object.assign(new Error('Request failed: '+url),{status:response.status})
      }catch(error){
        const status=error.status
        // Even a 404 can be a cached miss during a Pages deployment.
        // Recheck immutable URLs once against the server.
        if(attempt||!immutable&&status&&status!==408&&status!==429&&status<500)throw error
        await new Promise(resolve=>setTimeout(resolve,250))
      }
    }
  }
  async function run({op,url,id,bytes,ticket,immutable,grids},onPage){
    if(op==='pack'){
      const blob=new Blob([bytes])
      const packed=await new Response(blob.stream().pipeThrough(new CompressionStream('gzip'))).blob()
      archives.set(id,packed)
      return
    }
    if(op==='unpack')return read(archives.get(id).stream())
    // The download already has the packed survey in the document. Avoid
    // parsing another copy of the data URL in the network process.
    if(op==='relief'&&url?.startsWith('data:')){
      const data=atob(url.slice(url.indexOf(',')+1))
      bytes=new Uint8Array(data.length)
      for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i)
    }
    const response=bytes?new Response(bytes):await download(url,immutable)
    if(op==='city')return city(response,ticket,onPage)
    if(op==='image'){
      const image=await createImageBitmap(await response.blob())
      const {width,height}=image
      const ctx=new OffscreenCanvas(width,height).getContext('2d')
      ctx.drawImage(image,0,0)
      image.close()
      return {width,height,buffer:ctx.getImageData(0,0,width,height).data.buffer}
    }
    const buffer=await read(response.body)
    if(op==='road'){
      // Compact road cuts start with a vertex count and 17 row offsets.
      // Integrate all three coordinates and the triangle index in place.
      const count=new Uint32Array(buffer,0,1)[0]
      if(count){
        const plan=new Int16Array(buffer,72,2*count)
        const grades=new Int32Array(buffer,72+count*4,count)
        const heights=new Float32Array(buffer,grades.byteOffset,count)
        const wear=new Float32Array(buffer,72+count*8,2*count)
        let grade=0,x=0,z=0
        for(let i=0,k=0;i<count;i++,k+=2){
          plan[k]=x+=plan[k]
          plan[k+1]=z+=plan[k+1]
          grade+=grades[i]
          heights[i]=grade/32+128*wear[k]
        }
        // Read signed differences. The GPU sees the resulting unsigned bits.
        const Index=count>=65536?Int32Array:Int16Array
        const indices=new Index(buffer,72+count*16,new Uint32Array(buffer,68,1)[0])
        let index=0
        for(let i=0;i<indices.length;i++)indices[i]=index+=indices[i]
        // Sparse corrections to the float bits follow the unaligned normals.
        const end=indices.byteOffset+indices.byteLength+3*count
        const fixes=new DataView(buffer,end)
        for(let i=0,j=0;i<fixes.byteLength;i+=8){
          j+=fixes.getUint32(i,true)
          grades[j]+=fixes.getInt32(i+4,true)
        }
      }
      return buffer
    }
    if(op==='horizon'){
      // Read the same roughness bins as writeHorizon using only finished
      // rows. Restore both differences modulo 65536 in the transfer buffer.
      const columns=new Uint32Array(buffer,0,1)[0],cursor=new Uint32Array(buffer,4,18)
      const data=new Uint8Array(buffer),n=(data.length-4-cursor.byteLength)/2
      if(columns<2||columns>n||n%columns)throw Error('Invalid horizon grid')
      const slopes=new Int16Array(n)
      for(let i=0;i<n;i++){
        let bin=0,prediction=0
        if(i>=columns*2){
          const j=i-columns,a=slopes[j-1],b=slopes[j],c=slopes[j+1]
          bin=32-Math.clz32(Math.abs(a)+Math.abs(b)+Math.abs(c))
          prediction=(a+b+c-slopes[j-columns]+2)>>2
        }
        const k=cursor[bin]++,code=data[k]|data[k+n]<<8
        slopes[i]=((code>>>1)^-(code&1))+prediction
      }
      for(let i=columns;i<n;i++)slopes[i]+=slopes[i-columns]
      for(let i=1;i<n;i++)slopes[i]+=slopes[i-1]
      return slopes.buffer
    }
    if(op==='survey'){
      const columns=new Uint32Array(buffer,0,1)[0]
      const data=new Uint8Array(buffer,4),n=data.length/2
      if(!columns||columns>n||n%columns)throw Error('Invalid elevation grid')
      const samples=new Uint16Array(n)
      for(let i=0;i<n;i++){
        const code=data[i]|data[n+i]<<8
        samples[i]=((code>>>1)^-(code&1))+(i<columns?0:samples[i-columns])
      }
      for(let i=1;i<n;i++)samples[i]+=samples[i-1]
      return samples.buffer
    }
    if(op==='relief'){
      const samples=new Uint16Array(buffer)
      const [cols,split,across]=grids
      // The fine grid and the horizon have different row widths. Restore
      // both sets of slopes before integrating the continuous height series.
      for(const [grid,width] of [[samples.subarray(0,split),cols],[samples.subarray(split),across]]){
        if(!width||!grid.length||grid.length%width)throw Error('Invalid relief grid')
        const data=new Uint8Array(buffer,grid.byteOffset,grid.byteLength)
        const row=new Uint8Array(width*2)
        for(let start=0;start<grid.length;start+=width){
          row.set(data.subarray(start*2,(start+width)*2))
          for(let x=0;x<width;x++){
            const code=row[x]|row[x+width]<<8
            grid[start+x]=((code>>>1)^-(code&1))+(start?grid[start+x-width]:0)
          }
        }
      }
      for(let i=1;i<samples.length;i++)samples[i]+=samples[i-1]
    }
    return buffer
  }
  // Offline compilers already own their thread and read pinned objects
  // directly. Keep the page credit limit and the same binary decoder.
  if(local)return async (request,onPage)=>{
    const ticket=Symbol()
    try{return await run({...request,ticket},onPage)}
    finally{readers.delete(ticket)}
  }
  self.onmessage=async({data})=>{
    const {ticket}=data
    if(data.consumed)return consume(ticket)
    try{
      const bytes=await run(data)
      self.postMessage({ticket,bytes},bytes?[bytes.buffer??bytes]:[])
    }catch(error){
      self.postMessage({ticket,error:error.message,status:error.status})
    }finally{
      readers.delete(ticket)
    }
  }
}
function decoder(){
  if(import.meta.nodeCompiler)return background(bucket,unpackPhysical,expandMeshPage,normalField,profile.compact,globalThis.readPacket)
  const url=URL.createObjectURL(new Blob(['(',background.toString(),')(',bucket.toString(),',',unpackPhysical.toString(),',',
    meshPageDecoder.toString(),'(),',normalField.toString(),',',String(profile.compact),')'],{type:'text/javascript'}))
  const worker=new Worker(url)
  URL.revokeObjectURL(url)
  addEventListener('pagehide',event=>{
    if(!event.persisted)worker.terminate()
  })
  let serial=0,failure
  const requests=new Map()
  worker.onmessage=({data})=>{
    const job=requests.get(data.ticket)
    if(!job)return
    if(data.page){
      const {ticket,page}=data
      page.consumed=()=>worker.postMessage({ticket,consumed:true})
      return job.onPage(page)
    }
    requests.delete(data.ticket)
    if(data.error)job.reject(Object.assign(new Error(data.error),{status:data.status,archive:true}))
    else job.resolve(data.bytes)
  }
  worker.onerror=event=>{
    failure=new Error(event.message)
    for(const {reject} of requests.values())reject(failure)
    requests.clear()
  }
  return (request,onPage)=>new Promise((resolve,reject)=>{
    if(failure)throw failure
    const ticket=++serial
    worker.postMessage({ticket,immutable:!!import.meta.prebuilt,...request},request.bytes?[request.bytes]:[])
    requests.set(ticket,{resolve,reject,onPage})
  })
}

// A large street can take several frames to unpack. Keep terrain, the
// pedestrian grids and transport independent of mesh reconstruction.
// Offline pack/unpack pairs must always go to the same archive store.
const survey=decoder()
let meshes
export function stream(request,onPage){
  if(import.meta.prebuilt&&request.op==='city'&&!request.survey)
    return (meshes??=decoder())(request,onPage)
  return survey(request,onPage)
}
