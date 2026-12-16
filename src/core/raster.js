// A temporary service failure can be cached by the terrain preload.
// Make one fresh request before offering a manual retry.
export async function fetchRaster(url){
  let response=await fetch(url)
  if(response.status===503){
    await new Promise(resolve=>setTimeout(resolve,1000))
    response=await fetch(url,{cache:'reload'})
  }
  if(!response.ok){
    const error=new Error('Cannot load survey data (HTTP '+response.status+')')
    error.status=response.status
    throw error
  }
  return response
}

// Decode directly from compressed bytes so the browser's image cache
// doesn't retain a full-resolution copy of each reduced survey sheet.
export async function raster(url,limit,width=1,height=1){
  const response=await fetchRaster(url)
  const blob=await response.blob()
  if(!limit)return createImageBitmap(blob)
  const scale=limit/Math.max(width,height)
  return createImageBitmap(blob,{
    resizeWidth:Math.round(width*scale),
    resizeHeight:Math.round(height*scale),
    resizeQuality:'high'
  })
}
