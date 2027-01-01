// Project the compiled city into Metal buffers, independently of Pages.
const fs=require('node:fs')
const path=require('node:path')
const os=require('node:os')
const {pathToFileURL}=require('node:url')
const {parseArgs}=require('node:util')
const {install,loadImage}=require('../../tools/node-runtime.cjs')
const {Packet,StreetPages}=require('./packets.cjs')
const {converter,terrain}=require('./navigation.cjs')
const {openWorld,installWorld}=require('../../tools/compiled-world.cjs')
const root=path.resolve(__dirname,'../..')
const cache=path.join(root,'.cache/oxford')
const landscape=path.join(cache,'cargo-target/wasm32-unknown-unknown/release/oxford_bridge.wasm')
const modules=path.join(cache,'node_modules')
const esbuild=require(path.join(modules,'esbuild'))
const {values,positionals}=parseArgs({options:{'activity-only':{type:'boolean'}},allowPositionals:true})
const output=path.resolve(positionals[0]??'dist/apple/World')
const packets=new Set(fs.readFileSync(path.join(__dirname,'world-files.txt'),'utf8').trim().split(/\r?\n/))
const artwork=/^assets\/(?:sheldonian\/[A-Za-z]+\.webp|props\/trade\.webp|landscape\/oak\.jpg|plants\/bark\.jpg)$/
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
  const runtime=[process.version,process.versions.zlib,process.platform,process.arch].join('/')
  let previous
  if(record&&fs.existsSync(record)){
    previous=JSON.parse(fs.readFileSync(record,'utf8'))
    if(previous.bundle===script.hash&&previous.runtime===runtime&&current(previous.files)){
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
    require.resolve('../../tools/node-runtime.cjs'),path.join(modules,'@napi-rs/canvas/package.json')])track(file)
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
  let streets,sheetKeys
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
  function painting(name){
    if(!artwork.test(name))throw Error('Unknown Apple artwork '+name)
    return track(path.join(root,name))
  }
  const source=installWorld(world)
  source.activityOnly=!!values['activity-only']
  const portraits=Object.fromEntries([...art.matchAll(/data-([a-z]+)="([^"]+)"/g)].map(([,id,file])=>[id,painting(file)]))
  install({root,elements:{
    terrain:source,tradePaper:{href:painting('assets/props/trade.webp')},
    sheldonian:{content:art.match(/content="([^"]+)"/)[1],dataset:portraits}
  }})
  globalThis.loadLandscape=()=>WebAssembly.compile(fs.readFileSync(landscape))
  globalThis.appleProjection={
    loadImage,
    artwork:name=>loadImage(painting(name)),
    write(name,data){
      if(!packets.has(name))throw Error('Unknown Apple packet '+name)
      if(name==='map.json')return map(data)
      const bytes=ArrayBuffer.isView(data)?Buffer.from(data.buffer,data.byteOffset,data.byteLength):Buffer.from(data)
      packet(name).write(bytes)
    },
    street(id,data,size){
      streets??=new StreetPages(packet('streets.bin'))
      streets.receive(id,data,size)
    },
    offsets:()=>streets.flush()
  }
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'oxford-metal-'))
  const bundle=path.join(directory,'world.mjs')
  try{
    const {art:engravings,png}=await require('./illustrations.cjs')(html)
    packet('illustrations.bin').write(png)
    packet('illustrations.json').write(Buffer.from(JSON.stringify(engravings)))
    fs.writeFileSync(bundle,script.contents)
    await import(pathToFileURL(bundle))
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
      fs.writeFileSync(record+'.incoming',JSON.stringify({bundle:script.hash,runtime,files,sheetKeys,sheetOffsets}))
      fs.renameSync(record+'.incoming',record)
    }
  }finally{
    for(const part of created.values())part.close()
    fs.rmSync(directory,{recursive:true,force:true})
  }
}
convert().catch(error=>{console.error(error);process.exitCode=1})
