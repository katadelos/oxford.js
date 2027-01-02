// Compile the survey and shared streets from the same module snapshot.
const {spawn,execFile,execFileSync}=require('node:child_process')
const {once}=require('node:events')
const path=require('node:path')
const fs=require('node:fs')
const runStage=require('./node-stage.cjs')
const {availableParallelism,totalmem}=require('node:os')
const {buffer}=require('node:stream/consumers')
const {pipeline}=require('node:stream/promises')
const {promisify}=require('node:util')
const {gzip,gunzipSync}=require('node:zlib')
const {build}=require('esbuild')
const districtJobs=require('./district-jobs.cjs')
const tileWorkers=require('./tile-workers.cjs')
const tileSources=['tiles','attributes','instances','tile_workers','repaint']
const openingJobs=require('./opening-jobs.cjs')
const {createHash}=require('node:crypto')
const compress=promisify(gzip)
const root=path.resolve(__dirname,'..')
const site=process.argv[2]
const folder=site

// Keep one complete previous city. A changed street can renumber tiles,
// so look up compressed packets by input bytes, never by tile number.
const cache=path.join(root,'.cache/oxford/city')
const temp=path.dirname(site)
const native=path.join(root,'.cache/oxford/world-compiler')
const nativeRecipes={}
// Load the kernels beside the generated ES modules. Node supplies the
// stable Node-API symbols when it opens this library in each worker.
const geometrySources=['tools/geometry.rs','tools/geometry-node.rs','tools/aerial.rs','tools/frontage.rs']
async function compileGeometry(directory){
  const link=process.platform==='darwin'?['-C','link-arg=-undefined','-C','link-arg=dynamic_lookup']:[]
  await promisify(execFile)('rustc',['--edition','2021','-O','--crate-type','cdylib',...link,
    path.join(root,'tools/geometry.rs'),'-o',path.join(directory,'geometry.node')])
}
async function prepareNative(runtime,deflateVersion){
  // Native passes share an executable and its dispatcher. A change
  // to probe placement need not invalidate measurements of stonework.
  const read=name=>fs.readFileSync(path.join(root,'tools',name+'.rs'))
  const common=createHash('sha256').update(runtime+'/2021/-O').update(read('world'))
  const binary=common.copy().update(deflateVersion).update(read('terrain')).update(read('cover'))
  for(const name of tileSources)binary.update(read(name))
  for(const name of ['transport','surfaces','lanterns']){
    const source=read(name)
    binary.update(source)
    nativeRecipes[name]=common.copy().update(source).digest('hex')
  }
  const signature=binary.digest('hex')
  nativeRecipes.transport=createHash('sha256').update(nativeRecipes.transport).update(archive.toString())
    .update(archiveTransport.toString()).update(fs.readFileSync(path.join(root,'src/lighting/transportLayout.js'))).digest('hex')
  const stamp=native+'.version'
  if(fs.existsSync(native)&&fs.existsSync(stamp)&&fs.readFileSync(stamp,'utf8')===signature)return
  const built=path.join(temp,'world-compiler')
  const lib=execFileSync('pkg-config',['--variable=libdir','libdeflate'],{encoding:'utf8'}).trim()
  await promisify(execFile)('rustc',['--edition','2021','-O','-L',lib,path.join(root,'tools/world.rs'),'-o',built])
  fs.renameSync(built,native)
  fs.writeFileSync(stamp,signature)
}
const packets={},products={}
let junctionRecipe,panelRecipe
let previousProducts={},groundRecipe,coverRecipe,fieldRecipe,walkRecipe,plotRecipe,pavementRecipe,fittingRecipe,surveyRecipe,formsRecipe,graph
let previous={},priorTiles={},hits=0
const compiled={}
const checksums={}
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
const started=performance.now()
const elapsed=()=>((performance.now()-started)/1000).toFixed(1)+'s'

// The catalogue assigns logical slots. Unchanged objects stay put when a
// spatial split renumbers the whole street. Only link the delivery tree.
const objects=path.join(cache,'objects')
const store=require('./city-store.cjs')(objects,temp)
const {valid,stamps}=store
let cached={},bakes={}
// The physical baker reads the compact survey, the full lamp atlas and
// the flight envelope. It can start before the drawing finishes packing.
let surveyComplete=false,surveySent=false
let surveyFd=process.argv[3]==='--world'&&process.argv[4]?Number(process.argv[4]):undefined
function releaseSurvey(){
  const atlas=checksums['packets/full/atlas.bin']
  if(!checksums['packets/skyline.bin'])return
  if(!surveySent){
    fs.writeFileSync(surveyFd,JSON.stringify(checksums)+'\n')
    surveySent=true
  }else if(atlas)fs.writeFileSync(surveyFd,atlas)
  if(!atlas)return
  fs.closeSync(surveyFd)
  surveyFd=undefined
}
function finishSurvey(){
  surveyComplete=true
  if(surveyFd!==undefined)releaseSurvey()
}
function packet(file,hash){
  // The directory compiler reads the three JSON tables. Other consumers
  // take packet hashes directly from the catalogue.
  if(file.endsWith('.json')||file===path.join(temp,'relief.bin'))fs.linkSync(path.join(objects,hash),file)
  checksums[path.relative(temp,file)]=hash
  if(surveyComplete&&surveyFd!==undefined)releaseSurvey()
}
function restore(name,file){
  const hash=cached[name]
  if(!valid(hash))return false
  packet(file,hash)
  return true
}
async function write(file,data){
  packet(file,await store.put(data))
}

async function archive(file,raw){
  // Street packets were already matched before any derived geometry.
  if(!/^\d+\.bin$/.test(path.basename(file))){
    const key='libdeflate12-'+createHash('sha256').update(raw).digest('hex')
    packets[key]=path.relative(temp,file)
    if(previous[key]&&restore(previous[key],file)){
      hits++
      return fs.statSync(path.join(objects,cached[previous[key]])).size
    }
  }
  await nativeReady
  const data=await packer.gzip(raw)
  await write(file,data)
  return data.length
}

