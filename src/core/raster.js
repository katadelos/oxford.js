// Decode directly from compressed bytes so the browser's image cache
// doesn't retain a full-resolution copy of each reduced survey sheet.
export async function raster(url,limit,width=1,height=1){
  const response=await fetch(url)
  if(!response.ok)throw new Error('Cannot load survey image')
  const blob=await response.blob()
  if(!limit)return createImageBitmap(blob)
  const scale=limit/Math.max(width,height)
  return createImageBitmap(blob,{
    resizeWidth:Math.round(width*scale),
    resizeHeight:Math.round(height*scale),
    resizeQuality:'high'
  })
}
