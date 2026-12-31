// Project the compiled city into Metal buffers, independently of Pages.
const fs=require('node:fs')
const path=require('node:path')
const http=require('node:http')
const {parseArgs}=require('node:util')
const {buffer}=require('node:stream/consumers')
const {Packet,StreetPages}=require('./packets.cjs')
const {converter,terrain}=require('./navigation.cjs')
const {openWorld,installWorld}=require('../../tools/compiled-world.cjs')
const root=path.resolve(__dirname,'../..')
const cache=path.join(root,'.cache/oxford')
const landscape=path.join(cache,'cargo-target/wasm32-unknown-unknown/release/oxford_bridge.wasm')
const modules=path.join(cache,'node_modules')
if(fs.existsSync(path.join(cache,'browsers')))process.env.PLAYWRIGHT_BROWSERS_PATH??=path.join(cache,'browsers')
const {chromium}=require(path.join(modules,'playwright'))
const esbuild=require(path.join(modules,'esbuild'))
const {values,positionals}=parseArgs({options:{'activity-only':{type:'boolean'}},allowPositionals:true})
const output=path.resolve(positionals[0]??'dist/apple/World')
const packets=new Set(fs.readFileSync(path.join(__dirname,'world-files.txt'),'utf8').trim().split(/\r?\n/))
const artwork=/^\/assets\/(?:sheldonian\/[A-Za-z]+\.webp|props\/trade\.webp|landscape\/oak\.jpg|plants\/bark\.jpg)$/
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
  let previous
  if(record&&fs.existsSync(record)){
    previous=JSON.parse(fs.readFileSync(record,'utf8'))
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
  for(const file of [__filename,landscape,require.resolve('./packets.cjs'),require.resolve('./navigation.cjs'),require.resolve('./illustrations.cjs'),require.resolve('../../tools/compiled-world.cjs'),
    path.join(__dirname,'world-files.txt'),path.join(root,'dist/world/manifest.json'),
    path.join(modules,'playwright/package.json')])track(file)
  const world=openWorld()
  const html=fs.readFileSync(track(path.join(root,'index.html')),'utf8')
  const [art]=html.match(/<meta id="sheldonian"[^>]*>/)
  fs.mkdirSync(output,{recursive:true})
  const created=new Map()
  function packet(name){
    if(!created.has(name))created.set(name,new Packet(path.join(output,name)))
    return created.get(name)
  }
  for(const name of ['street-fx.bin','street-fx.json']){
    packet(name).write(fs.readFileSync(track(path.join(root,'assets/sound',name))))
  }
  let origin,streets,sheetKeys
  async function map(data){
    const atlas=JSON.parse(data),sheets=packet('sheets.bin')
    sheetKeys=atlas.sheets.map(sheet=>sheet.key).join(',')
    const reuse=previous?.sheetKeys===sheetKeys&&previous.files[path.relative(root,sheets.file)]===stamp(sheets.file)
    for(const sheet of atlas.sheets){
      if(!/^[a-z]+$/.test(sheet.key))throw Error('Invalid survey sheet')
      const file=track(path.join(root,'assets/maps',sheet.key+'.webp'))
      const key=path.relative(root,file)
      sheet.start=sheets.size
      sheet.size=fs.statSync(file).size
      if(reuse&&previous.files[key]===files[key]&&previous.sheetOffsets[sheet.key]===sheet.start)
        sheets.size+=sheet.size
      else sheets.write(await fs.promises.readFile(file))
      sheetOffsets[sheet.key]=sheet.start
    }
    packet('map.json').write(Buffer.from(JSON.stringify(atlas)))
  }
  const sheetOffsets={}
  async function request(req,res){
    res.setHeader('Cache-Control','no-store')
    if(req.method==='POST'&&req.headers.origin===origin&&/^\/save\/[\w-]+\.(bin|json)$/.test(req.url)){
      const name=path.basename(req.url)
      if(!packets.has(name))throw Error('Unknown Apple packet '+name)
      if(name==='streets.bin'){
        streets??=new StreetPages(packet(name))
        streets.receive(await buffer(req))
      }else if(name==='map.json')await map(await buffer(req))
      else{
        const output=packet(name)
        for await(const chunk of req)output.write(chunk)
      }
      res.end()
      return
    }
    if(req.url==='/streets.offsets'){
      res.end(JSON.stringify(streets.flush()))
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
    }else if(req.url==='/landscape.wasm'){
      res.setHeader('Content-Type','application/wasm')
      res.end(await fs.promises.readFile(landscape))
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
    packet('illustrations.bin').write(Buffer.from(png,'base64'))
    packet('illustrations.json').write(Buffer.from(JSON.stringify(engravings)))
    await page.goto(origin)
    await page.evaluate(installWorld)
    await page.evaluate(async activityOnly=>{
      document.getElementById('terrain').activityOnly=activityOnly
      await import('/world.js')
    },!!values['activity-only'])
    // A shorter survey still has the old file's tail until Packet.commit().
    const navigation=packet('navigation.json')
    const survey=JSON.parse(fs.readFileSync(navigation.path).subarray(0,navigation.size))
    packet('terrain.bin').write(await terrain(world,survey))
    if(!values['activity-only']){
      for(const name of packets)if(!created.has(name))throw Error('Missing Apple packet '+name)
    }
    if(!current(files))throw Error('World inputs changed during Apple export')
    let written=0,total=0
    for(const [name,part] of created){
      part.commit()
      written+=part.written
      total+=part.size
      console.log(name,part.size,'bytes,',part.written,'written')
      track(part.file)
    }
    console.log('Apple packets:',written,'bytes written for',total,'bytes')
    // Only prune the dedicated build directory. A custom output path may
    // contain other projects' files alongside the exported packets.
    if(standard){
      for(const entry of fs.readdirSync(output,{withFileTypes:true}))
        if(entry.isFile()&&/\.(bin|json)$/.test(entry.name)&&!packets.has(entry.name))
          fs.unlinkSync(path.join(output,entry.name))
    }
    if(record){
      fs.writeFileSync(record+'.incoming',JSON.stringify({bundle:script.hash,files,sheetKeys,sheetOffsets}))
      fs.renameSync(record+'.incoming',record)
    }
  }finally{
    for(const part of created.values())part.close()
    await browser.close()
    server.close()
  }
}
convert().catch(error=>{console.error(error);process.exitCode=1})
