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
    const record={stamp:current,code,profiles:modules.get(name)?.profiles??0}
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
  // The linked survey and downloadable viewer share even an in-flight
  // transform. Neither link can change the other's target-specific code.
  function plugin(instrument){
    return {name:'district-modules',setup(ctx){
      ctx.onLoad({filter:/\/src\/(districts|colleges|university|union)\/.*\.js$/,namespace:'file'},async({path:source})=>{
        const name=path.relative(root,source)
        if(!name.startsWith('src/'))return
        const record=await get(name)
        const contents=instrument?instrument(record.code.toString(),name):record.code
        return {contents,loader:'js'}
      })
    }}
  }
  async function finish(graph,windrush){
    const profile=windrush?2:1
    // Retire removed imports without evicting streets from the other
    // survey. A Windrush build visits only a fraction of the city.
    let total=0,compiled=0,changed=pending.size>0
    for(const [name,record] of modules){
      // An independent edit has no complete graph. Preserve other
      // districts and both sets of imports until the next survey.
      if(!graph&&!pending.has(name))continue
      const active=!graph||Object.hasOwn(graph,name)
      if(active){
        total++
        if(pending.has(name))compiled++
      }
      const profiles=active?record.profiles|profile:record.profiles&~profile
      if(profiles!==record.profiles)changed=true
      if(profiles)record.profiles=profiles
      else modules.delete(name)
    }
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
