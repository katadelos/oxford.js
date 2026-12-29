// Compile the survey and shared streets from the same module snapshot. A loopback
// server keeps the terrain and scene bytes off the browser debug protocol.
const {spawn,execFile,execFileSync}=require('node:child_process')
const {once}=require('node:events')
const path=require('node:path')
const fs=require('node:fs')
const http=require('node:http')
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
const site=process.argv[2]||path.join(root,'dist/pages')
const folder=path.join(site,'src/data')

// Keep one complete previous city. A changed street can renumber tiles,
// so look up compressed packets by input bytes, never by tile number.
const webgpu=process.argv[3]==='--webgpu'
const windrushOnly=process.argv[3]==='--windrush'
const pagesOnly=webgpu||windrushOnly||process.argv[3]==='--pages-only'
const cache=path.join(root,'.cache/oxford/city')
const temp=path.dirname(site)
const native=path.join(root,'.cache/oxford/world-compiler')
const nativeRecipes={}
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
let previousProducts={},groundRecipe,coverRecipe,fieldRecipe,walkRecipe,plotRecipe,pavementRecipe,fittingRecipe,surveyRecipe,formsRecipe,graph
const newBakes=new Set()
let previous={},priorTiles={},hits=0
const compiled={}
const checksums={}
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
const started=performance.now()
const elapsed=()=>((performance.now()-started)/1000).toFixed(1)+'s'

// The catalogue assigns logical slots. Unchanged objects stay put when a
// spatial split renumbers the whole street. Only link the delivery tree.
const objects=path.join(cache,'objects')
let cached={},bakes={},previousStamps={}
const stamps={}
function stamp(file){
  const {ino,size,mtimeNs}=fs.statSync(file,{bigint:true})
  return ino+'-'+size+'-'+mtimeNs
}
function valid(hash){
  if(stamps[hash])return true
  const file=path.join(objects,hash)
  try{
    const current=stamp(file)
    if(previousStamps[hash]!==current&&digest(fs.readFileSync(file))!==hash)return false
    stamps[hash]=current
    return true
  }catch(e){
    if(e.code==='ENOENT')return false
    throw e
  }
}
function restore(name,file){
  const hash=cached[name]
  if(!hash||!valid(hash))return false
  // Standalone embeds the same survey and lamp bytes as the hosted city.
  const lighting=!pagesOnly&&/^(transport|light-\d+|desktop\/lamps)\.bin$/.test(path.relative(folder,file))
  if(lighting||file.endsWith('.json')||file===path.join(temp,'relief.bin'))fs.linkSync(path.join(objects,hash),file)
  checksums[path.relative(temp,file)]=hash
  return true
}
async function write(file,data){
  await fs.promises.writeFile(file,data)
  const hash=digest(data)
  checksums[path.relative(temp,file)]=hash
  if(!valid(hash)){
    // Replacing a damaged link must leave a published snapshot intact.
    const incoming=file+'.incoming'
    fs.linkSync(file,incoming)
    fs.renameSync(incoming,path.join(objects,hash))
    stamps[hash]=stamp(file)
  }
}

async function archive(file,raw,level=6){
  if(windrushOnly){
    const {bavail,bsize}=fs.statfsSync(site)
    if(bavail*bsize<225*1024**2)throw Error('Insufficient space for the regional viewer')
  }
  // Street packets were already matched before any derived geometry.
  if(!/^\d+\.bin$/.test(path.basename(file))){
    const key=level+'-'+createHash('sha256').update(raw).digest('hex')
    packets[key]=path.relative(temp,file)
    if(previous[key]&&restore(previous[key],file)){
      hits++
      return fs.statSync(path.join(objects,cached[previous[key]])).size
    }
  }
  const data=await compress(raw,{level,chunkSize:128*1024})
  await write(file,data)
  return data.length
}

