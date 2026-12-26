// A checkpoint records the run crossing each 256-pixel boundary and
// its literal cursor. Addresses are in original, unscaled survey pixels.
export function groundRuns(sheet,view){
  const runs=view(sheet.runs),codes=view(sheet.codes),values=view(sheet.pixels)
  const growth=sheet.growth&&view(sheet.growth)
  const directory=new Uint32Array(Math.ceil(sheet.length/256)*3)
  let start=0,literal=65535,next=0
  for(let i=0;i<runs.length;i++){
    const end=start+runs[i]
    if(end>next){
      const k=(next>>>8)*3
      directory[k]=i
      directory[k+1]=start
      directory[k+2]=literal
      next+=256
    }
    if(codes[i]===65535)literal++
    start=end
  }
  function at(pixel){
    const k=(pixel>>>8)*3
    let i=directory[k],pos=directory[k+1],id=directory[k+2]
    while(pos+runs[i]<=pixel){
      pos+=runs[i]
      if(codes[i++]===65535)id++
    }
    return codes[i]===65535?id:codes[i]
  }
  function copy(pixels,offset,from,count,heights){
    const k=(from>>>8)*3
    let i=directory[k],pos=directory[k+1],id=directory[k+2]
    const limit=from+count
    while(pos<limit){
      const end=pos+runs[i],code=codes[i++]
      const index=code===65535?id++:code
      if(end>from){
        const value=values[index]
        const stop=offset+Math.min(limit,end)-from
        if(stop-offset>8){
          pixels.fill(value,offset,stop)
          if(heights)heights.fill(growth[index],offset,stop)
          offset=stop
        }else while(offset<stop){
          if(heights)heights[offset]=growth[index]
          pixels[offset++]=value
        }
        from=end
      }
      pos=end
    }
  }
  return {copy,height:i=>growth[at(i)],mask:i=>values[at(i)]}
}