// A regional grade edit can affect a single band. Keep the compressed
// files belonging to untouched bands without unpacking their heights.
async function survey(name,bytes){
  const [sheet,width,side]=name.split('/')
  const rows=products.terrainRows??={}
  const files=[],bands=[]
  function include(id,band,paths){
    const key=createHash('sha256').update(surveyRecipe).update(band).digest('hex')
    rows[id]=key
    if(previousProducts.terrainRows?.[id]===key&&restoreFiles(paths.map(file=>path.relative(temp,file))))return
    files.push(...paths)
    bands.push(band)
  }
  if(side){
    const columns=Number(width),size=Number(side),stride=2*columns*size
    if(!size||!columns||!bytes.length||bytes.length%(2*columns))throw Error('Invalid terrain field')
    for(let offset=0;offset<bytes.length;offset+=stride){
      const j=offset/(2*columns)
      const paths=[]
      for(let i=0;i<columns;i+=size)paths.push(path.join(folder,'terrain',i+'-'+j+'.bin'))
      include(j+'/'+width+'/'+side,bytes.subarray(offset,offset+stride),paths)
    }
  }else include(name,bytes,[path.join(folder,sheet+'.bin')])
  if(!bands.length)return
  await nativeReady
  const data=await runNative(bands,['terrain',sheet,width,...(side?[side]:[])])
  if(!side)return write(files[0],data)
  let offset=0
  const writes=[]
  for(const file of files){
    const length=data.readUInt32LE(offset)
    offset+=4
    if(!length||offset+length>data.length)throw Error('Truncated terrain tile')
    writes.push(write(file,data.subarray(offset,offset+length)))
    offset+=length
  }
  if(offset!==data.length)throw Error('Unexpected terrain data')
  await Promise.all(writes)
}

// Record the actual dependency graph for local viewer-only edits.
const compilerTools=['tools/node-stage.cjs','tools/node-runtime.cjs','tools/city-store.cjs','tools/district-modules.cjs','tools/district-colours.cjs','tools/district-edit.cjs',
  'tools/unit-workers.cjs','tools/repaint.cjs']
const colours={}
const link=require('./district-edit.cjs').link(colours)
const dependencies=new Set([...geometrySources,...compilerTools,'tools/tile-workers.cjs',...tileSources.map(name=>'tools/'+name+'.rs'),'tools/world.rs','tools/terrain.rs','tools/cover.rs','tools/lanterns.rs','tools/transport.rs','tools/surfaces.rs',
  'tools/build-city.cjs','tools/build-units.cjs','tools/unit-light.cjs','tools/opening-jobs.cjs','tools/district-jobs.cjs','src/lighting/transportLayout.js','src/data/terrain.bin'])
// The compiler needs the survey source and painting URLs, not the viewer UI.
let html
// Budget both unculled compiler stages before allocating private worker heaps.
// A container may see the entire host's CPUs and physical RAM.
const memory=Math.min(totalmem(),process.constrainedMemory()||Infinity)/1024**3
const parallel=memory>=20&&process.env.GITHUB_ACTIONS!=='true'&&availableParallelism()>=4
const workers=parallel?Math.min(6,Math.floor((availableParallelism()-2)/2)):0
// The large survey and atlas compression queues precede mesh reduction.
// Keep cores available to the stages, then let the two pools overlap.
const tileThreads=parallel?Math.max(2,Math.min(10,availableParallelism()-4)):Math.min(2,availableParallelism())
const packer=tileWorkers(native,tileThreads)
const districts=new Map(),drawings=new Map()
const houseRecipes={},formRecipes={},treeRecipes={}
let compiler,terrain,worker,nativeReady,treeSource,houseSource

// The browser bundles can embed Node-generated bytes. Keep their original
// input edges too, even when the loader replaces the whole module.
const bundleInputs={},nodeGraphs=new Map()
function nodeInputs(files){
  const key=files.join(',')
  if(!nodeGraphs.has(key))nodeGraphs.set(key,build({
    absWorkingDir:root,entryPoints:files,platform:'node',outdir:temp,
    bundle:true,write:false,metafile:true
  }).then(result=>Object.keys(result.metafile.inputs)))
  return nodeGraphs.get(key)
}
const peopleFile='src/activity/people/assets.js',airFile='src/lighting/airData.js'
const actorFiles=['src/activity/equineCoat.js','src/activity/equineModel.js']
const unitSource='src/districts/central/highShops.js'
const nursery='src/landscape/v2/nursery.js'
const coachBuilder='src/activity/coachBuilder.js'
const catFile='src/activity/catData.js'
let catBundle,coachBundle

// Both cuts share the same bind pose and animation. Always carry the
// distant vertices and their indices. An approach adds just the tails
// of the five vertex channels and the full-resolution triangle list.
async function catCuts(){
  const {body,...spec}=await import(path.join(root,catFile))
  const data=gunzipSync(Buffer.from(body,'base64'))
  let at=spec.frames.reduce((n,k)=>n+k,0)*spec.joints*12*2
  const far=[data.subarray(0,at)],close=[]
  for(const stride of [6,3,3,4,4]){
    const split=at+stride*spec.distant
    far.push(data.subarray(at,split))
    at+=stride*spec.vertices
    close.push(data.subarray(split,at))
  }
  close.push(data.subarray(at,at+spec.near*2))
  far.push(data.subarray(at+spec.near*2))
  const small=await compress(Buffer.concat(far))
  return {source:{...spec,body:small.toString('base64')},close:Buffer.concat(close)}
}

