// The shader needs one contiguous list per cell, but neighbouring cells
// repeat precisely the same lamp (one vec4) or pane (two vec4s). Ship each
// source once and rebuild the original order, including four-way splits.
export const cells=512,townCells=256,pageSide=32
const headers=cells*cells+townCells*townCells
// Central Oxford has a direct table. Elsewhere the top level selects
// an occupied 256 m square. A page stores its occupied rectangle in the
// ceiling word (x, z, width - 1, height - 1, five bits each). Ordinary
// eight-metre cells can still subdivide in four within that rectangle.
const childrenAt=(i,box)=>i>=cells*cells&&i<headers?
  (1+((box>>10)&31))*(1+(box>>15)):4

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
    const p=i*4,next=sources.length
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
      // Zero introduces the next source. Most neighbouring cells refer
      // back only a few vec4s, regardless of the size of the whole city.
      let back=(next-at)/4
      while(back>=128){refs.push((back&127)|128);back>>>=7}
      refs.push(back)
      return
    }
  }
  function cell(i){
    const p=i*4,a=map[p],b=map[p+1],end=map[p+3]
    ceilings.push(words[p+2])
    if(end<0){
      counts.push(0xffffffff)
      const size=childrenAt(i,map[p+2])
      for(let j=0;j<size;j++)cell(j-end)
      return
    }
    const lights=b-a,windows=(end-b)/2
    if(lights>=65535||windows>=65535)throw Error('Oversized light list')
    counts.push(lights+windows*65536)
    for(let j=a;j<b;j++)source(j,lamps,4)
    for(let j=b;j<end;j+=2)source(j,panes,8)
  }
  for(const key of keys)cell(key)
  // List order usually follows the next cell or the next row.
  for(let i=keys.length-1;i>0;i--)keys[i]-=keys[i-1]
  const head=[map.length,base,keys.length,counts.length,sources.length]
  const field=words.subarray(headers*4,base*4)
  const parts=[head,field,keys,counts,ceilings,sources]
  const out=new Uint32Array(parts.reduce((n,a)=>n+a.length,0)+Math.ceil(refs.length/4))
  let p=0
  for(const a of parts){out.set(a,p);p+=a.length}
  new Uint8Array(out.buffer,p*4).set(refs)
  return out
}

export function unpackLights(data,recordLamp){
  const [length,base,n,cells,words]=data
  const map=new Float32Array(length),bits=new Uint32Array(map.buffer)
  const keys=5+(base-headers)*4,counts=keys+n,ceilings=counts+cells,sources=ceilings+cells
  bits.set(data.subarray(5,keys),headers*4)
  const refs=new Uint8Array(data.buffer,data.byteOffset+(sources+words)*4,(data.length-sources-words)*4)
  let at=base,index=0,ref=0,next=sources
  function cell(i){
    const p=i*4,count=data[counts+index]
    bits[p+2]=data[ceilings+index++]
    if(count===0xffffffff){
      const children=at
      map[p+3]=-children
      const size=childrenAt(i,map[p+2])
      at+=size
      for(let j=0;j<size;j++)cell(children+j)
    }else if(count){
      const lamps=count&65535,panes=count>>>16
      map[p]=at
      map[p+1]=at+lamps
      map[p+3]=at+lamps+2*panes
      for(let j=0;j<lamps+panes;j++){
        const size=j<lamps?4:8
        let back=0,shift=0,b
        do{
          if(ref===refs.length||shift>=28)throw Error('Invalid light reference')
          b=refs[ref++]
          back|=(b&127)<<shift
          shift+=7
        }while(b&128)
        const from=next-4*back
        if(!back)next+=size
        if(from<sources||from+size>sources+words)throw Error('Unknown light source')
        for(let k=0;k<size;k++)bits[at*4+k]=data[from+k]
        if(recordLamp&&!back&&size===4){
          const p=4*at
          const start=4*(headers+1025)+12*((Math.abs(map[p+3])>>2)-1)
          recordLamp(map[p],map[p+1],map[p+2],map.slice(start,start+12))
        }
        at+=size/4
      }
    }
  }
  let key=0
  for(let i=0;i<n;i++){
    key+=data[keys+i]|0
    cell(key)
  }
  if(index!==cells||next!==sources+words||ref>refs.length||refs.length-ref>=4||at*4>length)
    throw Error('Invalid light atlas')
  return map
}
