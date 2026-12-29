import {unpackPhysical} from './physicalColumns.js'
import {bucket} from './spatial.js'
import {profile} from '../engine/profile.js'

// Compile the decoder with the viewer so both use the same packet layout.
function background(bucket,unpackPhysical,lowMemory,native){
  // Whole runs of masonry repeat the same paint and face normals. Retain
  // the exact three IEEE words once per distinct triple. The native upload
  // expands the byte indices while interleaving the vertex stream.
  const slots=new Uint16Array(512),palette=new Uint32Array(256*3)
  function compress(column,bytes){
    const [[,start,n]]=column
    const words=new Uint32Array(bytes,start,n),indices=new Uint8Array(n/3)
    slots.fill(0)
    let used=0
    for(let i=0,j=0;i<n;i+=3,j++){
      const a=words[i],b=words[i+1],c=words[i+2]
      let h=(Math.imul(a,73856093)^Math.imul(b,19349663)^Math.imul(c,83492791))>>>23
      while(slots[h]){
        const p=3*(slots[h]-1)
        if(palette[p]===a&&palette[p+1]===b&&palette[p+2]===c)break
        h=(h+1)&511
      }
      if(!slots[h]){
        if(used===256)return 0
        const p=3*used
        palette[p]=a;palette[p+1]=b;palette[p+2]=c
        slots[h]=++used
      }
      indices[j]=slots[h]-1
    }
    const size=12*used,saved=(words.byteLength-size-indices.length)&~7
    if(saved<256)return 0
    words.set(palette.subarray(0,3*used))
    new Uint8Array(bytes,start+size,indices.length).set(indices)
    column[0]=['Uint8Array',start+size,indices.length]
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
  }
  const archives=new Map()
  async function read(stream){
    return new Response(stream.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  }
  // Undo tools/instances.rs directly into a single transferable
  // GPU layout. The prefix holds shared shapes, materials and batch bounds.
  function unpackMeshes(bytes,{shapes,packed}){
    // tools/attributes.rs separates one code per component from
    // literal deltas. Decode the exact IEEE words into XYZ order.
    function positions(descriptor){
      const [,offset,n]=descriptor
      const data=new Uint8Array(bytes,offset,n*4)
      const words=new Uint32Array(n),recent=new Uint32Array(256)
      let code=0,pos=n
      for(let axis=0;axis<3;axis++){
        let next=1,previous=0
        for(let i=axis;i<n;i+=3){
          const tag=data[code++]
          if(tag<252)words[i]=recent[(next-1-tag)&255]
          else{
            let v=data[pos++]
            if(tag>=253)v|=data[pos++]<<8
            if(tag>=254)v|=data[pos++]<<16
            if(tag===255)v|=data[pos++]<<24
            previous=(previous+((v>>>1)^-(v&1)))>>>0
            words[i]=recent[next++&255]=previous
          }
        }
      }
      if(pos>data.length)throw Error('Truncated mesh positions')
      new Uint32Array(bytes,offset,n).set(words)
      descriptor[0]='Float32Array'
    }
    // Recombine the four byte planes in the original array's storage.
    function normals(descriptor){
      const [,offset,n]=descriptor
      const data=new Uint8Array(bytes,offset,4*n),planes=data.slice()
      for(let i=0;i<n;i++){
        data[4*i]=planes[i]
        data[4*i+1]=planes[n+i]
        data[4*i+2]=planes[2*n+i]
        data[4*i+3]=planes[3*n+i]
      }
      descriptor[0]='Float32Array'
    }
    function restore([[type,offset,n]]){
      const ArrayType=type==='Uint16Array'?Uint16Array:Uint32Array
      const indices=new ArrayType(bytes,offset,n)
      for(let i=1;i<n;i++)indices[i]+=indices[i-1]
    }
    for(const shape of shapes){
      const xyz=shape.attributes?.position?.[0]
      if(xyz?.[0]==='Float32Delta')positions(xyz)
      const normal=shape.attributes?.normal?.[0]
      if(normal?.[0]==='Float32Bytes')normals(normal)
      if(shape.index)restore(shape.index)
      if(shape.levels)for(const level of shape.levels)restore(level.index)
    }
    if(!packed)return bytes
    const {layout:[,start,length],offset}=packed
    const layout=new Uint32Array(bytes,start,length)
    // The archive keeps full-precision tints. In compact mode reserve only
    // three bytes per affine instance and align the next matrix to a word.
    // Tree batches use full matrices and keep their original colours.
    let saved=0
    if(lowMemory)for(let i=0;i<length;i+=4){
      layout[i]-=saved
      if(layout[i+2]===12&&layout[i+3]===4){
        const count=layout[i+1]
        saved+=12*count-((3*count+3)&~3)
      }
    }
    const size=packed.size-=saved
    const input=new Uint8Array(bytes),words=new Uint32Array(bytes,packed.words)
    // The run index follows the compressed columns unchanged.
    const tail=packed.runs??input.length
    const output=new ArrayBuffer(size+(input.length-tail))
    const data=new Uint8Array(output)
    data.set(input.subarray(0,offset))
    if(tail<input.length)data.set(input.subarray(tail),size)
    const batches=new Uint32Array(output,start,length)
    const floats=new Uint32Array(output,offset),colors=new Uint8Array(output,offset)
    const recent=new Uint32Array(256*3)
    // Dictionary references can cross batches and columns. Keep the
    // original IEEE words in the dictionary, rounding only on output.
    const tints=new Float32Array(recent.buffer)
    function channel(i){return Math.round(255*Math.min(1,Math.max(0,tints[i])))}
    let ref=offset,word=0,next=1
    for(let column=0;column<4;column++){
      for(let i=0;i<length;i+=4){
        const base=layout[i],count=layout[i+1],stride=layout[i+2]
        const tint=column===3
        const compact=tint&&lowMemory&&stride===12&&layout[i+3]===4
        if(compact)batches[i+3]=1
        const rgb=batches[i+3]
        if(tint&&!rgb)continue
        const target=tint&&rgb===1?colors:floats
        const step=tint?3:stride
        let dst=tint?(base+count*stride*4)/rgb:base/4+column*stride/4
        for(let n=0;n<count;n++,dst+=step){
          const code=input[ref++]
          let p
          if(code<248)p=((next-1-code)&255)*3
          else{
            p=(next++&255)*3
            recent[p]=code&1?words[word++]:0
            recent[p+1]=code&2?words[word++]:0
            recent[p+2]=code&4?words[word++]:0
          }
          if(compact){
            colors[dst]=channel(p)
            colors[dst+1]=channel(p+1)
            colors[dst+2]=channel(p+2)
          }else{
            target[dst]=recent[p]
            target[dst+1]=recent[p+1]
            target[dst+2]=recent[p+2]
          }
        }
      }
    }
    let pos=packed.positions
    for(let axis=0;axis<3;axis++){
      let value=0
      for(let i=0;i<length;i+=4){
        const count=layout[i+1],stride=layout[i+2]
        let dst=layout[i]/4+stride*3/4+axis
        for(let n=0;n<count;n++,dst+=stride){
          let v=0,shift=0,b
          do{
            b=input[pos++]
            v|=(b&127)<<shift
            shift+=7
          }while(b&128)
          value=(value+((v>>>1)^-(v&1)))>>>0
          floats[dst]=value
          if(stride===16&&axis===2)floats[dst+1]=0x3f800000
        }
      }
    }
    return output
  }
  // Keep decompression only a few packets ahead of mesh installation,
  // even over loopback or while a menu has paused animation.
  const readers=new Map()
  async function city(response,ticket){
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
      if(record.shapes)bytes=unpackMeshes(bytes,record)
      if(native&&lowMemory&&record.shapes)bytes=compactVertices(bytes,record)
      if(record.panels||record.walks)restorePhysical(bytes,record)
      if(record.rectangles){
        const grid=rectangles(bytes,record.rectangles)
        self.postMessage({ticket,page:{record,grid}},[grid.values.buffer,grid.starts.buffer,grid.items.buffer])
      }else self.postMessage({ticket,page:{bytes,record}},[bytes])
    }
  }
  // A brief loss of connectivity should not strand a walk. Retry once
  // before publishing any pages, never replay an already consumed stream.
  async function download(url,immutable){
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
  async function run({op,url,id,bytes,ticket,immutable,grids}){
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
    if(op==='city')return city(response,ticket)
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
      // Integrate the two local coordinates and the triangle index in place.
      const count=new Uint32Array(buffer,0,1)[0]
      if(count){
        const plan=new Int16Array(buffer,72,2*count)
        for(let i=2;i<plan.length;i++)plan[i]+=plan[i-2]
        const Index=count>=65536?Uint32Array:Uint16Array
        const indices=new Index(buffer,72+count*16,new Uint32Array(buffer,68,1)[0])
        for(let i=1;i<indices.length;i++)indices[i]+=indices[i-1]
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
  self.onmessage=async({data})=>{
    const {ticket}=data
    if(data.consumed){
      const reader=readers.get(ticket)
      if(reader){
        reader.credits++
        reader.resume?.()
        reader.resume=null
      }
      return
    }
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
  const url=URL.createObjectURL(new Blob(['(',background.toString(),')(',bucket.toString(),',',unpackPhysical.toString(),',',String(profile.compact),',',String(!!import.meta.webgpu),')'],{type:'text/javascript'}))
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
