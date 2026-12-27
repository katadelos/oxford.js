// Each group is a square of eight by eight 192 m habitat cells. Keep
// all references of a border crown, including its original identity, so
// a query spanning two groups still counts a single tree.
export function* habitatPages(region,store,regional){
  const groups=new Map()
  for(const [key,refs] of region.pages){
    const a=key<<16>>16,b=(key-a)/65536
    const group=(a>>3)+65536*(b>>3)
    if(!groups.has(group))groups.set(group,[])
    groups.get(group).push([key,refs])
  }
  for(const [key,pages] of groups){
    const ids=new Map(),rows=[],stems=[],specimens=[],edges=[]
    for(const [id,refs] of pages){
      rows.push(id,refs.length)
      let last=0
      for(const ref of refs){
        let local=ids.get(ref)
        if(local===undefined){
          const type=ref&3,index=ref>>>2
          const input=type===1?region.edges:type===2?region.specimens:region.stems
          const output=type===1?edges:type===2?specimens:stems
          local=(output.length<<2)|type
          ids.set(ref,local)
          const count=type===2?9:5
          for(let i=0;i<count;i++)output.push(input[index+i])
        }
        rows.push(local-last)
        last=local
      }
    }
    const identities=[]
    for(const [id,local] of ids)identities.push(local,id)
    const cover={refs:store(new Uint32Array(rows)),ids:store(new Uint32Array(identities)),
      stems:store(new Uint32Array(stems)),edges:store(new Uint32Array(edges)),
      specimens:store(new Float64Array(specimens))}
    yield {name:(regional?'west-stand-':'stand-')+key,cover}
  }
  return new Int32Array(groups.keys())
}
