// Index static features in survey metres. A point query visits only the
// features whose bounds touch its cell, including long diagonal edges.
export function spatialIndex(size){
  const cells=new Map()
  const cell=x=>Math.floor(x/size)
  const key=(i,j)=>i+65536*j
  return {
    add(item,x0,z0,x1,z1,compare){
      for(let j=cell(z0);j<=cell(z1);j++)for(let i=cell(x0);i<=cell(x1);i++){
        const k=key(i,j)
        let bucket=cells.get(k)
        if(!bucket)cells.set(k,bucket=[])
        let at=bucket.length
        if(compare)while(at&&compare(item,bucket[at-1])<0)at--
        if(at===bucket.length)bucket.push(item)
        else bucket.splice(at,0,item)
      }
    },
    remove(item,x0,z0,x1,z1){
      for(let j=cell(z0);j<=cell(z1);j++)for(let i=cell(x0);i<=cell(x1);i++){
        const k=key(i,j),bucket=cells.get(k)
        if(!bucket)continue
        const at=bucket.indexOf(item)
        if(at!==-1)bucket.splice(at,1)
        if(!bucket.length)cells.delete(k)
      }
    },
    values(){
      const items=new Set()
      for(const list of cells.values())for(const item of list)items.add(item)
      return items
    },
    // Freeze integer references after the last insertion.
    compact(Type){
      for(const [k,bucket] of cells)cells.set(k,new Type(bucket))
    },
    // A long feature may occur in several buckets. Pass a shared Set
    // when combining the eye, a distant pivot and a destination.
    collect(items,x,z,radius){
      for(let j=cell(z-radius);j<=cell(z+radius);j++)for(let i=cell(x-radius);i<=cell(x+radius);i++){
        const bucket=cells.get(key(i,j))
        if(bucket)for(const item of bucket)items.add(item)
      }
      return items
    },
    at:(x,z)=>cells.get(key(cell(x),cell(z)))
  }
}

// Long diagonal roads span thousands of empty cells in the valley. Index
// their bounds in 8 × 8 blocks and expand only the cells actually queried.
// Filter in survey order so kerb overlaps and tied pickup distances agree.
export function streetIndex(size){
  const blocks=spatialIndex(8*size),recent=new Map(),order=[]
  let head=0
  const cell=x=>Math.floor(x/size)
  const bounds=(item,x0,z0,x1,z1)=>({item,l:cell(x0),t:cell(z0),r:cell(x1),b:cell(z1)})
  function add(item,x0,z0,x1,z1){
    blocks.add(bounds(item,x0,z0,x1,z1),x0,z0,x1,z1)
    if(recent.size)recent.clear()
  }
  // A street may have hundreds of runs. Register its envelope in survey
  // order and only construct the runs when a query reaches that envelope.
  function defer(build,x0,z0,x1,z1){
    blocks.add({...bounds(null,x0,z0,x1,z1),build},x0,z0,x1,z1)
    if(recent.size)recent.clear()
  }
  function members(entry){
    if(entry.build){
      const items=[]
      entry.build((...args)=>items.push(bounds(...args)))
      entry.items=items
      entry.build=null
    }
    return entry.items
  }
  function lookup(i,j){
    const key=i+65536*j
    const cached=recent.get(key)
    if(cached!==undefined)return cached??undefined
    const block=blocks.at(i*size,j*size)
    if(!block)return
    let row
    for(const entry of block){
      if(i<entry.l||i>entry.r||j<entry.t||j>entry.b)continue
      if(entry.item!==null)(row??=[]).push(entry.item)
      else for(const p of members(entry)){
        if(i>=p.l&&i<=p.r&&j>=p.t&&j<=p.b)(row??=[]).push(p.item)
      }
    }
    // A whole-city sweep otherwise walks all the deleted Map keys to
    // find the oldest cell every time it advances one square.
    if(recent.size===4096)recent.delete(order[head])
    order[head]=key
    head=(head+1)&4095
    recent.set(key,row??null)
    return row
  }
  return {
    add,defer,at:(x,z)=>lookup(cell(x),cell(z)),
    values(){
      const out=[]
      for(const entry of blocks.values()){
        if(entry.item!==null)out.push(entry.item)
        else for(const p of members(entry))out.push(p.item)
      }
      return out
    },
    collect(items,x,z,radius){
      for(let j=cell(z-radius);j<=cell(z+radius);j++)for(let i=cell(x-radius);i<=cell(x+radius);i++){
        const row=lookup(i,j)
        if(row)for(const item of row)items.add(item)
      }
      return items
    }
  }
}

// The worker and the walking queries use the same grid. Hash collisions
// only add candidates. The final test uses the original oriented rectangle.
export function bucket(i,j,mask){
  return (i+Math.imul(j,0x9e3779b1))&mask
}

export function rectangleAt(tables,x,z,clearance=0,sin,cos){
  for(let k=0;k<tables.length;k++){
    const table=tables[k]
    if(x<table.west||x>table.east||z<table.north||z>table.south)continue
    const {values,starts,items,size}=table
    const key=bucket(Math.floor(x/size),Math.floor(z/size),starts.length-2)
    for(let n=starts[key];n<starts[key+1];n++){
      const i=items[n],dx=x-values[i],dz=z-values[i+1],c=values[i+2],t=values[i+3]
      if(sin!==undefined&&(!values[i+6]||Math.abs(t*cos-c*sin)<=.85))continue
      if(Math.abs(dx*c-dz*t)<values[i+4]&&Math.abs(dx*t+dz*c)<values[i+5]-clearance){
        table.hit=i
        return table
      }
    }
  }
}