// A regional grade edit can affect a single band. Keep the compressed
// files belonging to untouched bands without unpacking their heights.
async function survey(name,bytes){
  const [sheet,width,side]=name.split('/')
  const files=[]
  if(side){
    const columns=Number(width),size=Number(side)
    if(!size||size>1024||!columns||!bytes.length||bytes.length%(2*columns)||bytes.length>2*columns*size)
      throw Error('Invalid terrain row')
    for(let i=0;i<columns;i+=size)files.push(path.join(folder,'terrain',i+'-'+sheet+'.bin'))
  }else files.push(path.join(folder,sheet+'.bin'))
  const key=createHash('sha256').update(surveyRecipe).update(bytes).digest('hex')
  const rows=products.terrainRows??={}
  rows[name]=key
  if(previousProducts.terrainRows?.[name]===key&&restoreFiles(files.map(file=>path.relative(temp,file))))return
  await nativeReady
  const data=await runNative([bytes],side?['terrain','row',width,side]:['terrain',sheet,width])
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
const districtTools=['tools/district-modules.cjs','tools/district-colours.cjs','tools/district-edit.cjs',
  'tools/unit-workers.cjs','tools/repaint.cjs']
const colours={},palette={}
const link=require('./district-edit.cjs').link(colours,palette)
let districtCache
const dependencies=new Set([...districtTools,'tools/tile-workers.cjs',...tileSources.map(name=>'tools/'+name+'.rs'),'tools/world.rs','tools/terrain.rs','tools/cover.rs','tools/lanterns.rs','tools/transport.rs','tools/surfaces.rs',
  'tools/build.py','tools/build-city.cjs','tools/build-units.cjs','tools/unit-light.cjs','tools/opening-jobs.cjs','tools/district-jobs.cjs','src/lighting/transportLayout.js','src/data/terrain.bin'])
// The compiler needs the survey source and painting URLs, not the viewer UI.
let html
// Budget both unculled layouts before allocating private worker heaps.
// A container may see the entire host's CPUs and physical RAM.
const memory=Math.min(totalmem(),process.constrainedMemory()||Infinity)/1024**3
const parallel=memory>=14&&availableParallelism()>=4
const workers=parallel&&memory>=20?Math.min(6,Math.floor((availableParallelism()-2)/2)):0
const tileThreads=parallel?Math.max(2,Math.min(8,availableParallelism()-workers-2)):1
const packer=tileWorkers(native,tileThreads)
const districts=new Map(),drawings=new Map()
let districtWorker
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
const unitSource='src/districts/central/highShops.js'
const nursery='src/landscape/v2/nursery.js'
let nurseryBundle
async function bundle(entry,prebuilt=false,gpu=false,name){
  const unit=entry==='tools/unit-compiler.js'
  const survey=entry==='tools/compile-city.js',offline=name==='offline.bin'
  const modules=(survey||offline)&&await (districtCache??=require('./district-modules.cjs')(root,cache))
  // The viewer can be opened directly from disk. Embed the worker and
  // track its transitive imports in each viewer's incremental build.
  const trees=entry==='src/app.js'?await (nurseryBundle??=bundle(nursery)):null
  const result=await build({
    absWorkingDir:root,nodePaths:[path.join(root,'.cache/oxford/node_modules')],entryPoints:[entry],
    // Use the same installation whose version enters the packet recipe.
    // A pinned scene can also have a node_modules directory above it.
    alias:{three:'./lib/three.module.min.js',meshoptimizer:'./.cache/oxford/node_modules/meshoptimizer'},
    plugins:[{name:'world-inputs',setup(ctx){
      if(unit){
        ctx.onResolve({filter:/terrain\.js$/},args=>{
          if(path.resolve(args.resolveDir,args.path)===path.join(root,'src/landscape/terrain.js'))
            return {path:path.join(root,'tools/unit-terrain.js')}
        })
        ctx.onLoad({filter:/\/core\/device\.js$/},()=>({contents:"export const mobile=import.meta.url.endsWith('?mobile')"}))
      }
      if(name==='offline.bin'){
        ctx.onLoad({filter:/\/highShops\.js$/},async()=>{
          const names=Object.keys(await import(path.join(root,unitSource)))
          return {contents:'export const {'+names.join(',')+'}=globalThis.oxfordUnits'}
        })
      }
      // The source viewer and compiler run the construction pass.
      // Hosted entry points receive its resolved products.
      if(prebuilt)ctx.onResolve({filter:/^\.\.?\/.*\.js$/},args=>{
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
      if(unit||entry==='tools/compile-city.js')
        ctx.onResolve({filter:/\.pixels\.js$/},args=>({path:args.path,external:true,sideEffects:false}))
      // The regional pass never enters the Oxford building loop. Cut
      // the edge before traversal so a college edit doesn't invalidate
      // the western survey or pull its district builders into the page.
      if(windrushOnly&&entry==='tools/compile-city.js')
        ctx.onResolve({filter:/^\.\/oxford\.js$/},args=>{
          if(args.importer===path.join(root,'src/world/construction.js'))
            return {path:args.path,external:true,sideEffects:false}
        })
      ctx.onLoad({filter:/\/lighting\/airData\.js$/},async()=>({
        contents:(await import('../src/lighting/airData.js')).default,loader:'binary'
      }))
      ctx.onLoad({filter:/\/activity\/people\/assets\.js$/},async()=>({
        contents:prebuilt?'export default await document.getElementById("terrain").payload("people.bin")':
          (await import('../src/activity/people/assets.js')).default,loader:prebuilt?'js':'binary'
      }))
    }},...(modules?[modules.plugin(windrushOnly?null:offline?link.offline:link.survey)]:[])],
    // Strip generated source-path comments from the compiler and worker.
    // A shared package symlink must not change every street's cache key.
    bundle:true,format:'esm',write:false,metafile:true,minify:!!trees||entry===nursery,minifyWhitespace:true,
    loader:{'.wgsl':'text'},
    define:{'import.meta.nursery':JSON.stringify(trees?.source??''),
      'import.meta.windrushOnly':String(windrushOnly),'import.meta.webgpu':String(gpu),'import.meta.worldCompiler':String(unit||entry==='tools/compile-city.js'),'import.meta.pagesOnly':String(pagesOnly),'import.meta.packed':String(entry==='src/app.js'),'import.meta.prebuilt':String(prebuilt)}
  })
  if(offline)fs.writeFileSync(path.join(temp,'palette.json'),JSON.stringify(palette))
  if(survey){
    graph=result.metafile.inputs
    const {reused,compiled,total}=await modules.finish(graph,windrushOnly)
    console.log('District modules:',compiled,'compiled,',reused,'reused of',total)
  }
  if(Object.values(result.metafile.outputs).some(file=>file.imports.some(edge=>edge.external)))
    throw Error('Unresolved import in '+entry)
  const inputs=new Set(Object.keys(result.metafile.inputs))
  if(trees)for(const file of trees.files)inputs.add(file)
  if(inputs.has(airFile))for(const file of await nodeInputs([airFile]))inputs.add(file)
  if(inputs.has(peopleFile)){
    // The hosted viewer requests people.bin. The download embeds its bytes.
    if(prebuilt)inputs.delete(peopleFile)
    else for(const file of await nodeInputs([peopleFile]))inputs.add(file)
  }
  // Installed dependencies are tracked by package and recipe.
  const files=[...inputs].filter(file=>!file.includes('node_modules/'))
  if(entry===nursery)return {files,source:result.outputFiles[0].text}
  if(name)bundleInputs[name]=files.filter(file=>file!==unitSource).sort()
  else for(const file of files)dependencies.add(file)
  return result.outputFiles[0].contents
}

async function viewer(name,prebuilt,gpu=false){
  const script=await bundle('src/app.js',prebuilt,gpu,name)
  const data=await compress(script)
  await fs.promises.writeFile(path.join(site,name),data)
  console.log(name,Math.round(script.length/1024),'KiB,',Math.round(data.length/1024),'KiB compressed')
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
  const count=restoreSet(name=>name.startsWith('pages/src/data/terrain/')||
    name==='pages/src/data/horizon.bin'||name==='pages/src/data/wallingford.bin')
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
  const writes=[archive(path.join(folder,'transport.bin'),data.subarray(0,table),4)]
  for(let id=0;id<count;id++){
    const at=table+Math.floor(id/strips)*slab+(id%strips)*plane
    const strip=Buffer.allocUnsafe(plane*layers)
    for(let k=0;k<layers;k++)data.copy(strip,k*plane,at+k*stride,at+k*stride+plane)
    writes.push(archive(path.join(folder,'light-'+id+'.bin'),strip,6))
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
async function bake(req,res,kind,name,lookup){
  const reply=kind==='transport'?null:name+'-reply'
  const source=bakes[name]&&valid(bakes[name])?path.join(objects,bakes[name]):null
  if(lookup){
    const columns=await buffer(req)
    const key=products[name]=createHash('sha256').update(nativeRecipes[kind]).update(columns).digest('hex')
    if(!source||key!==previousProducts[name])return res.writeHead(204).end()
    if(reply){
      if(previousProducts[reply]!==key||!bakes[reply]||!valid(bakes[reply]))return res.writeHead(204).end()
      products[reply]=key
    }else if(!restoreTransport())return res.writeHead(204).end()
    console.log('Reused',name)
    if(!reply)return res.end()
    return fs.createReadStream(path.join(objects,bakes[reply])).on('error',error=>res.destroy(error)).pipe(res)
  }
  if(!products[name])throw Error('Missing measurements for '+name)
  const data=await runNative(req,[kind,source||path.join(temp,'empty'),path.join(temp,name)])
  newBakes.add(name)
  if(!reply){
    await archiveTransport(data)
    return res.writeHead(204).end()
  }
  products[reply]=products[name]
  await fs.promises.writeFile(path.join(temp,reply),data)
  newBakes.add(reply)
  return res.end(data)
}

// Resolve each plan once per build. Publish a file only after the survey
// accepts the old measurements or finishes writing their replacement.
// Keep the file reference available to a sequential second layout too.
const plans=new Map(['plots','pavement','west-pavement','fields','west-fields']
  .map(name=>[name,Promise.withResolvers()]))
function servePlan(res,name,file){
  const size=products[name+'-end']
  const options=size===undefined?{}:{end:size-1}
  return fs.createReadStream(file,options).on('error',error=>res.destroy(error)).pipe(res)
}
async function compile(browser,hasTouch,openings){
  const output=path.join(folder,hasTouch?'mobile':'desktop')
  fs.mkdirSync(output,{recursive:true})
  const page=await browser.newPage({hasTouch})
  page.on('console',msg=>console.log(msg.text()))
  let origin,total=0,reused=0
  const keys=new Map(),adjustments=new Map()
  const layout=path.basename(output)
  async function unpackFiles(bytes){
    let offset=4+bytes.readUInt32LE()
    const index=JSON.parse(bytes.subarray(4,offset))
    const writes=[]
    for(const [name,length,info] of index){
      if(!/^[a-z0-9-]+$/.test(name)||!Number.isSafeInteger(length)||length<0||length>bytes.length-offset)
        throw Error('Invalid compiler packet')
      const shared=name==='western'||name==='oxford'||name==='outlines'
      const file=path.join(shared?folder:output,name+'.bin')
      const raw=bytes.subarray(offset,offset+length)
      offset+=length
      const key=keys.get(name)
      if(key||name==='shared'||name.startsWith('unit-')){
        writes.push(packer.pack(raw).then(({data,adjustment})=>{
          if(adjustment){
            adjustments.set(name,adjustment)
            if(info&&info!==true)info.bytes+=adjustment
          }
          if(key)compiled[key]={path:path.relative(temp,file),size:data.length,info}
          total+=data.length
          return write(file,data)
        }))
      }else writes.push(archive(file,raw).then(size=>{total+=size}))
    }
    if(offset!==bytes.length)throw Error('Unexpected compiler payload length')
    await Promise.all(writes)
  }
  async function handle(req,res){
    const url=req.url
    if('http://'+req.headers.host!==origin)return res.writeHead(403).end()
    if(req.method==='GET'){
      if(url==='/')return res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html)
      if(url==='/tools/district-worker.js'&&hasTouch&&districtWorker)
        return res.writeHead(200,{'Content-Type':'text/javascript'}).end(districtWorker)
      if(url==='/tools/relief-worker.js')
        return res.writeHead(200,{'Content-Type':'text/javascript'}).end(worker)
      if(url==='/tools/compile-city.js')
        return res.writeHead(200,{'Content-Type':'text/javascript'}).end(compiler)
      if(url==='/src/data/terrain.bin'||/^\/assets\/[\w-]+\/[\w.-]+\.(webp|jpg)$/.test(url)){
        dependencies.add(url.slice(1))
        if(url==='/src/data/terrain.bin')return res.end(terrain)
        return res.end(await fs.promises.readFile(path.join(root,url)))
      }
    }else if(req.method==='POST'&&req.headers.origin===origin){
      if(url==='/openings')return res.end(await openings.lookup(layout,await buffer(req)))
      if(url==='/openings/save'){
        openings.save(layout,await buffer(req))
        return res.writeHead(204).end()
      }
      if(!hasTouch&&url.startsWith('/plan/')){
        const name=url.slice(6),file=await plans.get(name)?.promise
        if(!file)throw Error('Missing physical plan '+name)
        return servePlan(res,name,file)
      }
      if(hasTouch&&url.startsWith('/drawing/')){
        const id=url.slice(9),job=drawings.get(id)
        if(!job)throw Error('Unexpected district drawing '+id)
        const name=districts.get(id),file=path.join(temp,name)
        await fs.promises.writeFile(file,await buffer(req))
        newBakes.add(name)
        job.resolve(file)
        return res.writeHead(204).end()
      }
      if(url.startsWith('/district/')){
        const id=url.slice(10),job=drawings.get(id)
        const file=job?await job.promise:districts.has(id)&&path.join(objects,bakes[districts.get(id)])
        if(!file)throw Error('Unknown district plan '+url)
        return fs.createReadStream(file).on('error',error=>res.destroy(error)).pipe(res)
      }
      if(url==='/trees'||url==='/houses'){
        const source=url==='/trees'?treeSource:houseSource
        if(!source)return res.writeHead(204).end()
        return fs.createReadStream(source).on('error',error=>res.destroy(error)).pipe(res)
      }
      if(hasTouch&&(url==='/trees/save'||url==='/houses/save')){
        const name=url.split('/')[1]
        await fs.promises.writeFile(path.join(temp,name),await buffer(req))
        newBakes.add(name)
        return res.writeHead(204).end()
      }
      if(!url.startsWith('/city/')&&!url.startsWith('/survey/'))await nativeReady
      if(url==='/cover')return res.end(await runNative(req,['cover']))
      if(hasTouch&&url==='/terrain-match'){
        const found=restoreSurvey(await buffer(req))
        return res.writeHead(found?200:204).end()
      }
      const product=url.match(/^\/(west-)?(roads|cover-match|fields|walks|plots|forms|pavement|fittings)(\/save|\/accept)?$/)
      if(product){
        const [,region='',kind,action]=product
        const plan=plans.get(region+kind)
        if(plan&&!hasTouch)throw Error('Only the survey can resolve '+url)
        const name=region+kind+(plan?'':'-'+layout)
        if(action==='/accept'){
          if(kind!=='fields'||!products[name+'-end'])throw Error('Unexpected plan acceptance '+url)
          plan.resolve(path.join(objects,bakes[name]))
          console.log('Reused planting plan after site checks',name)
          return res.writeHead(204).end()
        }
        if(action==='/save'){
          const bytes=kind==='fittings'?await runNative(req,['fittings']):await buffer(req)
          if(kind==='fields')products[name+'-end']=bytes.readUInt32LE()
          await fs.promises.writeFile(path.join(temp,name),bytes)
          newBakes.add(name)
          plan?.resolve(path.join(temp,name))
          if(kind==='fittings')return res.end(bytes)
          return res.writeHead(204).end()
        }
        const source={roads:groundRecipe,'cover-match':coverRecipe,fields:fieldRecipe,
          fittings:fittingRecipe,walks:walkRecipe,plots:plotRecipe,forms:formsRecipe,pavement:pavementRecipe}[kind]
        let input=await buffer(req)
        if(kind==='fields'){
          const end=4+input.readUInt32LE()
          products[name+'-site']=digest(input.subarray(4,end))
          input=input.subarray(end)
        }
        const key=products[name]=createHash('sha256').update(source).update(input).digest('hex')
        if(previousProducts[name]!==key||!bakes[name]||!valid(bakes[name]))return res.writeHead(204).end()
        if(plan){
          const file=path.join(objects,bakes[name])
          if(kind==='fields'){
            products[name+'-end']=previousProducts[name+'-end']
            if(products[name+'-site']!==previousProducts[name+'-site'])
              return fs.createReadStream(file).on('error',error=>res.destroy(error)).pipe(res)
          }
          plan.resolve(file)
          console.log('Reused shared plan',name)
          return servePlan(res,name,file)
        }
        if(kind==='cover-match'||kind==='roads'){
          const prefix=path.relative(temp,output)+'/'+region+(kind==='roads'?'road-':'cover-')
          if(!restoreSet(file=>file.startsWith(prefix)))return res.writeHead(204).end()
        }
        console.log('Reused',name)
        return res.end(await fs.promises.readFile(path.join(objects,bakes[name])))
      }
      if(!hasTouch&&url==='/courses')return res.end(execFileSync(native,['courses'],{input:await buffer(req),maxBuffer:2*1024*1024}))
      const job=url.match(/^\/(transport|surfaces|lanterns|west-lanterns)(\/match)?$/)
      if(job){
        const [,id,lookup]=job
        if(id==='transport'&&!hasTouch)throw Error('Only the survey can bake daylight')
        const name=id==='transport'?id:id+'-'+layout
        return bake(req,res,id==='west-lanterns'?'lanterns':id,name,lookup)
      }
      if(url==='/layout'||!hasTouch&&url==='/visibility')
        return res.end(await runNative(req,[url.slice(1)]))
      if(url==='/tiles'||url==='/libraries'){
        // Resolve a batch before the browser builds runs, LODs or packed columns.
        const library=url==='/libraries'
        const batch=JSON.parse(await buffer(req))
        const matches=batch.map(([id,digest])=>{
          if(!Number.isSafeInteger(id)||id<0||!/^[0-9a-f]{64}$/.test(digest))throw Error('Invalid tile')
          const name=(library?'shapes-':'')+id
          const key=(library?'library':layout)+'/'+digest,old=priorTiles[key]
          keys.set(name,key)
          if(!old)return null
          const file=path.join(output,name+'.bin')
          if(!restore(old.path,file))return null
          compiled[key]={...old,path:path.relative(temp,file)}
          if(!library)reused++
          total+=old.size
          return old.info
        })
        return res.end(JSON.stringify(matches))
      }
      if(hasTouch&&/^\/survey\/((?:horizon|wallingford)\/\d+|\d+\/\d+\/\d+)$/.test(url)){
        await survey(url.slice(8),await buffer(req))
        return res.writeHead(204).end()
      }
      if(url==='/city/packets'){
        await unpackFiles(await buffer(req))
        return res.writeHead(204).end()
      }
      if(url==='/city/fields.bin'||url==='/city/lamps.bin'||url==='/city/west-lamps.bin'){
        total+=await archive(path.join(output,path.basename(url)),await buffer(req))
        return res.writeHead(204).end()
      }
      if(url==='/unit-context'||url==='/unit-light'||url==='/paint-slots'){
        const name=url.slice(1)+'-'+layout
        await fs.promises.writeFile(path.join(temp,name),await buffer(req))
        newBakes.add(name)
        products[name]=true
        return res.writeHead(204).end()
      }
      if(url==='/city/units.json'||url==='/city/tiles.json'||url==='/city/doors.json'){
        let raw=await buffer(req)
        // The native writer supplies the actual decimal offset lengths.
        // Cached pages already include these in their decoded budgets.
        if(adjustments.size&&url!=='/city/doors.json'){
          const tiles=JSON.parse(raw),prefix=url==='/city/units.json'?'unit-':''
          for(let i=0;i<tiles.length;i++)tiles[i].bytes+=adjustments.get(prefix+i)??0
          raw=Buffer.from(JSON.stringify(tiles))
        }
        await write(path.join(output,path.basename(url)),raw)
        total+=raw.length
        return res.writeHead(204).end()
      }
    }
    res.writeHead(404).end()
  }
  const server=http.createServer((req,res)=>handle(req,res).catch(error=>{
    console.error(error)
    res.writeHead(500).end()
  }))
  try{
    await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve))
    origin='http://127.0.0.1:'+server.address().port
    const file=path.join(output,'fields.bin'),slot=path.relative(temp,file)
    const fieldsReady=previousProducts.fieldGrid===products.fieldGrid&&restore(slot,file)
    if(fieldsReady){
      total+=fs.statSync(path.join(objects,cached[slot])).size
      console.log('Reused field grid',layout)
    }
    await page.addInitScript(options=>Object.assign(globalThis,options),{reliefWorkers:workers,fieldsReady,
      districtIds:[...districts.keys()],drawIds:hasTouch?[...drawings.keys()]:[],houseRecipes,formRecipes,treeRecipes})
    await page.goto(origin+'/#witney')
    const {tiles,instances,phases}=await page.evaluate(async()=>{
      const {stats}=await import('/tools/compile-city.js')
      return stats
    })
    console.log(hasTouch?'Touch':'Desktop','elapsed ms',phases)
    if(hasTouch)console.log(elapsed(),'Survey and touch atlas',Math.round(total/1024),'KiB compressed')
    else console.log(elapsed(),'Shared streets',tiles,'tiles,',reused,'reused before packing,',instances,'instances,',Math.round(total/1024),'KiB compressed')
  }finally{
    // A failed survey must release the other page's outstanding reads.
    if(hasTouch)for(const plan of [...plans.values(),...drawings.values()])plan.resolve(null)
    openings.close(layout)
    server.close()
    await page.close()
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

async function payload(name,files,encode){
  const modules=await Promise.all(files.map(file=>import(path.join(root,file))))
  bundleInputs[name]=(await nodeInputs(files)).sort()
  const data=await compress(encode(...modules))
  await fs.promises.writeFile(path.join(site,name),data)
}

async function main(){
  if(webgpu){
    require('./webgpu/rooms.cjs')(site)
    return viewer('viewer.bin',true,true)
  }
  const skip=new Set(process.argv.filter(arg=>arg.startsWith('--skip=')).map(arg=>arg.slice(7)))
  if(!skip.has('scans.bin')){
    const file='assets/materials/scans.bin'
    bundleInputs['scans.bin']=[file]
    await fs.promises.writeFile(path.join(site,'scans.bin'),await compress(await fs.promises.readFile(path.join(root,file))))
  }
  if(!skip.has('rooms.bin')){
    require('./webgpu/rooms.cjs')(site)
    bundleInputs['rooms.bin']=await nodeInputs(['tools/webgpu/rooms.cjs'])
  }
  await Promise.all([
    !skip.has('people.bin')&&payload('people.bin',[peopleFile],people=>people.default),
    !skip.has('botanic.bin')&&payload('botanic.bin',['src/data/botanicHabitat.js'],habitat),
    !skip.has('crawley.bin')&&payload('crawley.bin',['src/data/crawleyHabitat.js'],habitat),
    !skip.has('steps.bin')&&payload('steps.bin',['src/data/footsteps.js','src/data/hoofbeats.js'],
      ({footsteps},{strikes})=>Buffer.from(JSON.stringify({footsteps,strikes}))),
    !skip.has('viewer.bin')&&viewer('viewer.bin',true),
    !skip.has('webgpu.bin')&&viewer('webgpu.bin',true,true),
    !pagesOnly&&!skip.has('offline.bin')&&viewer('offline.bin',false),
    !process.argv.includes('--reuse')&&city()
  ])
  fs.writeFileSync(path.join(temp,'bundle-inputs.json'),JSON.stringify(bundleInputs))
}
// Both layout pages and the offline viewer begin on this exact surface.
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
    !windrushOnly&&bundle('tools/unit-compiler.js')])
  compiler=scripts[0]
  worker=scripts[1]
  terrain=fs.readFileSync(path.join(root,'src/data/terrain.bin'))
  const manifest=path.join(cache,windrushOnly?'windrush.json':'city.json')
  const peer=path.join(cache,windrushOnly?'city.json':'windrush.json')
  const chrome=process.env.CHROME
  const browserFile=chrome&&fs.statSync(chrome,{bigint:true})
  const runtime=[process.version,process.versions.zlib,process.platform,process.arch,require('playwright/package.json').version,
    chrome,browserFile?.size,browserFile?.mtimeNs,require('esbuild').version,execFileSync('rustc',['--version']).toString().trim()].join('/')
  // Invalidate derived tiles for changes to the format or processing code.
  const deflateVersion=execFileSync('pkg-config',['--modversion','libdeflate'])
  const format=createHash('sha256').update(archive.toString()).update(tileWorkers.toString()).update(deflateVersion)
  for(const file of [...tileSources.map(name=>'tools/'+name+'.rs'),'tools/world.rs','tools/pack-city.js','tools/compile-jobs.js','tools/city-packets.js','tools/instance-packing.js','tools/geometry-packing.js','src/world/placements.js',
    'tools/placement-list.js','src/core/instanceGeometry.js',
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
  // dimensions and sampling also depend on the device and terrain code.
  groundRecipe=recipeFor(runtime,['tools/city-packets.js','src/landscape/terrain.js','src/core/device.js',
    'src/survey/windrushPlaces.js','src/survey/southRoads.js','src/survey/plainSurvey.js'],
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
  fittingRecipe=recipeFor(runtime,['src/world/fittings.js'],['tools/world.rs','tools/fitting-archive.js'])
  products.openings=recipeFor(runtime,['tools/opening-archive.js'],['src/core/reveals.js','tools/opening-jobs.cjs'])
  // The route job reads the resolved plot mask, paving and obstacles.
  // Crossing rules and deck heights can change without moving those
  // columns. The builders that produced the columns need no replay here.
  walkRecipe=recipeFor(runtime,['tools/walk-archive.js','src/survey/walkingGround.js','src/survey/plotIndex.js'])
  if(!windrushOnly)formsRecipe=recipeFor(runtime,['tools/construction-forms.js'])
  // Each family owns its drawing module and its imports. Surveyed
  // dimensions arrive separately, one call per house in each layout.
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
      if(!windrushOnly&&edge.path==='src/architecture/forms.js')formRecipes[owner]=recipeFor(formsRecipe,[file])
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
  // browser changes. Seasonal colours and worked parcels live downstream.
  const sheet=html.match(/data-cover="(assets\/maps\/[\w.-]+\.webp)"/)[1]
  const grid=createHash('sha256').update(runtime)
  for(const file of [sheet,'src/landscape/v2/fieldMap.js','src/landscape/v2/fieldSurface.js',
    'src/core/raster.js','src/core/device.js'])grid.update(fs.readFileSync(path.join(root,file)))
  products.fieldGrid=grid.digest('hex')
  const inputs=createHash('sha256').update(recipe).update(surveyRecipe).update(coverRecipe).update(fieldRecipe).update(walkRecipe).update(pavementRecipe).update(fittingRecipe)
  // Compiler images are inputs even on a complete hit, when no browser
  // requests them to populate the dependency list for the next build.
  for(const [file] of html.matchAll(/assets\/[\w-]+\/[\w.-]+\.(?:webp|jpg)/g)){
    dependencies.add(file)
    inputs.update(fs.readFileSync(path.join(root,file)))
  }
  for(const file of [...districtTools,'tools/build.py','tools/build-city.cjs','tools/build-units.cjs','tools/unit-light.cjs','tools/opening-jobs.cjs','tools/district-jobs.cjs','src/lighting/transportLayout.js','tools/lanterns.rs','tools/transport.rs','tools/surfaces.rs','tools/terrain.rs','tools/cover.rs'])
    inputs.update(fs.readFileSync(path.join(root,file)))
  // A new drawing may be entirely absent from the browser bundle.
  for(const name of districts.values())inputs.update(products[name])
  if(!windrushOnly)inputs.update(scripts[2])
  const key=inputs.update(groundRecipe).update(html).update(compiler).update(terrain).digest('hex')
  // An address edit reads only its survey and the light pages in play.
  // Leave the full compiler's tile catalogue off this path.
  const unitJobs=['paint-slots-desktop','paint-slots-mobile','unit-compiler','unit-light-mobile','unit-light-desktop','unit-context-mobile','unit-context-desktop']
  async function saveUnits(){
    if(windrushOnly)return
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
    survey['paint-index']=checksums[prefix+'desktop/tiles.json']
    for(const file of Object.keys(owners))delete colours[file]
    const sources=[unitSource,...Object.keys(owners),...Object.keys(colours)]
    fs.writeFileSync(path.join(temp,'units.json'),JSON.stringify({data,state:{survey,owners,colours},sources}))
  }
  function saveDependencies(files){
    fs.writeFileSync(path.join(temp,'dependencies.json'),JSON.stringify(files))
  }
  fs.mkdirSync(objects,{recursive:true})
  // The two targets publish independently. A first regional build can
  // borrow inputs from the complete city, never its finished directory.
  function catalogue(file){
    try{return JSON.parse(fs.readFileSync(file))}
    catch(error){
      if(error.code==='ENOENT'||error instanceof SyntaxError)return null
      throw error
    }
  }
  const other=catalogue(peer),last=catalogue(manifest)??other
  let initial
  if(last?.runtime===runtime&&last.checksums&&last.bakes&&last.stamps){
    previousStamps=last.stamps
    cached=last.checksums
    initial=last.products?.relief
    if(last.products?.trees===products.trees&&last.bakes.trees&&valid(last.bakes.trees))
      treeSource=path.join(objects,last.bakes.trees)
    if(last.products?.houses===products.houses&&last.bakes.houses&&valid(last.bakes.houses))
      houseSource=path.join(objects,last.bakes.houses)
    bakes={...last.bakes}
    previous=last.packets
    if(last.recipe===recipe)priorTiles=last.compiled
    previousProducts=last.products??{}
    if(last!==other&&last.key===key&&last.dependencies.every(file=>dependencies.has(file))&&
       (windrushOnly||unitJobs.every(name=>bakes[name]&&valid(bakes[name])))&&Object.values(cached).every(valid)){
      const dirs=new Set()
      for(const name of Object.keys(cached)){
        const dest=path.join(temp,name),dir=path.dirname(dest)
        if(!dirs.has(dir)){
          fs.mkdirSync(dir,{recursive:true})
          dirs.add(dir)
        }
        restore(name,dest)
      }
      saveDependencies([...dependencies].sort())
      await saveUnits()
      console.log('Reusing compiled city')
      return
    }
  }
  if(!windrushOnly){
    await fs.promises.writeFile(path.join(temp,'unit-compiler'),scripts[2])
    products['unit-compiler']=true
    newBakes.add('unit-compiler')
  }
  // The regional and full builds use identical western workshop frames.
  // Borrow by measurement across targets, retaining only requested cells.
  function openingSource(record){
    const hash=record?.bakes?.openings
    if(record?.products?.openings===products.openings&&hash&&valid(hash))
      return fs.readFileSync(path.join(objects,hash))
  }
  const openings=openingJobs(openingSource(last),last!==other&&openingSource(other))
  fs.mkdirSync(path.join(folder,'terrain'),{recursive:true})
  const {chromium}=require('playwright')
  for(const [id,name] of districts){
    const hash=bakes[name]
    if(previousProducts[name]!==products[name]||!hash||!valid(hash))
      drawings.set(id,Promise.withResolvers())
  }
  const browser=await chromium.launch({executablePath:chrome})
  try{
    // Compile Rust in parallel with parsing, grading and the western survey.
    nativeReady=prepareNative(runtime,deflateVersion)
    const [relief,script]=await Promise.all([gradedRelief(initial,terrainRecipe),
      drawings.size&&districtJobs(root,[...drawings.keys()])])
    terrain=relief
    districtWorker=script
    if(districts.size)console.log('District plans',districts.size-drawings.size,'reused of',districts.size)
    console.log('Compiling survey and shared streets:',parallel?'parallel':'sequential',workers,'relief workers,',tileThreads,'Rust tile workers')
    await Promise.all([nativeReady,parallel?Promise.all([compile(browser,true,openings),compile(browser,false,openings)]):
      compile(browser,true,openings).then(()=>compile(browser,false,openings))])
  }finally{
    await Promise.all([browser.close(),packer.close()])
  }
  const files=[...dependencies].sort()
  saveDependencies(files)
  const cells=await openings.finish()
  if(cells){
    await fs.promises.writeFile(path.join(temp,'openings'),cells)
    newBakes.add('openings')
  }
  console.log(hits,'cached archives,',Object.keys(packets).length,'distinct packets')
  // Discard any borrowed products that weren't requested by this target.
  bakes=Object.fromEntries(Object.entries(bakes).filter(([name])=>Object.hasOwn(products,name)))
  for(const name of newBakes){
    const file=path.join(temp,name)
    const hash=bakes[name]=digest(fs.readFileSync(file))
    if(!valid(hash)){
      fs.renameSync(file,path.join(objects,hash))
      stamps[hash]=stamp(path.join(objects,hash))
    }
  }
  await saveUnits()
  const keep=new Set([...Object.values(checksums),...Object.values(bakes)])
  for(const hash in stamps)if(!keep.has(hash))delete stamps[hash]
  const staged=path.join(temp,'city.json')
  fs.writeFileSync(staged,JSON.stringify({key,runtime,recipe,compiled,dependencies:files,packets,checksums,bakes,stamps,products}))
  fs.renameSync(staged,manifest)
  if(other){
    for(const hash of Object.values(other.checksums))keep.add(hash)
    for(const hash of Object.values(other.bakes))keep.add(hash)
  }
  for(const file of fs.readdirSync(objects))
    if(/^[a-f0-9]{64}$/.test(file)&&!keep.has(file))fs.unlinkSync(path.join(objects,file))
}
module.exports.unitCompiler=()=>bundle('tools/unit-compiler.js')
if(require.main===module)main().catch(error=>{console.error(error);process.exitCode=1})
