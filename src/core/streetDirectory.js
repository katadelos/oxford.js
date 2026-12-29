import {profile} from '../engine/profile.js'

// Every street has one 12-byte address. Charge each device only for
// the instance data its worker actually hands back to the renderer.
export function* streetDirectory(index,packets){
  const {profiles,kinds,bounds,sizes,compactSavings,nodes,libraries}=JSON.parse(new TextDecoder().decode(index))
  if(packets.length!==12*kinds.length)throw Error('Incomplete street directory')
  const hex=Array.from({length:256},(_,i)=>i.toString(16).padStart(2,'0'))
  let cursor=0
  function address(){
    let name=''
    for(let end=cursor+12;cursor<end;cursor++)name+=hex[packets[cursor]]
    return name+'.bin'
  }
  const [left,top,right,bottom]=bounds
  for(let i=0;i<kinds.length;i++){
    const [kind,western,reach]=profiles[kinds[i]]
    const bytes=sizes[i]-(profile.compact?compactSavings[i]:0)
    const tile={bounds:[left[i],top[i],right[i],bottom[i]],western,bytes,nodes:nodes[i],packet:address()}
    if(kind!==null)tile.kind=kind
    if(reach!==null)tile.reach=reach
    if(libraries[i])tile.libraries=libraries[i]
    yield tile
  }
}
