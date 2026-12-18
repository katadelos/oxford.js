// Index static features in survey metres. A point query visits only the
// features whose bounds touch its cell, including long diagonal edges.
export function spatialIndex(size){
  const cells=new Map()
  const cell=x=>Math.floor(x/size)
  const key=(i,j)=>i+65536*j
  return {
    add(item,x0,z0,x1,z1){
      for(let j=cell(z0);j<=cell(z1);j++)for(let i=cell(x0);i<=cell(x1);i++){
        const k=key(i,j)
        let bucket=cells.get(k)
        if(!bucket)cells.set(k,bucket=[])
        bucket.push(item)
      }
    },
    // Freeze integer references after the last insertion.
    compact(Type){
      for(const [k,bucket] of cells)cells.set(k,new Type(bucket))
    },
    at:(x,z)=>cells.get(key(cell(x),cell(z)))
  }
}
