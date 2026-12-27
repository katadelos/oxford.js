// The shader needs one contiguous list per cell, but neighbouring cells
// repeat precisely the same lamp (one vec4) or pane (two vec4s). Ship each
// source once and rebuild the original order, including four-way splits.
export const cells=512,townCells=256
const headers=cells*cells+townCells*townCells

export function packLights(map,lampWords){
  const base=headers+1025+lampWords
  const words=new Uint32Array(map.buffer,map.byteOffset,map.length)
  // Visit cells in list order. The decoder can then recover every address
  // from the counts without shipping three float offsets per header.
  const keys=[]
  for(let i=0;i<headers;i++)if(map[4*i+3])keys.push(i)
  const start=i=>map[4*i]||-map[4*i+3]
  keys.sort((a,b)=>start(a)-start(b))

  const counts=[],ceilings=[],refs=[],sources=[]
  const lamps=new Map(),panes=new Map()
  function source(i,table,size){
    // Compare the bit patterns, including signed zero. Repeated records
    // usually share a cell with their first occurrence.
    const p=i*4
    let hash=0
    for(let j=0;j<size;j++)hash=Math.imul(hash^words[p+j],16777619)
    search:for(;;hash=(hash+1)|0){
      let at=table.get(hash)
      if(at===undefined){
        at=sources.length
        table.set(hash,at)
        for(let j=0;j<size;j++)sources.push(words[p+j])
      }else{
        for(let j=0;j<size;j++)if(sources[at+j]!==words[p+j])continue search
      }
      refs.push(at/4)
      return
    }
  }
  function cell(i){
    const p=i*4,a=map[p],b=map[p+1],end=map[p+3]
    ceilings.push(words[p+2])
    if(end<0){
      counts.push(0xffffffff)
      for(let j=0;j<4;j++)cell(j-end)
      return
    }
    const lights=b-a,windows=(end-b)/2
    if(lights>=65535||windows>=65535)throw Error('Oversized light list')
    counts.push(lights+windows*65536)
    for(let j=a;j<b;j++)source(j,lamps,4)
    for(let j=b;j<end;j+=2)source(j,panes,8)
  }
  for(const key of keys)cell(key)
  const head=[map.length,base,keys.length,counts.length,sources.length]
  const field=words.subarray(headers*4,base*4)
  const parts=[head,field,keys,counts,ceilings,sources,refs]
  const out=new Uint32Array(parts.reduce((n,a)=>n+a.length,0))
  let p=0
  for(const a of parts){out.set(a,p);p+=a.length}
  return out
}

export function unpackLights(data){
  const [length,base,n,cells,words]=data
  const map=new Float32Array(length),bits=new Uint32Array(map.buffer)
  const keys=5+(base-headers)*4,counts=keys+n,ceilings=counts+cells,sources=ceilings+cells
  bits.set(data.subarray(5,keys),headers*4)
  let at=base,index=0,ref=sources+words
  function cell(i){
    const p=i*4,count=data[counts+index]
    bits[p+2]=data[ceilings+index++]
    if(count===0xffffffff){
      const children=at
      map[p+3]=-children
      at+=4
      for(let j=0;j<4;j++)cell(children+j)
    }else if(count){
      const lamps=count&65535,panes=count>>>16
      map[p]=at
      map[p+1]=at+lamps
      map[p+3]=at+lamps+2*panes
      for(let j=0;j<lamps+panes;j++){
        const from=sources+4*data[ref++],size=j<lamps?4:8
        for(let k=0;k<size;k++)bits[at*4+k]=data[from+k]
        at+=size/4
      }
    }
  }
  for(let i=0;i<n;i++)cell(data[keys+i])
  if(index!==cells||ref!==data.length||at*4>length)throw Error('Invalid light atlas')
  return map
}
