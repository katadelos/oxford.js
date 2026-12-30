// Inspect compiled objects without constructing a Three.js scene. Bounds
// use the renderer's X/Z axes; callers choose a centre in survey metres.
import fs from 'node:fs'
import {world} from '../src/survey/southRoads.js'
import {openWorld} from './compiled-world.cjs'

const {at,radius,kind,limit,apple}=JSON.parse(process.argv[2])
const directory=apple?'dist/apple/World':'dist/world'
const root=new URL('../'+directory+'/',import.meta.url)
const [x,z]=at?world(...at):[]
const sizes=new Map()
function bytes(file){
  if(!sizes.has(file))sizes.set(file,fs.statSync(new URL(file,root)).size)
  return sizes.get(file)
}
const groups=new Map(),objects=new Set(),largest=[]
function include(group,name,file,tile){
  if(kind&&group!==kind)return
  if(at){
    if(!tile?.bounds)return
    const [l,t,r,b]=tile.bounds
    if(Math.hypot(Math.max(0,l-x,x-r),Math.max(0,t-z,z-b))>radius)return
  }
  const size=tile?.storedBytes??bytes(file)
  const key=tile?.offset===undefined?file:file+'@'+tile.offset
  if(!groups.has(group))groups.set(group,{kind:group,records:0,storedBytes:0})
  const summary=groups.get(group)
  summary.records++
  if(!objects.has(key)){
    summary.storedBytes+=size
    if(tile?.bytes!==undefined)summary.decodedBytes=(summary.decodedBytes??0)+tile.bytes
  }
  objects.add(key)
  largest.push({name,kind:group,file,offset:tile?.offset,storedBytes:size,
    owner:tile?.owner,boundsXZ:tile?.bounds,decodedBytes:tile?.bytes,libraries:tile?.libraries})
}
if(apple){
  // A single page may have multiple draw ranges at different distances.
  // Attribute the bytes once, independently of the number of ranges.
  const {pages,streets}=JSON.parse(fs.readFileSync(new URL('city.json',root)))
  const owners=new Map()
  for(const row of streets){
    const id=row[6],tag=row[7],entry=owners.get(id)
    if(!entry)owners.set(id,{kind:tag,bounds:row.slice(0,4)})
    else if(tag!==entry.kind)entry.kind='mixed'
  }
  for(const [id,[offset,storedBytes,bytes]] of pages.entries()){
    const owner=owners.get(id)
    include(owner?.kind??'shared','page/'+id,'streets.bin',{bounds:owner?.bounds,offset,storedBytes,bytes})
  }
  const files=fs.readFileSync(new URL('../mac-native/tools/world-files.txt',import.meta.url),'utf8')
  for(const file of files.trim().split(/\r?\n/))if(file!=='streets.bin')include(file.split('.')[0],file,file)
}else{
  const {files,streets}=openWorld()
  for(const [layer,tiles] of Object.entries(streets)){
    for(const [i,tile] of tiles.entries())include(tile.kind??layer,layer+'/'+i,'objects/'+tile.packet,tile)
  }
  for(const [name,file] of Object.entries(files)){
    const group=name==='skyline.bin'?'roofSurvey':name.split(/[./-]/)[0]
    include(group,name,file)
  }
  include('simulation','world.oxcity','world.oxcity')
  include('directory','manifest.json','manifest.json')
}
const bySize=(a,b)=>b.storedBytes-a.storedBytes
const layers=[...groups.values()].sort(bySize)
console.log(JSON.stringify({directory,at,radius:at?radius:undefined,
  objects:objects.size,storedBytes:layers.reduce((n,g)=>n+g.storedBytes,0),
  layers,largest:largest.sort(bySize).slice(0,limit)}))
