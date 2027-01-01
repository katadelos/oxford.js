import '../../tools/sim-preload.js'
import {cityArchive} from '../../src/core/cityArchive.js'
import {streetDirectory} from '../../src/core/streetDirectory.js'
import {setBarkSheet} from '../../src/landscape/v2/treeMaterials.js'
import {navigation} from './navigation.js'
import {packer,streetDraws} from './pack.js'
import {surfaces} from './surfaces.js'
import {prepareMinerals} from '../../src/lighting/grain.js'
import {clockParts} from '../../src/activity/carfaxMovement.js'
import {actors} from './actors.js'
import {people} from './people.js'
import {motors} from './motors.js'
import {vehicles} from './vehicles.js'
import {airship} from './airship.js'
import {sound} from './sound.js'
import {map} from './map.js'
import {rail} from './rail.js'
import {canal} from './canal.js'
import {cellar} from './cellar.js'
import {wildlife} from './wildlife.js'
import {cloudNoise} from '../../src/lighting/sky.js'
import {lighting} from './lighting.js'
import {cover,overview} from './cover.js'
import {texturePages,slices} from './textures.js'

// Buffer the small district packets without keeping the city in memory.
// Blobs snapshot their inputs so the packer can reuse its work arrays.
const pending=new Map()
async function flush(name){
  const part=pending.get(name)
  pending.delete(name)
  const response=await fetch('/save/'+name,{method:'POST',body:new Blob(part.chunks)})
  if(!response.ok)throw Error('Could not write '+name)
}
async function write(name,data){
  if(!pending.has(name))pending.set(name,{size:0,chunks:[]})
  const part=pending.get(name),chunk=new Blob([data])
  part.size+=chunk.size
  part.chunks.push(chunk)
  if(part.size>=4*1024*1024)await flush(name)
}

const source=document.getElementById('terrain')
const {asset,packet}=source
const ground=await navigation(write)
const activity=actors()
for(const part of clockParts()){
  part.position.set(0,0,0)
  activity.pose(part.name,part)
}
await motors(activity,write)
await people(write)
await vehicles(activity,ground,write)
airship(activity)
await rail(activity,write)
await wildlife(activity,ground.herd)
await canal(activity,write)
await activity.finish(write)
await lighting(write)
await write('vapour.bin',cloudNoise().image.data)
await overview(write)
await sound(write)
await map(write,ground.plots.footways)
await cellar(write,ground)
const {image}=await prepareMinerals(true)
await texturePages(write,'materials.bin',slices(image.data,image.width*image.height*4))
if(!source.activityOnly){
  await cover(write)
  await exportStreets()
}
for(const name of pending.keys())await flush(name)

async function exportStreets(){
  const bark=await fetch('/assets/plants/bark.jpg')
  setBarkSheet(await createImageBitmap(await bark.blob()))
  const shared={shapes:[],paints:[],textures:[]}
  async function decode(url,options){
    for(const task of cityArchive(url)(options))if(task)await task
  }
  async function library(name){
    await decode(asset(name+'.bin').href,{resources:shared})
  }
  const tiles=Array.from(streetDirectory(source.streets))
  const libraries=[...new Set(tiles.flatMap(tile=>tile.libraries??[]))]
  await library('shared')
  for(let i=0;i<libraries.length;i+=8)
    await Promise.all(libraries.slice(i,i+8).map(id=>library('shapes-'+id)))
  console.log(tiles.length,'streets,',shared.shapes.length,'shared shapes')

  const pack=await packer(write)
  await pack.library(shared.shapes)
  await surfaces(pack)

  async function street(tile){
    const draws=streetDraws()
    await decode(packet(tile.packet),{draws,shared})
    return draws.rows
  }
  // Overlap the browser's decoder with packing, keeping the world's
  // order even when a small packet arrives before the previous large one.
  for(let i=0;i<tiles.length;i+=8){
    const batches=await Promise.all(tiles.slice(i,i+8).map(street))
    for(const [offset,rows] of batches.entries())await pack.tile(rows,tiles[i+offset])
    if(i%1000===0)console.log('Packing street',i+1,'of',tiles.length)
  }
  await pack.finish(async()=>{
    if(pending.has('streets.bin'))await flush('streets.bin')
    const response=await fetch('/streets.offsets')
    if(!response.ok)throw Error('Could not resolve street page addresses')
    return response.json()
  })
}
