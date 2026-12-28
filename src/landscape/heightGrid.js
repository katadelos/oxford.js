import {extent} from '../data/heights.js'

const [west,north,step,n,rows]=extent

// Measure against the NE–SW diagonal of the actual terrain triangles.
// A cropped survey still uses the full sheet's origin for interpolation.
export function gridHeight(x,z,sampleHeight){
  const a=(x-west)/step,b=(z-north)/step
  const i=Math.min(n-2,Math.floor(a)),j=Math.min(rows-2,Math.floor(b))
  const u=a-i,v=b-j
  if(u+v<=1)return (1-u-v)*sampleHeight(i,j)+u*sampleHeight(i+1,j)+v*sampleHeight(i,j+1)
  return (u+v-1)*sampleHeight(i+1,j+1)+(1-v)*sampleHeight(i+1,j)+(1-u)*sampleHeight(i,j+1)
}

const clamp=(x,min,max)=>Math.max(min,Math.min(x,max))
export function rangeCells(center,radius){
  const start=clamp(Math.floor((center.x-radius-west)/step),0,n-1)
  const end=clamp(Math.ceil((center.x+radius-west)/step),0,n-1)
  const top=clamp(Math.floor((center.z-radius-north)/step),0,rows-1)
  const bottom=clamp(Math.ceil((center.z+radius-north)/step),0,rows-1)
  return [start,end,top,bottom]
}
