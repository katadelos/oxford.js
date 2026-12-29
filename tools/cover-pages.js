import {directoryRows,columns,offsetX,offsetZ,overviewPages} from '../src/landscape/coverGrid.js'
import {post,store} from './city-packets.js'

// Split on whole overview bands. Keep neighbours close in both dimensions
// even along a narrow river. The first slots hold the directory and thatch.
function arrange(pages,stack){
  const bounds=[]
  function split(items,start){
    let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
    for(const {x,z} of items){
      left=Math.min(left,x);right=Math.max(right,x+1)
      top=Math.min(top,z);bottom=Math.max(bottom,z+1)
    }
    const first=Math.floor(start/overviewPages),end=Math.ceil((start+items.length)/overviewPages)
    if(end-first<=1){
      bounds.push([left,top,right,bottom])
      for(const page of items)page.id=start++
      return
    }
    const cut=Math.floor((first+end)/2)*overviewPages
    items.sort(right-left>=bottom-top?(a,b)=>a.x-b.x||a.z-b.z:(a,b)=>a.z-b.z||a.x-b.x)
    split(items.slice(0,cut-start),start)
    split(items.slice(cut-start),cut)
  }
  if(pages.length)split(pages,stack)
  return bounds
}

// Send runs instead of the entire RGBA and height textures. Keep the
// raster order across adjacent pages, including runs crossing a boundary.
// Rust builds each packet palette and downsamples the same measurements.
export function atlasBatch(){
  const parts=[]
  let count=0
  function add(samples,growth,ids=[]){
    const bytes=new Uint8Array(samples.length*6)
    let pos=0
    for(let i=0;i<samples.length;){
      const pixel=samples[i],height=growth?growth[i]:0,start=i++
      const end=Math.min(samples.length,start+255)
      while(i<end&&samples[i]===pixel&&(!growth||growth[i]===height))i++
      bytes[pos++]=pixel
      bytes[pos++]=pixel>>>8
      bytes[pos++]=pixel>>>16
      bytes[pos++]=pixel>>>24
      bytes[pos++]=height
      bytes[pos++]=i-start
    }
    parts.push(new Uint32Array([samples.length,pos/6,ids.length,...ids]),new Blob([bytes.subarray(0,pos)]))
    count++
  }
  async function pack(side=0,bands=0){
    const request=new Blob([new Uint32Array([side,overviewPages,bands,count]),...parts])
    parts.length=0
    const bytes=await (await post('/cover',request)).arrayBuffer()
    let offset=0
    function read(Type,n){
      const column=new Type(bytes,offset,n)
      offset+=(column.byteLength+3)&~3
      return column
    }
    function page(save=store,detail=false,mask=false){
      const [length,n,size]=read(Uint32Array,3)
      const runs=save(read(Uint8Array,n))
      const codes=save(read(mask?Uint8Array:Uint16Array,n))
      const pixels=save(read(Uint8Array,mask?size:4*size))
      const growth=side?save(read(Uint16Array,size)):undefined
      return {length,runs,[detail?'codePlanes':'codes']:codes,pixels,growth}
    }
    return {page,finish(){
      if(offset!==bytes.byteLength)throw Error('Unexpected ground archive length')
    }}
  }
  return {add,pack}
}

// Keep the issued 128 m survey pages and their four-pixel gutters intact.
// A transfer groups at most eight by eight neighbours. Its local ordering
// follows the ground, independent of the order in which plots were drawn.
export async function* coverPages({data,heights,side,stack},regional,header){
  const area=side*side,base=stack*area,grid=new Uint16Array(data.buffer,0,columns*directoryRows)
  const colour=new Uint32Array(data.buffer),buckets=new Map()
  const pages=[]
  for(let i=0;i<grid.length;i++){
    if(!grid[i])continue
    const x=i%columns-offsetX,z=Math.floor(i/columns)-offsetZ
    const key=Math.floor(x/8)+65536*Math.floor(z/8)
    if(!buckets.has(key))buckets.set(key,[])
    const page={x,z,index:i,layer:grid[i]}
    buckets.get(key).push(page)
    pages.push(page)
  }
  const overview=arrange(pages,stack)
  const directory=[],batch=atlasBatch()
  for(const [key,items] of buckets){
    const pixels=new Uint32Array(area*items.length),growth=new Uint8Array(pixels.length)
    items.forEach(({id,layer,index},i)=>{
      grid[index]=id
      pixels.set(colour.subarray(layer*area,(layer+1)*area),i*area)
      growth.set(heights.subarray(layer*area,(layer+1)*area),i*area)
    })
    const ids=items.map(p=>p.id)
    directory.push([key,ids])
    batch.add(pixels,growth,ids)
  }
  batch.add(colour.subarray(0,base),heights.subarray(0,base))
  const {page,finish}=await batch.pack(side,overview.length)
  const prefix=regional?'west-cover-':'cover-'
  for(const [key] of directory)yield {name:prefix+key,cover:page(store,true)}
  for(let slot=0;slot<overview.length;slot++)
    yield {name:prefix+'overview-'+slot,cover:page()}
  const stamp=page(header)
  finish()
  return {side,stack,directory,overview,data:stamp}
}
