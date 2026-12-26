import * as botanic from '../../data/botanicHabitat.js'
import * as crawley from '../../data/crawleyHabitat.js'

// 64 m survey pages. A garden can spend more cells on the same area
// than a valley, without either set of offsets entering global space.
const regions=[{id:'botanic',...botanic},{id:'windrush',...crawley}]
for(const region of regions){
  const {bounds,step,stems}=region
  region.side=64/step
  region.columns=Math.ceil((bounds[2]-bounds[0])/64)
  region.cache=new Map()
  region.trees=stems.map(([a,b,height,species,seed,light])=>({a,b,height,species,seed,light}))
}

export function habitatRegion(a,b,r=0){
  for(const region of regions){
    const [west,north,east,south]=region.bounds
    if(a>=west-r&&a<east+r&&b>=north-r&&b<south+r)return region
  }
}
export const inReach=(a,b,r=0)=>!!habitatRegion(a,b,r)
export const plantings=id=>regions.find(region=>region.id===id).trees
export const planting=regions.flatMap(region=>region.trees)

function unpack({pages,side,cache},key){
  const page=new Uint32Array(side*side),raw=atob(pages[key])
  let j=0
  for(let i=0;i<raw.length;i+=5){
    const end=j+raw.charCodeAt(i)
    const word=raw.charCodeAt(i+1)|raw.charCodeAt(i+2)<<8|raw.charCodeAt(i+3)<<16|raw.charCodeAt(i+4)<<24
    page.fill(word,j,end)
    j=end
  }
  if(j!==page.length)throw Error('Invalid habitat page '+key)
  cache.set(key,page)
  return page
}

export function habitat(a,b){
  const region=habitatRegion(a,b)
  if(!region)return
  const {bounds,step,side,columns,cache,uses}=region
  const x=Math.floor((a-bounds[0])/step),z=Math.floor((b-bounds[1])/step)
  const key=Math.floor(z/side)*columns+Math.floor(x/side)
  const page=cache.get(key)??unpack(region,key)
  const v=page[(z%side)*side+x%side],edge=v>>>13&3
  const moisture=(v>>>4&7)/7,organic=(v>>>20&7)/7
  // Relative affinity for acid humus on damp organic soils. No pH survey.
  const acidity=.16+.49*organic+.23*moisture
  return {use:uses[v&15],moisture,shade:(v>>>7&7)/7,litter:(v>>>10&7)/7,
    water:edge===1,margin:edge===2,hedge:edge===3,wear:(v>>>15&3)/3,
    drainage:(v>>>17&7)/7,organic,fertility:(v>>>23&7)/7,
    compaction:(v>>>26&7)/7,exposure:(v>>>29)/7,acidity}
}
