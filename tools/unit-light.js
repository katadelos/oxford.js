// A changed wall can affect a daylight page across its 32 m halo, or
// a lantern in a 32 m bin up to 30 m beyond its face. Keep the other
// solids reaching any of those pages. Rust does the exact intersections.
const cell=x=>Math.floor(x/128)
function neighbours(rows,i,pages,record){
  const x=rows[i],z=rows[i+1],u=Math.abs(rows[i+2]),v=Math.abs(rows[i+3])
  const dx=u*rows[i+4]+v*rows[i+5]+64,dz=v*rows[i+4]+u*rows[i+5]+64
  for(let a=cell(x-dx);a<=cell(x+dx);a++){
    for(let b=cell(z-dz);b<=cell(z+dz);b++){
      const key=a+65536*b
      if(record)pages.add(key)
      else if(pages.has(key))return true
    }
  }
  return false
}

// Wall order matters at equal heights. Keep the same sequence used in
// the full bake, with unit rows at the end in their construction order.
export function lightContext(main,unitWalls,sources,field){
  const pages=new Set(),units=[]
  for(const {walls} of unitWalls)
    for(let i=0;i<walls.length;i+=10)neighbours(walls,i,pages,true)
  // Surveyed districts are interleaved with neighbouring walls. Resolve
  // their exact slots once, preserving tie order in the native light bake.
  const slots=new Map()
  for(const {walls,shared} of unitWalls)if(shared){
    for(let i=0;i<walls.length;i+=10)slots.set(walls[i],new Map())
  }
  const selected=[]
  for(const rows of main){
    for(let i=0;i<rows.length;i+=10){
      if(!neighbours(rows,i,pages,false))continue
      const column=slots.get(rows[i])
      if(column){
        const key=rows.subarray(i,i+10).join(',')
        if(!column.has(key))column.set(key,[])
        column.get(key).push(selected.length/10)
      }
      for(let k=i;k<i+10;k++)selected.push(rows[k])
    }
  }
  let length=selected.length
  for(const {id,walls,shared} of unitWalls){
    if(shared){
      const indices=[]
      for(let i=0;i<walls.length;i+=10)
        indices.push(slots.get(walls[i]).get(walls.subarray(i,i+10).join(','))?.pop()??-1)
      if(indices.includes(-1))console.log('Shared wall cuts',id,indices.filter(i=>i<0).length)
      units.push({id,indices,count:indices.length})
      continue
    }
    units.push({id,first:length/10,count:walls.length/10})
    length+=walls.length
  }
  const lamps=[]
  for(let i=1;i<sources.length;i+=4)
    if(pages.has(cell(sources[i])+65536*cell(sources[i+2])))lamps.push((i-1)/4)
  const header=new TextEncoder().encode(JSON.stringify({units,lamps}))
  const offset=4+Math.ceil(header.length/4)*4
  const out=new Uint8Array(offset+(lamps.length*16+length)*4)
  new DataView(out.buffer).setUint32(0,header.length,true)
  out.set(header,4)
  const values=new Float32Array(out.buffer,offset)
  let p=0
  for(const i of lamps){
    values.set(sources.subarray(1+i*4,5+i*4),p)
    values.set(field.subarray(4100+i*12,4112+i*12),p+4)
    p+=16
  }
  values.set(selected,p)
  p+=selected.length
  for(const {walls,shared} of unitWalls){
    if(shared)continue
    values.set(walls,p)
    p+=walls.length
  }
  return out
}
