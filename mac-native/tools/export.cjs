// Read the same immutable packets as the hosted viewer. The converter
// runs at build time. The Apple TV never has to boot a browser.
const fs=require('node:fs')
const path=require('node:path')
const http=require('node:http')
const {parseArgs}=require('node:util')
const {pipeline}=require('node:stream/promises')
const {converter}=require('./navigation.cjs')
const root=path.resolve(__dirname,'../..')
const cache=path.join(root,'.cache/oxford')
const modules=path.join(cache,'node_modules')
if(fs.existsSync(path.join(cache,'browsers')))process.env.PLAYWRIGHT_BROWSERS_PATH??=path.join(cache,'browsers')
const {chromium}=require(path.join(modules,'playwright'))
const esbuild=require(path.join(modules,'esbuild'))
const {values,positionals}=parseArgs({options:{site:{type:'string'},'activity-only':{type:'boolean'}},allowPositionals:true})
const output=path.resolve(positionals[0]??'dist/apple/World')
const packets=new Set(fs.readFileSync(path.join(__dirname,'world-files.txt'),'utf8').trim().split(/\r?\n/))
const site=values.site&&new URL(values.site)
if(site&&!site.pathname.endsWith('/')&&!site.pathname.endsWith('/index.html'))site.pathname+='/'

// Keep all reads on the requested site. Only its manifest and data are
// inputs. The JS used to unpack it always comes from this checkout.
async function read(name){
  if(!/^(world-manifest\.json|assets\/maps\/[a-z]+\.webp|assets\/sheldonian\/[A-Za-z]+\.webp|assets\/props\/trade\.webp|(world\/)?[a-f0-9]{24}\.bin)$/.test(name))
    throw Error('Unexpected Pages resource '+name)
  if(!site)return fs.promises.readFile(path.join(root,'dist/pages',name))
  const url=new URL(name,site)
  const response=await fetch(url)
  if(!response.ok)throw Error('HTTP '+response.status+' for '+url)
  return Buffer.from(await response.arrayBuffer())
}

async function convert(){
  const files=JSON.parse(await read('world-manifest.json'))
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8')
  const [art]=html.match(/<meta id="sheldonian"[^>]*>/)
  const script=await converter(esbuild,modules)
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
    if(req.url==='/assets/landscape/oak.jpg'){
      res.end(await fs.promises.readFile(path.join(root,'assets/landscape/oak.jpg')))
    }else if(req.url==='/assets/plants/bark.jpg'){
      res.end(await fs.promises.readFile(path.join(root,'assets/plants/bark.jpg')))
    }else if(req.url==='/'){
      res.setHeader('Content-Type','text/html')
      res.end('<!doctype html><link rel="icon" href="data:,"><link id="terrain"><link id="tradePaper" href="assets/props/trade.webp">'+art)
    }else if(req.url==='/world.js'){
      res.setHeader('Content-Type','text/javascript')
      res.end(script.outputFiles[0].contents)
    }else res.end(await read(req.url.slice(1)))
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
    await page.evaluate(async ({files,activityOnly})=>{
      const source=document.getElementById('terrain')
      source.asset=key=>{
        const file=files[key]
        if(!file||!/^(world\/)?[a-f0-9]{24}\.bin$/.test(file))throw Error('Invalid Pages resource '+key)
        return new URL(file,document.baseURI)
      }
      source.payload=async key=>{
        const response=await fetch(source.asset(key))
        if(!response.ok)throw Error('Could not read '+key)
        return new Uint8Array(await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
      }
      source.href=source.asset('horizon.bin')
      source.horizon=fetch(source.href).then(r=>r.arrayBuffer())
      source.packet=file=>new URL(file,source.href).href
      source.activityOnly=activityOnly
      await import('/world.js')
    },{files,activityOnly:values['activity-only']})
    if(!values['activity-only']){
      created.add(path.join(output,'illustrations.bin'))
      created.add(path.join(output,'illustrations.json'))
      for(const name of packets)if(!created.has(path.join(output,name)))throw Error('Missing Apple packet '+name)
    }
    // Only prune the dedicated build directory. A custom output path may
    // contain other projects' files alongside the exported packets.
    if(output===path.join(root,'dist/apple/World')){
      for(const entry of fs.readdirSync(output,{withFileTypes:true}))
        if(entry.isFile()&&/\.(bin|json)$/.test(entry.name)&&!packets.has(entry.name))
          fs.unlinkSync(path.join(output,entry.name))
    }
    for(const name of created)console.log(path.basename(name),fs.statSync(name).size,'bytes')
  }finally{
    await browser.close()
    server.close()
  }
}
convert().catch(error=>{console.error(error);process.exitCode=1})
