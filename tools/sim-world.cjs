const path=require('node:path')
const fs=require('node:fs')
const os=require('node:os')
const {pathToFileURL}=require('node:url')
const {pipeline}=require('node:stream/promises')
const {openWorld,installWorld}=require('./compiled-world.cjs')
const {parseArgs}=require('node:util')
const root=path.resolve(__dirname,'..')
const modules=path.join(root,'.cache/oxford/node_modules')
const {build}=require(path.join(modules,'esbuild'))

// Rust reads one object from stdin. Keep large arrays in batches so
// neither a full JSON string nor a second byte copy of it is needed.
function* record(fields){
  yield '{'
  let prefix=''
  for(const [key,value] of Object.entries(fields)){
    if(value===undefined)continue
    yield prefix+JSON.stringify(key)+':'
    prefix=','
    if(key==='terrain'){
      yield '['
      for(const [index,{data,...header}] of value.entries()){
        yield (index?',':'')+JSON.stringify(header).slice(0,-1)+',"data":['
        for(let i=0;i<data.length;i+=16384)yield (i?',':'')+data.subarray(i,i+16384).join(',')
        yield ']}'
      }
      yield ']'
    }else if(Array.isArray(value)){
      yield '['
      for(let i=0;i<value.length;i+=4096)yield (i?',':'')+JSON.stringify(value.slice(i,i+4096)).slice(1,-1)
      yield ']'
    }else if(value&&typeof value==='object')yield* record(value)
    else yield JSON.stringify(value)
  }
  yield '}'
}

function* survey(world){
  let block=''
  for(const part of record(world)){
    block+=part
    if(block.length>=65536){yield block;block=''}
  }
  if(block)yield block
}

async function compile(directory,inputs,shared){
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'oxford-bake-'))
  const outfile=path.join(temp,'sim-world.mjs')
  try{
    const script=await build({
      absWorkingDir:root,entryPoints:['tools/sim-world.js'],bundle:true,format:'esm',platform:'node',outfile,
      metafile:!!inputs,nodePaths:[modules],alias:{three:'./lib/three.module.min.js'},
      define:{'import.meta.profile':JSON.stringify({capacity:'full'}),'import.meta.prebuilt':'true',
        'import.meta.nodeCompiler':'true','import.meta.worldCompiler':'false',
        'import.meta.surveyCompiler':'false','import.meta.webgpu':'false'},
      plugins:[{name:'resident-survey',setup(ctx){
        ctx.onResolve({filter:/^\.\/terrainTiles\.js$/},()=>({path:path.join(__dirname,'sim-terrain.js')}))
      }}]
    })
    if(inputs)fs.writeFileSync(inputs,JSON.stringify(Object.keys(script.metafile.inputs).sort()))
    console.log=console.error
    const terrain=installWorld(openWorld(directory,shared))
    globalThis.document={getElementById:id=>id==='terrain'?terrain:null}
    const {world,stats}=await import(pathToFileURL(outfile))
    await pipeline(survey(world),process.stdout)
    console.error(JSON.stringify(stats))
  }finally{
    fs.rmSync(temp,{recursive:true,force:true})
  }
}

const {values}=parseArgs({options:{world:{type:'string'},inputs:{type:'string'},shared:{type:'string'}}})
compile(values.world,values.inputs,values.shared).catch(error=>{console.error(error);process.exitCode=1})
