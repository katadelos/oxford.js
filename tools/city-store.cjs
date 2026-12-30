// Both compiler stages address immutable objects by their final bytes.
// Publish only a completed write, even when repairing a damaged hard link.
const fs=require('node:fs')
const path=require('node:path')
const {createHash}=require('node:crypto')
const {Readable}=require('node:stream')
const {promisify}=require('node:util')
const {gzip,gunzip}=require('node:zlib')
const compress=promisify(gzip),expand=promisify(gunzip)
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')

// Construction and planting plans consist of aligned numeric columns.
// Pick boundaries from the last 32 words so an insertion doesn't force
// the remainder of a long column into different pages. Bound both the
// number of files and the cost of reading a single placement prefix.
function* pages(bytes){
  const data=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
  let start=0,key=0
  for(let end=4;end<=data.byteLength;end+=4){
    const word=data.getUint32(end-4,true)
    key=(key<<1)+Math.imul(word^(word>>>16),0x9e3779b1)|0
    const length=end-start
    if(length<131072||length<2097152&&(key>>>16)!==0x7b3b)continue
    yield bytes.subarray(start,end)
    start=end
  }
  if(start<bytes.length)yield bytes.subarray(start)
}

module.exports=function cityStore(objects,temp){
  let previous={}
  const stamps={},writing=new Map(),packed=new Map()
  function stamp(file){
    const {ino,size,mtimeNs}=fs.statSync(file,{bigint:true})
    return ino+'-'+size+'-'+mtimeNs
  }
  function valid(id){
    if(Array.isArray(id))return id.every(page=>valid(page.hash))
    if(!id)return false
    if(stamps[id])return true
    const file=path.join(objects,id)
    try{
      const current=stamp(file)
      if(previous[id]!==current&&digest(fs.readFileSync(file))!==id)return false
      stamps[id]=current
      return true
    }catch(e){
      if(e.code==='ENOENT')return false
      throw e
    }
  }
  function remember({stamps,bakes}){
    previous=stamps
    for(const entry of Object.values(bakes))if(Array.isArray(entry))
      for(const {raw,hash} of entry)if(valid(hash))packed.set(raw,hash)
  }
  function install(file,hash){
    const target=path.join(objects,hash)
    fs.renameSync(file,target)
    stamps[hash]=stamp(target)
    return hash
  }
  // Native side caches arrive as complete files, packets arrive in memory.
  function adopt(file){
    const hash=digest(fs.readFileSync(file))
    return valid(hash)?hash:install(file,hash)
  }
  function put(bytes){
    const hash=digest(bytes)
    if(writing.has(hash))return writing.get(hash)
    if(valid(hash))return hash
    const file=path.join(temp,hash)
    const task=fs.promises.writeFile(file,bytes).then(()=>{
      writing.delete(hash)
      return install(file,hash)
    })
    writing.set(hash,task)
    return task
  }
  async function plan(bytes){
    if(bytes.length<1024*1024)return put(bytes)
    const parts=[]
    for(const page of pages(bytes)){
      const raw=digest(page)
      if(!packed.has(raw))packed.set(raw,compress(page,{level:1}).then(put))
      parts.push({raw,hash:await packed.get(raw)})
    }
    return parts
  }
  async function* read(parts,end=Infinity){
    for(const {hash} of parts){
      const raw=await expand(await fs.promises.readFile(path.join(objects,hash)))
      yield raw.subarray(0,end)
      end-=raw.length
      if(end<=0)break
    }
  }
  function send(res,id,end){
    const stream=Array.isArray(id)?Readable.from(read(id,end)):
      fs.createReadStream(path.join(objects,id),end===undefined?{}:{end:end-1})
    return stream.on('error',error=>res.destroy(error)).pipe(res)
  }
  function retain(checksums,bakes){
    const keep=new Set(Object.values(checksums))
    for(const id of Object.values(bakes)){
      if(Array.isArray(id))for(const {hash} of id)keep.add(hash)
      else keep.add(id)
    }
    for(const hash in stamps)if(!keep.has(hash))delete stamps[hash]
    return keep
  }
  return {remember,valid,put,adopt,plan,send,stamps,retain}
}
