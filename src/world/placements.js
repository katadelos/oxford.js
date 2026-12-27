// Authoring, walking and light bakes share a single set of placement
// columns. Rendering binds these arrays directly. Keep the physical
// description separate from GPU materials and visibility decisions.
const batches=new WeakMap()
export function placements(count,compact,byteColour){
  const stride=compact?12:16
  const positions=new Float32Array(count*stride)
  const colours=byteColour?new Uint8Array(count*3):new Float32Array(count*3)
  return {positions,colours,stride,count}
}

export function registerBatch(node,rows,shape){
  if(shape==='BoxGeometry'||shape==='CylinderGeometry'){
    rows.round=shape==='CylinderGeometry'
    batches.set(node,rows)
  }
}
export const batchFor=node=>batches.get(node)
export const unregisterBatch=node=>batches.delete(node)

// Access the four affine columns in place. A placed group with its own
// world frame needs one scratch row, shared across the entire traversal.
// Keep transformed rows in doubles for comparisons at paving tolerances.
export function placementColumns({positions,stride},frame,scratch){
  const column=stride/4
  if(frame.every((v,i)=>v===(i%5===0?1:0)))
    return {values:positions,column,start:index=>index*stride}
  function start(index){
    let offset=index*stride
    for(let i=0;i<12;i+=3,offset+=column){
      const a=positions[offset],b=positions[offset+1],c=positions[offset+2]
      scratch[i]=frame[0]*a+frame[4]*b+frame[8]*c+(i===9?frame[12]:0)
      scratch[i+1]=frame[1]*a+frame[5]*b+frame[9]*c+(i===9?frame[13]:0)
      scratch[i+2]=frame[2]*a+frame[6]*b+frame[10]*c+(i===9?frame[14]:0)
    }
    return 0
  }
  return {values:scratch,column:3,start}
}
