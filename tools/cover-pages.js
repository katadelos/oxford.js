import {directoryRows,columns,offsetX,offsetZ} from '../src/landscape/coverGrid.js'
// Keep the issued 128 m survey pages and their four-pixel gutters intact.
// A transfer groups at most eight by eight neighbours. Its local ordering
// follows the ground, independent of the order in which plots were drawn.
export function* coverPages({data,heights,side,stack,depth},pack,regional,header,atlas){
  const area=side*side,base=stack*area,grid=new Uint16Array(data.buffer,0,columns*directoryRows)
  const colour=new Uint32Array(data.buffer),buckets=new Map()
  const small=side/4,overview=new Uint32Array(depth*stack*small*small)
  const tags=new Uint8Array(overview.length)
  for(let i=0;i<grid.length;i++){
    const layer=grid[i]
    if(!layer)continue
    const x=Math.floor((i%columns-offsetX)/8),z=Math.floor((Math.floor(i/columns)-offsetZ)/8)
    const key=x+65536*z
    if(!buckets.has(key))buckets.set(key,[])
    buckets.get(key).push(layer)
    // Filter premultiplied channels. Give the centre sample ownership
    // of the seasonal tag. A blend must never invent a different crop.
    let dest=layer*small*small
    for(let j=0;j<side;j+=4)for(let k=0;k<side;k+=4){
      const start=layer*area+j*side+k
      let r=8,g=8,b=8,a=8
      for(let row=0;row<4;row++)for(let col=0;col<4;col++){
        const value=colour[start+row*side+col]
        r+=value&255;g+=value>>>8&255;b+=value>>>16&255;a+=value>>>24
      }
      overview[dest]=r>>>4|(g>>>4)<<8|(b>>>4)<<16|(a>>>4)<<24
      tags[dest++]=heights[start+side*2+2]
    }
  }
  const directory=[]
  for(const [key,layers] of buckets){
    const pixels=new Uint32Array(area*layers.length),growth=new Uint8Array(pixels.length)
    layers.forEach((id,i)=>{
      pixels.set(colour.subarray(id*area,(id+1)*area),i*area)
      growth.set(heights.subarray(id*area,(id+1)*area),i*area)
    })
    const name=(regional?'west-cover-':'cover-')+key
    directory.push([key,layers])
    yield {name,cover:pack(pixels,growth)}
  }
  // Only WebGL uses the distant colour pyramid. Keep the cover prefix
  // so a cached ground pass restores this packet with the local sheets.
  yield {name:(regional?'west-cover-':'cover-')+'overview',cover:atlas(overview,tags)}
  return {side,stack,depth,directory,
    data:header(colour.subarray(0,base),heights.subarray(0,base),base)}
}
