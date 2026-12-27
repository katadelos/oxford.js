import {spatialIndex} from '../core/spatial.js'

// Entries are ordered by bearing priority. Only a declared water crossing
// can make an otherwise wet cell passable. Keep the exact surface function
// at the narrow phase so curves, kerbs, bridge crowns and steps survive.
export function surfaces(){
  const cells=spatialIndex(512)
  function add(sample,bounds,water=false){
    const [west,north,east,south]=bounds
    cells.add({sample,west,north,east,south,water},west,north,east,south)
  }
  function height(a,b,overWater=false){
    const options=cells.at(a,b)
    if(options)for(let i=0;i<options.length;i++){
      const p=options[i]
      if(overWater&&!p.water||a<p.west||a>p.east||b<p.north||b>p.south)continue
      const h=p.sample(a,b)
      if(h!=null)return h
    }
    return null
  }
  return {height,add}
}
