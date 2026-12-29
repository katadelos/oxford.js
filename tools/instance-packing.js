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
    const rgb=c?.array.BYTES_PER_ELEMENT??0
    if(c&&(c.itemSize!==3||!(c.array instanceof Float32Array&&!c.normalized||
      c.array instanceof Uint8Array&&c.normalized)))throw Error('Unsupported instance colour')
    const matrix=new Uint32Array(m.array.buffer,m.array.byteOffset,count*m.itemSize)
    if(m.itemSize===16)for(let i=0;i<matrix.length;i+=16){
      if(matrix[i+3]||matrix[i+7]||matrix[i+11]||matrix[i+15]!==0x3f800000)
        throw Error('Non-affine city transform')
    }
    const color=rgb===4?new Uint32Array(c.array.buffer,c.array.byteOffset,count*3):c?.array
    const {center:{x,y,z},radius}=boundingSphere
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

    // Repeated bearings, dimensions and colours refer back to one of
    // the last 248 distinct triples. Codes 248..255 carry a bit per
    // non-zero component. Compare all three words even on a hash hit.
    const codes=new Uint8Array(total*4),words=new Uint32Array(total*12)
    const recent=new Uint32Array(256*3),slots=new Uint32Array(4096)
    let ref=0,word=0,next=1
    for(let column=0;column<4;column++){
      for(const {matrix,color,step,count} of batches){
        const data=column===3?color:matrix
        if(!data)continue
        const stride=column===3?3:step
        let i=column===3?0:column*step/4
        for(let n=0;n<count;n++,i+=stride){
          const x=data[i],y=data[i+1],z=data[i+2]
          const key=(Math.imul(x,0x9e3779b1)^Math.imul(y,0x517cc1b7)^Math.imul(z,0x1b873593))>>>20
          const last=slots[key],p=(last&255)*3
          if(last&&next-last<=248&&recent[p]===x&&recent[p+1]===y&&recent[p+2]===z){
            codes[ref++]=next-last-1
          }else{
            codes[ref++]=248+!!x+2*!!y+4*!!z
            if(x)words[word++]=x
            if(y)words[word++]=y
            if(z)words[word++]=z
            const j=(next&255)*3
            recent[j]=x;recent[j+1]=y;recent[j+2]=z
            slots[key]=next++
          }
        }
      }
    }
    // Neighbouring coordinates have close IEEE words. Zigzag their
    // signed deltas and spend only the necessary seven-bit groups.
    const positions=new Uint8Array(total*3*5)
    let pos=0
    for(let axis=0;axis<3;axis++){
      let previous=0
      for(const {matrix,step,count} of batches){
        let i=step*3/4+axis
        for(let n=0;n<count;n++,i+=step){
          const current=matrix[i],delta=current-previous
          previous=current
          let v=((delta<<1)^(delta>>31))>>>0
          while(v>=128){positions[pos++]=128|v;v>>>=7}
          positions[pos++]=v
        }
      }
    }
    packed.offset=store(codes.subarray(0,ref))[1]
    packed.words=store(words.subarray(0,word))[1]
    packed.positions=store(positions.subarray(0,pos))[1]
    packed.size=packed.offset+bytes
    return packed
  }
  return {add,finish,get bytes(){return bytes}}
}
