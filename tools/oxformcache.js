// Keep only pure numerical work from the previous emission of a workshop
// unit. An ordinal is a candidate, never proof of a match. Inserting a
// call may cost another miss, but cannot put its neighbour in the scene.
const units=new Map(),limit=32*1024*1024
let live,bytes=0
export function editForms(name,build){
  const previous=units.get(name)
  const current={bytes:0,rows:[],surfaces:[],reused:0,built:0,vertices:0}
  const parent=live
  live={previous,current}
  let unit
  try{unit=build()}finally{live=parent}
  if(previous){
    bytes-=previous.bytes
    units.delete(name)
  }
  while(bytes+current.bytes>limit){
    const key=units.keys().next().value
    bytes-=units.get(key).bytes
    units.delete(key)
  }
  if(current.bytes)units.set(name,current)
  bytes+=current.bytes
  const {reused,built,vertices}=current
  return {...unit,formCache:{reused,built,vertices}}
}

export function formStats(units){
  const stats={reused:0,built:0,vertices:0}
  for(const u of units){
    for(const k in stats)stats[k]+=u.formCache[k]
  }
  return stats.reused||stats.built?stats:undefined
}

function equal(a,b){
  if(a.length!==b.length)return false
  for(let i=0;i<a.length;i++)if(!Object.is(a[i],b[i]))return false
  return true
}

// Compare the typed arrays in one tight loop, including signed zero.
// Halfwords cover both widths of index and an odd triangle count.
function sameBuffer(a,b){
  if(a.constructor!==b.constructor||a.length!==b.length)return false
  const x=new Uint16Array(a.buffer,a.byteOffset,a.byteLength/2)
  const y=new Uint16Array(b.buffer,b.byteOffset,b.byteLength/2)
  for(let i=0;i<x.length;i++)if(x[i]!==y[i])return false
  return true
}

// Copy both ways. A builder can reuse a rail array for the next bay,
// modify the returned rings, or trim a cap in a drawing callback.
export function rows(generate,inputs,create){
  if(!live)return create()
  if(!inputs.every(p=>Array.isArray(p)||ArrayBuffer.isView(p)&&typeof p.length==='number'))return create()
  const {previous,current}=live
  const last=previous?.rows[current.rows.length]
  if(last?.generate===generate&&current.bytes+last.size<=limit&&last.inputs.length===inputs.length&&
      inputs.every((row,i)=>equal(row,last.inputs[i]))){
    const {data,width,breaks,size}=last
    const result=[]
    for(let i=0;i<data.length;){
      const row=[]
      for(let j=0;j<width;j++,i+=3)row.push([data[i],data[i+1],data[i+2]])
      result.push(row)
    }
    current.rows.push(last)
    current.reused++
    current.bytes+=size
    return {rows:result,breaks:breaks?.slice()}
  }
  const result=create(),{rows,breaks}=result
  const width=rows[0]?.length,count=width*rows.length*3
  const size=8*(count+inputs.reduce((n,row)=>n+row.length,0)+(breaks?.length??0))
  current.built++
  if(!width||current.bytes+size>limit||inputs.some(row=>!row.every(Number.isFinite))){
    current.rows.push(null)
    return result
  }
  const data=new Float64Array(count)
  let offset=0
  for(const row of rows)for(const p of row){
    data[offset++]=p[0];data[offset++]=p[1];data[offset++]=p[2]
  }
  current.rows.push({generate,inputs:inputs.map(row=>Array.from(row)),width,data,breaks:breaks?.slice(),size})
  current.bytes+=size
  return result
}

// Colours, placements, ownership, joints and contours always run live.
// Shading and bounds depend only on the ordered coordinates and indices.
export function surface(g,finish){
  const p=g.attributes.position.array,i=g.index.array
  if(!live||i.length<384||!(p instanceof Float32Array)||
    !(i instanceof Uint16Array||i instanceof Uint32Array))return finish(g)
  const {previous,current}=live
  const last=previous?.surfaces[current.surfaces.length]
  const size=p.byteLength*2+i.byteLength
  if(current.bytes+size>limit)return finish(g)
  current.bytes+=size
  if(last?.finish===finish&&sameBuffer(last.p,p)&&sameBuffer(last.i,i)){
    g.setAttribute('normal',last.normal.clone())
    g.attributes.normal.needsUpdate=true
    g.boundingSphere=last.sphere.clone()
    current.surfaces.push(last)
    current.reused++
    current.vertices+=p.length/3
    return
  }
  finish(g)
  current.surfaces.push({finish,p:p.slice(),i:i.slice(),normal:g.attributes.normal.clone(),sphere:g.boundingSphere.clone()})
  current.built++
}
