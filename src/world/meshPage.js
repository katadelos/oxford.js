// The compiler writes literal columns, sparse normal edits, compressed
// placements and a spatial index. Expand the two variable-size sections
// once into the final transferable page. Ship the factory and normalField by
// value so each worker can keep its hot loops and scratch between pages.
export const expandMeshPage=meshPageDecoder()
export function meshPageDecoder(){
  const recentPositions=new Uint32Array(256)
  let scratch
  function reserve(size){
    if(!scratch||scratch.byteLength<size)scratch=new ArrayBuffer(size)
    return scratch
  }
  // tools/attributes.rs separates one code per component from
  // literal deltas. Decode the exact IEEE words into XYZ order.
  function positions(descriptor,output,bytes){
    const [,offset,n]=descriptor
    const data=new Uint8Array(bytes,offset,n*4)
    const words=output===bytes?new Uint32Array(reserve(4*n),0,n):new Uint32Array(output,offset,n)
    const recent=recentPositions
    let code=0,pos=n
    for(let axis=0;axis<3;axis++){
      let next=1,previous=0
      for(let i=axis;i<n;i+=3){
        const tag=data[code++]
        if(tag<252)words[i]=recent[(next-1-tag)&255]
        else{
          let v=data[pos++]
          if(tag>=253)v|=data[pos++]<<8
          if(tag>=254)v|=data[pos++]<<16
          if(tag===255)v|=data[pos++]<<24
          previous=(previous+((v>>>1)^-(v&1)))>>>0
          words[i]=recent[next++&255]=previous
        }
      }
    }
    if(pos>data.length)throw Error('Truncated mesh positions')
    if(output===bytes)new Uint32Array(bytes,offset,n).set(words)
    descriptor[0]='Float32Array'
  }
  function triangles([[type,offset,n]],source){
    const Index=type==='Uint16Array'?Uint16Array:type==='Uint8Array'?Uint8Array:Uint32Array
    return new Index(source,offset,n)
  }
  function restore(column,output,bytes){
    const indices=triangles(column,output)
    const n=indices.length,stride=indices.BYTES_PER_ELEMENT
    if(stride===1){
      for(let i=1;i<n;i++)indices[i]+=indices[i-1]
      return
    }
    // When expanding another section we already have separate input and
    // output pages. Only in-place pages need scratch for the byte planes.
    let src=new Uint8Array(bytes,indices.byteOffset,indices.byteLength)
    if(output===bytes){
      const tmp=new Uint8Array(reserve(indices.byteLength))
      tmp.set(src)
      src=tmp
    }
    let previous=0
    if(stride===2){
      for(let i=0;i<n;i++){
        const code=src[i]|src[n+i]<<8
        indices[i]=previous=(previous+((code>>>1)^-(code&1)))|0
      }
    }else{
      for(let i=0;i<n;i++){
        const code=src[i]|src[n+i]<<8|src[2*n+i]<<16|src[3*n+i]<<24
        indices[i]=previous=(previous+((code>>>1)^-(code&1)))|0
      }
    }
  }
  // The marked levels identify the exact prefix selected by skylineSize.
  // Partition only after restoring the sparse normal edits. Copy raw words
  // to preserve all Float32 bits, including signed zero at creases.
  function skylinePrefix(buffer,shape){
    const {attributes,index,levels,skyline}=shape
    const n=attributes.position[0][2]/3
    const work=reserve(16*n)
    const map=new Uint32Array(work,0,n).fill(0)
    for(let l=0;l<levels.length;l++)if(levels[l].aerial){
      const ids=triangles(levels[l].index,buffer)
      for(let i=0;i<ids.length;i++)map[ids[i]]=1
    }
    let next=0,tail=skyline
    for(let i=0;i<n;i++)map[i]=map[i]?next++:tail++
    if(next!==skyline)throw Error('Inconsistent skyline prefix')
    const temp=new Uint32Array(work,4*n,3*n)
    for(const [field,stride] of Object.values(attributes)){
      const length=field[2]
      if(field[0]!=='Float32Array'||length!==stride*n||stride>3)throw Error('Unexpected relief field')
      const words=new Uint32Array(buffer,field[1],length)
      if(stride===3){
        for(let i=0,j=0;i<n;i++,j+=3){
          const k=map[i]*3
          temp[k]=words[j];temp[k+1]=words[j+1];temp[k+2]=words[j+2]
        }
      }else{
        for(let i=0;i<n;i++)for(let j=0;j<stride;j++)temp[map[i]*stride+j]=words[i*stride+j]
      }
      words.set(temp.subarray(0,length))
    }
    for(let l=-1;l<levels.length;l++){
      const ids=triangles(l<0?index:levels[l].index,buffer)
      for(let i=0;i<ids.length;i++)ids[i]=map[ids[i]]
    }
  }
  function decode(shapes,output,bytes){
    for(const shape of shapes){
      const xyz=shape.attributes?.position?.[0]
      if(xyz?.[0]==='Float32Delta')positions(xyz,output,bytes)
      if(shape.index)restore(shape.index,output,bytes)
      if(shape.levels)for(const level of shape.levels)restore(level.index,output,bytes)
    }
  }
  return function expandMeshPage(bytes,{shapes,packed,normals},lowMemory,normalField,constructionOrder=false){
    if(!packed&&!normals){
      decode(shapes,bytes,bytes)
      if(!constructionOrder)for(const shape of shapes)if(shape.skyline)skylinePrefix(bytes,shape)
      return bytes
    }
    const input=new Uint8Array(bytes)
    const codes=packed?.offset??input.length
    const prefix=normals?.offset??codes,offset=prefix+(normals?.size??0)
    const [,start,length]=packed?.layout??[null,0,0]
    const layout=new Uint32Array(bytes,start,length)
    // The archive keeps full-precision tints. In compact mode reserve only
    // three bytes per affine instance and align the next matrix to a word.
    // Tree batches use full matrices and keep their original colours.
    let saved=0
    if(lowMemory)for(let i=0;i<length;i+=4){
      layout[i]-=saved
      if(layout[i+2]===12&&layout[i+3]===4){
        const count=layout[i+1]
        saved+=12*count-((3*count+3)&~3)
      }
    }
    const size=offset+(packed?packed.size-codes:0)-saved
    const tail=packed?.runs??input.length
    const output=new ArrayBuffer(size+(input.length-tail))
    const data=new Uint8Array(output)
    data.set(input.subarray(0,prefix))
    if(tail<input.length)data.set(input.subarray(tail),size)
    decode(shapes,output,bytes)
    if(normals){
      for(const {attributes,index} of shapes){
        const field=attributes?.normal?.[0]
        if(field?.[0]!=='IndexedNormals')continue
        const [,base,n]=attributes.position[0]
        field[0]='Float32Array'
        field[1]+=prefix
        normalField(new Float32Array(output,base,n),triangles(index,output),new Float32Array(output,field[1],n))
      }
      // The compiler compared the exact post-weld Float32 words. Restore
      // their wrapping differences, including signs on zero components.
      const edits=new Uint32Array(bytes,prefix,(codes-prefix)/4)
      const field=new Uint32Array(output,prefix,normals.size/4)
      for(let i=0,at=0;i<edits.length;i+=2){
        at+=edits[i]
        field[at]+=edits[i+1]
      }
    }
    if(!constructionOrder)for(const shape of shapes)if(shape.skyline)skylinePrefix(output,shape)
    if(!packed)return output
    packed.offset=offset
    packed.size=size
    const words=new Uint32Array(bytes,packed.words)
    const batches=new Uint32Array(output,start,length)
    const floats=new Uint32Array(output,offset),colors=new Uint8Array(output,offset)
    const recent=new Uint32Array(256*3)
    // Dictionary references can cross batches and columns. Keep the
    // original IEEE words in the dictionary, rounding only on output.
    const tints=new Float32Array(recent.buffer)
    function channel(i){return Math.round(255*Math.min(1,Math.max(0,tints[i])))}
    let ref=codes,word=0,next=1
    for(let column=0;column<4;column++){
      for(let i=0;i<length;i+=4){
        const base=layout[i],count=layout[i+1],stride=layout[i+2]
        const tint=column===3
        const compact=tint&&lowMemory&&stride===12&&layout[i+3]===4
        if(compact)batches[i+3]=1
        const rgb=batches[i+3]
        if(tint&&!rgb)continue
        const target=tint&&rgb===1?colors:floats
        const step=tint?3:stride
        let dst=tint?(base+count*stride*4)/rgb:base/4+column*stride/4
        for(let n=0;n<count;n++,dst+=step){
          const code=input[ref++]
          let p
          if(code<248)p=((next-1-code)&255)*3
          else{
            p=(next++&255)*3
            recent[p]=code&1?words[word++]:0
            recent[p+1]=code&2?words[word++]:0
            recent[p+2]=code&4?words[word++]:0
          }
          if(compact){
            colors[dst]=channel(p)
            colors[dst+1]=channel(p+1)
            colors[dst+2]=channel(p+2)
          }else{
            target[dst]=recent[p]
            target[dst+1]=recent[p+1]
            target[dst+2]=recent[p+2]
          }
        }
      }
    }
    let pos=packed.positions
    for(let axis=0;axis<3;axis++){
      let value=0
      for(let i=0;i<length;i+=4){
        const count=layout[i+1],stride=layout[i+2]
        let dst=layout[i]/4+stride*3/4+axis
        for(let n=0;n<count;n++,dst+=stride){
          let v=0,shift=0,b
          do{
            b=input[pos++]
            v|=(b&127)<<shift
            shift+=7
          }while(b&128)
          value=(value+((v>>>1)^-(v&1)))>>>0
          floats[dst]=value
          if(stride===16&&axis===2)floats[dst+1]=0x3f800000
        }
      }
    }
    return output
  }
}
