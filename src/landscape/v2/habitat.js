import {bounds,step,pages,uses,stems} from '../../data/crawleyHabitat.js'

const [west,north,east,south]=bounds
const side=64/step,columns=Math.ceil((east-west)/64)
const loaded=new Map()
export const inReach=(a,b,r=0)=>a>=west-r&&a<east+r&&b>=north-r&&b<south+r
export const planting=stems.map(([a,b,height,species,seed,light])=>({a,b,height,species,seed,light}))

export function habitat(a,b){
  if(!inReach(a,b))return
  const x=Math.floor((a-west)/step),z=Math.floor((b-north)/step)
  const key=Math.floor(z/side)*columns+Math.floor(x/side)
  let page=loaded.get(key)
  if(!page){
    page=new Uint16Array(side*side)
    const raw=atob(pages[key])
    let j=0
    for(let i=0;i<raw.length;i+=3){
      const end=j+raw.charCodeAt(i)
      page.fill(raw.charCodeAt(i+1)+256*raw.charCodeAt(i+2),j,end)
      j=end
    }
    loaded.set(key,page)
  }
  const v=page[(z%side)*side+x%side]
  return {use:uses[v&7],moisture:((v>>3)&7)/7,shade:((v>>6)&7)/7,litter:((v>>9)&7)/7,
    water:(v>>12&3)===1,margin:(v>>12&3)===2,hedge:(v>>12&3)===3,wear:(v>>14)/3}
}
