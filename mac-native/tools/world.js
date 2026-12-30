import * as T from 'three'
import {cityArchive} from '../../src/core/cityArchive.js'
import {streetDirectory} from '../../src/core/streetDirectory.js'
import {setBarkSheet} from '../../src/landscape/v2/treeMaterials.js'
import {reserveTerrain} from '../../src/landscape/terrain.js'
import {navigation} from './navigation.js'
import {streetGround} from './ground.js'
import {interiors} from './interiors.js'
import {packer} from './pack.js'
import {surfaces} from './surfaces.js'
import {prepareMinerals} from '../../src/lighting/grain.js'
import {actors} from './actors.js'
import {people} from './people.js'
import {motors} from './motors.js'
import {driveNetwork} from './driveNetwork.js'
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
await reserveTerrain(0,0,true)
const ground=await navigation(write)
await streetGround(write)
await write('interiors.json', JSON.stringify(interiors()))
const activity=actors()
await motors(activity,write)
await people(write)
await vehicles(activity,ground,write)
await airship(activity,write)
await rail(activity,write)
await wildlife(activity,ground.herd,write)
await canal(activity,write)
await activity.finish(write)
await lighting(write)
await write('vapour.bin',cloudNoise().image.data)
await overview(write)
await sound(write)
await map(write,ground.plots.footways)
await write('drive.bin',driveNetwork())
await cellar(write,ground)
const {image}=await prepareMinerals(true)
await write('materials.bin',image.data)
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
  const tiles=Array.from(streetDirectory(...await Promise.all(
    ['tiles.bin','packets.bin'].map(source.payload))))
  const libraries=[...new Set(tiles.flatMap(tile=>tile.libraries??[]))]
  await library('shared')
  for(let i=0;i<libraries.length;i+=8)
    await Promise.all(libraries.slice(i,i+8).map(id=>library('shapes-'+id)))
  console.log(tiles.length,'streets,',shared.shapes.length,'shared shapes')

  const pack=await packer(write)
  await pack.library(shared.shapes)
  await surfaces(pack)

  async function street(tile){
    const group=new T.Group()
    await decode(packet(tile.packet),{group,shared,herds:false})
    group.updateMatrixWorld(true)
    return group
  }
  // Overlap the browser's decoder with packing, keeping the web directory's
  // order even when a small packet arrives before the previous large one.
  for(let i=0;i<tiles.length;i+=8){
    const groups=await Promise.all(tiles.slice(i,i+8).map(street))
    for(const [offset,group] of groups.entries())await pack.tile(group,tiles[i+offset])
    if(i%1000===0)console.log('Packing street',i+1,'of',tiles.length)
  }
  await pack.finish()
}
