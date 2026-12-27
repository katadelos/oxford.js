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
  {id:'botanic',bounds:botanic.bounds,step:botanic.step,uses:botanic.uses,stems:botanic.stems},
  {id:'windrush',bounds:crawley.bounds,step:crawley.step,uses:crawley.uses,stems:crawley.stems}
]
if(import.meta.prebuilt){
  const raw=await document.getElementById('terrain').payload('habitat.bin')
  const view=new DataView(raw.buffer,raw.byteOffset,raw.byteLength)
  let i=0
  for(const region of regions){
    const [w,n,e,s]=region.bounds
    const count=Math.ceil((e-w)/64)*Math.ceil((s-n)/64)
    region.pages=Array.from({length:count},()=>{
      const start=view.getUint32(i,true)
      const end=view.getUint32(i+=4,true)
      if(end<=start||end>raw.length||(end-start)%5)throw Error('Invalid habitat offsets')
      return raw.subarray(start,end)
    })
  }
  if(view.getUint32(0,true)!==i+4||view.getUint32(i,true)!==raw.length)throw Error('Incomplete habitat')
}else{
  regions[0].pages=botanic.pages
  regions[1].pages=crawley.pages
}
for(const region of regions){
  const {bounds,step,stems}=region
  region.side=64/step
  region.columns=Math.ceil((bounds[2]-bounds[0])/64)
  region.cache=new Map()
  region.trees=stems.map(([a,b,height,species,seed,light])=>({a,b,height,species,seed,light}))
  surveyStand(region.trees,compete(region.trees))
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
  const bank=region?undefined:nearestBank(a,b)
  const distance=Math.min(edge.ditch,bank?.distance??6)
  const site=region?soilPage(region,a,b):siteSoil(a,b,height??bank?.y??0,distance,terrain)
  canopyAt(a,b,site)
  const {walk,ditch,bottom,brush,hedge}=edge
  site.walk=walk
  site.brush=brush
  site.hedge=hedge
  site.ditch=ditch
  const shelter=unit(1-Math.max(0,bottom)/2.1)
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
    site.use=ditch<1.75?'marsh':site.species==='orchard'?'orchard':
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
