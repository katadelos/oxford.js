// Compile both canvas layouts from the same module snapshot. A loopback
// server keeps the terrain and scene bytes off the browser debug protocol.
const {spawn,execFileSync}=require('node:child_process')
const {once}=require('node:events')
const {chromium}=require('playwright')
const path=require('node:path')
const fs=require('node:fs')
const http=require('node:http')
const {availableParallelism,totalmem}=require('node:os')
const {buffer}=require('node:stream/consumers')
const {promisify}=require('node:util')
const {gzip}=require('node:zlib')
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
const cache=path.join(root,'.cache/oxford',pagesOnly?'city':'city-local')
const temp=path.dirname(site)
const native=path.join(temp,'world-compiler')
const packets={}
let previous={},priorTiles={},hits=0
const compiled={}
const clone=(from,to)=>fs.promises.copyFile(from,to,fs.constants.COPYFILE_FICLONE)

async function archive(file,raw,level=6){
  if(windrushOnly){
    const {bavail,bsize}=fs.statfsSync(site)
    if(bavail*bsize<225*1024**2)throw Error('Insufficient space for the regional viewer')
  }
  // Street packets were already matched before any derived geometry.
  if(!/^\d+\.bin$/.test(path.basename(file))){
    const key=level+'-'+createHash('sha256').update(raw).digest('hex')
    packets[key]=path.relative(temp,file)
    if(previous[key]&&fs.existsSync(path.join(cache,previous[key]))){
      await clone(path.join(cache,previous[key]),file)
      hits++
      return (await fs.promises.stat(file)).size
    }
  }
  const data=await compress(raw,{level,chunkSize:128*1024})
  await fs.promises.writeFile(file,data)
  return data.length
}

// Keep the viewer script separate so it can be rebuilt independently.
function copyCity(from,to){
  const mode=fs.constants.COPYFILE_FICLONE
  fs.cpSync(path.join(from,'pages/src/data'),path.join(to,'pages/src/data'),{recursive:true,mode})
  if(!pagesOnly)fs.copyFileSync(path.join(from,'relief.bin'),path.join(to,'relief.bin'),mode)
}

// Difference adjacent heights modulo 65536. The worker reverses this
// directly in the decompressed array before transferring it to the viewer.
async function writeHeights(name,values){
  for(let i=values.length-1;i>0;i--)values[i]-=values[i-1]
  await archive(path.join(name==='relief'?path.dirname(site):folder,name+'.bin'),values,4)
}
async function survey(name,bytes){
  const data=new Uint16Array(bytes.buffer,bytes.byteOffset,bytes.length/2)
  if(name==='horizon'||name==='relief')return writeHeights(name,data)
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
    writes.push(writeHeights('terrain/'+i+'-'+j,tile))
  }
  await Promise.all(writes)
}

// Record the actual dependency graph for local viewer-only edits.
const dependencies=new Set(['tools/world.rs','tools/lanterns.rs','tools/transport.rs','tools/surfaces.rs','tools/build.py','tools/build-city.cjs','index.html'])
const html=fs.readFileSync(path.join(root,'index.html'),'utf8').split('<script type="module">')[0]
let compiler,terrain

async function bundle(entry,prebuilt=false,gpu=false){
  const result=await build({
    absWorkingDir:root,nodePaths:[path.join(root,'.cache/oxford/node_modules')],entryPoints:[entry],alias:{three:'./lib/three.module.min.js'},
    plugins:[{name:'people',setup(ctx){
      ctx.onLoad({filter:/\/lighting\/airData\.js$/},async()=>({
        contents:(await import('../src/lighting/airData.js')).default,loader:'binary'
      }))
      ctx.onLoad({filter:/\/activity\/people\/assets\.js$/},async()=>({
        contents:(await import('../src/activity/people/assets.js')).default,loader:'binary'
      }))
    }}],
    bundle:true,format:'esm',write:false,metafile:true,minify:entry==='src/app.js',
    loader:{'.wgsl':'text'},
    define:{'import.meta.windrushOnly':String(windrushOnly),'import.meta.webgpu':String(gpu),'import.meta.worldCompiler':String(entry==='tools/compile-city.js'),'import.meta.pagesOnly':String(pagesOnly),'import.meta.packed':String(entry==='src/app.js'),'import.meta.prebuilt':String(prebuilt)}
  })
  if(entry==='tools/compile-city.js'){
    for(const file of Object.keys(result.metafile.inputs))if(!file.startsWith('.cache/'))dependencies.add(file)
  }
  return result.outputFiles[0].contents
}

