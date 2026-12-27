// Static consumers of architecture that run before a warm survey can
// accept edits. Capture their actual query cells, including empty ones:
// a new wall in a previously empty footmesh tile can reroute a walker.
import {world,grid} from '../src/survey/southRoads.js'

export const districts=[]
const walks=[]
export function paths(close){walks.push(close)}

function queries(){
  const cells=new Set(),key=(i,j)=>i+65536*j
  let size
  function record(i,j,step){
    size=step
    cells.add(key(i,j))
  }
  function touched(w,n,e,s){
    if(!Number.isFinite(w+n+e+s))return true
    if(!cells.size)return false
    for(let i=Math.floor(w/size);i<=Math.floor(e/size);i++)
      for(let j=Math.floor(n/size);j<=Math.floor(s/size);j++)
        if(cells.has(key(i,j)))return true
    return false
  }
  return {record,touched}
}
const {record:panel,touched:paving}=queries()
const {record:tile,touched:mesh}=queries()
export {panel,tile}

// Ignore unchanged runs. Order matters when clipping paving and subtracting
// solids, so a changed row moving into a queried cell counts at either end.
function changed(a,b,test,stride=1){
  let i=0,A=a.length,B=b.length
  function same(u,v){
    if(stride===1)return JSON.stringify(a[u])===JSON.stringify(b[v])
    for(let k=0;k<stride;k++)if(a[u+k]!==b[v+k])return false
    return true
  }
  while(i<A&&i<B&&same(i,i))i+=stride
  while(i<A&&i<B&&same(A-stride,B-stride)){A-=stride;B-=stride}
  // An insertion can shift an entire batch of windows. Compare only
  // the ordered subsequences that can be read by the consumers.
  let j=i
  while(i<A||j<B){
    if(i<A&&j<B&&same(i,j)){i+=stride;j+=stride;continue}
    if(i<A&&!test(a,i)){i+=stride;continue}
    if(j<B&&!test(b,j)){j+=stride;continue}
    return true
  }
  return false
}

export function plotsChanged(before,after){
  return changed(before,after,(rows,i)=>{
    const points=rows[i],local=points.map(p=>grid(...p))
    // The central exclusion canvas drives infill even away from streets.
    if(!local.every(([x])=>x< -425)&&!local.every(([x])=>x>750)&&
       !local.every(([,z])=>z< -640)&&!local.every(([,z])=>z>495))return true
    const x=points.map(p=>p[0]),z=points.map(p=>p[1])
    return paving(Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z))
  })
}

export function blocksChanged(before,after){
  return changed(before,after,(rows,i)=>{
    const [a,b,w,d]=rows[i],[x,z]=world(a,b),r=Math.hypot(w,d)
    // pavementPlan.projections ignores broad blocks after removing the
    // shoulder allowance. The walking mesh uses every block at full size.
    return mesh(x-r,z-r,x+r,z+r)||
      Math.min(w,d)-.23<=.58&&paving(x-r,z-r,x+r,z+r)
  })
}

export function fittingsChanged(before,after){
  return changed(before,after,(rows,i)=>{
    const x=rows[i],z=rows[i+1],c=rows[i+2],s=rows[i+3],w=rows[i+4],d=rows[i+5]
    const a=Math.abs(c*w)+Math.abs(s*d),b=Math.abs(s*w)+Math.abs(c*d)
    // Containment can hide another projection (3 mm tolerance). Include
    // the rotated shoulder allowances of parts inside this one as well.
    return paving(x-a-.01,z-b-.01,x+a+.01,z+b+.01)||
      walks.some(close=>close(x,z,c,s,w+.5,d+.5))
  },7)
}