async function bundle(entry,name,gpu=false){
  const unit=entry==='tools/unit-compiler.js',city=entry==='tools/compile-city.js'
  const compiling=city||unit,viewer=entry==='src/simulation.js',coaches=entry===coachBuilder
  const modules=city&&await require('./district-modules.cjs')(root,cache)
  // The carriage worker runs at every start. A close tree requests
  // the separately published nursery when the camera approaches.
  const vehicles=viewer?await (coachBundle??=bundle(coachBuilder,undefined,true)):null
  const three=gpu||entry===nursery?'./lib/three.core.min.js':'./lib/three.module.min.js'
  const result=await build({
    absWorkingDir:root,nodePaths:[path.join(root,'.cache/oxford/node_modules')],entryPoints:[entry],
    // Use the same installation whose version enters the packet recipe.
    // A pinned scene can also have a node_modules directory above it.
    alias:{three,meshoptimizer:'./.cache/oxford/node_modules/meshoptimizer'},
    plugins:[{name:'world-inputs',setup(ctx){
      if(unit){
        ctx.onResolve({filter:/terrain\.js$/},args=>{
          if(path.resolve(args.resolveDir,args.path)===path.join(root,'src/landscape/terrain.js'))
            return {path:path.join(root,'tools/unit-terrain.js')}
        })
      }
      // The source viewer and compiler run the construction pass.
      // Hosted entry points receive its resolved products.
      if(viewer)ctx.onResolve({filter:/^\.\.?\/.*\.js$/},args=>{
        const file=path.resolve(args.resolveDir,args.path)
        const name=path.relative(root,file)
        // Cut the source-only construction pass before esbuild opens all
        // its districts. Check below that no live reference escaped.
        if(name==='src/world/construction.js')return {path:args.path,external:true,sideEffects:false}
        if(/^src\/(architecture|districts|colleges|university)\//.test(name))
          return {path:file,sideEffects:false}
      })
      // Preserve the material and recipe in city packets. Only a drawing
      // surface uses the pixels. A live compiler import fails the check below.
      if(compiling)
        ctx.onResolve({filter:/\.pixels\.js$/},args=>({path:args.path,external:true,sideEffects:false}))
      ctx.onLoad({filter:/\/lighting\/airData\.js$/},async()=>({
        contents:(await import('../src/lighting/airData.js')).default,loader:'binary'
      }))
      ctx.onLoad({filter:/\/activity\/people\/assets\.js$/},async()=>({
        contents:viewer?'export default document.getElementById("terrain").payload("people.bin")':
          (await import('../src/activity/people/assets.js')).default,loader:viewer?'js':'binary'
      }))
      if(viewer)ctx.onLoad({filter:/\/activity\/catData\.js$/},async()=>{
        const {source}=await (catBundle??=catCuts())
        return {contents:`export const {${Object.keys(source)}}=${JSON.stringify(source)}`}
      })
      // Share the original encoded meshes and coats across viewer revisions
      // and renderers. Their consumers still decode them on demand.
      if(viewer||coaches)ctx.onLoad({filter:/\/activity\/[^/]+\.js$/},async({path:file})=>{
        const index=actorFiles.indexOf(path.relative(root,file))
        if(index<0)return
        if(coaches&&file.endsWith('/equineCoat.js'))return
        const names=Object.keys(await import(file))
        const data=coaches?'__equine':`document.getElementById("terrain").actors[${index}]`
        return {contents:`export const {${names.join(',')}}=${data}`}
      })
    }},...(modules?[modules.plugin(link)]:[])],
    // Strip generated source-path comments from the compiler and worker.
    // A shared package symlink must not change every street's cache key.
    bundle:true,format:'esm',write:false,metafile:true,minify:viewer||coaches||entry===nursery,minifyWhitespace:true,
    loader:{'.wgsl':'text'},
    // Both stages execute exactly this module. The URL selects the job
    // before any profile-dependent raster module is evaluated, in Node.
    banner:compiling?{js:"const __surveyCompiler=import.meta.url.endsWith('?survey');"}:
      coaches?{js:'const __profile={capacity:self.name};'}:{},
    define:{'import.meta.nursery':String(viewer),'import.meta.coachBuilder':JSON.stringify(vehicles?.source??''),
      ...(coaches?{'import.meta.profile':'__profile'}:{}),
      'import.meta.nodeCompiler':String(city),'import.meta.worldCompiler':String(compiling),'import.meta.surveyCompiler':compiling?'__surveyCompiler':'false',
      'import.meta.webgpu':String(gpu),
      'import.meta.prebuilt':String(viewer||coaches),'import.meta.hosted':String(viewer)}
  })
  if(city){
    graph=result.metafile.inputs
    const {reused,compiled,total}=await modules.finish(graph)
    console.log('District modules:',compiled,'compiled,',reused,'reused of',total)
  }
  if(Object.values(result.metafile.outputs).some(file=>file.imports.some(edge=>edge.external)))
    throw Error('Unresolved import in '+entry)
  const inputs=new Set(Object.keys(result.metafile.inputs))
  if(vehicles)for(const file of vehicles.files)inputs.add(file)
  if(viewer)for(const file of actorFiles)inputs.delete(file)
  if(inputs.has(airFile))for(const file of await nodeInputs([airFile]))inputs.add(file)
  if(inputs.has(peopleFile)){
    // Both viewers fetch the independently published people.bin.
    if(viewer)inputs.delete(peopleFile)
    else for(const file of await nodeInputs([peopleFile]))inputs.add(file)
  }
  // Installed dependencies are tracked by package and recipe.
  const files=[...inputs].filter(file=>!file.includes('node_modules/'))
  if(coaches)return {files,source:result.outputFiles[0].text}
  if(name)bundleInputs[name]=files.sort()
  else for(const file of files)dependencies.add(file)
  return result.outputFiles[0].contents
}

async function viewer(name,gpu=false,entry='src/simulation.js'){
  const script=await bundle(entry,name,gpu)
  const data=await compress(script)
  await fs.promises.writeFile(path.join(site,name),data)
  console.log(name,Math.round(script.length/1024),'KiB,',Math.round(data.length/1024),'KiB compressed')
}

async function openingMap(){
  const {source,inputs}=await require('./pack-atlas.cjs')(root)
  bundleInputs['places.bin']=[...new Set(['tools/pack-atlas.cjs',...inputs])].sort()
  await fs.promises.writeFile(path.join(site,'places.bin'),await compress(source))
}

// Test the entire set before restoring any member. A missing neighbour
// invalidates the directory that names it, even on a matching ground plan.
function restoreSet(match){
  return restoreFiles(Object.keys(cached).filter(match))
}
function restoreFiles(names){
  if(!names.length||!names.every(name=>cached[name]&&valid(cached[name])))return 0
  const files=new Set(names)
  for(const [id,name] of Object.entries(previous))if(files.has(name))packets[id]=name
  for(const name of names)restore(name,path.join(temp,name))
  return names.length
}
function restoreSurvey(input){
  const key=products.terrain=createHash('sha256').update(surveyRecipe).update(input).digest('hex')
  if(key!==previousProducts.terrain)return false
  const count=restoreSet(name=>name.startsWith('packets/terrain/')||
    name==='packets/horizon.bin'||name==='packets/wallingford.bin')
  if(count){
    products.terrainRows=previousProducts.terrainRows
    console.log('Reused graded survey',count,'packets')
  }
  return count>0
}

// Follow the implementation of each pass. A caller supplying measured
// inputs separately can include its own source without pulling in every
// module that contributed a measurement.
const recipeSources=new Map()
function recipeFor(base,roots,callers=[]){
  const files=new Set(roots),hash=createHash('sha256').update(base)
  for(const file of files){
    for(const edge of graph[file].imports)if(!edge.external)files.add(edge.path)
  }
  for(const file of callers)files.add(file)
  for(const file of [...files].sort()){
    // Many local drawings import the same tools. Read each source once
    // for this compiler invocation, preserving the ordered recipe bytes.
    let source=recipeSources.get(file)
    if(!source)recipeSources.set(file,source=fs.readFileSync(path.resolve(root,file)))
    hash.update(file).update(source)
  }
  return hash.digest('hex')
}
async function archiveTransport(data){
  const {grid,width,height,layers,strips,slotsPerStrip}=await import('../src/lighting/transportLayout.js')
  const table=grid*grid*4,plane=width*height*4,stride=width*width*4,slab=stride*layers
  let slots=0
  for(let i=0;i<table;i+=4){
    const value=data.readUInt32LE(i)
    if(value)slots=Math.max(slots,(value&0xffffff)+(value>>>24)**2)
  }
  const count=Math.ceil(slots/slotsPerStrip)
  if(!count||data.length!==table+Math.ceil(count/strips)*slab)throw Error('Invalid light field')
  const writes=[archive(path.join(folder,'transport.bin'),data.subarray(0,table))]
  for(let id=0;id<count;id++){
    const at=table+Math.floor(id/strips)*slab+(id%strips)*plane
    const strip=Buffer.allocUnsafe(plane*layers)
    for(let k=0;k<layers;k++)data.copy(strip,k*plane,at+k*stride,at+k*stride+plane)
    writes.push(archive(path.join(folder,'light-'+id+'.bin'),strip))
  }
  await Promise.all(writes)
  products.lightStrips=count
}
function restoreTransport(){
  const count=previousProducts.lightStrips
  if(!count)return false
  const dir=path.relative(temp,folder)
  const names=[path.join(dir,'transport.bin')]
  for(let id=0;id<count;id++)names.push(path.join(dir,'light-'+id+'.bin'))
  if(!restoreFiles(names))return false
  products.lightStrips=count
  return true
}
async function runNative(input,args){
  const child=spawn(native,args,{stdio:['pipe','pipe','inherit']})
  const done=once(child,'close')
  const [data,[status]]=await Promise.all([buffer(child.stdout),done,pipeline(input,child.stdin)])
  if(status!==0)throw Error(args[0]+' compilation failed')
  return data
}

// Rust's per-page bakes still handle a locally changed wall. Identical
// measurements can skip rebuilding its spatial index and tracing pages.
async function bake(req,kind,name,lookup){
  const reply=kind==='transport'?null:name+'-reply'
  const source=bakes[name]&&valid(bakes[name])?path.join(objects,bakes[name]):null
  if(lookup){
    const columns=req
    const key=products[name]=createHash('sha256').update(nativeRecipes[kind]).update(columns).digest('hex')
    if(!source||key!==previousProducts[name])return null
    if(reply){
      if(previousProducts[reply]!==key||!bakes[reply]||!valid(bakes[reply]))return null
      products[reply]=key
    }else if(!restoreTransport())return null
    console.log('Reused',name)
    if(!reply)return
    return store.load(bakes[reply])
  }
  if(!products[name])throw Error('Missing measurements for '+name)
  const data=await runNative([req],[kind,source||path.join(temp,'empty'),path.join(temp,name)])
  bakes[name]=store.adopt(path.join(temp,name))
  if(!reply){
    await archiveTransport(data)
    return null
  }
  products[reply]=products[name]
  bakes[reply]=await store.put(data)
  return data
}

// Resolve each plan once per build. Both stages can read the same pages
// once the survey accepts the measurements or publishes a replacement.
const plans=new Map(['plots','pavement','west-pavement','fields','west-fields']
  .map(name=>[name,Promise.withResolvers()]))
function servePlan(name,id){
  return store.load(id,products[name+'-end'])
}
const junctionPlan=Promise.withResolvers()
async function compile(stage,openings){
  const surveying=stage==='survey'
  const output=path.join(folder,surveying?'compact':'full')
  fs.mkdirSync(output,{recursive:true})
  let total=0,reused=0
  const keys=new Map(),adjustments=new Map()
  const assemblies=new Map(),sources=new Map()
  let requested=0,restored=0
  // References live only in the local catalogue. Each packet carries its
  // own index across tile renumbering, and expires with its format recipe.
  if(!surveying)for(const {path,forms} of Object.values(priorTiles)){
    if(forms)for(const [ordinal,key] of forms)sources.set(key,[cached[path],ordinal])
  }
  async function unpackFiles(files){
    const writes=[]
    for(const [name,raw,info] of files){
      if(!/^[a-z0-9-]+$/.test(name)||!(raw instanceof Uint8Array))
        throw Error('Invalid compiler packet')
      const raster=name==='atlas'||name.startsWith('road-')||name.startsWith('cover-')
      const file=path.join(raster?output:folder,name+'.bin')
      const key=keys.get(name)
      if(key||name==='shared'||name.startsWith('unit-')){
        writes.push(packer.pack(raw).then(({data,adjustment})=>{
          if(adjustment){
            adjustments.set(name,adjustment)
            if(info&&info!==true)info.bytes+=adjustment
          }
          if(key)compiled[key]={path:path.relative(temp,file),size:data.length,info,forms:assemblies.get(name)}
          total+=data.length
          return write(file,data)
        }))
      }else writes.push(archive(file,raw).then(size=>{total+=size}))
    }
    await Promise.all(writes)
  }
  async function handle(url,req){
    if(url==='/openings')return await openings.lookup(stage,req)
    if(url==='/openings/save'){
      openings.save(stage,req)
      return null
    }
    if(surveying&&url==='/junctions/plan'){
      junctionPlan.resolve(req)
      return null
    }
    if(!surveying&&url==='/plan/junctions'){
      const words=await junctionPlan.promise
      if(!words)throw Error('Missing junction plan')
      return words
    }
    if(!surveying&&url.startsWith('/plan/')){
      const name=url.slice(6),id=await plans.get(name)?.promise
      if(!id)throw Error('Missing physical plan '+name)
      return servePlan(name,id)
    }
    if(surveying&&url.startsWith('/drawing/')){
      const id=url.slice(9),job=drawings.get(id)
      if(!job)throw Error('Unexpected district drawing '+id)
      const name=districts.get(id)
      bakes[name]=await store.plan(req)
      job.resolve(bakes[name])
      return null
    }
    if(url.startsWith('/district/')){
      const id=url.slice(10),job=drawings.get(id)
      const plan=job?await job.promise:bakes[districts.get(id)]
      if(!plan)throw Error('Unknown district plan '+url)
      return store.load(plan)
    }
    if(url==='/trees'||url==='/houses'){
      const source=url==='/trees'?treeSource:houseSource
      if(!source)return null
      return store.load(source)
    }
    if(surveying&&(url==='/trees/save'||url==='/houses/save')){
      const name=url.split('/')[1]
      bakes[name]=await store.plan(req)
      return null
    }
    if(!url.startsWith('/city/')&&!url.startsWith('/survey/'))await nativeReady
    if(url==='/cover')return await runNative([req],['cover'])
    if(surveying&&url==='/terrain-match'){
      const found=restoreSurvey(req)
      return found?undefined:null
    }
    const pavement=url.match(/^\/(west-)?pavement\/(sections|index)$/)
    if(surveying&&pavement){
      const name=(pavement[1]??'')+'pavement',index=name+'-sections'
      if(pavement[2]==='index'){
        bakes[index]=await store.plan(req)
        return null
      }
      if(previousProducts[index]!==panelRecipe||!valid(bakes[index])||!valid(bakes[name]))return null
      const entries=await store.load(bakes[index]),header=Buffer.alloc(4)
      header.writeUInt32LE(entries.length)
      return Buffer.concat([header,entries,await store.load(bakes[name])])
    }
    const product=url.match(/^\/(west-)?(roads|cover-match|fields|walks|plots|forms|junctions|pavement|fittings)(\/save|\/accept)?$/)
    if(product){
      const [,region='',kind,action]=product
      const plan=plans.get(region+kind)
      if(plan&&!surveying)throw Error('Only the survey can resolve '+url)
      const name=region+kind+(plan?'':'-'+stage)
      if(kind==='pavement')products[name+'-sections']=panelRecipe
      if(action==='/accept'){
        if(kind!=='fields'||!products[name+'-end'])throw Error('Unexpected plan acceptance '+url)
        plan.resolve(bakes[name])
        console.log('Reused planting plan after site checks',name)
        return null
      }
      if(action==='/save'){
        const bytes=kind==='fittings'?await runNative([req],['fittings']):req
        if(kind==='fields')products[name+'-end']=bytes.readUInt32LE()
        bakes[name]=await store.plan(bytes)
        plan?.resolve(bakes[name])
        if(kind==='fittings')return bytes
        return null
      }
      const source={roads:groundRecipe,'cover-match':coverRecipe,fields:fieldRecipe,
        fittings:fittingRecipe,walks:walkRecipe,plots:plotRecipe,forms:formsRecipe,junctions:junctionRecipe,pavement:pavementRecipe}[kind]
      let input=req
      if(kind==='fields'){
        const end=4+input.readUInt32LE()
        products[name+'-site']=digest(input.subarray(4,end))
        input=input.subarray(end)
      }
      const key=products[name]=createHash('sha256').update(source).update(input).digest('hex')
      if(previousProducts[name]!==key||!bakes[name]||!valid(bakes[name]))return null
      if(plan){
        if(kind==='fields'){
          products[name+'-end']=previousProducts[name+'-end']
          if(products[name+'-site']!==previousProducts[name+'-site'])
            return store.load(bakes[name])
        }
        plan.resolve(bakes[name])
        console.log('Reused shared plan',name)
        return servePlan(name,bakes[name])
      }
      if(kind==='cover-match'||kind==='roads'){
        const prefix=path.relative(temp,output)+'/'+(kind==='roads'?'road-':'cover-')
        if(!restoreSet(file=>file.startsWith(prefix)))return null
      }
      console.log('Reused',name)
      return store.load(bakes[name])
    }
    if(!surveying&&url==='/courses')return execFileSync(native,['courses'],{input:req,maxBuffer:2*1024*1024})
    const job=url.match(/^\/(transport|surfaces|lanterns)(\/match)?$/)
    if(job){
      const [,id,lookup]=job
      if(id==='transport'&&!surveying)throw Error('Only the survey can bake daylight')
      const name=id==='transport'?id:id+'-'+stage
      return bake(req,id,name,lookup)
    }
    if(url==='/layout'||!surveying&&url==='/visibility')
      return await runNative([req],[url.slice(1)])
    if(!surveying&&url==='/assemblies'){
      const matches={}
      for(const [name,forms] of JSON.parse(req)){
        assemblies.set(name,forms)
        for(const [,key] of forms){
          requested++
          const source=sources.get(key)
          if(!source||!valid(source[0]))continue
          const [id,slot]=source
          const slots=matches[id]??={}
          slots[slot]=key
          restored++
        }
      }
      return JSON.stringify(matches)
    }
    if(!surveying&&/^\/assemblies\/[0-9a-f]{64}$/.test(url))
      return gunzipSync(await store.load(url.slice('/assemblies/'.length)))
    if(url==='/tiles'||url==='/libraries'){
      // Resolve a batch before drawing runs, LODs or packed columns.
      const library=url==='/libraries'
      const batch=JSON.parse(req)
      const matches=batch.map(([id,digest])=>{
        if(!Number.isSafeInteger(id)||id<0||!/^[0-9a-f]{64}$/.test(digest))throw Error('Invalid tile')
        const name=(library?'shapes-':'')+id
        const key=(library?'library':'street')+'/'+digest,old=priorTiles[key]
        keys.set(name,key)
        if(!old)return null
        const file=path.join(folder,name+'.bin')
        if(!restore(old.path,file))return null
        compiled[key]={...old,path:path.relative(temp,file)}
        if(!library)reused++
        total+=old.size
        return old.info
      })
      return JSON.stringify(matches)
    }
    if(surveying&&/^\/survey\/((?:horizon|wallingford)\/\d+|field\/\d+\/\d+)$/.test(url)){
      await survey(url.slice(8),req)
      return null
    }
    if(url==='/city/packets'){
      await unpackFiles(req)
      return null
    }
    if(url==='/city/fields.bin'||url==='/city/lamps.bin'||url==='/city/skyline.bin'){
      const directory=url==='/city/skyline.bin'?folder:output
      const size=await archive(path.join(directory,path.basename(url)),req)
      total+=size
      return null
    }
    if(url==='/unit-context'||url==='/unit-light'||url==='/paint-slots'){
      const name=url.slice(1)+'-'+stage
      bakes[name]=await store.put(req)
      products[name]=true
      return null
    }
    if(url==='/city/units.json'||url==='/city/tiles.json'||url==='/city/doors.json'){
      let raw=req
      // The native writer supplies the actual decimal offset lengths.
      // Cached pages already include these in their decoded budgets.
      if(adjustments.size&&url!=='/city/doors.json'){
        const tiles=JSON.parse(raw),prefix=url==='/city/units.json'?'unit-':''
        for(let i=0;i<tiles.length;i++)tiles[i].bytes+=adjustments.get(prefix+i)??0
        raw=Buffer.from(JSON.stringify(tiles))
      }
      await write(path.join(folder,path.basename(url)),raw)
      if(url==='/city/doors.json')finishSurvey()
      total+=raw.length
      return null
    }
    throw Error('Unknown compiler request '+url)
  }
  try{
    const file=path.join(output,'fields.bin'),slot=path.relative(temp,file)
    const fieldsReady=previousProducts.fieldGrid===products.fieldGrid&&restore(slot,file)
    if(fieldsReady){
      total+=fs.statSync(path.join(objects,cached[slot])).size
      console.log('Reused field grid',stage)
    }
    const {tiles,instances,phases}=await runStage({stage,temp,html,options:{reliefWorkers:workers,fieldsReady,
      freshDrawing:!surveying&&!Object.keys(priorTiles).length,
      districtIds:[...districts.keys()],drawIds:surveying?[...drawings.keys()]:[],houseRecipes,formRecipes,treeRecipes}},handle)
    if(requested)console.log('Relief assemblies in changed packets:',restored,'reused of',requested)
    console.log(stage,'elapsed ms',phases)
    if(surveying)console.log(elapsed(),'Survey and compact atlas',Math.round(total/1024),'KiB compressed')
    else console.log(elapsed(),'Shared streets',tiles,'tiles,',reused,'reused before packing,',instances,'instances,',Math.round(total/1024),'KiB compressed')
  }finally{
    // A failed survey must release the other stage's outstanding reads.
    if(surveying)for(const plan of [junctionPlan,...plans.values(),...drawings.values()])plan.resolve(null)
    openings.close(stage)
  }
}
// The garden and valley have different sample pitches. Keep the planted
// tree list and the offsets of its 64 m soil pages in the same local file.
function habitat({step,uses,stems,pages}){
  const header=Buffer.from(JSON.stringify({step,uses,stems}))
  const data=pages.map(text=>Buffer.from(text,'base64'))
  const offsets=Buffer.alloc((data.length+1)*4)
  let end=offsets.length+header.length
  offsets.writeUInt32LE(end,0)
  data.forEach((p,i)=>offsets.writeUInt32LE(end+=p.length,4*i+4))
  return Buffer.concat([offsets,header,...data])
}

// Both the Metal projector and the browser consume these artwork layers.
const scans='assets/materials/scans.bin'
const scanAtlas='src/lighting/scanAtlas.js'
const habitats={botanic:'src/data/botanicHabitat.js',crawley:'src/data/crawleyHabitat.js'}
// Keep the linear grey panels separate until upload. Packing unrelated
// channels as RGB before WebP encoding would subsample the relief. Each
// filtered sheet can be decoded while the next is still arriving.
async function compactScans(bytes){
  const {scanSheets}=await import(path.join(root,scanAtlas))
  const {createCanvas,loadImage}=require('@napi-rs/canvas')
  const n=512,canvas=createCanvas(2*n,2*n+n/2),ctx=canvas.getContext('2d',{alpha:false})
  ctx.imageSmoothingQuality='high'
  const frames=[]
  for(const sheet of scanSheets(bytes)){
    const image=await loadImage(sheet)
    ctx.drawImage(image,0,0,canvas.width,canvas.height)
    const frame=canvas.encodeSync('webp',80),size=Buffer.alloc(4)
    size.writeUInt32LE(frame.length)
    frames.push(size,frame)
  }
  return Buffer.concat(frames)
}
async function artwork(){
  const bytes=await fs.promises.readFile(path.join(root,scans))
  await archive(path.join(folder,'scans.bin'),bytes)
  const compact=path.join(folder,'compact/scans.bin')
  const key=products.scans=createHash('sha256').update(compactScans.toString()).update(bytes)
    .update(fs.readFileSync(path.join(root,scanAtlas))).update(fs.readFileSync(path.join(root,'src/lighting/surfaceCuts.js'))).digest('hex')
  if(previousProducts.scans!==key||!restoreFiles([path.relative(temp,compact)]))
    await archive(compact,await compactScans(bytes))
  for(const [name,file] of Object.entries(habitats))
    await archive(path.join(folder,name+'.bin'),habitat(await import(path.join(root,file))))
}

async function payload(name,files,encode){
  const modules=await Promise.all(files.map(file=>import(path.join(root,file))))
  bundleInputs[name]=(await nodeInputs(files)).sort()
  const data=await compress(encode(...modules))
  await fs.promises.writeFile(path.join(site,name),data)
}

async function main(){
  if(process.argv.includes('--world'))return city()
  const skip=new Set(process.argv.filter(arg=>arg.startsWith('--skip=')).map(arg=>arg.slice(7)))
  if(!skip.has('cat-close.bin')){
    const {close}=await (catBundle??=catCuts())
    bundleInputs['cat-close.bin']=[catFile]
    await fs.promises.writeFile(path.join(site,'cat-close.bin'),await compress(close))
  }
  if(!skip.has('rooms.bin')){
    require('../src/renderers/webgpu/rooms.cjs')(site)
    bundleInputs['rooms.bin']=await nodeInputs(['src/renderers/webgpu/rooms.cjs'])
  }
  await Promise.all([
    !skip.has('places.bin')&&openingMap(),
    !skip.has('nursery.bin')&&viewer('nursery.bin',false,nursery),
    !skip.has('people.bin')&&payload('people.bin',[peopleFile],people=>people.default),
    !skip.has('actors.bin')&&payload('actors.bin',actorFiles,(...actors)=>Buffer.from(JSON.stringify(actors))),
    !skip.has('cattle.bin')&&payload('cattle.bin',['src/activity/bovineData.js'],data=>Buffer.from(JSON.stringify(data))),
    !skip.has('steps.bin')&&payload('steps.bin',['src/data/footsteps.js','src/data/hoofbeats.js'],
      ({footsteps},{strikes})=>Buffer.from(JSON.stringify({footsteps,strikes}))),
    !skip.has('viewer.bin')&&viewer('viewer.bin'),
    !skip.has('webgpu.bin')&&viewer('webgpu.bin',true)
  ])
  fs.writeFileSync(path.join(temp,'bundle-inputs.json'),JSON.stringify(bundleInputs))
}
// Both compiler stages begin on this exact surface.
// Districts apply their own railway and foundation levels afterwards.
async function gradedRelief(previous,terrainRecipe){
  const file=path.join(temp,'relief.bin')
  const key=products.relief=recipeFor(digest(terrain)+terrainRecipe+gradedRelief.toString(),['src/landscape/grade.js','src/data/heights.js'])
  if(previous===key&&restore('relief.bin',file)){
    console.log('Reused initial survey')
    return fs.promises.readFile(file)
  }
  const [{gradeRow},{extent,horizon}]=await Promise.all([
    import('../src/landscape/grade.js'),import('../src/data/heights.js')
  ])
  const bytes=gunzipSync(terrain)
  const values=new Uint16Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/2)
  const cols=extent[3],rows=extent[4],valley=values.subarray(cols*rows)
  if(valley.length!==horizon[3]*horizon[4])throw Error('Unexpected survey dimensions')
  for(let j=0;j<rows;j++)gradeRow(values,j*cols,values,j*cols,cols,j,valley)
  // Keep the grade rule shared with the source viewer. Rust packs both
  // grids after the last call that can consult the original valley.
  await nativeReady
  const packed=await runNative([bytes],['terrain','relief',String(cols),String(rows),String(horizon[3])])
  await write(file,packed)
  return packed
}
async function city(){
  html=fs.readFileSync(path.join(temp,'compiler.html'),'utf8')
  const scripts=await Promise.all([bundle('tools/compile-city.js'),bundle('tools/relief-worker.js'),
    bundle('tools/unit-compiler.js')])
  compiler=scripts[0]
  worker=scripts[1]
  terrain=fs.readFileSync(path.join(root,'src/data/terrain.bin'))
  const manifest=path.join(cache,'city.json')
  const runtime=[process.version,process.versions.zlib,process.platform,process.arch,require('@napi-rs/canvas/package.json').version,
    require('esbuild').version,execFileSync('rustc',['--version']).toString().trim()].join('/')
  // Invalidate derived tiles for changes to the format or processing code.
  const deflateVersion=execFileSync('pkg-config',['--modversion','libdeflate'])
  const format=createHash('sha256').update(archive.toString()).update(tileWorkers.toString()).update(deflateVersion)
  for(const file of [...geometrySources,...tileSources.map(name=>'tools/'+name+'.rs'),'tools/world.rs','tools/pack-city.js','tools/compile-jobs.js','tools/compiled-forms.js','tools/city-packets.js','tools/instance-packing.js','tools/geometry-packing.js','src/world/placements.js',
    'tools/placement-list.js','src/core/instanceGeometry.js','src/core/normalField.js',
    'tools/relief.js','tools/relief-worker.js','tools/aerial.js','tools/visibility.js','tools/finishes.js','src/core/facade.js','src/core/occlusion.js','src/core/instanceRuns.js','lib/three.module.min.js','lib/three.core.min.js','.cache/oxford/node_modules/meshoptimizer/package.json'])
    format.update(fs.readFileSync(path.join(root,file)))
  const recipe=format.update(worker).digest('hex')
  // The survey writer can change without changing a single tile. The
  // packer sees its geometry and lighting through the tile inputs.
  const terrainRecipe=createHash('sha256').update(runtime).update(deflateVersion)
    .update(fs.readFileSync(path.join(root,'tools/world.rs')))
    .update(fs.readFileSync(path.join(root,'tools/terrain.rs'))).digest('hex')
  surveyRecipe=createHash('sha256').update(terrainRecipe).update(survey.toString())
    .update(fs.readFileSync(path.join(root,'tools/ground-archive.js'))).digest('hex')
  // Road outlines and projected profiles arrive with the request. Atlas
  // dimensions and sampling also depend on the profile and terrain code.
  // Road and cover hits restore the compressed packets directly.
  groundRecipe=recipeFor(runtime+archive.toString()+deflateVersion,['tools/city-packets.js','src/landscape/terrain.js','src/engine/profile.js',
    'src/landscape/carriageway.js','src/landscape/roadMesh.js','src/survey/chequers.js','src/survey/chequersKitchen.js',
    'src/survey/chequersCellar.js','src/survey/chequersDrawing.js','src/architecture/geometry/planRegister.js',
    'src/survey/goldenNorth.js','src/survey/goldenCross.js','src/survey/foundations.js','src/survey/floorPlates.js',
    'src/architecture/geometry/sketch.js','src/landscape/earthworks.js',
    'src/survey/southRoads.js','src/survey/plainSurvey.js','src/survey/levels.js'],
    ['tools/ground-archive.js','tools/cover.rs','src/landscape/ground.js','src/landscape/roads.js'])
  coverRecipe=recipeFor(groundRecipe,['src/landscape/coverGrid.js','src/landscape/cover.js','src/landscape/v2/soil.js',
    'src/landscape/v2/cultivation.js','src/landscape/pageColumns.js','tools/cover-pages.js','tools/habitat-pages.js'])
  const streets=['src/survey/plotscape.js']
  // The field planner queries the resolved mask. Changes to drawing
  // accepted plots or laying individual stones cannot move a hedge.
  fieldRecipe=recipeFor(runtime,['tools/field-plan.js'],['src/survey/plotIndex.js'])
  plotRecipe=recipeFor(runtime,['src/data/plots.js','src/survey/streetProfile.js','src/survey/southRoads.js'],[...streets,'src/survey/plotIndex.js'])
  // The panel cutter samples Osney decks between the supplied kerbs.
  pavementRecipe=recipeFor(runtime,['src/survey/pavementArchive.js','src/districts/west/osneyLevels.js'],streets)
  junctionRecipe=recipeFor(runtime,[],['src/landscape/roadPlan.js','tools/street-cuts.js','tools/form-columns.js'])
  panelRecipe=recipeFor(runtime,[],['src/survey/pavementPlan.js','src/survey/pavementArchive.js'])
  fittingRecipe=recipeFor(runtime,['src/world/fittings.js'],['tools/world.rs','tools/fitting-archive.js'])
  products.openings=recipeFor(runtime,['tools/opening-archive.js'],['src/core/reveals.js','tools/opening-jobs.cjs'])
  // The route job reads the resolved plot mask, paving and obstacles.
  // Crossing rules and deck heights can change without moving those
  // columns. The builders that produced the columns need no replay here.
  walkRecipe=recipeFor(runtime,['tools/walk-archive.js','src/survey/walkingGround.js','src/survey/plotIndex.js'])
  formsRecipe=recipeFor(runtime,['tools/construction-forms.js'])
  // Each family owns its drawing module and its imports. Surveyed
  // dimensions arrive separately, one call per house in each stage.
  products.houses=recipeFor(runtime,['tools/house-plans.js'])
  for(const [file,info] of Object.entries(graph)){
    if(!file.startsWith('src/'))continue
    const owner=file.slice(4,-3)
    for(const edge of info.imports){
      if(edge.path==='src/architecture/districtPlan.js'&&file.startsWith('src/districts/')){
        const id=file.slice('src/districts/'.length,-3)
        const name='district-'+id.replaceAll('/','.')
        products[name]=recipeFor(products.houses,[file],['tools/district-jobs.cjs','tools/district-plans.js'])
        districts.set(id,name)
      }
      if(edge.path==='src/architecture/housePlan.js')houseRecipes[owner]=recipeFor(products.houses,[file])
      if(edge.path==='src/architecture/forms.js')formRecipes[owner]=recipeFor(formsRecipe,[file])
    }
  }
  // A stand and a field use different branch reductions. Neither grows
  // from the current bark material, placement rules or survey coordinates.
  products.trees=recipeFor(runtime,['tools/tree-archive.js'])
  for(const family of ['field','stand']){
    const file='src/landscape/v2/'+family+'Form.js'
    if(graph[file])treeRecipes[family]=recipeFor(products.trees,[file])
  }
  recipeSources.clear()
  // Sample the original sheet only when the sheet, sampling code or
  // rasteriser changes. Seasonal colours and worked parcels live downstream.
  const sheet=html.match(/data-cover="(assets\/maps\/[\w.-]+\.webp)"/)[1]
  const grid=createHash('sha256').update(runtime)
  for(const file of [sheet,'src/landscape/v2/fieldMap.js','src/landscape/v2/fieldSurface.js',
    'src/core/raster.js','src/engine/profile.js'])grid.update(fs.readFileSync(path.join(root,file)))
  products.fieldGrid=grid.digest('hex')
  const inputs=createHash('sha256').update(recipe).update(surveyRecipe).update(coverRecipe).update(fieldRecipe).update(walkRecipe).update(pavementRecipe).update(fittingRecipe)
  // Compiler images are inputs even on a complete hit, when no stage
  // requests them to populate the dependency list for the next build.
  for(const file of [scans,scanAtlas,'src/lighting/surfaceCuts.js',...Object.values(habitats)]){
    dependencies.add(file)
    inputs.update(fs.readFileSync(path.join(root,file)))
  }
  for(const [file] of html.matchAll(/assets\/[\w-]+\/[\w.-]+\.(?:webp|jpg)/g)){
    dependencies.add(file)
    inputs.update(fs.readFileSync(path.join(root,file)))
  }
  for(const file of [...compilerTools,'tools/build-city.cjs','tools/build-units.cjs','tools/unit-light.cjs','tools/opening-jobs.cjs','tools/district-jobs.cjs','src/lighting/transportLayout.js','tools/lanterns.rs','tools/transport.rs','tools/surfaces.rs','tools/terrain.rs','tools/cover.rs'])
    inputs.update(fs.readFileSync(path.join(root,file)))
  // A new drawing may be entirely absent from the compiler bundle.
  for(const name of districts.values())inputs.update(products[name])
  inputs.update(scripts[2])
  const key=inputs.update(groundRecipe).update(html).update(compiler).update(terrain).digest('hex')
  // An address edit reads only its survey and the light pages in play.
  // Leave the full compiler's tile catalogue off this path.
  const unitJobs=['unit-compiler',...['survey','drawing'].flatMap(stage=>
    ['paint-slots-','unit-light-','unit-context-'].map(prefix=>prefix+stage))]
  async function saveUnits(){
    const data=await import(path.join(root,unitSource))
    const survey=Object.fromEntries(unitJobs.map(name=>[name,bakes[name]]))
    const prefix=path.relative(temp,folder)+'/'
    for(const [file,id] of Object.entries(checksums)){
      if(file.startsWith(prefix)&&/\/(lamps|transport|light-\d+)\.bin$/.test(file))
        survey[file.slice(prefix.length)]=id
    }
    const owners={}
    for(const id of districts.keys())owners['src/districts/'+id+'.js']={id,drawing:true}
    // A private joinery or roof module travels with its builder. Stop at
    // the first import also used in the surrounding street or the viewer.
    const eagle='src/districts/north/eagle.js'
    const privateFiles=new Set([eagle]),outside=new Set(['tools/compile-city.js'])
    for(const file of outside)for(const edge of graph[file].imports)
      if(!edge.external&&edge.path!==eagle)outside.add(edge.path)
    for(const file of privateFiles){
      owners[file]={id:'north/eagle'}
      for(const {path,external} of graph[file].imports)
        if(!external&&path.startsWith('src/districts/north/')&&!outside.has(path))
          privateFiles.add(path)
    }
    await Promise.all(Object.entries(owners).map(async([file,owner])=>{
      owner.boundary=await districtJobs.boundary(path.join(root,file),owner.drawing)
    }))
    survey['paint-index']=checksums[prefix+'tiles.json']
    for(const file of Object.keys(owners))delete colours[file]
    const sources=[unitSource,...Object.keys(owners),...Object.keys(colours)]
    fs.writeFileSync(path.join(temp,'units.json'),JSON.stringify({data,state:{survey,owners,colours},sources}))
  }
  function saveDependencies(files){
    fs.writeFileSync(path.join(temp,'dependencies.json'),JSON.stringify(files))
  }
  fs.mkdirSync(objects,{recursive:true})
  function catalogue(file){
    try{return JSON.parse(fs.readFileSync(file))}
    catch(error){
      if(error.code==='ENOENT'||error instanceof SyntaxError)return null
      throw error
    }
  }
  const last=catalogue(manifest)
  let initial
  if(last?.runtime===runtime&&last.checksums&&last.bakes&&last.stamps){
    store.remember(last)
    cached=last.checksums
    initial=last.products?.relief
    if(last.products?.trees===products.trees&&last.bakes.trees&&valid(last.bakes.trees))
      treeSource=last.bakes.trees
    if(last.products?.houses===products.houses&&last.bakes.houses&&valid(last.bakes.houses))
      houseSource=last.bakes.houses
    bakes={...last.bakes}
    previous=last.packets
    if(last.recipe===recipe)priorTiles=last.compiled
    previousProducts=last.products??{}
    if(last.key===key&&last.dependencies.every(file=>dependencies.has(file))&&
       unitJobs.every(name=>bakes[name]&&valid(bakes[name]))&&Object.values(cached).every(valid)){
      const dirs=new Set()
      for(const name of Object.keys(cached)){
        const dest=path.join(temp,name),dir=path.dirname(dest)
        if(!dirs.has(dir)){
          fs.mkdirSync(dir,{recursive:true})
          dirs.add(dir)
        }
        restore(name,dest)
      }
      finishSurvey()
      saveDependencies([...dependencies].sort())
      await saveUnits()
      console.log('Reusing compiled city')
      return
    }
  }
  bakes['unit-compiler']=await store.put(scripts[2])
  products['unit-compiler']=true
  const openingHash=bakes.openings
  const openings=openingJobs(previousProducts.openings===products.openings&&openingHash&&valid(openingHash)
    ?fs.readFileSync(path.join(objects,openingHash)):null)
  fs.mkdirSync(path.join(folder,'terrain'),{recursive:true})
  for(const [id,name] of districts){
    const hash=bakes[name]
    if(previousProducts[name]!==products[name]||!hash||!valid(hash))
      drawings.set(id,Promise.withResolvers())
  }
  try{
    // Compile Rust in parallel with parsing, grading and the western survey.
    nativeReady=prepareNative(runtime,deflateVersion)
    const [relief,script]=await Promise.all([gradedRelief(initial,terrainRecipe),
      drawings.size&&districtJobs(root,[...drawings.keys()]),compileGeometry(temp)])
    terrain=relief
    await Promise.all([['city',compiler],['relief-worker',worker],['district-worker',script]]
      .filter(([,bytes])=>bytes).map(([name,bytes])=>fs.promises.writeFile(path.join(temp,name+'.mjs'),bytes)))
    if(districts.size)console.log('District plans',districts.size-drawings.size,'reused of',districts.size)
    console.log('Compiling survey and shared streets:',parallel?'parallel':'sequential',workers,'relief workers,',tileThreads,'Rust tile workers')
    const survey=compile('survey',openings)
    const draw=()=>compile('drawing',openings)
    await Promise.all([nativeReady,artwork(),survey,parallel?draw():survey.then(draw)])
  }finally{
    await packer.close()
  }
  const files=[...dependencies].sort()
  saveDependencies(files)
  const cells=await openings.finish()
  if(cells)bakes.openings=await store.put(cells)
  console.log(hits,'cached archives,',Object.keys(packets).length,'distinct packets')
  // Retire cached products no longer used by the world.
  bakes=Object.fromEntries(Object.entries(bakes).filter(([name])=>Object.hasOwn(products,name)))
  await saveUnits()
  const keep=store.retain(checksums,bakes)
  const staged=path.join(temp,'city.json')
  fs.writeFileSync(staged,JSON.stringify({key,runtime,recipe,compiled,dependencies:files,packets,checksums,bakes,stamps,products}))
  fs.renameSync(staged,manifest)
  for(const file of fs.readdirSync(objects))
    if(/^[a-f0-9]{64}$/.test(file)&&!keep.has(file))fs.unlinkSync(path.join(objects,file))
}
module.exports.compileGeometry=compileGeometry
module.exports.unitCompiler=()=>bundle('tools/unit-compiler.js')
if(require.main===module)main().catch(error=>{console.error(error);process.exitCode=1})
