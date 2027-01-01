// Keep the typed view and byte count so all existing packet offsets and
// alignments survive packing. Only the worker sees the transposed data.
export function packPhysical(rows,stride){
  const width=rows.BYTES_PER_ELEMENT,n=rows.length/stride
  if(!Number.isInteger(n))throw Error(`Incomplete physical column: ${rows.length} values, stride ${stride}`)
  const source=new Uint32Array(rows.buffer,rows.byteOffset,rows.byteLength/4)
  const result=new rows.constructor(rows.length)
  const bytes=new Uint8Array(result.buffer),words=new Uint32Array(result.buffer)
  const predicted=new Float64Array(1),bits=new Uint32Array(predicted.buffer)
  // Position deltas have similar high bytes across many rows. Keep each
  // byte plane together, but leave repeated sizes and bearings intact.
  function plane(base,i,value){
    bytes[base+i]=value
    bytes[base+i+n]=value>>>8
    bytes[base+i+2*n]=value>>>16
    bytes[base+i+3*n]=value>>>24
  }
  for(let j=0;j<stride;j++){
    for(let i=0,k=j;i<n;i++,k+=stride){
      if(!Number.isFinite(rows[k]))
        throw Error(`Non-finite physical value at row ${i}, column ${j} of ${stride}, near ${rows[i*stride]}, ${rows[i*stride+1]}`)
      const column=j*n,base=column*width
      if(stride===10&&j<8){
        // Most flags start at the preceding end. Predict the next two
        // corners from their neighbour and close the parallelogram. Store
        // the exact residual even on a bend or an irregular mitre.
        predicted[0]=j<2?(i?rows[k-8]:0):j<6?rows[k-2]:rows[k-6]+(rows[k-2]-rows[k-4])
        const lo=source[2*k]
        plane(base,i,lo-bits[0])
        plane(base+4*n,i,source[2*k+1]-bits[1]-(lo<bits[0]))
      }else if(width===4){
        if(j<2)plane(base,i,source[k]-(i?source[k-stride]:0))
        else words[column+i]=source[k]
      }else{
        const dst=2*(column+i),src=2*k
        if(j<2&&i){
          const prev=src-2*stride
          words[dst]=source[src]-source[prev]
          words[dst+1]=source[src+1]-source[prev+1]-(source[src]<source[prev])
        }else{
          words[dst]=source[src]
          words[dst+1]=source[src+1]
        }
      }
    }
  }
  return result
}
