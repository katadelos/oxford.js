// Bake closed-window elevations and premultiplied furnishings. WebGL
// draws the same artwork in array layers. The last 512 × 128 strip
// is reserved for the atmosphere, at its original resolution.
const fs=require('node:fs')
const path=require('node:path')
const {gzipSync}=require('node:zlib')

module.exports=function bake(site){
  const {roomArt,roomWidth:width,roomHeight:height}=require('../../src/lighting/roomArt.js')
  const bytes=Buffer.alloc(width*height*4)
  roomArt(bytes,width)
  // Height-integrated atmosphere. Each axis is a ray
  // endpoint in metres, with extra resolution in the lowest 100 metres.
  // R is the molecular column, G aerosols and B near-ground mist.
  const columns=448,size=128
  const start=4*((height-size)*width+width-512)
  for(let j=0;j<size;j++)for(let i=0;i<columns;i++){
    const a=2500*(i/(columns-1))**2,b=2500*(j/(size-1))**2
    const k=start+4*(j*width+i)
    for(const [l,h] of [8000,360,38].entries()){
      const depth=a===b?Math.exp(-a/h):h*(Math.exp(-a/h)-Math.exp(-b/h))/(b-a)
      bytes[k+l]=Math.round(255*depth)
    }
    bytes[k+3]=255
  }
  // The clear atmosphere uses the rightmost 64 columns. Sky and
  // geometry sample the same transfer at the horizon.
  const air=require('../../src/lighting/airData.js').default
  for(let y=0;y<32;y++){
    bytes.set(air.subarray(y*256,(y+1)*256),start+4*(y*width+columns))
  }
  const levels=[bytes]
  for(let w=width,h=height;w>width/16;w/=2,h/=2){
    const src=levels.at(-1),dst=Buffer.alloc(src.length/4)
    for(let y=0;y<h/2;y++)for(let x=0;x<w/2;x++){
      const j=4*(y*w/2+x),k=8*(y*w+x)
      for(let c=0;c<4;c++){
        const n=k+c
        dst[j+c]=(src[n]+src[n+4]+src[n+4*w]+src[n+4*w+4]+2)>>2
      }
    }
    levels.push(dst)
  }
  fs.writeFileSync(path.join(site,'rooms.bin'),gzipSync(Buffer.concat(levels)))
}
