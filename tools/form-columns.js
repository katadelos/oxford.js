// Compiler-local geometry. Preserve the numeric type and all bits, including
// signed zero. Pad relative to the first column so a changed index is cheap.
const columns={Uint8Array,Uint16Array,Uint32Array,Int32Array,Float32Array,Float64Array}
export function packForms(entries){
  const chunks=[]
  let offset=0
  const json=new TextEncoder().encode(JSON.stringify(entries,(_,value)=>{
    if(!ArrayBuffer.isView(value))return value
    const type=value.constructor.name
    if(!Object.hasOwn(columns,type))throw Error('Invalid form column '+type)
    const start=offset
    chunks.push(value)
    offset+=(value.byteLength+7)&~7
    return {$column:[type,start,value.length]}
  }))
  // Avoid one Blob part per attribute of every relief.
  let cursor=(json.length+11)&~7
  const data=new Uint8Array(cursor+offset)
  new Uint32Array(data.buffer,0,1)[0]=json.length
  data.set(json,4)
  for(const chunk of chunks){
    data.set(new Uint8Array(chunk.buffer,chunk.byteOffset,chunk.byteLength),cursor)
    cursor+=(chunk.byteLength+7)&~7
  }
  return new Blob([data])
}
export function unpackForms(bytes){
  const size=new Uint32Array(bytes,0,1)[0],start=(size+11)&~7
  const index=new TextDecoder().decode(new Uint8Array(bytes,4,size))
  return new Map(JSON.parse(index,(_,value)=>{
    if(!value?.$column)return value
    const [type,offset,length]=value.$column
    return new columns[type](bytes,start+offset,length)
  }))
}
