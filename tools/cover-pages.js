import {directoryRows,columns,offsetX,offsetZ,overviewPages} from '../src/landscape/coverGrid.js'

// Split on whole overview bands. Keep neighbours close in both dimensions
// even along a narrow river. The first slots hold the directory and thatch.
function arrange(pages,stack){
  const bounds=[]
  function split(items,start){
    let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
    for(const {x,z} of items){
      left=Math.min(left,x);right=Math.max(right,x+1)
      top=Math.min(top,z);bottom=Math.max(bottom,z+1)
    }
    const first=Math.floor(start/overviewPages),end=Math.ceil((start+items.length)/overviewPages)
    if(end-first<=1){
      bounds.push([left,top,right,bottom])
      for(const page of items)page.id=start++
      return
    }
    const cut=Math.floor((first+end)/2)*overviewPages
    items.sort(right-left>=bottom-top?(a,b)=>a.x-b.x||a.z-b.z:(a,b)=>a.z-b.z||a.x-b.x)
    split(items.slice(0,cut-start),start)
    split(items.slice(cut-start),cut)
  }
  if(pages.length)split(pages,stack)
  return bounds
}

// Keep the issued 128 m survey pages and their four-pixel gutters intact.
// A transfer groups at most eight by eight neighbours. Its local ordering
// follows the ground, independent of the order in which plots were drawn.
export function* coverPages({data,heights,side,stack},pack,regional,header,atlas){
  const area=side*side,base=stack*area,grid=new Uint16Array(data.buffer,0,columns*directoryRows)
  const colour=new Uint32Array(data.buffer),buckets=new Map()
  const pages=[]
  for(let i=0;i<grid.length;i++){
    if(!grid[i])continue
    const x=i%columns-offsetX,z=Math.floor(i/columns)-offsetZ
    const key=Math.floor(x/8)+65536*Math.floor(z/8)
    if(!buckets.has(key))buckets.set(key,[])
    const page={x,z,index:i,layer:grid[i]}
    buckets.get(key).push(page)
    pages.push(page)
  }
  const overview=arrange(pages,stack)
  const directory=[]
  for(const [key,items] of buckets){
    const pixels=new Uint32Array(area*items.length),growth=new Uint8Array(pixels.length)
    items.forEach(({id,layer,index},i)=>{
      grid[index]=id
      pixels.set(colour.subarray(layer*area,(layer+1)*area),i*area)
      growth.set(heights.subarray(layer*area,(layer+1)*area),i*area)
    })
    const name=(regional?'west-cover-':'cover-')+key
    directory.push([key,items.map(p=>p.id)])
    yield {name,cover:pack(pixels,growth)}
  }
  // Texture order lets a late band land in two uploads without
  // disturbing any surrounding field or rebuilding the mip chains.
  const small=side/4,size=overviewPages*small*small
  const pixels=new Uint32Array(size),tags=new Uint8Array(size)
  pages.sort((a,b)=>a.id-b.id)
  let next=0
  for(let slot=0;slot<overview.length;slot++){
    pixels.fill(0);tags.fill(0)
    while(next<pages.length&&pages[next].id<(slot+1)*overviewPages){
      const {layer,id}=pages[next++],cell=id%overviewPages
      // Filter premultiplied channels. Give the centre sample ownership
      // of the seasonal tag. A blend must never invent a different crop.
      const offset=(cell>>2)*side*small+(cell&3)*small
      for(let j=0;j<side;j+=4)for(let k=0;k<side;k+=4){
        const start=layer*area+j*side+k
        let r=8,g=8,b=8,a=8
        for(let row=0;row<4;row++)for(let col=0;col<4;col++){
          const value=colour[start+row*side+col]
          r+=value&255;g+=value>>>8&255;b+=value>>>16&255;a+=value>>>24
        }
        const dest=offset+(j>>2)*side+(k>>2)
        pixels[dest]=r>>>4|(g>>>4)<<8|(b>>>4)<<16|(a>>>4)<<24
        tags[dest]=heights[start+side*2+2]
      }
    }
    yield {name:(regional?'west-cover-':'cover-')+'overview-'+slot,cover:atlas(pixels,tags)}
  }
  return {side,stack,directory,overview,
    data:header(colour.subarray(0,base),heights.subarray(0,base),base)}
}
