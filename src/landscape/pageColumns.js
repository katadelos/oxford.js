// Group the same byte of each record together for deflate. Reverse the
// transpose on the original typed view without rounding specimen doubles
// or changing the alignment of the next column in the page.
function transpose(values,width){
  const result=new values.constructor(values.length)
  const bytes=new Uint8Array(values.buffer,values.byteOffset,values.byteLength)
  const out=new Uint8Array(result.buffer)
  let k=0
  for(let j=0;j<width;j++)
    for(let i=j;i<bytes.length;i+=width)out[k++]=bytes[i]
  return result
}

export function bytePlanes(rows,stride){
  return transpose(rows,stride*rows.BYTES_PER_ELEMENT)
}

export function restoreRows(planes,stride){
  if(planes.length%stride)throw Error('Incomplete landscape record')
  return transpose(planes,planes.length/stride)
}
