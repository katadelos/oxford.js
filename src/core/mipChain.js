export function mipChain(bytes,size,minimum){
  const levels=[bytes],layers=bytes.byteLength/(size*size*4)
  while(size%2===0&&size>=2*minimum){
    // Each even-sized layer ends on a complete pair of rows.
    const dst=new Uint8Array(size*size*layers)
    for(let y=0;y<size*layers/2;y++)for(let x=0;x<size/2;x++)for(let c=0;c<4;c++){
      const i=(y*size+x)*8+c,j=i+size*4
      dst[(y*size/2+x)*4+c]=(bytes[i]+bytes[i+4]+bytes[j]+bytes[j+4]+2)>>2
    }
    levels.push(dst)
    size/=2;bytes=dst
  }
  return levels
}
