// Bake closed-window elevations and premultiplied furnishings. WebGL
// draws the same artwork in array layers. The last 512 × 128 strip
// is reserved for the atmosphere, at its original resolution.
const fs=require('node:fs')
const path=require('node:path')
const {gzipSync}=require('node:zlib')

module.exports=function bake(site){
  const {roomArt,roomWidth:width,roomHeight:height}=require('../../lighting/roomArt.js')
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
  const air=require('../../lighting/airData.js').default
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
  fs.writeFileSync(path.join(site,'rooms.bin'),gzipSync(roomAtlas(levels,width,height)))
}

// Most plaster, woodwork and transparent space repeats exactly. Index
// all five levels in the top 384 rows. Each 8 × 8 block brings its next
// row and column so a hardware bilinear footprint never splits at a seam.
function roomAtlas(levels,width,height){
  const across=64,pitch=9,side=across*pitch,rows=height/8
  const directory=Buffer.alloc(side*rows*4),unique=new Map(),tiles=[]
  const block=Buffer.alloc(pitch*pitch*4)
  for(const [level,src] of levels.entries()){
    const w=width>>level,h=height>>level,step=256>>level
    const column=(width-w)/4
    for(let y=0;y<h;y+=8)for(let x=0;x<w;x+=8){
      // The bottom right hand strip is sampled separately by the sky.
      if(y>=h-(128>>level)&&x>=w-(512>>level))continue
      const length=(x+8)%step?9:8,lines=(y+8)%step?9:8
      block.fill(0)
      for(let j=0;j<lines;j++){
        const a=((y+j)*w+x)*4
        src.copy(block,4*j*pitch,a,a+length*4)
      }
      const key=block.toString('latin1')
      let id=unique.get(key)
      if(id===undefined){
        id=tiles.length
        unique.set(key,id)
        tiles.push(Buffer.from(block))
      }
      const p=4*((y/8)*side+column+x/8)
      directory[p]=id%across
      directory.writeUInt16LE(Math.floor(id/across),p+1)
    }
  }
  const lines=rows+Math.ceil(tiles.length/across)*pitch+128
  const bytes=Buffer.alloc(8+side*lines*4)
  bytes.writeUInt32LE(side,0)
  bytes.writeUInt32LE(lines,4)
  directory.copy(bytes,8)
  for(const [i,tile] of tiles.entries()){
    const x=i%across*pitch,y=rows+Math.floor(i/across)*pitch
    for(let j=0;j<pitch;j++)
      tile.copy(bytes,8+4*((y+j)*side+x),j*pitch*4,(j+1)*pitch*4)
  }
  for(let y=0;y<128;y++){
    const a=4*((height-128+y)*width+width-512)
    levels[0].copy(bytes,8+4*((lines-128+y)*side+side-512),a,a+512*4)
  }
  return bytes
}
