import {searchMargin} from '../src/world/openings.js'

// Both solver grids (4 m wall searches and 3 m glazing searches) divide
// the cell exactly. A candidate cannot reach across a boundary through
// rounding into the last bin. Keep the same origin for negative positions.
const span=96
const cell=x=>Math.floor(x/span)
const key=(i,j)=>i+j*65536

function job(){
  return {walls:[],doors:[],panes:[],backs:[],bars:[],
    ids:{walls:[],doors:[],panes:[],backs:[],bars:[]}}
}

// A sill belongs to one cell. Its pane may reach in from another cell,
// whose wall may itself be centred beyond the pane. Include the possible
// hosts of those panes too, even if they matched nothing on the last edit.
export function openingCells({doors,panes,backs,bars,walls}){
  const jobs=new Map(),hosts=new Map()
  function opening(name,p,index,r){
    const origin=key(cell(p.x),cell(p.z))
    let readers=hosts.get(origin)
    if(!readers)hosts.set(origin,readers=new Set())
    for(let j=cell(p.z-r);j<=cell(p.z+r);j++)for(let i=cell(p.x-r);i<=cell(p.x+r);i++){
      const k=key(i,j)
      let region=jobs.get(k)
      if(!region)jobs.set(k,region=job())
      region[name].push(p)
      region.ids[name].push(index)
      readers.add(region)
    }
  }
  doors.forEach((p,i)=>opening('doors',p,i,0))
  panes.forEach((p,i)=>{
    if(p.fitted&&p.color.depth<0)return
    opening('panes',p,i,p.w/2+searchMargin)
  })
  for(let n=0;n<walls.length;n++){
    const p=walls[n],r=(p.w+p.d)/2+searchMargin
    for(let j=cell(p.z-r);j<=cell(p.z+r);j++)for(let i=cell(p.x-r);i<=cell(p.x+r);i++){
      const readers=hosts.get(key(i,j))
      if(!readers)continue
      for(const region of readers){
        if(region.ids.walls.at(-1)===n)continue
        region.walls.push(p)
        region.ids.walls.push(n)
      }
    }
  }
  function fittings(name,parts){
    for(let i=0;i<parts.length;i++){
      const p=parts[i],region=jobs.get(key(cell(p.x),cell(p.z)))
      if(!region?.panes.length)continue
      region[name].push(p)
      region.ids[name].push(i)
    }
  }
  fittings('backs',backs)
  fittings('bars',bars)
  return [...jobs.values()]
}

// Translate local references back into the original workshop order. The
// renderer applies the plan in that order, including cuts across corners.
export function assembleOpenings({doors,panes,backs,bars},jobs){
  const faces=new Int32Array(doors.length+panes.length),members=new Int32Array(bars.length)
  const ends=new Int32Array(backs.length)
  let size=0
  for(const {ids,plan} of jobs){
    for(let i=0;i<plan.faces.length;i++){
      const h=plan.faces[i]-1
      if(h<0)continue
      const k=i<ids.doors.length?ids.doors[i]:doors.length+ids.panes[i-ids.doors.length]
      faces[k]=4*ids.walls[h>>2]+(h&3)+1
    }
    for(let i=0;i<ids.bars.length;i++){
      const match=plan.members[i]
      if(match)members[ids.bars[i]]=Math.sign(match)*(1+ids.panes[Math.abs(match)-1])
    }
    for(let i=0;i<ids.backs.length;i++)ends[ids.backs[i]]=plan.ends[i]-(i?plan.ends[i-1]:0)
    size+=plan.lights.length
  }
  const lights=new Int32Array(size)
  for(let i=1;i<ends.length;i++)ends[i]+=ends[i-1]
  for(const {ids,plan} of jobs){
    for(let i=0,j=0;i<ids.backs.length;i++){
      let k=ends[ids.backs[i]]-(plan.ends[i]-j)
      while(j<plan.ends[i])lights[k++]=ids.panes[plan.lights[j++]]
    }
  }
  return {faces,ends,lights,members}
}
