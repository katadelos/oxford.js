// Packet names are the same 12-byte addresses as the published files.
// The index orders them by street, with any shared geometry immediately
// after its street. Both renderers consume exactly the same record order.
export function* streetDirectory(index,packets){
  const {profiles,kinds,columns,bounds,sizes,nodes,libraries}=JSON.parse(new TextDecoder().decode(index))
  if(packets.length!==12*(kinds.length+columns.length))throw Error('Incomplete street directory')
  const hex=Array.from({length:256},(_,i)=>i.toString(16).padStart(2,'0'))
  let cursor=0,column=0
  function address(){
    let name=''
    for(let end=cursor+12;cursor<end;cursor++)name+=hex[packets[cursor]]
    return name+'.bin'
  }
  const [left,top,right,bottom]=bounds
  for(let i=0;i<kinds.length;i++){
    const [kind,western,reach]=profiles[kinds[i]]
    const tile={bounds:[left[i],top[i],right[i],bottom[i]],western,bytes:sizes[i],nodes:nodes[i],packet:address()}
    if(kind!==null)tile.kind=kind
    if(reach!==null)tile.reach=reach
    if(libraries[i])tile.libraries=libraries[i]
    if(i===columns[column]){
      tile.columns=address()
      column++
    }
    yield tile
  }
}
