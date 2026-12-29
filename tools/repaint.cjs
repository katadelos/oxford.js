const {promisify}=require('node:util')
const gunzip=promisify(require('node:zlib').gunzip)

// Ordinals belong to the whole street. Batch IDs restart on every page.
// Keep untouched frames in their published form, including the run index.
module.exports=async function repaint(packer,compressed,changes){
  if(!changes.length)return {data:compressed,adjustment:0}
  const pending=new Map()
  for(const change of changes){
    const ordinal=change[0]
    if(!pending.has(ordinal))pending.set(ordinal,[])
    pending.get(ordinal).push(change)
  }
  const bytes=await gunzip(compressed),parts=[]
  let ordinal=0,previous=0
  for(let pos=0;pos<bytes.length;){
    if(!pending.size){
      parts.push(bytes.subarray(pos))
      break
    }
    const begin=pos,start=begin+8,end=start+bytes.readUInt32LE(begin)
    pos=end+bytes.readUInt32LE(begin+4)
    if(pos>bytes.length)throw Error('Truncated street page')
    const record=JSON.parse(bytes.toString('utf8',end,pos))
    const page=bytes.subarray(start,end),edits=[]
    for(const node of record.nodes??[]){
      if(node.batch===undefined)continue
      const id=ordinal++,rows=pending.get(id)
      if(!rows)continue
      pending.delete(id)
      const batch=node.batch,layout=record.packed.layout[1]+16*batch
      const count=page.readUInt32LE(layout+4)
      if(page.readUInt32LE(layout+12)!==4)throw Error('Street tint requires float RGB')
      for(const [,slot,r,g,b,tag] of rows){
        if(!Number.isInteger(slot)||slot<0||slot>=count||![r,g,b].every(Number.isFinite))
          throw Error('Invalid street tint')
        edits.push([batch,slot,r,g,b])
        if(tag!==undefined&&node.finishes){
          const at=node.finishes[1]+2*slot,old=page.readUInt16LE(at)
          // Keep the size-dependent face types and any authored finish.
          if((old&56)!==56)page.writeUInt16LE((old&63)|(tag&~63),at)
        }
      }
    }
    if(!edits.length){
      parts.push(bytes.subarray(begin,pos))
      continue
    }
    edits.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
    const updates=Buffer.allocUnsafe(20*edits.length)
    for(let i=0;i<edits.length;i++){
      const [batch,slot,r,g,b]=edits[i],at=20*i
      updates.writeUInt32LE(batch,at)
      updates.writeUInt32LE(slot,at+4)
      updates.writeFloatLE(r,at+8)
      updates.writeFloatLE(g,at+12)
      updates.writeFloatLE(b,at+16)
    }
    const {packed}=record,{layout,offset,words,positions,runs}=packed
    // Match the original budget in pack-city.js. The worker reports the
    // digits added to zero placeholders. Spatial runs are unbudgeted.
    previous+=String(words).length+String(positions).length-2
    packed.words=packed.positions=0
    if(runs!==undefined)packed.runs=0
    const json=Buffer.from(JSON.stringify(record))
    const header=Buffer.allocUnsafe(40)
    const fields=[0xffffffff,json.length,page.length,layout[1],layout[2]*4,offset,words,positions,runs??page.length,edits.length]
    fields.forEach((value,i)=>header.writeUInt32LE(value,i*4))
    parts.push(header,page,updates,json)
  }
  if(pending.size)throw Error('Unknown street instance batch')
  const {data,adjustment}=await packer.pack(Buffer.concat(parts))
  return {data,adjustment:adjustment-previous}
}