async function viewer(name,prebuilt,gpu=false){
  const script=await bundle('src/app.js',prebuilt,gpu)
  const data=await compress(script)
  await fs.promises.writeFile(path.join(site,name),data)
  console.log(name,Math.round(script.length/1024),'KiB,',Math.round(data.length/1024),'KiB compressed')
}

async function compile(browser,hasTouch){
  const output=path.join(folder,hasTouch?'mobile':'desktop')
  fs.mkdirSync(output,{recursive:true})
  const page=await browser.newPage({hasTouch})
  page.on('console',msg=>console.log(msg.text()))
  let origin,total=0,reused=0
  const keys=new Map()
  const layout=path.basename(output)
  async function handle(req,res){
    const url=req.url
    if('http://'+req.headers.host!==origin)return res.writeHead(403).end()
    if(req.method==='GET'){
      if(url==='/')return res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html)
      if(url==='/tools/compile-city.js')
        return res.writeHead(200,{'Content-Type':'text/javascript'}).end(compiler)
      if(url==='/src/data/terrain.bin'||/^\/assets\/[\w-]+\/[\w.-]+\.(webp|jpg)$/.test(url)){
        dependencies.add(url.slice(1))
        if(url==='/src/data/terrain.bin')return res.end(terrain)
        return res.end(await fs.promises.readFile(path.join(site,url)))
      }
    }else if(req.method==='POST'&&req.headers.origin===origin){
      if(!hasTouch&&url==='/courses')return res.end(execFileSync(native,['courses'],{input:await buffer(req),maxBuffer:2*1024*1024}))
      const lighting=hasTouch&&url==='/transport'
      const surfaces=url==='/surfaces'
      if(surfaces||lighting||url==='/lanterns'||url==='/layout'||!hasTouch&&url==='/visibility'){
        const args=[url.slice(1)]
        if(lighting)args.push(path.join(cache,'transport'),path.join(temp,'transport'))
        if(url==='/lanterns')args.push(path.join(cache,'lanterns-'+layout),path.join(temp,'lanterns-'+layout))
        if(surfaces)args.push(path.join(cache,'surfaces-'+layout),path.join(temp,'surfaces-'+layout))
        const child=spawn(native,args,{stdio:['pipe','pipe','inherit']})
        const done=once(child,'close')
        req.pipe(child.stdin)
        const [data,[status]]=await Promise.all([buffer(child.stdout),done])
        if(status!==0)throw Error(url+' compilation failed')
        if(lighting){
          await archive(path.join(folder,'transport.bin'),data,4)
          return res.writeHead(204).end()
        }
        return res.end(data)
      }
      if(url==='/tiles'){
        // Resolve a batch before the browser builds runs, LODs or packed columns.
        const batch=JSON.parse(await buffer(req))
        const matches=await Promise.all(batch.map(async([id,digest])=>{
          if(!Number.isSafeInteger(id)||id<0||!/^[0-9a-f]{64}$/.test(digest))throw Error('Invalid tile')
          const key=layout+'/'+digest,old=priorTiles[key]
          keys.set(id,key)
          if(!old)return null
          const file=path.join(output,id+'.bin')
          try{await clone(path.join(cache,old.path),file)}
          catch(e){if(e.code==='ENOENT')return null;throw e}
          compiled[key]={...old,path:path.relative(temp,file)}
          reused++
          total+=old.size
          return old.info
        }))
        return res.end(JSON.stringify(matches))
      }
      if(hasTouch&&/^\/survey\/(horizon|relief|\d+\/\d+\/\d+)$/.test(url)){
        await survey(url.slice(8),await buffer(req))
        return res.writeHead(204).end()
      }
      if(/^\/city\/([a-z0-9-]+\.bin|tiles\.json)$/.test(url)){
        const raw=await buffer(req)
        const directory=/^\/city\/(western|oxford|outlines)\.bin$/.test(url)?folder:output
        const file=path.join(directory,path.basename(url))
        if(url.endsWith('.bin')){
          const size=await archive(file,raw)
          total+=size
          const key=keys.get(Number(path.basename(file,'.bin')))
          if(key)compiled[key]={path:path.relative(temp,file),size,info:JSON.parse(req.headers['x-tile'])}
        }else{
          await fs.promises.writeFile(file,raw)
          total+=raw.length
        }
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
    await page.goto(origin+'/#witney')
    const {tiles,instances}=await page.evaluate(async()=>{
      const {stats}=await import('/tools/compile-city.js')
      return stats
    })
    console.log(hasTouch?'Touch':'Desktop',tiles,'tiles,',reused,'reused before packing,',instances,'instances,',Math.round(total/1024),'KiB compressed')
  }finally{
    server.close()
    await page.close()
  }
}
async function main(){
  require('./webgpu/rooms.cjs')(site)
  if(webgpu)return viewer('viewer.bin',true,true)
  const reuse=process.argv[3]==='--reuse'
  await Promise.all([viewer('viewer.bin',true),viewer('webgpu.bin',true,true),
    !pagesOnly&&viewer('offline.bin',false),!reuse&&city()])
}
async function city(){
  compiler=await bundle('tools/compile-city.js')
  terrain=fs.readFileSync(path.join(root,'src/data/terrain.bin'))
  const manifest=path.join(cache,'city.json')
  const runtime=[process.version,process.versions.zlib,process.arch,require('playwright/package.json').version].join('/')
  // Invalidate derived tiles for changes to the format or processing code.
  const format=createHash('sha256')
  for(const file of ['tools/world.rs','tools/build-city.cjs','tools/compile-city.js','tools/instance-packing.js',
    'tools/relief.js','tools/aerial.js','tools/visibility.js','tools/finishes.js','src/core/facade.js','src/core/occlusion.js','src/core/instanceRuns.js','lib/three.module.min.js','.cache/oxford/node_modules/meshoptimizer/package.json'])
    format.update(fs.readFileSync(path.join(root,file)))
  const recipe=format.digest('hex')
  const key=createHash('sha256').update(recipe).update(fs.readFileSync(path.join(root,'tools/lanterns.rs'))).update(fs.readFileSync(path.join(root,'tools/transport.rs'))).update(fs.readFileSync(path.join(root,'tools/surfaces.rs'))).update(html).update(compiler).update(terrain).digest('hex')
  function saveDependencies(files){
    if(!pagesOnly&&process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(files))
  }
  if(!windrushOnly&&fs.existsSync(manifest)){
    const last=JSON.parse(fs.readFileSync(manifest))
    if(last.runtime===runtime){
      previous=last.packets
      if(last.recipe===recipe)priorTiles=last.compiled
      if(last.key===key&&!last.dependencies.some(file=>file.startsWith('assets/'))){
        copyCity(cache,temp)
        saveDependencies([...dependencies].sort())
        console.log('Reusing compiled city')
        return
      }
    }
  }
  fs.mkdirSync(path.join(folder,'terrain'),{recursive:true})
  execFileSync('rustc',['--edition','2021','-O',path.join(root,'tools/world.rs'),'-o',native])
  const browser=await chromium.launch({executablePath:process.env.CHROME})
  try{
    // Each layout holds the full unculled city until its last tile.
    if(!windrushOnly&&totalmem()>=14*1024**3&&availableParallelism()>=4)
      await Promise.all([compile(browser,true),compile(browser,false)])
    else for(const touch of [true,false])await compile(browser,touch)
  }finally{
    await browser.close()
  }
  if(windrushOnly)return
  const files=[...dependencies].sort()
  saveDependencies(files)
  console.log(hits,'cached archives,',Object.keys(packets).length,'distinct packets')
  const staged=path.join(temp,'next-city')
  copyCity(temp,staged)
  for(const name of ['transport','surfaces-mobile','surfaces-desktop','lanterns-mobile','lanterns-desktop'])
    fs.renameSync(path.join(temp,name),path.join(staged,name))
  fs.writeFileSync(path.join(staged,'city.json'),JSON.stringify({key,runtime,recipe,compiled,dependencies:files,packets}))
  if(fs.existsSync(cache))fs.renameSync(cache,path.join(temp,'previous-city'))
  fs.renameSync(staged,cache)
}
main().catch(error=>{console.error(error);process.exitCode=1})
