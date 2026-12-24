import * as T from 'three'

// The light field sees whole streets. This pass also sees the lintels,
// sills and returns across mesh and tile boundaries. Keep the column
// separate from materials so a weathering change cannot renumber paint.
// Bits 0–2 occlusion, 3–4 shelter, 5 clearer tangent, 6 runoff/splash,
// 7 exposed edges. Zero denotes an instance outside the bake.
export async function bakeSurfaces(roots,post){
  const matrix=new T.Matrix4(),chunks=[],batches=[],result=new WeakMap()
  let chunk=new Float32Array(8*65536),used=0,count=0
  for(const root of roots)root.traverseVisible(o=>{
    const {level,levels,plant,field}=o.userData
    if(!level||!levels||field||plant||!o.isInstancedMesh||!o.instanceColor||o.bindInstances||
       o.geometry.type!=='BoxGeometry'||o.material.transparent||!o.material.depthWrite||o.material.map)return
    const indices=new Uint32Array(o.count)
    let length=0
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,matrix)
      matrix.premultiply(o.matrixWorld)
      const m=matrix.elements,h=Math.abs(m[5])
      // A pitched roof isn't a horizontal slab. Leave non-orthogonal
      // elements to the wider field rather than casting a false overhang.
      if(h<.003||Math.abs(m[4])+Math.abs(m[6])>h*.01)continue
      const w=Math.hypot(m[0],m[2]),d=Math.hypot(m[8],m[10])
      if(w<.003||d<.003||Math.abs(m[1])>w*.01||Math.abs(m[9])>d*.01||
        Math.abs(m[0]*m[8]+m[2]*m[10])>.01*w*d)continue
      const longest=Math.max(w,h,d)
      if(longest<.12||longest>128||Math.max(w*h,w*d,h*d)<.01)continue
      if(used===chunk.length){
        chunks.push(chunk)
        chunk=new Float32Array(chunk.length)
        used=0
      }
      const x=m[12],z=m[14]
      chunk[used++]=x;chunk[used++]=m[13];chunk[used++]=z
      chunk[used++]=m[0]/w;chunk[used++]=m[2]/w
      chunk[used++]=w*.5;chunk[used++]=h*.5;chunk[used++]=d*.5
      indices[length++]=i
    }
    if(length)batches.push([o,indices.subarray(0,length)])
    count+=length
  })
  chunks.push(chunk.subarray(0,used))
  const response=await post('/surfaces',new Blob(chunks))
  const values=new Uint8Array(await response.arrayBuffer())
  if(values.length!==count)throw Error('Incomplete architectural surface bake')
  let index=0
  for(const [o,indices] of batches){
    const column=new Uint8Array(o.count)
    for(const i of indices)column[i]=values[index++]
    result.set(o,column)
  }
  return result
}
