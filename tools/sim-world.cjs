// Reuse the published physical survey, including the production packet decoder.
// Authoring needs Chromium. The resulting world has no browser dependencies.
const path=require('node:path')
const fs=require('node:fs')
const http=require('node:http')
const {pipeline}=require('node:stream/promises')
const {parseArgs}=require('node:util')
const root=path.resolve(__dirname,'..')
const cache=path.join(root,'.cache/oxford')
const modules=path.join(cache,'node_modules')
const {build}=require(path.join(modules,'esbuild'))
if(fs.existsSync(path.join(cache,'browsers')))process.env.PLAYWRIGHT_BROWSERS_PATH??=path.join(cache,'browsers')
const {chromium}=require(path.join(modules,'playwright'))

async function compile(site,output,{retained,inputs}){
  const manifest=path.join(site,'world-manifest.json')
  if(!fs.existsSync(manifest))throw Error('Missing '+manifest+'. Run make build to compile the physical survey.')
  const source=fs.readFileSync(manifest,'utf8'),files=JSON.parse(source)
  const script=await build({
    absWorkingDir:root,entryPoints:['tools/sim-world.js'],bundle:true,format:'esm',write:false,metafile:!!inputs,
    nodePaths:[modules],alias:{three:'./lib/three.module.min.js'},
    define:{'import.meta.profile':JSON.stringify({capacity:'full'}),'import.meta.prebuilt':'true',
      'import.meta.worldCompiler':'false','import.meta.surveyCompiler':'false','import.meta.webgpu':'false'},
    plugins:[{name:'resident-survey',setup(ctx){
      ctx.onResolve({filter:/^\.\/terrainTiles\.js$/},()=>({path:path.join(__dirname,'sim-terrain.js')}))
    }}]
  })
  if(inputs)fs.writeFileSync(inputs,JSON.stringify(Object.keys(script.metafile.inputs).sort()))
  // During publication the stage only holds new packets. Every retained
  // name is immutable and the compiler has already validated its old copy.
  const existing=retained?new Set(JSON.parse(fs.readFileSync(retained,'utf8'))):null
  fs.mkdirSync(path.dirname(output),{recursive:true})
  const incoming=output+'.'+process.pid+'.tmp'
  // Packet names already identify their contents. Revisit the skyline
  // only if a layout, geometry or graded height input changed.
  const sky=path.join(cache,'sim','skyline')
  fs.mkdirSync(path.dirname(sky),{recursive:true})
  const key=JSON.stringify([fs.readFileSync(path.join(__dirname,'sim-roofs.js'),'utf8'),
    Object.entries(files).filter(([k])=>/^(terrain\/|shapes-|(?:shared|tiles|packets|wallingford|horizon)\.bin$)/.test(k)).sort()])
  const reuse=fs.existsSync(sky+'.json')&&fs.existsSync(sky+'.inputs')&&fs.readFileSync(sky+'.inputs','utf8')===key
  const staged=sky+'.'+process.pid
  let origin,saved=false
  async function serve(req,res){
    if(req.url==='/'&&req.method==='GET'){
      res.setHeader('Content-Type','text/html')
      return res.end('<!doctype html><link rel="icon" href="data:,"><link id="terrain"><link id="tradePaper" href="/assets/props/trade.webp">')
    }
    if(req.url==='/assets/props/trade.webp')return pipeline(fs.createReadStream(path.join(root,req.url)),res)
    if(req.url==='/sim-world.js'){
      res.setHeader('Content-Type','text/javascript')
      return res.end(script.outputFiles[0].contents)
    }
    if(req.url==='/roofs'&&req.method==='GET'&&reuse)
      return pipeline(fs.createReadStream(sky+'.json'),res)
    if(req.url==='/roofs'&&req.method==='POST'&&req.headers.origin===origin&&!reuse){
      await pipeline(req,fs.createWriteStream(staged,{flags:'wx'}))
      fs.writeFileSync(staged+'.inputs',key,{flag:'wx'})
      fs.renameSync(staged,sky+'.json')
      fs.renameSync(staged+'.inputs',sky+'.inputs')
      return res.end()
    }
    if(req.url==='/world'&&req.method==='POST'&&req.headers.origin===origin){
      await pipeline(req,fs.createWriteStream(incoming,{flags:'wx'}))
      saved=true
      return res.end()
    }
    if(req.method!=='GET'||!/^\/(world\/)?[a-f0-9]{24}\.bin$/.test(req.url))return res.writeHead(404).end()
    const name=path.basename(req.url)
    const file=existing?.has(name)?path.join(root,'dist/pages/world',name):path.join(site,req.url)
    await pipeline(fs.createReadStream(file),res)
  }
  const server=http.createServer((req,res)=>serve(req,res).catch(error=>{
    console.error(error.message)
    res.destroy(error)
  }))
  const browser=await chromium.launch({executablePath:process.env.CHROME})
  try{
    await new Promise((resolve,reject)=>server.on('error',reject).listen(0,'127.0.0.1',resolve))
    origin='http://127.0.0.1:'+server.address().port
    const page=await browser.newPage()
    page.on('console',m=>console.log(m.text()))
    await page.goto(origin)
    const stats=await page.evaluate(async ({files,reuse})=>{
      const source=document.getElementById('terrain')
      source.roofs=reuse
      source.asset=key=>{
        const name=files[key]
        if(!name||!/^(world\/)?[a-f0-9]{24}\.bin$/.test(name))throw Error('Missing physical survey packet '+key)
        return new URL(name,document.baseURI)
      }
      source.payload=async key=>{
        const response=await fetch(source.asset(key))
        if(!response.ok)throw Error('Could not open '+key)
        return new Uint8Array(await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
      }
      source.href=source.asset('horizon.bin')
      source.horizon=fetch(source.href).then(r=>r.arrayBuffer())
      return (await import('/sim-world.js')).stats
    },{files,reuse})
    if(!saved)throw Error('Incomplete simulation world')
    if(fs.readFileSync(manifest,'utf8')!==source)throw Error('Survey changed during simulation bake. Re-run the bake.')
    fs.renameSync(incoming,output)
    console.log(JSON.stringify({output,...stats,bytes:fs.statSync(output).size}))
  }finally{
    await browser.close()
    server.close()
    fs.rmSync(incoming,{force:true})
    fs.rmSync(staged,{force:true})
    fs.rmSync(staged+'.inputs',{force:true})
  }
}

const {values}=parseArgs({options:{site:{type:'string'},output:{type:'string'},retained:{type:'string'},inputs:{type:'string'}}})
compile(path.resolve(values.site??path.join(root,'dist/pages')),
  path.resolve(values.output??path.join(cache,'sim/world.json')),values).catch(error=>{console.error(error);process.exitCode=1})
