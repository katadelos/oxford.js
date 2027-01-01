const path=require('node:path')
const fs=require('node:fs')
const http=require('node:http')
const {once}=require('node:events')
const {pipeline}=require('node:stream/promises')
const {openWorld,installWorld}=require('./compiled-world.cjs')
const {parseArgs}=require('node:util')
const root=path.resolve(__dirname,'..')
const cache=path.join(root,'.cache/oxford')
const modules=path.join(cache,'node_modules')
const {build}=require(path.join(modules,'esbuild'))
if(fs.existsSync(path.join(cache,'browsers')))process.env.PLAYWRIGHT_BROWSERS_PATH??=path.join(cache,'browsers')
const {chromium}=require(path.join(modules,'playwright'))

async function compile(directory,inputs,shared){
  const world=openWorld(directory)
  // Only the new objects are in the staging directory. Read the rest
  // from the validated publication until the directory swap.
  const previous=shared&&openWorld(shared)
  const additions=previous&&new Set(fs.readdirSync(path.join(directory,'objects')).map(name=>'objects/'+name))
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
  let origin,received=0,size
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
    if(req.url==='/world'&&req.method==='POST'&&req.headers.origin===origin){
      // stdout is the baker's input. Never stage the full survey on disk.
      const length=Number(req.headers['content-length'])
      size??=Number(req.headers['x-survey-size'])
      if(Number(req.headers['x-survey-offset'])!==received||Number(req.headers['x-survey-size'])!==size||
          !(length>0&&received+length<=size))return res.writeHead(400).end()
      for await(const bytes of req){
        if(!process.stdout.write(bytes))await once(process.stdout,'drain')
        received+=bytes.length
      }
      return res.end()
    }
    if(req.method!=='GET')return res.writeHead(404).end()
    const name=req.url.slice(1)
    const source=previous&&name.startsWith('objects/')&&!additions.has(name)?previous:world
    res.end(await source.read(name))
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
    page.on('console',m=>console.error(m.text()))
    await page.goto(origin)
    await page.evaluate(installWorld)
    const stats=await page.evaluate(async ()=>(await import('/sim-world.js')).stats)
    if(!received||received!==size)throw Error('Incomplete simulation world')
    console.error(JSON.stringify(stats))
  }finally{
    await browser.close()
    server.close()
  }
}

const {values}=parseArgs({options:{world:{type:'string'},inputs:{type:'string'},shared:{type:'string'}}})
compile(values.world,values.inputs,values.shared).catch(error=>{console.error(error);process.exitCode=1})
