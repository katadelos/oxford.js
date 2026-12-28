export function texture(device,bytes,size,format){
  return mipTexture(device,bytes,size,format).createView()
}
export function mipTexture(device,bytes,size,format,minimum=1){
  let count=1
  for(let side=size;side%2===0&&side>=2*minimum;side/=2)count++
  const layers=bytes.byteLength/(size*size*4)
  const tex=device.createTexture({size:[size,size,layers],format,mipLevelCount:count,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST})
  for(let level=0;level<count;level++){
    device.queue.writeTexture({texture:tex,mipLevel:level},bytes,{bytesPerRow:size*4,rowsPerImage:size},[size,size,layers])
    if(level+1===count)break
    // Each even-sized layer ends on a complete pair of rows.
    const dst=new Uint8Array(size*size*layers)
    for(let y=0;y<size*layers/2;y++)for(let x=0;x<size/2;x++)for(let c=0;c<4;c++){
      const i=(y*size+x)*8+c,j=i+size*4
      dst[(y*size/2+x)*4+c]=(bytes[i]+bytes[i+4]+bytes[j]+bytes[j+4]+2)>>2
    }
    size/=2;bytes=dst
  }
  return tex
}
