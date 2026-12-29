// Keep the attribute footprint, including its type tag length. A shared
// column can then be copied straight into either layout, and zero padding
// costs little in gzip. Restore in the stream worker before GPU upload.
export function packPositions({array,itemSize,normalized},store){
  function plain(){return [store(array),itemSize,normalized]}
  const n=array.length
  if(!(array instanceof Float32Array)||itemSize!==3||n<192)return plain()
  const words=new Uint32Array(array.buffer,array.byteOffset,n)
  const data=new Uint8Array(array.byteLength)
  // Each station repeats across faces. Reference the last 252 distinct
  // coordinates on that axis, then store new coordinates as exact deltas
  // from the previous literal. Hash collisions only cause extra literals.
  const recent=new Uint32Array(256),slots=new Uint32Array(2048)
  let code=0,pos=n
  for(let axis=0;axis<3;axis++){
    slots.fill(0)
    let next=1,previous=0
    for(let i=axis;i<n;i+=3){
      const x=words[i],key=Math.imul(x,0x9e3779b1)>>>21
      const last=slots[key]
      if(last&&next-last<=252&&recent[last&255]===x){
        data[code++]=next-last-1
        continue
      }
      recent[next&255]=x
      slots[key]=next++
      const delta=x-previous
      previous=x
      let v=((delta<<1)^(delta>>31))>>>0
      const start=pos
      while(v>255){data[pos++]=v;v>>>=8}
      data[pos++]=v
      if(pos>data.length)return plain()
      data[code++]=251+pos-start
    }
  }
  const descriptor=store(new Uint32Array(data.buffer))
  descriptor[0]='Float32Delta'
  return [descriptor,itemSize,normalized]
}

// Adjacent unit normals share exponent and sign bytes far more often
// than the low bits of the mantissa. Let gzip see each byte plane as a
// contiguous run. Keep every bit, including the sign of a zero.
export function packNormals({array,itemSize,normalized},store){
  const n=array.length
  if(!(array instanceof Float32Array)||n<192)return [store(array),itemSize,normalized]
  const bytes=new Uint8Array(array.buffer,array.byteOffset,array.byteLength)
  const planes=new Uint8Array(bytes.length)
  for(let i=0;i<n;i++){
    planes[i]=bytes[4*i]
    planes[n+i]=bytes[4*i+1]
    planes[2*n+i]=bytes[4*i+2]
    planes[3*n+i]=bytes[4*i+3]
  }
  const descriptor=store(new Uint32Array(planes.buffer))
  descriptor[0]='Float32Bytes'
  return [descriptor,itemSize,normalized]
}
