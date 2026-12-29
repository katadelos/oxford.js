import {restoreRows} from './pageColumns.js'

// A checkpoint records the run crossing each 256-pixel boundary and
// its literal cursor. Addresses are in original, unscaled survey pixels.
export function groundRuns(sheet,view,dress){
  let runs=view(sheet.runs),codes
  if(sheet.codePlanes){
    // The other columns receive fresh arrays. Detach these lengths too
    // so a resident page does not keep the entire transfer alive.
    runs=runs.slice()
    codes=restoreRows(view(sheet.codePlanes),1)
    view=atlasView(view,sheet)
  }else codes=view(sheet.codes)
  const values=view(sheet.pixels)
  const tags=sheet.growth&&view(sheet.growth)
  const growth=dress?dress(values,tags):tags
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

// Colour pages carry the four colour planes separately. Restore each
// compact palette once, before seasonal dressing or a context restore.
// Index 65535 is the first literal. Its predictor uses only this pixel.
export function atlasView(view,...sheets){
  const palettes=new Map()
  for(const sheet of sheets){
    const planes=view(sheet.pixels),n=planes.length/4
    const pixels=new Uint32Array(n)
    let r=0,g=0,b=0,a=0
    for(let i=0;i<n;i++){
      if(i<65535){
        r=(r+planes[i])&255
        g=(g+planes[n+i])&255
        b=(b+planes[2*n+i])&255
        a=(a+planes[3*n+i])&255
      }else{
        a=planes[3*n+i]
        g=(planes[n+i]+(a>>1))&255
        r=(planes[i]+g)&255
        b=(planes[2*n+i]+(g>>1))&255
      }
      pixels[i]=r|g<<8|b<<16|a<<24
    }
    palettes.set(sheet.pixels,pixels)
  }
  return ref=>palettes.get(ref)??view(ref)
}
