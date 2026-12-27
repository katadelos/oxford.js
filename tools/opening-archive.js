import {openingCells,assembleOpenings} from './opening-cells.js'
import {openingPlan} from '../src/world/openings.js'
import {post} from './city-packets.js'

// Position and rotation stay in workshop doubles. Include every possible
// host, even a blank return which happened to miss every pane last time.
async function address({walls,doors,panes,backs,bars}){
  const groups=[walls,doors,panes,backs,bars]
  const data=new Float64Array(5+8*groups.reduce((sum,g)=>sum+g.length,0))
  let i=0
  for(const parts of groups){
    data[i++]=parts.length
    for(const p of parts){
      data[i++]=p.x;data[i++]=p.y;data[i++]=p.z
      data[i++]=p.w;data[i++]=p.h;data[i++]=p.d
      data[i++]=p.a;data[i++]=p.fitted?(p.color.depth<0?2:1):0
    }
  }
  return crypto.subtle.digest('SHA-256',data)
}

function read({doors,panes,backs,bars},buffer){
  const data=new Int32Array(buffer.buffer,buffer.byteOffset,buffer.byteLength/4)
  let start=0
  function column(n){
    const values=data.subarray(start,start+n)
    start+=n
    return values
  }
  const faces=column(doors.length+panes.length),ends=column(backs.length)
  const lights=column(ends.at(-1)??0),members=column(bars.length)
  if(data.length!==start)throw Error('Incomplete opening plan')
  return {faces,ends,lights,members}
}

export function* openingArchive(parts){
  const jobs=openingCells(parts)
  const keys=yield Promise.all(jobs.map(address))
  const response=yield post('/openings',new Blob(keys))
  const bytes=yield response.arrayBuffer()
  const sizes=new Uint32Array(bytes,0,jobs.length)
  let offset=sizes.byteLength
  const writes=[]
  for(let i=0;i<jobs.length;i++){
    const job=jobs[i]
    if(sizes[i]){
      job.plan=read(job,new Uint8Array(bytes,offset,sizes[i]))
      offset+=sizes[i]
    }else{
      const plan=job.plan=yield* openingPlan(job)
      const data=[plan.faces,plan.ends,plan.lights,plan.members]
      const length=data.reduce((sum,a)=>sum+a.byteLength,0)
      writes.push(keys[i],new Uint32Array([length]),...data)
    }
  }
  if(offset!==bytes.byteLength)throw Error('Unexpected opening data')
  if(writes.length)yield post('/openings/save',new Blob(writes))
  return assembleOpenings(parts,jobs)
}
