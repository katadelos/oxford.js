// A stage owns its module graph and geometry heap. Only the host owns the
// packet catalogue, shared plans and the native compression queue.
const {Worker,parentPort,workerData}=require('node:worker_threads')
const {pathToFileURL}=require('node:url')
const {readFile}=require('node:fs/promises')
const path=require('node:path')
const {createHash}=require('node:crypto')

async function runStage(data,handle){
  const stage=new Worker(__filename,{workerData:data,resourceLimits:{maxOldGenerationSizeMb:7168}})
  try{
    return await new Promise((resolve,reject)=>{
      stage.on('error',reject)
      stage.on('exit',code=>reject(Error(data.stage+' exited before completion ('+code+')')))
      stage.on('message',async({id,url,body,stats})=>{
        if(stats)return resolve(stats)
        try{
          if(body instanceof Blob)body=await body.arrayBuffer()
          const result=await handle(url,url==='/city/packets'?body:ArrayBuffer.isView(body)?
            Buffer.from(body.buffer,body.byteOffset,body.byteLength):Buffer.from(body??''))
          stage.postMessage({id,result})
        }catch(error){reject(error)}
      })
    })
  }finally{await stage.terminate()}
}
module.exports=runStage

async function main({stage,temp,html,options,lane}){
  const file=name=>pathToFileURL(path.join(temp,name+'.mjs')).href
  if(lane){
    globalThis.self=globalThis
    self.postMessage=(...args)=>parentPort.postMessage(...args)
    await import(file(lane))
    parentPort.on('message',data=>self.onmessage({data}))
    return
  }
  const elements=parseElements(html)
  require('./node-runtime.cjs').install({elements})
  Object.assign(globalThis,options)
  globalThis.compilerWorker=lane=>new Worker(__filename,{workerData:{temp,lane}})
  globalThis.packetDigest=()=>createHash('sha256')
  globalThis.readPacket=url=>{
    const local=String(url).replace(/^\//,'')
    if(local==='src/data/terrain.bin')return readFile(path.join(temp,'relief.bin'))
    if(/^assets\/[\w-]+\/[\w.-]+\.(webp|jpg)$/.test(local))return readFile(local)
    throw Error('Unknown compiler input '+local.slice(0,160))
  }
  const fetchData=globalThis.fetch
  globalThis.fetch=async url=>String(url).startsWith('data:')?fetchData(url):new Response(await readPacket(url))
  const pending=new Map()
  let next=0
  parentPort.on('message',({id,result})=>{
    pending.get(id)(result===null?new Response(null,{status:204}):new Response(result))
    pending.delete(id)
  })
  globalThis.cityRequest=(url,body)=>new Promise(resolve=>{
    const id=++next
    pending.set(id,resolve)
    const transfer=url==='/city/packets'?body.map(([,data])=>data.buffer):undefined
    parentPort.postMessage({id,url,body},transfer)
  })
  const {stats}=await import(file('city')+'?'+stage)
  parentPort.postMessage({stats:await stats})
}
if(parentPort)main(workerData).catch(error=>{throw error})

function parseElements(html){
  const elements={}
  for(const [tag] of html.matchAll(/<[^>]+>/g)){
    const attrs={dataset:{}}
    for(const [,key,value] of tag.matchAll(/([\w-]+)="([^"]*)"/g)){
      if(key.startsWith('data-'))attrs.dataset[key.slice(5).replace(/-(\w)/g,(_,c)=>c.toUpperCase())]=value
      else attrs[key]=value
    }
    if(attrs.id)elements[attrs.id]=attrs
  }
  return elements
}
module.exports.parseElements=parseElements
