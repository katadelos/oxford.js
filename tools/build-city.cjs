// Compile both canvas layouts from the same module snapshot. A loopback
// server keeps the terrain and scene bytes off the browser debug protocol.
const {chromium}=require('playwright')
const path=require('node:path')
const fs=require('node:fs')
const http=require('node:http')
const {availableParallelism,totalmem}=require('node:os')
const {buffer}=require('node:stream/consumers')
const {promisify}=require('node:util')
const {gzip}=require('node:zlib')
const {build}=require('esbuild')
const compress=promisify(gzip)
const root=path.resolve(__dirname,'..')
const site=process.argv[2]||path.join(root,'dist/pages')
const folder=path.join(site,'src/data')

// Difference adjacent heights modulo 65536. The worker reverses this
// directly in the decompressed array before transferring it to the viewer.
async function writeHeights(name,values){
  for(let i=values.length-1;i>0;i--)values[i]-=values[i-1]
  await fs.promises.writeFile(path.join(name==='relief'?path.dirname(site):folder,name+'.bin'),await compress(values,{level:4}))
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
const dependencies=new Set(['tools/build.py','tools/build-city.cjs','index.html'])
const html=fs.readFileSync(path.join(root,'index.html'),'utf8').split('<script type="module">')[0]
let compiler,terrain

async function bundle(entry,prebuilt=false){
  const result=await build({
    absWorkingDir:root,entryPoints:[entry],alias:{three:'./lib/three.module.min.js'},
    plugins:[{name:'people',setup(ctx){
      ctx.onLoad({filter:/\/activity\/people\/assets\.js$/},async()=>({
        contents:(await import('../src/activity/people/assets.js')).default,loader:'binary'
      }))
    }}],
    bundle:true,format:'esm',write:false,metafile:true,minify:entry==='src/app.js',
    define:{'import.meta.packed':String(entry==='src/app.js'),'import.meta.prebuilt':String(prebuilt)}
  })
  if(entry==='tools/compile-city.js'){
    for(const file of Object.keys(result.metafile.inputs))dependencies.add(file)
  }
  return result.outputFiles[0].contents
}

async function viewer(name,prebuilt){
  const script=await bundle('src/app.js',prebuilt)
  const data=await compress(script)
  await fs.promises.writeFile(path.join(site,name),data)
  console.log(name,Math.round(script.length/1024),'KiB,',Math.round(data.length/1024),'KiB compressed')
}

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
      if(url==='/')return res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html)
      if(url==='/tools/compile-city.js')
        return res.writeHead(200,{'Content-Type':'text/javascript'}).end(compiler)
      if(url==='/src/data/terrain.bin'||/^\/assets\/[\w-]+\/[\w.-]+\.(webp|jpg)$/.test(url)){
        dependencies.add(url.slice(1))
        if(url==='/src/data/terrain.bin')return res.end(terrain)
        return res.end(await fs.promises.readFile(path.join(site,url)))
      }
    }else if(req.method==='POST'&&req.headers.origin===origin){
      if(hasTouch&&/^\/survey\/(horizon|relief|\d+\/\d+\/\d+)$/.test(url)){
        await survey(url.slice(8),await buffer(req))
        return res.writeHead(204).end()
      }
      if(/^\/city\/([a-z0-9-]+\.bin|tiles\.json)$/.test(url)){
        const raw=await buffer(req)
        const data=url.endsWith('.bin')?await compress(raw):raw
        const directory=/^\/city\/(western|oxford|outlines)\.bin$/.test(url)?folder:output
        await fs.promises.writeFile(path.join(directory,path.basename(url)),data)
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
  const reuse=process.argv[3]==='--reuse'
  ;[compiler]=await Promise.all([
    !reuse&&bundle('tools/compile-city.js'),viewer('viewer.bin',true),viewer('offline.bin',false)
  ])
  if(reuse)return
  terrain=fs.readFileSync(path.join(root,'src/data/terrain.bin'))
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
