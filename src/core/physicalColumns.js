// Inverse of tools/pack-physical.js. Each delta is a difference of bits,
// including signed zero. Add 64-bit values using two exact 32-bit sums.
// The stream worker embeds this function without its module scope.
export function unpackPhysical(packed,stride){
  const width=packed.BYTES_PER_ELEMENT,n=packed.length/stride
  if(!Number.isInteger(n))throw Error('Invalid physical column length')
  const bytes=new Uint8Array(packed.buffer,packed.byteOffset,packed.byteLength)
  const words=new Uint32Array(packed.buffer,packed.byteOffset,packed.byteLength/4)
  const rows=new packed.constructor(packed.length),output=new Uint32Array(rows.buffer)
  function plane(k){
    return (bytes[k]|bytes[k+n]<<8|bytes[k+2*n]<<16|bytes[k+3*n]<<24)>>>0
  }
  if(stride===10){
    // Read in row order. The first corner uses the preceding end, and
    // the fourth uses all three corners already restored on this flag.
    const predicted=new Float64Array(1),bits=new Uint32Array(predicted.buffer)
    for(let i=0;i<n;i++){
      for(let j=0;j<8;j++){
        const k=i*stride+j,base=8*j*n+i
        predicted[0]=j<2?(i?rows[k-8]:0):j<6?rows[k-2]:rows[k-6]+(rows[k-2]-rows[k-4])
        const sum=bits[0]+plane(base)
        output[2*k]=sum
        output[2*k+1]=bits[1]+plane(base+4*n)+(sum>0xffffffff)
      }
    }
  }
  for(let j=stride===10?8:0;j<stride;j++){
    const column=j*n
    let lo=0,hi=0
    if(width===4){
      for(let i=0,k=j;i<n;i++,k+=stride)
        output[k]=j<2?(lo=(lo+plane(4*column+i))>>>0):words[column+i]
    }else{
      for(let i=0,k=2*j;i<n;i++,k+=2*stride){
        const src=2*(column+i)
        const sum=words[src]+(j<2?lo:0)
        output[k]=lo=sum>>>0
        output[k+1]=hi=(words[src+1]+(j<2?hi:0)+(sum>0xffffffff))>>>0
      }
    }
  }
  return rows
}
