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

// Binary columns precede the remaining city records. The baker can
// index roofs while Node resolves the floors and gathers flight paths.
async function* survey(source,outfile){
  function* frame(view){
    yield Buffer.from(new Uint32Array([view.byteLength]).buffer)
    yield Buffer.from(view.buffer,view.byteOffset,view.byteLength)
  }
  yield* frame(await source.payload('skyline.bin'))
  const {records,terrain,flight,barriers}=await import(pathToFileURL(outfile))
  yield* frame(new Float64Array(flight))
  for(const column of barriers)yield* frame(column)
  for(const column of terrain)yield* frame(column)
  const {world,stats}=await records()
  let block=''
  for(const part of record(world)){
    block+=part
    if(block.length>=65536){yield block;block=''}
  }
  if(block)yield block
  console.error(JSON.stringify(stats))
}

function* record(fields){
  yield '{'
  let prefix=''
  for(const [key,value] of Object.entries(fields)){
    if(value===undefined)continue
    yield prefix+JSON.stringify(key)+':'
    prefix=','
    if(Array.isArray(value)){
      yield '['
      for(let i=0;i<value.length;i+=4096)yield (i?',':'')+JSON.stringify(value.slice(i,i+4096)).slice(1,-1)
      yield ']'
    }else if(value&&typeof value==='object')yield* record(value)
    else yield JSON.stringify(value)
  }
  yield '}'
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
    const city=openWorld(directory,shared)
    const terrain=installWorld(city)
    terrain.atlas=values['atlas-stdin']?require('node:stream/consumers').buffer(process.stdin):city.read(city.files['full/atlas.bin'])
    globalThis.document={getElementById:id=>id==='terrain'?terrain:null}
    await pipeline(survey(terrain,outfile),process.stdout)
  }finally{
    fs.rmSync(temp,{recursive:true,force:true})
  }
}

const {values}=parseArgs({options:{'atlas-stdin':{type:'boolean'},world:{type:'string'},inputs:{type:'string'},shared:{type:'string'}}})
compile(values.world,values.inputs,values.shared).catch(error=>{console.error(error);process.exitCode=1})
