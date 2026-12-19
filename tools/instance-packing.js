// Repeated windows share dimensions and bearings. Group each matrix
// component across the batch so gzip can match those runs independently.
// For the last column store differences of the IEEE words, modulo 2^32.
// Subtracting coordinates as floats would lose precision between buildings.
export function packInstances(node,mesh,store){
  const {count,instanceMatrix,instanceColor}=mesh
  const {array,itemSize:stride,normalized}=instanceMatrix
  const source=new Uint32Array(array.buffer,array.byteOffset,count*stride)
  const words=new Uint32Array(source.length)
  let out=0
  for(let j=0;j<stride;j++){
    let previous=0
    for(let i=j;i<source.length;i+=stride){
      words[out++]=source[i]-previous
      if(j>=stride*3/4)previous=source[i]
    }
  }
  node.pose=[store(new Float32Array(words.buffer)),stride,normalized]
  // Keep repeated palette entries together as complete RGB triples.
  if(instanceColor){
    const {array,itemSize,normalized}=instanceColor
    node.tint=[store(array.subarray(0,count*itemSize)),itemSize,normalized]
  }
}
