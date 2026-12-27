// Compile both canvas layouts from the same module snapshot. A loopback
// server keeps the terrain and scene bytes off the browser debug protocol.
const {spawn,execFile,execFileSync}=require('node:child_process')
const {once}=require('node:events')
const path=require('node:path')
const fs=require('node:fs')
const http=require('node:http')
const {availableParallelism,totalmem}=require('node:os')
const {buffer}=require('node:stream/consumers')
const {promisify}=require('node:util')
const {gzip,gunzipSync}=require('node:zlib')
const {build}=require('esbuild')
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
async function prepareNative(runtime){
  const inputs=['world','transport','surfaces','lanterns'].map(name=>
    fs.readFileSync(path.join(root,'tools',name+'.rs')))
  const signature=digest(Buffer.concat([Buffer.from(runtime+'/2021/-O'),...inputs]))
  const stamp=native+'.version'
  if(fs.existsSync(native)&&fs.existsSync(stamp)&&fs.readFileSync(stamp,'utf8')===signature)return
  const built=path.join(temp,'world-compiler')
  await promisify(execFile)('rustc',['--edition','2021','-O',path.join(root,'tools/world.rs'),'-o',built])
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
  // The Python packer addresses immutable binary inputs directly. Only
  // the layout records and the embedded height field need staging paths.
  if(file.endsWith('.json')||file===path.join(temp,'relief.bin'))fs.linkSync(path.join(objects,hash),file)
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

// Difference adjacent slopes as well as heights, modulo 65536. Put the
// mostly zero high bytes together so gzip sees long runs on gentle ground.
async function writeHeights(name,values,columns){
  for(let i=values.length-1;i>0;i--)values[i]-=values[i-1]
  const n=values.length,data=new Uint8Array(4+n*2)
  new Uint32Array(data.buffer,0,1)[0]=columns
  for(let i=0;i<n;i++){
    const delta=(values[i]-(i<columns?0:values[i-columns]))<<16>>16
    const code=(delta<<1)^(delta>>15)
    data[4+i]=code
    data[4+n+i]=code>>8
  }
  await archive(path.join(folder,name+'.bin'),data,4)
}
async function survey(name,bytes){
  const data=new Uint16Array(bytes.buffer,bytes.byteOffset,bytes.length/2)
  if(name.startsWith('horizon/')||name.startsWith('wallingford/')){
    const [sheet,width]=name.split('/')
    return writeHeights(sheet,data,Number(width))
  }
  const [j,columns,size]=name.split('/').map(Number)
  if(!columns||!size||size>1024||data.length>size*columns)throw Error('Invalid terrain row')
  const writes=[]
  for(let i=0;i<columns;i+=size){
    const tile=new Uint16Array(size*size)
    const width=Math.min(size,columns-i)
    for(let row=0;row*columns<data.length;row++){
      const first=row*columns+i
      tile.set(data.subarray(first,first+width),row*size)
    }
    writes.push(writeHeights('terrain/'+i+'-'+j,tile,size))
  }
  await Promise.all(writes)
}

// Record the actual dependency graph for local viewer-only edits.
const dependencies=new Set(['tools/world.rs','tools/lanterns.rs','tools/transport.rs','tools/surfaces.rs',
  'tools/build.py','tools/build-city.cjs','src/lighting/transportLayout.js','src/data/terrain.bin'])
// The compiler needs the survey source and painting URLs, not the viewer UI.
let html
// Budget both unculled layouts before allocating private worker heaps.
// A container may see the entire host's CPUs and physical RAM.
const memory=Math.min(totalmem(),process.constrainedMemory()||Infinity)/1024**3
const parallel=memory>=14&&availableParallelism()>=4
const workers=parallel&&memory>=20?Math.min(3,Math.floor((availableParallelism()-4)/2)):0
let compiler,terrain,worker,nativeReady,treeSource

async function bundle(entry,prebuilt=false,gpu=false){
  const result=await build({
    absWorkingDir:root,nodePaths:[path.join(root,'.cache/oxford/node_modules')],entryPoints:[entry],alias:{three:'./lib/three.module.min.js'},
    plugins:[{name:'world-inputs',setup(ctx){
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
    }}],
    bundle:true,format:'esm',write:false,metafile:true,minify:entry==='src/app.js',
    loader:{'.wgsl':'text'},
    define:{'import.meta.windrushOnly':String(windrushOnly),'import.meta.webgpu':String(gpu),'import.meta.worldCompiler':String(entry==='tools/compile-city.js'),'import.meta.pagesOnly':String(pagesOnly),'import.meta.packed':String(entry==='src/app.js'),'import.meta.prebuilt':String(prebuilt)}
  })
  if(entry==='tools/compile-city.js')graph=result.metafile.inputs
  if(Object.values(result.metafile.outputs).some(file=>file.imports.some(edge=>edge.external)))
    throw Error('Unresolved import in '+entry)
  if(entry!=='src/app.js'){
    // Node resolves symlinks to installed packages outside a pinned
    // scene. Installed dependencies are tracked by package and recipe.
    for(const file of Object.keys(result.metafile.inputs))
      if(!file.includes('node_modules/'))dependencies.add(file)
  }
  return result.outputFiles[0].contents
}

async function viewer(name,prebuilt,gpu=false){
  const script=await bundle('src/app.js',prebuilt,gpu)
  const data=await compress(script)
  await fs.promises.writeFile(path.join(site,name),data)
  console.log(name,Math.round(script.length/1024),'KiB,',Math.round(data.length/1024),'KiB compressed')
}

// Test the entire set before restoring any member. A missing neighbour
// invalidates the directory that names it, even on a matching ground plan.
function restoreSet(match){
  const names=Object.keys(cached).filter(match)
  if(!names.length||!names.every(name=>valid(cached[name])))return 0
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
  if(count)console.log('Reused graded survey',count,'packets')
  return count>0
}

// Follow the implementation of each pass. A caller supplying measured
// inputs separately can include its own source without pulling in every
// module that contributed a measurement.
function recipeFor(base,roots,callers=[]){
  const files=new Set(roots),hash=createHash('sha256').update(base)
  for(const file of files){
    for(const edge of graph[file].imports)if(!edge.external)files.add(edge.path)
  }
  for(const file of callers)files.add(file)
  for(const file of [...files].sort())
    hash.update(file).update(fs.readFileSync(path.resolve(root,file)))
  return hash.digest('hex')
}
async function compile(browser,hasTouch){
  const output=path.join(folder,hasTouch?'mobile':'desktop')
  fs.mkdirSync(output,{recursive:true})
  const page=await browser.newPage({hasTouch})
  page.on('console',msg=>console.log(msg.text()))
  let origin,total=0,reused=0
  const keys=new Map()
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
      const key=keys.get(Number(name))
      writes.push(archive(file,raw).then(size=>{
        total+=size
        if(key)compiled[key]={path:path.relative(temp,file),size,info}
      }))
    }
    if(offset!==bytes.length)throw Error('Unexpected compiler payload length')
    await Promise.all(writes)
  }
  async function handle(req,res){
    const url=req.url
    if('http://'+req.headers.host!==origin)return res.writeHead(403).end()
    if(req.method==='GET'){
      if(url==='/')return res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html)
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
      if(url==='/trees'){
        if(!treeSource)return res.writeHead(204).end()
        return fs.createReadStream(treeSource).on('error',error=>res.destroy(error)).pipe(res)
      }
      if(hasTouch&&url==='/trees/save'){
        await fs.promises.writeFile(path.join(temp,'trees'),await buffer(req))
        newBakes.add('trees')
        return res.writeHead(204).end()
      }
      if(!url.startsWith('/city/')&&!url.startsWith('/survey/'))await nativeReady
      if(hasTouch&&url==='/terrain-match'){
        const found=restoreSurvey(await buffer(req))
        return res.writeHead(found?200:204).end()
      }
      const product=url.match(/^\/(west-)?(roads|cover-match|fields|walks|plots|forms|pavement|fittings)(\/save)?$/)
      if(product){
        const [,region='',kind,save]=product
        const name=region+kind+'-'+layout
        if(save){
          await fs.promises.writeFile(path.join(temp,name),await buffer(req))
          newBakes.add(name)
          return res.writeHead(204).end()
        }
        const source={roads:groundRecipe,'cover-match':coverRecipe,fields:fieldRecipe,
          fittings:fittingRecipe,walks:walkRecipe,plots:plotRecipe,forms:formsRecipe,pavement:pavementRecipe}[kind]
        const key=products[name]=createHash('sha256').update(source).update(await buffer(req)).digest('hex')
        if(previousProducts[name]!==key||!bakes[name]||!valid(bakes[name]))return res.writeHead(204).end()
        if(kind==='cover-match'){
          const prefix=path.relative(temp,output)+'/'+region+'cover-'
          if(!restoreSet(file=>file.startsWith(prefix)))return res.writeHead(204).end()
        }
        if(kind!=='fields')console.log('Reused',name)
        return res.end(await fs.promises.readFile(path.join(objects,bakes[name])))
      }
      if(!hasTouch&&url==='/courses')return res.end(execFileSync(native,['courses'],{input:await buffer(req),maxBuffer:2*1024*1024}))
      const lighting=hasTouch&&url==='/transport'
      const surfaces=url==='/surfaces'
      if(surfaces||lighting||url==='/lanterns'||url==='/layout'||!hasTouch&&url==='/visibility'){
        const args=[url.slice(1)]
        if(lighting||surfaces||url==='/lanterns'){
          const name=lighting?'transport':args[0]+'-'+layout
          const source=bakes[name]&&valid(bakes[name])?path.join(objects,bakes[name]):path.join(temp,'empty')
          args.push(source,path.join(temp,name))
        }
        const child=spawn(native,args,{stdio:['pipe','pipe','inherit']})
        const done=once(child,'close')
        req.pipe(child.stdin)
        const [data,[status]]=await Promise.all([buffer(child.stdout),done])
        if(status!==0)throw Error(url+' compilation failed')
        if(lighting){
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
            writes.push(archive(path.join(folder,'light-'+id+'.bin'),strip,4))
          }
          await Promise.all(writes)
          return res.writeHead(204).end()
        }
        return res.end(data)
      }
      if(url==='/tiles'){
        // Resolve a batch before the browser builds runs, LODs or packed columns.
        const batch=JSON.parse(await buffer(req))
        const matches=batch.map(([id,digest])=>{
          if(!Number.isSafeInteger(id)||id<0||!/^[0-9a-f]{64}$/.test(digest))throw Error('Invalid tile')
          const key=layout+'/'+digest,old=priorTiles[key]
          keys.set(id,key)
          if(!old)return null
          const file=path.join(output,id+'.bin')
          if(!restore(old.path,file))return null
          compiled[key]={...old,path:path.relative(temp,file)}
          reused++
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
      if(url==='/city/fields.bin'){
        total+=await archive(path.join(output,'fields.bin'),await buffer(req))
        return res.writeHead(204).end()
      }
      if(url==='/city/tiles.json'||url==='/city/doors.json'){
        const raw=await buffer(req)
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
    await page.addInitScript(options=>Object.assign(globalThis,options),{reliefWorkers:workers,fieldsReady})
    await page.goto(origin+'/#witney')
    const {tiles,instances,phases}=await page.evaluate(async()=>{
      const {stats}=await import('/tools/compile-city.js')
      return stats
    })
    console.log(hasTouch?'Touch':'Desktop','elapsed ms',phases)
    console.log(elapsed(),hasTouch?'Touch':'Desktop',tiles,'tiles,',reused,'reused before packing,',instances,'instances,',Math.round(total/1024),'KiB compressed')
  }finally{
    server.close()
    await page.close()
  }
}
// The hosted renderers share the rig and the run-length soil survey.
// Keep the small stem schedules in the scene, and copy the page runs
// verbatim so no string parser or base64 decoder runs on the render thread.
async function payloads(){
  const [{default:people},botanic,crawley,{footsteps},{strikes}]=await Promise.all([
    import('../src/activity/people/assets.js'),
    import('../src/data/botanicHabitat.js'),import('../src/data/crawleyHabitat.js'),
    import('../src/data/footsteps.js'),import('../src/data/hoofbeats.js')
  ])
  const pages=[...botanic.pages,...crawley.pages].map(text=>Buffer.from(text,'base64'))
  const offsets=Buffer.alloc((pages.length+1)*4)
  let end=offsets.length
  offsets.writeUInt32LE(end,0)
  pages.forEach((p,i)=>offsets.writeUInt32LE(end+=p.length,4*i+4))
  const save=async(name,data)=>fs.promises.writeFile(path.join(site,name+'.bin'),await compress(data))
  await Promise.all([save('people',people),save('habitat',Buffer.concat([offsets,...pages])),
    save('steps',Buffer.from(JSON.stringify({footsteps,strikes})))])
}

async function main(){
  if(process.argv.includes('--offline-only'))return viewer('offline.bin',false)
  require('./webgpu/rooms.cjs')(site)
  if(webgpu)return viewer('viewer.bin',true,true)
  const reuse=process.argv.includes('--reuse')
  await Promise.all([payloads(),viewer('viewer.bin',true),viewer('webgpu.bin',true,true),
    !pagesOnly&&viewer('offline.bin',false),!reuse&&city()])
}
// Both layout pages and the offline viewer begin on this exact surface.
// Districts apply their own railway and foundation levels afterwards.
async function gradedRelief(previous){
  const file=path.join(temp,'relief.bin')
  const key=products.relief=recipeFor(digest(terrain)+gradedRelief.toString(),['src/landscape/grade.js'])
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
  for(let i=values.length-1;i>0;i--)values[i]-=values[i-1]
  const packed=await compress(bytes,{level:4,chunkSize:128*1024})
  await write(file,packed)
  return packed
}
async function city(){
  html=fs.readFileSync(path.join(temp,'compiler.html'),'utf8')
  const scripts=await Promise.all([bundle('tools/compile-city.js'),bundle('tools/relief-worker.js')])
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
  const format=createHash('sha256').update(archive.toString())
  for(const file of ['tools/world.rs','tools/pack-city.js','tools/city-packets.js','tools/instance-packing.js','tools/geometry-packing.js','src/world/placements.js',
    'tools/relief.js','tools/relief-worker.js','tools/aerial.js','tools/visibility.js','tools/finishes.js','src/core/facade.js','src/core/occlusion.js','src/core/instanceRuns.js','lib/three.module.min.js','lib/three.core.min.js','.cache/oxford/node_modules/meshoptimizer/package.json'])
    format.update(fs.readFileSync(path.join(root,file)))
  const recipe=format.update(worker).digest('hex')
  // The survey writer can change without changing a single tile. The
  // packer sees its geometry and lighting through the tile inputs.
  surveyRecipe=createHash('sha256').update(runtime).update(writeHeights.toString()).update(survey.toString())
    .update(fs.readFileSync(path.join(root,'tools/ground-archive.js'))).digest('hex')
  // Road outlines and projected profiles arrive with the request. Atlas
  // dimensions and sampling also depend on the device and terrain code.
  groundRecipe=recipeFor(runtime,['tools/city-packets.js','src/landscape/terrain.js','src/core/device.js',
    'src/survey/windrushPlaces.js','src/survey/southRoads.js','src/survey/plainSurvey.js'],
    ['tools/ground-archive.js','src/landscape/ground.js','src/landscape/roads.js'])
  coverRecipe=recipeFor(groundRecipe,['src/landscape/cover.js','src/landscape/v2/soil.js',
    'src/landscape/v2/cultivation.js','tools/cover-pages.js','tools/habitat-pages.js'])
  fieldRecipe=recipeFor(runtime,['tools/field-plan.js'])
  const streets=['src/survey/plotscape.js']
  plotRecipe=recipeFor(runtime,['src/data/plots.js','src/survey/streetProfile.js','src/survey/southRoads.js'],streets)
  // The panel cutter samples Osney decks between the supplied kerbs.
  pavementRecipe=recipeFor(runtime,['src/survey/pavementArchive.js','src/districts/west/osneyLevels.js'],streets)
  fittingRecipe=recipeFor(runtime,['src/world/fittings.js'])
  // The compiler supplies streetClear and elevation alongside the graph.
  // Changing a crossing can change both without changing any rectangle.
  walkRecipe=recipeFor(runtime,['tools/walk-archive.js','src/survey/walkingGround.js','src/survey/plotscape.js','src/core/scene.js'])
  if(!windrushOnly)formsRecipe=recipeFor(runtime,['tools/construction-forms.js','src/architecture/gothic/orders.js',
    'src/architecture/classical/orders.js','src/colleges/kebleTracery.js','src/colleges/balliolWindows.js'])
  products.trees=recipeFor(runtime,['tools/tree-archive.js','src/landscape/v2/fieldTrees.js'])
  // Sample the original sheet only when the sheet, sampling code or
  // browser changes. Seasonal colours and worked parcels live downstream.
  const sheet=html.match(/data-cover="(assets\/maps\/[\w.-]+\.webp)"/)[1]
  const grid=createHash('sha256').update(runtime)
  for(const file of [sheet,'src/landscape/v2/fieldMap.js','src/landscape/v2/fieldSurface.js',
    'src/core/raster.js','src/core/device.js'])grid.update(fs.readFileSync(path.join(root,file)))
  products.fieldGrid=grid.digest('hex')
  const inputs=createHash('sha256').update(recipe).update(coverRecipe).update(fieldRecipe).update(walkRecipe).update(pavementRecipe).update(fittingRecipe)
  // Compiler images are inputs even on a complete hit, when no browser
  // requests them to populate the dependency list for the next build.
  for(const [file] of html.matchAll(/assets\/[\w-]+\/[\w.-]+\.(?:webp|jpg)/g)){
    dependencies.add(file)
    inputs.update(fs.readFileSync(path.join(root,file)))
  }
  for(const file of ['tools/build.py','tools/build-city.cjs','src/lighting/transportLayout.js','tools/lanterns.rs','tools/transport.rs','tools/surfaces.rs'])
    inputs.update(fs.readFileSync(path.join(root,file)))
  const key=inputs.update(groundRecipe).update(html).update(compiler).update(terrain).digest('hex')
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
    bakes={...last.bakes}
    previous=last.packets
    if(last.recipe===recipe)priorTiles=last.compiled
    previousProducts=last.products??{}
    if(last!==other&&last.key===key&&last.dependencies.every(file=>dependencies.has(file))&&
       Object.values(cached).every(valid)){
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
      console.log('Reusing compiled city')
      return
    }
  }
  fs.mkdirSync(path.join(folder,'terrain'),{recursive:true})
  const {chromium}=require('playwright')
  const browser=await chromium.launch({executablePath:chrome})
  try{
    // Compile Rust in parallel with parsing, grading and the western survey.
    nativeReady=prepareNative(runtime)
    terrain=await gradedRelief(initial)
    console.log('Compiling city:',parallel?'parallel':'sequential','layouts,',workers,'relief workers per layout')
    await Promise.all([nativeReady,parallel?Promise.all([compile(browser,true),compile(browser,false)]):
      compile(browser,true).then(()=>compile(browser,false))])
  }finally{
    await browser.close()
  }
  const files=[...dependencies].sort()
  saveDependencies(files)
  console.log(hits,'cached archives,',Object.keys(packets).length,'distinct packets')
  // Discard any borrowed products that weren't requested by this target.
  bakes=Object.fromEntries(Object.entries(bakes).filter(([name])=>Object.hasOwn(products,name)))
  for(const name of ['transport','surfaces-mobile','surfaces-desktop','lanterns-mobile','lanterns-desktop',...newBakes]){
    const file=path.join(temp,name)
    const hash=bakes[name]=digest(fs.readFileSync(file))
    if(!valid(hash)){
      fs.renameSync(file,path.join(objects,hash))
      stamps[hash]=stamp(path.join(objects,hash))
    }
  }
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
main().catch(error=>{console.error(error);process.exitCode=1})
