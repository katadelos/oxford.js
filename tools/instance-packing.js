// A page owns its dictionary, so any district can be decoded independently.
// Keep bounds as doubles and encode float attributes by their exact bits.
export function instancePage(){
  const batches=[]
  let total=0,bytes=0
  function add(node,mesh){
    const {instanceMatrix:m,instanceColor:c,count,boundingSphere}=mesh
    // Static workshop geometry uses the same affine shader on both devices.
    // Tree streams still copy complete 4x4 transforms into their own batches.
    const stride=node.data.levels&&!node.data.field?12:m.itemSize
    if(!Number.isSafeInteger(count)||count<0||count*m.itemSize>m.array.length||c&&count*3>c.array.length)
      throw Error(`Invalid ${mesh.geometry.type} instance range: ${count} instances in ${m.count} rows`)
    const rgb=c?.array.BYTES_PER_ELEMENT??0
    if(c&&(c.itemSize!==3||!(c.array instanceof Float32Array&&!c.normalized||
      c.array instanceof Uint8Array&&c.normalized)))throw Error('Unsupported instance colour')
    const matrix=new Uint8Array(m.array.buffer,m.array.byteOffset,count*m.itemSize*4)
    const color=c&&new Uint8Array(c.array.buffer,c.array.byteOffset,count*3*rgb)
    const {center:{x,y,z},radius}=boundingSphere
    if(!Number.isFinite(x+y+z+radius)||radius<0)
      throw Error(`Invalid ${mesh.geometry.type} instance bounds at ${x}, ${y}, ${z}, radius ${radius}`)
    const [low,high]=node.data.vertical??[Infinity,-Infinity]
    delete node.data.vertical
    node.batch=batches.length
    batches.push({matrix,color,step:m.itemSize,count,stride,rgb,offset:bytes,bounds:[x,y,z,radius,low,high]})
    total+=count
    bytes+=count*stride*4+((count*3*rgb+3)&~3)
    // The touch decoder stores affine tints as normalised RGB bytes.
    return stride===12&&rgb===4?count*12-((count*3+3)&~3):0
  }
  function finish(store){
    if(!batches.length)return
    const layout=new Uint32Array(4*batches.length),bounds=new Float64Array(6*batches.length)
    for(let i=0;i<batches.length;i++){
      const b=batches[i]
      layout.set([b.offset,b.count,b.stride,b.rgb],4*i)
      bounds.set(b.bounds,6*i)
    }
    const packed={layout:store(layout),bounds:store(bounds)}
    // Copy raw columns once. Rust owns all dictionary lookups, validation,
    // exact-word deltas and the variable-length offsets in the final page.
    let length=4
    for(const {matrix,color} of batches)length+=12+matrix.byteLength+(color?.byteLength??0)
    const input=new Uint8Array(length),view=new DataView(input.buffer)
    let at=0
    function word(value){view.setUint32(at,value,true);at+=4}
    word(batches.length)
    for(const {matrix,color,step,count,rgb} of batches){
      word(step);word(count);word(rgb)
      input.set(matrix,at);at+=matrix.byteLength
      if(color){input.set(color,at);at+=color.byteLength}
    }
    return {packed,input}
  }
  return {add,finish,get bytes(){return bytes}}
}
