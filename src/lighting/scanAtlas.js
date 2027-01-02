import {repeats} from './surfaceCuts.js'

// The sheet catalogue and both shader families share one layer order.
// Keep the source artwork and the compiler's half-scale cut in lockstep.
const names=Object.keys(repeats)
export const scanCount=names.length
export const scanLayers=scanCount+Math.ceil(scanCount/4)

export function* scanSheets(bytes){
  let at=4+new DataView(bytes.buffer,bytes.byteOffset).getUint32(0,true)
  const directory=JSON.parse(new TextDecoder().decode(bytes.subarray(4,at))).scans
  for(const name of names){
    const end=at+directory[name].bytes
    yield bytes.subarray(at,end)
    at=end
  }
}

// Four grey panels (value, height, dH/du, dH/dv) over four half-width
// ones (RGB residuals, roughness). All channels are sampled linearly.
// Each group of four large layers shares one residual sheet.
export function packScan(pixels,residual,data,n,index){
  const stride=n*n*4,half=n/2,row=4*n
  for(let y=0;y<n;y++){
    let src=y*2*row,dst=y*row
    for(let x=0;x<n;x++,dst+=4,src+=4){
      pixels[dst]=data[src]
      pixels[dst+1]=data[src+row]
      pixels[dst+2]=data[src+2*stride]
      pixels[dst+3]=data[src+2*stride+row]
    }
  }
  // Four independently wrapped swatches share one array layer. Each
  // has its own border. Fade out before mip filtering can cross it.
  const base=(index&1)*row/2+((index>>1)&1)*stride/2
  for(let y=0;y<half;y++){
    let src=4*stride+y*2*row,dst=base+y*row
    for(let x=0;x<half;x++,dst+=4,src+=4){
      residual[dst]=data[src]
      residual[dst+1]=data[src+row/2]
      residual[dst+2]=data[src+row]
      residual[dst+3]=data[src+row*1.5]
    }
  }
}
