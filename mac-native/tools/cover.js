import {rasterPath} from '../../src/engine/profile.js'
import {groundRuns,atlasView} from '../../src/landscape/groundRuns.js'
import {columns,directoryRows,offsetX,offsetZ,coverStack,overviewBands} from '../../src/landscape/coverGrid.js'
import {landCover,restoreEnclosures} from '../../src/landscape/v2/fieldMap.js'
import {across,down,base,palette,townBase,townSide,laneBase,west,north,pitch} from '../../src/landscape/v2/fieldSurface.js'
import {workedParcels} from '../../src/landscape/v2/husbandry.js'
import {grid,C,S} from '../../src/survey/southRoads.js'

// The first atlas record is the ground directory. The street plates and
// light surveys which follow it are independent of the painted parcels.
async function page(name){
  const source=document.getElementById('terrain')
  const bytes=await source.payload(rasterPath(name+'.bin'))
  const [length,size]=new Uint32Array(bytes.buffer,bytes.byteOffset,2)
  const data=bytes.subarray(8+length,8+length+size)
  const record=JSON.parse(new TextDecoder().decode(data))
  const arrays={Uint8Array,Uint16Array,Uint32Array,Float32Array}
  const view=([type,offset,count])=>new arrays[type](bytes.buffer,bytes.byteOffset+8+offset,count)
  return {...record,view}
}

// Four pages across and sixteen down. The quarter-resolution atlas keeps
// a one-texel filtered gutter and its own predictors for literal colours.
export async function overview(write){
  const {ground,view}=await page('atlas')
  const {side,data,overview}=ground.plants
  const directory=new Uint16Array(columns*directoryRows)
  groundRuns(data,atlasView(view,data)).copy(new Uint32Array(directory.buffer),0,0,directory.length/2)
  const band=side*side*coverStack/overviewBands
  const pixels=new Uint32Array(band*overview.length)
  for(let i=0;i<overview.length;i+=8){
    await Promise.all(overview.slice(i,i+8).map(async (_,j)=>{
      const {cover,view}=await page('cover-overview-'+(i+j))
      if(cover.length!==band)throw Error('Wrong overview extent '+(i+j))
      groundRuns(cover,atlasView(view,cover)).copy(pixels,(i+j)*band,0,band)
    }))
  }
  await write('overview.bin',new Blob([directory,pixels]))
}

// Store each 128 m page independently, preserving its four-pixel gutter.
// The device only expands the new row or column as the camera moves.
export async function cover(write){
  const {ground,view}=await page('atlas')
  const {side,data,directory}=ground.plants
  const area=side*side
  const header=new Uint32Array([columns,directoryRows,offsetX,offsetZ,side])
  const index=new Uint32Array(2*columns*directoryRows)
  const layers=new Uint16Array(columns*directoryRows)
  groundRuns(data,atlasView(view,data)).copy(new Uint32Array(layers.buffer),0,0,layers.length/2)
  const lookup=new Map()
  for(let i=0;i<layers.length;i++)if(layers[i])lookup.set(layers[i],i)

  const parts=[header,index]
  let offset=header.byteLength+index.byteLength
  for(let first=0;first<directory.length;first+=6){
    const groups=await Promise.all(directory.slice(first,first+6).map(async ([key,ids])=>{
      const {cover,view}=await page('cover-'+key)
      if(cover.length!==ids.length*area)throw Error('Wrong cover extent '+key)
      // Archive colours are the web viewer's day 180 palette.
      const runs=groundRuns(cover,view)
      const pixels=new Uint32Array(area)
      return Promise.all(ids.map(async (id,i)=>{
        runs.copy(pixels,0,i*area,area)
        if(!pixels.some(Boolean))return
        const raw=new Blob([pixels]).stream().pipeThrough(new CompressionStream('deflate-raw'))
        return [lookup.get(id),await new Response(raw).arrayBuffer()]
      }))
    }))
    for(const group of groups)for(const part of group)if(part){
      const [key,chunk]=part
      if(key===undefined)throw Error('Missing ground page')
      index[key*2]=offset
      index[key*2+1]=chunk.byteLength
      offset+=chunk.byteLength
      parts.push(chunk)
    }
  }
  await write('cover.bin',new Blob(parts))

  // Use the touch viewer's field tiles, town mask and crop palette, with
  // the same worked plots overlaid. Street surfaces are meshes on tvOS.
  restoreEnclosures(view(ground.enclosures))
  workedParcels.splice(0,workedParcels.length,...ground.worked)
  const fields=landCover(()=>{})
  await fields.ready
  if(!fields.image?.data)throw Error('Missing field survey')
  await write('fields.bin',new Float32Array([...grid(0,0),C,S,west,north,pitch,0]))
  await write('fields.bin',new Uint32Array([across,down,base,palette,townBase,townSide,laneBase,0]))
  await write('fields.bin',fields.image.data.subarray(0,laneBase*4))
  console.log('Cover:',parts.length-2,'survey pages at',side,'texels')
}
