import {batchFor,placementColumns} from '../src/world/placements.js'

// The light field sees whole streets. This pass also sees the lintels,
// sills and returns across mesh and tile boundaries. Keep the column
// separate from materials so a weathering change cannot renumber paint.
// Bits 0–2 occlusion, 3–4 shelter, 5 clearer tangent, 6 runoff/splash,
// 7 exposed edges. Zero denotes an instance outside the bake.
export async function bakeSurfaces(roots,post){
  const matrix=new Float64Array(12),chunks=[],batches=[],result=new WeakMap()
  let chunk=new Float32Array(8*65536),used=0,count=0
  for(const root of roots)root.traverseVisible(o=>{
    const batch=batchFor(o)
    if(!batch||batch.round)return
    const {level,levels,plant,field}=o.userData
    if(!level||!levels||field||plant||o.bindInstances||o.material.transparent||!o.material.depthWrite||o.material.map)return
    // A byte can mark an admitted box and then hold its final finish.
    // Allocate only for batches which actually supply a surface.
    let finishes
    const {values:m,column,start}=placementColumns(batch,o.matrixWorld.elements,matrix)
    for(let i=0;i<o.count;i++){
      const right=start(i),up=right+column,forward=up+column,origin=forward+column
      const h=Math.abs(m[up+1])
      // A pitched roof isn't a horizontal slab. Leave non-orthogonal
      // elements to the wider field rather than casting a false overhang.
      if(h<.003||Math.abs(m[up])+Math.abs(m[up+2])>h*.01)continue
      const w=Math.hypot(m[right],m[right+2]),d=Math.hypot(m[forward],m[forward+2])
      if(w<.003||d<.003||Math.abs(m[right+1])>w*.01||Math.abs(m[forward+1])>d*.01||
        Math.abs(m[right]*m[forward]+m[right+2]*m[forward+2])>.01*w*d)continue
      const longest=Math.max(w,h,d)
      if(longest<.12||longest>128||Math.max(w*h,w*d,h*d)<.01)continue
      if(used===chunk.length){
        chunks.push(chunk)
        chunk=new Float32Array(chunk.length)
        used=0
      }
      const x=m[origin],z=m[origin+2]
      chunk[used++]=x;chunk[used++]=m[origin+1];chunk[used++]=z
      chunk[used++]=m[right]/w;chunk[used++]=m[right+2]/w
      chunk[used++]=w*.5;chunk[used++]=h*.5;chunk[used++]=d*.5
      finishes??=new Uint8Array(o.count)
      finishes[i]=1
      count++
    }
    if(finishes)batches.push([o,finishes])
  })
  chunks.push(chunk.subarray(0,used))
  const response=await post('/surfaces',new Blob(chunks))
  const values=new Uint8Array(await response.arrayBuffer())
  if(values.length!==count)throw Error('Incomplete architectural surface bake')
  let index=0
  for(const [o,finishes] of batches){
    for(let i=0;i<finishes.length;i++)if(finishes[i])finishes[i]=values[index++]
    result.set(o,finishes)
  }
  return result
}
