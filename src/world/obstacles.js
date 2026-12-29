import {rectangleAt,spatialIndex,streetIndex} from '../core/spatial.js'

// Fully resident surveys can have thousands of pages. Narrow the query
// to the containing cell while retaining the original overlap priority.
export function residentObstacles(blocks,rows,pages=spatialIndex(128)){
  blocks.survey=rows
  if(!rows?.length)return
  for(const page of rows)pages.add(page,page.west,page.north,page.east,page.south)
  blocks.pages=pages
}

// Keep the western survey first even when visited later. Its bounds
// span the valley, so expand fine cells only where we travel.
export function addObstacles(blocks,page,first){
  const rows=blocks.survey??=[]
  if(first)rows.unshift(page)
  else rows.push(page)
  if(first||!blocks.pages)residentObstacles(blocks,rows,streetIndex(64))
  else blocks.pages.add(page,page.west,page.north,page.east,page.south)
}

// Survey-space solids have one index per physical collection. Independent
// mesh writers for adjacent districts can append to the same collection.
const indexes=new WeakMap()
export function clearance(blocks){
  const read=indexes.get(blocks)
  if(read)return read
  const walls=spatialIndex(12)
  let indexed=0
  function free(x,z){
    const pages=blocks.pages?blocks.pages.at(x,z):blocks.survey
    if(pages&&rectangleAt(pages,x,z))return false
    // Some districts append the bridge obstacles after building the streets.
    while(indexed<blocks.length){
      const block=blocks[indexed++]
      const [a,b,w,d,c=1,t=0]=block
      const u=Math.abs(c*w)+Math.abs(t*d),v=Math.abs(t*w)+Math.abs(c*d)
      walls.add(block,a-u,b-v,a+u,b+v)
    }
    const nearby=walls.at(x,z)
    if(nearby)for(let i=0;i<nearby.length;i++){
      const block=nearby[i],dx=x-block[0],dz=z-block[1]
      const c=block[4]??1,t=block[5]??0
      if(Math.abs(dx*c-dz*t)<block[2]&&Math.abs(dx*t+dz*c)<block[3])return false
    }
    return true
  }
  indexes.set(blocks,free)
  return free
}

export const siteBlocks=[],yardBlocks=[],southBlocks=[]
export const freeYards=clearance(yardBlocks),clearSites=clearance(siteBlocks)
