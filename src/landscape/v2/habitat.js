import * as botanic from '../../data/botanicHabitat.js'
import * as crawley from '../../data/crawleyHabitat.js'
import {nearestBank} from '../../water/valley.js'
import {compete} from './stand.js'
import {canopyAt} from './woodlandLight.js'
import {vergeAt} from './landUse.js'
import {nearRegion,siteSoil,surveyStand} from './groundRegion.js'
export {canopyAt}
export {nearbyTrees} from './groundRegion.js'

// 64 m survey pages. A garden can spend more cells on the same area
// than a valley, without either set of offsets entering global space.
const regions=[
  {id:'botanic',bounds:botanic.bounds,file:'botanic.bin'},
  {id:'windrush',bounds:crawley.bounds,file:'crawley.bin'}
]
function install(region,{step,uses,stems,pages}){
  const {bounds}=region
  region.step=step
  region.side=64/step
  region.columns=Math.ceil((bounds[2]-bounds[0])/64)
  region.uses=uses
  region.cache=new Map()
  region.trees=stems.map(([a,b,height,species,seed,light])=>({a,b,height,species,seed,light}))
  surveyStand(region.trees,compete(region.trees))
  region.pages=pages
}
if(!import.meta.prebuilt){
  install(regions[0],botanic)
  install(regions[1],crawley)
}

async function load(region){
  const raw=await document.getElementById('terrain').payload(region.file)
  const view=new DataView(raw.buffer,raw.byteOffset,raw.byteLength)
  const [w,n,e,s]=region.bounds
  const count=Math.ceil((e-w)/64)*Math.ceil((s-n)/64)
  const header=(count+1)*4,first=view.getUint32(0,true)
  if(first<=header||view.getUint32(count*4,true)!==raw.length)throw Error('Incomplete habitat '+region.id)
  const info=JSON.parse(new TextDecoder().decode(raw.subarray(header,first)))
  const pages=Array.from({length:count},(_,i)=>{
    const start=view.getUint32(4*i,true),end=view.getUint32(4*i+4,true)
    if(end<=start||end>raw.length||(end-start)%5)throw Error('Invalid habitat offsets')
    return raw.subarray(start,end)
  })
  install(region,{...info,pages})
}

// Reserve the actual destination before admitting a jump. On the way
// in, start well outside the crop and grass rings. Unloaded cells stay bare
// until surveyStand invalidates the vegetation already under the eye.
export function streamHabitat(a,b,reserve){
  const region=habitatRegion(a,b,260)
  if(!region||region.pages)return
  if(!region.pending){
    if(!reserve&&region.retry>performance.now())return
    region.pending=load(region)
    region.pending.catch(error=>{
      region.pending=null
      region.retry=performance.now()+2500
      if(!reserve)console.warn('Habitat unavailable',error)
    })
  }
  if(reserve)return region.pending
}

export function habitatRegion(a,b,r=0){
  for(const region of regions){
    const [west,north,east,south]=region.bounds
    if(a>=west-r&&a<east+r&&b>=north-r&&b<south+r)return region
  }
}
export const inReach=(a,b,r=0)=>!!habitatRegion(a,b,r)
export const plantings=id=>regions.find(region=>region.id===id).trees

function unpack({pages,side,cache},key){
  const page=new Uint32Array(side*side),raw=import.meta.prebuilt?pages[key]:Uint8Array.from(atob(pages[key]),c=>c.charCodeAt(0))
  let j=0
  for(let i=0;i<raw.length;i+=5){
    const end=j+raw[i]
    const word=raw[i+1]|raw[i+2]<<8|raw[i+3]<<16|raw[i+4]<<24
    page.fill(word,j,end)
    j=end
  }
  if(j!==page.length)throw Error('Invalid habitat page '+key)
  cache.set(key,page)
  return page
}

function soilPage(region,a,b){
  const {bounds,step,side,columns,cache,uses}=region
  const x=Math.floor((a-bounds[0])/step),z=Math.floor((b-bounds[1])/step)
  const key=Math.floor(z/side)*columns+Math.floor(x/side)
  const page=cache.get(key)??unpack(region,key)
  const v=page[(z%side)*side+x%side],edge=v>>>13&3
  const moisture=(v>>>4&7)/7,organic=(v>>>20&7)/7
  // Relative affinity for acid humus on damp organic soils. No pH survey.
  const acidity=.16+.49*organic+.23*moisture
  return {use:uses[v&15],moisture,
    water:edge===1,margin:edge===2,wear:(v>>>15&3)/3,
    drainage:(v>>>17&7)/7,organic,fertility:(v>>>23&7)/7,
    compaction:(v>>>26&7)/7,exposure:(v>>>29)/7,acidity}
}

const unit=t=>Math.max(0,Math.min(1,t))

// inReach is reserved for the two surveyed planting exclusions. Regional
// facts are queried only for local growth, never as a district mask.
export function nearHabitat(a,b,r=0){
  return inReach(a,b,r)||nearRegion(a,b,r)||!!nearestBank(a,b)
}
export function habitat(a,b,height,terrain){
  const region=habitatRegion(a,b),edge=vergeAt(a,b)
  if(region&&!region.pages)return
  const bank=region?undefined:nearestBank(a,b)
  const distance=Math.min(edge.ditch,bank?.distance??6)
  const site=region?soilPage(region,a,b):siteSoil(a,b,height??bank?.y??0,distance,terrain)
  canopyAt(a,b,site)
  const {walk,ditch,bottom,wall,brush,hedge}=edge
  site.walk=walk
  site.brush=brush
  site.hedge=hedge
  site.bottom=bottom
  site.wall=wall
  site.raised=edge.raised
  site.managed=edge.managed
  site.ditch=ditch
  const shelter=unit(1-Math.max(0,Math.min(bottom,wall))/2.1)
  const wear=unit(1-walk/1.15)
  if(region){
    if(edge.bed)site.use='bed'
    if(site.use==='outside'&&hedge)site.use='rough'
    site.wear=Math.max(site.wear,wear)
    site.margin||=ditch<1.75
    site.moisture=Math.max(site.moisture,.89*unit(1-ditch/4))
  }else{
    // Taunt POX0091306 (1900): grazing right down to the Windrush.
    // Open flood grass and drainage cuts need different plant communities.
    site.water=distance<0
    site.margin=distance<2.4
    site.use=edge.lawn?'lawn':ditch<1.75?'marsh':site.species==='orchard'?'orchard':
      site.shade>.27&&site.overhead>.13?'wood':hedge||site.shade>.09||site.mulch>.06?'rough':'pasture'
    site.wear=wear
    site.compaction=unit(.17+.73*wear-.1*site.mulch)
    site.drainage=unit(site.drainage-.23*site.compaction)
    site.organic=unit(site.organic+.39*site.mulch+.13*shelter-.16*site.compaction)
    site.fertility=unit(site.fertility+.24*site.organic-.23*site.compaction)
    site.moisture=unit(site.moisture+.14*site.shade+.055*shelter)
    site.acidity=unit(site.acidity+.17*site.mulch)
    site.exposure*=1-.72*site.shade
    site.exposure*=1-.61*shelter
  }
  return site
}
