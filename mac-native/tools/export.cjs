// Project the compiled city into Metal buffers, independently of Pages.
const fs=require('node:fs')
const path=require('node:path')
const http=require('node:http')
const {parseArgs}=require('node:util')
const {pipeline}=require('node:stream/promises')
const {converter}=require('./navigation.cjs')
const {openWorld,installWorld}=require('../../tools/compiled-world.cjs')
const root=path.resolve(__dirname,'../..')
const cache=path.join(root,'.cache/oxford')
const modules=path.join(cache,'node_modules')
if(fs.existsSync(path.join(cache,'browsers')))process.env.PLAYWRIGHT_BROWSERS_PATH??=path.join(cache,'browsers')
const {chromium}=require(path.join(modules,'playwright'))
const esbuild=require(path.join(modules,'esbuild'))
const {values,positionals}=parseArgs({options:{'activity-only':{type:'boolean'}},allowPositionals:true})
const output=path.resolve(positionals[0]??'dist/apple/World')
const packets=new Set(fs.readFileSync(path.join(__dirname,'world-files.txt'),'utf8').trim().split(/\r?\n/))
const artwork=/^\/assets\/(?:maps\/[a-z]+\.webp|sheldonian\/[A-Za-z]+\.webp|props\/trade\.webp|landscape\/oak\.jpg|plants\/bark\.jpg)$/
const standard=output===path.join(root,'dist/apple/World')
const record=standard&&!values['activity-only']&&path.join(output,'../projection.json')

// esbuild already identifies the emitted projection. Track the remaining
// inputs read outside the bundle, including only the artwork actually used.
function stamp(file){
  const info=fs.statSync(path.resolve(root,file),{bigint:true,throwIfNoEntry:false})
  return info&&info.size+'-'+info.mtimeNs
}
function current(files){
  return Object.entries(files).every(([file,when])=>stamp(file)===when)
}

async function convert(){
  const {outputFiles:[script]}=await converter(esbuild,modules)
  if(record&&fs.existsSync(record)){
    const previous=JSON.parse(fs.readFileSync(record,'utf8'))
    if(previous.bundle===script.hash&&current(previous.files)){
      console.log('Reusing Apple world')
      return
    }
  }
  const files={}
  function track(file){
    files[path.relative(root,file)]=stamp(file)
    return file
  }
  for(const file of [__filename,require.resolve('./illustrations.cjs'),require.resolve('../../tools/compiled-world.cjs'),
    path.join(__dirname,'world-files.txt'),path.join(root,'dist/world/manifest.json'),
    path.join(modules,'playwright/package.json')])track(file)
  const world=openWorld()
  const html=fs.readFileSync(track(path.join(root,'index.html')),'utf8')
  const [art]=html.match(/<meta id="sheldonian"[^>]*>/)
  fs.mkdirSync(output,{recursive:true})
  const created=new Set()
  let origin
  async function request(req,res){
    if(req.method==='POST'&&req.headers.origin===origin&&/^\/save\/[\w-]+\.(bin|json)$/.test(req.url)){
      const name=path.basename(req.url)
      if(!packets.has(name))throw Error('Unknown Apple packet '+name)
      const file=path.join(output,name)
      await pipeline(req,fs.createWriteStream(file,{flags:created.has(file)?'a':'w'}))
      created.add(file)
      res.end()
      return
    }
    if(artwork.test(req.url)){
      res.end(await fs.promises.readFile(track(path.join(root,req.url))))
    }else if(req.url==='/'){
      res.setHeader('Content-Type','text/html')
      res.end('<!doctype html><link rel="icon" href="data:,"><link id="terrain"><link id="tradePaper" href="assets/props/trade.webp">'+art)
    }else if(req.url==='/world.js'){
      res.setHeader('Content-Type','text/javascript')
      res.end(script.contents)
    }else res.end(await world.read(req.url.slice(1)))
  }
  const server=http.createServer((req,res)=>request(req,res).catch(error=>{
    console.error(error.message)
    res.writeHead(500).end()
  }))
  const browser=await chromium.launch({executablePath:process.env.CHROME})
  try{
    await new Promise((resolve,reject)=>server.on('error',reject).listen(0,'127.0.0.1',resolve))
    origin='http://127.0.0.1:'+server.address().port
    const page=await browser.newPage()
    page.on('console',message=>console.log(message.text()))
    const {art:engravings,png}=await require('./illustrations.cjs')(page,html)
    fs.writeFileSync(path.join(output,'illustrations.bin'),Buffer.from(png,'base64'))
    fs.writeFileSync(path.join(output,'illustrations.json'),JSON.stringify(engravings))
    await page.goto(origin)
    await page.evaluate(installWorld)
    await page.evaluate(async activityOnly=>{
      document.getElementById('terrain').activityOnly=activityOnly
      await import('/world.js')
    },!!values['activity-only'])
    if(!values['activity-only']){
      created.add(path.join(output,'illustrations.bin'))
      created.add(path.join(output,'illustrations.json'))
      for(const name of packets)if(!created.has(path.join(output,name)))throw Error('Missing Apple packet '+name)
    }
    // Only prune the dedicated build directory. A custom output path may
    // contain other projects' files alongside the exported packets.
    if(standard){
      for(const entry of fs.readdirSync(output,{withFileTypes:true}))
        if(entry.isFile()&&/\.(bin|json)$/.test(entry.name)&&!packets.has(entry.name))
          fs.unlinkSync(path.join(output,entry.name))
    }
    for(const name of created)console.log(path.basename(name),fs.statSync(name).size,'bytes')
    if(record){
      if(!current(files))throw Error('World inputs changed during Apple export')
      for(const file of created)track(file)
      fs.writeFileSync(record+'.incoming',JSON.stringify({bundle:script.hash,files}))
      fs.renameSync(record+'.incoming',record)
    }
  }finally{
    await browser.close()
    server.close()
  }
}
convert().catch(error=>{console.error(error);process.exitCode=1})
