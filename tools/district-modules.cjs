const fs=require('node:fs')
const path=require('node:path')
const {availableParallelism}=require('node:os')
const {serialize,deserialize}=require('node:v8')
const {transform,version}=require('esbuild')

// Store ESM, never linked dependencies or target-specific defines. The city
// linker resolves every import afresh, including imports of shared helpers.
// A changed helper therefore needs just one transform, even for many streets.
const options={format:'esm',treeShaking:false,legalComments:'inline'}
const recipe=JSON.stringify([version,options])
let serial=0

async function transformModule(source,file){
  return (await transform(source,{...options,sourcefile:file})).code
}

function stamp(file){
  const {dev,ino,size,mtimeNs,ctimeNs}=fs.statSync(file,{bigint:true})
  return [dev,ino,size,mtimeNs,ctimeNs].join('/')
}

// One indexed image avoids thousands of small file opens on warm builds.
// Deserialized Buffer views share its storage until the linker finishes.
async function read(file){
  let bytes
  try{bytes=await fs.promises.readFile(file)}
  catch(error){
    if(error.code==='ENOENT')return new Map()
    throw error
  }
  try{
    const saved=deserialize(bytes)
    if(saved.recipe===recipe&&saved.modules instanceof Map)return saved.modules
  }catch{} // An incomplete or unreadable cache can be rebuilt from source.
  return new Map()
}

module.exports=async function districtModules(root,cache){
  const file=path.join(cache,'district-modules.bin')
  const modules=await read(file)
  const waiting=[]
  let available=Math.min(8,availableParallelism())
  const pending=new Map()
  async function compile(source,name){
    if(available)available--
    else await new Promise(resolve=>waiting.push(resolve))
    try{
      const input=fs.readFileSync(source)
      const result=await transformModule(input,name)
      return Buffer.from(result)
    }finally{
      if(waiting.length)waiting.shift()()
      else available++
    }
  }
  async function load(source,name,current){
    const code=await compile(source,name)
    if(stamp(source)!==current)throw Error('District changed while compiling '+name)
    const record={stamp:current,code}
    modules.set(name,record)
    return record
  }
  async function get(name){
    const source=path.join(root,name)
    const current=stamp(source)
    let record=modules.get(name)
    if(record?.stamp!==current){
      if(!pending.has(name))pending.set(name,load(source,name,current))
      record=await pending.get(name)
      if(record.stamp!==current)throw Error('District changed while linking '+name)
    }
    return record
  }
  function plugin(instrument){
    return {name:'district-modules',setup(ctx){
      ctx.onLoad({filter:/\/src\/(districts|colleges|university|union)\/.*\.js$/,namespace:'file'},async({path:source})=>{
        const name=path.relative(root,source)
        if(!name.startsWith('src/'))return
        const record=await get(name)
        const contents=instrument(record.code.toString(),name)
        return {contents,loader:'js'}
      })
    }}
  }
  async function finish(graph){
    // A full survey can retire removed districts. An independent edit
    // only knows about the modules whose paint it has read.
    let changed=pending.size>0
    if(graph)for(const name of modules.keys()){
      if(Object.hasOwn(graph,name))continue
      modules.delete(name)
      changed=true
    }
    const compiled=pending.size,total=graph?modules.size:compiled
    if(changed){
      await fs.promises.mkdir(cache,{recursive:true})
      const pending=`${file}.${process.pid}.${serial++}.tmp`
      try{
        await fs.promises.writeFile(pending,serialize({recipe,modules}))
        await fs.promises.rename(pending,file)
      }catch(error){
        await fs.promises.rm(pending,{force:true})
        throw error
      }
    }
    return {reused:total-compiled,compiled,total}
  }
  return {get,plugin,finish}
}
