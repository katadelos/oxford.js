// Run the model with the actual canvas and instance layouts for both viewers.
// No web server, GPU context or running viewer is required.
const {chromium}=require('playwright')
const path=require('node:path')
const {gunzipSync,gzipSync}=require('node:zlib')
const fs=require('node:fs')
const root=path.resolve(__dirname,'..')
const site=process.argv[2]||path.join(root,'dist/pages')
const folder=path.join(site,'src/data')

// Difference adjacent heights modulo 65536. The worker reverses this
// directly in the decompressed array before transferring it to the viewer.
function writeHeights(name,values){
  for(let i=values.length-1;i>0;i--)values[i]-=values[i-1]
  fs.writeFileSync(path.join(folder,name+'.bin'),gzipSync(values,{level:4}))
}
function survey(name,bytes){
  const data=new Uint16Array(bytes.buffer,bytes.byteOffset,bytes.length/2)
  if(name==='horizon')return writeHeights(name,data)
  const [j,columns,size]=name.split('/').map(Number)
  const tile=new Uint16Array(size*size)
  for(let i=0;i<columns;i+=size){
    tile.fill(0)
    const width=Math.min(size,columns-i)
    for(let row=0;row*columns<data.length;row++){
      const first=row*columns+i
      tile.set(data.subarray(first,first+width),row*size)
    }
    writeHeights('terrain/'+i+'-'+j,tile)
  }
}

async function main(){
  const browser=await chromium.launch({executablePath:process.env.CHROME})
  try{
    // Compile the exact same module snapshot as the viewer. Survey arrays
    // can change order if another district is edited during a build.
    const modules=JSON.parse(gunzipSync(fs.readFileSync(path.join(site,'viewer.bin'))))
    const terrain=fs.readFileSync(path.join(root,'src/data/terrain.bin'))
    fs.mkdirSync(path.join(folder,'terrain'),{recursive:true})
    const html=fs.readFileSync(path.join(root,'index.html'),'utf8').split('<script type="module">')[0]
      .replace('{"imports":{','{"imports":{"oxford/":"/",')
    for(const hasTouch of [true,false]){
      const output=path.join(folder,hasTouch?'mobile':'desktop')
      fs.mkdirSync(output,{recursive:true})
      const page=await browser.newPage({hasTouch})
      page.on('console',msg=>console.log(msg.text()))
      await page.route('**/*',route=>{
        const req=route.request(),url=new URL(req.url())
        if(url.origin!=='http://localhost')return route.abort()
        if(url.pathname==='/')return route.fulfill({contentType:'text/html',body:html})
        if(url.pathname==='/src/data/terrain.bin')return route.fulfill({body:terrain})
        if(req.method()==='POST'&&/^\/survey\/(horizon|\d+\/\d+\/\d+)$/.test(url.pathname)){
          survey(url.pathname.slice(8),req.postDataBuffer())
          return route.fulfill({status:204})
        }
        if(req.method()==='POST'&&/^\/city\/[a-z0-9-]+\.(?:bin|json)$/.test(url.pathname)){
          fs.writeFileSync(path.join(output,path.basename(url.pathname)),req.postDataBuffer())
          return route.fulfill({status:204})
        }
        if(url.pathname.startsWith('/src/')){
          const source=modules['oxford'+url.pathname]
          if(!source)return route.abort()
          return route.fulfill({contentType:'text/javascript',body:source})
        }
        const file=path.resolve(root,'.'+decodeURIComponent(url.pathname))
        if(!file.startsWith(root+path.sep))return route.abort()
        return route.fulfill({path:file})
      })
      await page.goto('http://localhost/#witney')
      await page.evaluate(async()=>{await import('/tools/compile-city.js')})
      await page.close()
    }
  }finally{
    await browser.close()
  }
}
main().catch(error=>{console.error(error);process.exitCode=1})
