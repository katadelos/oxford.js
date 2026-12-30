// Keep the surveyed oriented bounds along public ways. Away from those
// corridors, one conservative upper envelope can replace a whole copse.
// Never let the resulting box close a landing that is clear in the survey.
export function compactRoofs(roofs,walk,road,landings){
  const tile=(i,j)=>i+65536*j
  const floor=Math.floor,cell=4000
  const occupied=new Set()
  for(const {nodes,edges} of [walk,road]){
    for(const [i,j] of edges){
      const a=nodes[i],b=nodes[j],dx=b.x-a.x,dz=b.z-a.z
      const n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/(cell/2))
      for(let k=0;k<n;k++){
        const x=a.x+dx*k/n,z=a.z+dz*k/n
        occupied.add(tile(floor(x/cell),floor(z/cell)))
      }
    }
  }
  const open=new Map()
  for(const [x,z,y] of landings){
    for(let i=floor((x-3000)/cell);i<=floor((x+3000)/cell);i++)
      for(let j=floor((z-3000)/cell);j<=floor((z+3000)/cell);j++){
        const k=tile(i,j)
        open.set(k,Math.min(open.get(k)??Infinity,y+400))
      }
  }
  const result=[],groups=new Map()
  for(const box of roofs){
    const [x,z,c,s,w,d]=box
    const u=Math.ceil((Math.abs(c*w)+Math.abs(s*d))/1e6)
    const v=Math.ceil((Math.abs(s*w)+Math.abs(c*d))/1e6)
    if(u>24000||v>24000||occupied.has(tile(floor(x/cell),floor(z/cell)))){
      result.push(box)
      continue
    }
    const k=tile(floor(x/32000),floor(z/32000))
    if(!groups.has(k))groups.set(k,[])
    groups.get(k).push(box)
  }
  function fold(rows,side){
    if(rows.length===1){result.push(rows[0]);return}
    let left=Infinity,right=-Infinity,north=Infinity,south=-Infinity,high=-Infinity
    for(const [x,z,c,s,w,d,top] of rows){
      const u=Math.ceil((Math.abs(c*w)+Math.abs(s*d))/1e6)
      const v=Math.ceil((Math.abs(s*w)+Math.abs(c*d))/1e6)
      left=Math.min(left,x-u);right=Math.max(right,x+u)
      north=Math.min(north,z-v);south=Math.max(south,z+v)
      high=Math.max(high,top)
    }
    let preserve=false
    for(let i=floor(left/cell);!preserve&&i<=floor(right/cell);i++)
      for(let j=floor(north/cell);j<=floor(south/cell);j++)
        if(occupied.has(tile(i,j))||high>(open.get(tile(i,j))??Infinity)){preserve=true;break}
    if(preserve){
      if(side<=cell){result.push(...rows);return}
      const parts=[[],[],[],[]]
      for(const row of rows)parts[(floor(row[0]/(side/2))&1)+2*(floor(row[1]/(side/2))&1)].push(row)
      for(const part of parts)if(part.length)fold(part,side/2)
      return
    }
    result.push([Math.round((left+right)/2),Math.round((north+south)/2),1e6,0,
      Math.ceil((right-left)/2),Math.ceil((south-north)/2),high])
  }
  for(const rows of groups.values())fold(rows,32000)
  return result
}
