// Compile both canvas layouts from the same module snapshot. A loopback
// server keeps the terrain and scene bytes off the browser debug protocol.
const {chromium}=require('playwright')
const path=require('node:path')
const fs=require('node:fs')
const http=require('node:http')
const {availableParallelism,totalmem}=require('node:os')
const {buffer}=require('node:stream/consumers')
const {promisify}=require('node:util')
const {gunzipSync,gzip}=require('node:zlib')
const compress=promisify(gzip)
const root=path.resolve(__dirname,'..')
const site=process.argv[2]||path.join(root,'dist/pages')
const folder=path.join(site,'src/data')

// Difference adjacent heights modulo 65536. The worker reverses this
// directly in the decompressed array before transferring it to the viewer.
async function writeHeights(name,values){
  for(let i=values.length-1;i>0;i--)values[i]-=values[i-1]
  await fs.promises.writeFile(path.join(folder,name+'.bin'),await compress(values,{level:4}))
}
async function survey(name,bytes){
  const data=new Uint16Array(bytes.buffer,bytes.byteOffset,bytes.length/2)
  if(name==='horizon')return writeHeights(name,data)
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
const dependencies=new Set(['tools/build.py','tools/build-city.cjs','index.html'])
const modules=JSON.parse(gunzipSync(fs.readFileSync(path.join(site,'viewer.bin'))))
const html=fs.readFileSync(path.join(root,'index.html'),'utf8').split('<script type="module">')[0]
  .replace('{"imports":{','{"imports":{"oxford/":"/",')
const terrain=fs.readFileSync(path.join(root,'src/data/terrain.bin'))

async function compile(browser,hasTouch){
  const output=path.join(folder,hasTouch?'mobile':'desktop')
  fs.mkdirSync(output,{recursive:true})
  const page=await browser.newPage({hasTouch})
  page.on('console',msg=>console.log(msg.text()))
  let origin,total=0
  async function handle(req,res){
    const url=req.url
    if('http://'+req.headers.host!==origin)return res.writeHead(403).end()
    if(req.method==='GET'){
      if(url!=='/'&&url!=='/favicon.ico')dependencies.add(url.slice(1))
      if(url==='/')return res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html)
      if(url==='/src/data/terrain.bin')return res.end(terrain)
      if(url.startsWith('/src/')&&modules['oxford'+url])
        return res.writeHead(200,{'Content-Type':'text/javascript'}).end(modules['oxford'+url])
      if(/^\/(lib|tools)\/[\w.-]+\.js$/.test(url))
        return res.writeHead(200,{'Content-Type':'text/javascript'}).end(await fs.promises.readFile(path.join(root,url)))
      if(/^\/assets\/[\w-]+\/[\w.-]+\.(webp|jpg)$/.test(url))
        return res.end(await fs.promises.readFile(path.join(site,url)))
    }else if(req.method==='POST'&&req.headers.origin===origin){
      if(hasTouch&&/^\/survey\/(horizon|\d+\/\d+\/\d+)$/.test(url)){
        await survey(url.slice(8),await buffer(req))
        return res.writeHead(204).end()
      }
      if(/^\/city\/([a-z0-9-]+\.bin|tiles\.json)$/.test(url)){
        const raw=await buffer(req)
        const data=url.endsWith('.bin')?await compress(raw):raw
        await fs.promises.writeFile(path.join(output,path.basename(url)),data)
        total+=data.length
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
    console.log(hasTouch?'Touch':'Desktop',tiles,'tiles,',instances,'instances,',Math.round(total/1024),'KiB compressed')
  }finally{
    server.close()
    await page.close()
  }
}
async function main(){
  fs.mkdirSync(path.join(folder,'terrain'),{recursive:true})
  const browser=await chromium.launch({executablePath:process.env.CHROME})
  try{
    // Each layout holds the full unculled city until its last tile.
    if(totalmem()>=14*1024**3&&availableParallelism()>=4)
      await Promise.all([compile(browser,true),compile(browser,false)])
    else for(const touch of [true,false])await compile(browser,touch)
    if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify([...dependencies].sort()))
  }finally{
    await browser.close()
  }
}
main().catch(error=>{console.error(error);process.exitCode=1})
