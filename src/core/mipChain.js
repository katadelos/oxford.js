export function mipChain(bytes,size,minimum){
  const levels=[bytes],layers=bytes.byteLength/(size*size*4)
  while(size%2===0&&size>=2*minimum){
    // Each even-sized layer ends on a complete pair of rows.
    const dst=new Uint8Array(size*size*layers)
    // Two independent 16-bit sums per word. Four samples and the
    // rounding bias fit in ten bits, so no carry can cross channels.
    const src=new Uint32Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/4)
    const pixels=new Uint32Array(dst.buffer),mask=0x00ff00ff,bias=0x00020002
    for(let row=0,k=0;row<src.length;row+=2*size){
      for(let i=row;i<row+size;i+=2){
        const a=src[i],b=src[i+1],c=src[i+size],d=src[i+size+1]
        const lo=(a&mask)+(b&mask)+(c&mask)+(d&mask)+bias
        const hi=(a>>>8&mask)+(b>>>8&mask)+(c>>>8&mask)+(d>>>8&mask)+bias
        pixels[k++]=(lo>>>2&mask)|(hi<<6&~mask)
      }
    }
    levels.push(dst)
    size/=2;bytes=dst
  }
  return levels
}
