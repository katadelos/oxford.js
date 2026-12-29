// Commands refer to the raw, aligned byte ranges of one street page.
// Rust overwrites each in place, retaining the exact vertex footprint.
export function attributeColumn(a,store,commands,kind){
  const {array,itemSize,normalized}=a
  const descriptor=store(array)
  if(commands){
    let op=0
    if(kind==='index')op=array.BYTES_PER_ELEMENT
    else if(array instanceof Float32Array&&array.length>=192){
      if(kind==='position'&&itemSize===3){
        op=5
        descriptor[0]='Float32Delta'
      }else if(kind==='normal'){
        op=6
        descriptor[0]='Float32Bytes'
      }
    }
    if(op)commands.push(op,descriptor[1],array.byteLength)
  }
  return [descriptor,itemSize,normalized]
}
