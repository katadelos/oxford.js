// Loopback only. The editor can fetch model inputs, never archive files,
// checkout metadata, command execution or the CLI's control socket.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const trace=require('./oxtrace.cjs'),cost=require('./oxcosttrace.cjs')
const underlays=new Set(),surveys=new Set()
const watched=new Map(),parents=new Map(),versions={},pages=new Map()
let serial=0,restart=0,server,origin
function stamp(file){
  const stat=fs.statSync(file,{throwIfNoEntry:false})
  return stat&&stat.mtimeMs+':'+stat.size
}
function changes(){
  const generation=restart
  const pending=new Set()
  for(const [file,before] of watched){
    const now=stamp(file)
    if(now===before)continue
    watched.set(file,now)
    // The workshop and production builder must share one mutable deck index.
    if(/\/(hall|libraryPlan|cameraFloor\w*|cameraRoom(?:Reading|Store|Gallery)|cameraExteriorStair)\.js$/.test(file)||!/^src\/(architecture|districts|colleges|university)\//.test(file))restart++
    pending.add(file)
  }
  if(pending.size){
    serial++
    for(const file of pending){
      versions[file]=serial
      for(const parent of parents.get(file)||[]){
        // An architecture module used by the original workshop itself
        // (e.g. a shared window shape) needs a fresh module graph.
        if(parent.startsWith('src/core/'))restart++
        if(!parent.startsWith('src/survey/'))pending.add(parent)
      }
    }
  }
  // A fresh page must use one copy of the site and scene singletons.
  // Discard hot-import suffixes when the whole module graph restarts.
  if(restart!==generation)for(const key in versions)delete versions[key]
  return {versions,restart,invalidated:[...pending]}
}
function instrument(file,source){
  // A painter can change every book spine without moving one vertex.
  // Give its lazy recipe a stable identity before any canvas is drawn.
  if(!file.startsWith('src/core/')&&source.includes('lazyTexture('))
    source=source.replace(/lazyTexture\((['"])([\w-]+)\1/g,(_,q,name)=>'lazyTexture('+q+name+'@'+stamp(file)+q)
  if(file==='src/core/site.js'||file==='src/core/scene.js')source=trace(file,source,true)
  if(/^src\/(districts|colleges|university)\//.test(file)){
    const registered=trace.declarations(file,source)
    if(registered!==source)source="import * as oxTrace from '/tools/oxowners.js';"+registered
  }
  // A source workshop never restores a compiled district. Importing that
  // decoder via map.js loads every builder into the shared lighting graph,
  // forcing a page restart even for a change to a single ornament.
  if(file==='src/core/cityArchive.js')return "export function cityArchive(){throw Error('No district archives in the workshop')}"
  if(file==='src/core/device.js')return "export const mobile=new URLSearchParams(location.search).has('touch')"
  // Separate the individually editable shops from the adjoining college.
  function patch(needle,replacement){
    if(!source.includes(needle))throw Error('Workshop hook missing in '+file+': '+needle)
    source=source.replace(needle,replacement)
  }
  if(file==='src/districts/central/highSouth.js')patch('  rhodes()','')
  if(file==='src/districts/west/ebbes.js')patch('  holyTrinity(s)','')
  if(file==='src/colleges/radcliffeColleges.js')patch('  highBrasenose()','')
  // These are the actual enclosing walls, hand-laid paving and court
  // returns. Run them independently of the already selected ranges.
  if(file==='src/districts/radcliffe/radcliffe.js')source+='\nexport {enclosure,schoolsCourt,walks}\n'
  // Freeze rain and snow particles across both device pages.
  if(file==='src/lighting/environment.js'||file==='src/lighting/snow.js')
    source='let particle=1729;const drop=()=>((particle=Math.imul(particle,1664525)+1013904223>>>0)/4294967296);'+
      source.replaceAll('Math.random()','drop()')
  if(file==='src/survey/plotscape.js'){
    patch('if(!localWindrush)index.cells=yield* centralPlots(s)','')
    patch('const [a,b]=line[i-1],[A,B]=line[i]',m=>m+';if(!scene.userData.near(a,b,A,B))continue')
  }
  // The cropped ground is a regular, full XYZ mesh on both device profiles.
  if(file==='src/lighting/daylight.js')patch('else if(mobile)shader.vertexShader=', 'else if(false)shader.vertexShader=')
  if(file==='src/landscape/ground.js')patch('function boundsFor(regional){',
    'function boundsFor(regional){return new T.Vector4(-1100,-1000,2350,1700);')
  source=cost(file,source)
  return source.replace(/(\b(?:from|import)\s*['"])(\.\.?\/[^'"]+\.js)(['"])/g,(_,pre,spec,post)=>{
    const dep=path.join(path.dirname(file),spec)
    if(!parents.has(dep))parents.set(dep,new Set())
    parents.get(dep).add(file)
    return pre+spec+(versions[dep]?'?v='+versions[dep]:'')+post
  })
}
const types={'.json':'application/json','.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.bin':'application/octet-stream'}
function serve(req,res){
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Cross-Origin-Resource-Policy','same-origin')
  res.setHeader('X-Frame-Options','DENY')
  function fail(status,text=''){res.writeHead(status);res.end(text)}
  if(req.method!=='GET'||'http://'+req.headers.host!==origin||
    (req.headers.origin&&req.headers.origin!==origin))return fail(403)
  if(!URL.canParse(req.url,origin))return fail(400)
  const url=new URL(req.url,origin)
  if(url.origin!==origin)return fail(403)
  if(url.pathname==='/changes'){
    res.setHeader('Content-Type','application/json')
    return res.end(JSON.stringify(changes()))
  }
  if(url.pathname==='/underlay'||url.pathname==='/survey'){
    const pack=url.pathname==='/survey'
    const key=url.searchParams.get('key')
    if(!(pack?surveys:underlays).has(key))return fail(404)
    const file=path.resolve(__dirname,'../.cache/oxford/registrations',key+(pack?'.survey.json':'.png'))
    if(!fs.existsSync(file)||fs.realpathSync(file)!==file)return fail(404)
    res.setHeader('Content-Type',pack?'application/json':'image/png')
    return fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res)
  }
  if(url.pathname==='/cached'||url.pathname==='/tiles'){
    const keys=url.searchParams.getAll('key')
    if(!keys.length||keys.length>20)return fail(400)
    res.setHeader('Content-Type','application/json')
    const files=url.searchParams.has('trace')?['.png','.svg','.json','-overlay.png']:['.png']
    const hits=keys.map(key=>/^[a-f0-9]{16}$/.test(key)&&files.every(ext=>fs.existsSync('.cache/oxford/tiles/'+key+ext)))
    return res.end(JSON.stringify(url.pathname==='/cached'?hits[0]:hits))
  }
  const file=url.pathname==='/'?'tools/oxdevelop.html':url.pathname.slice(1)
  if(!/^(?:(src|lib)\/[\w./-]+\.js|src\/data\/terrain\.bin|assets\/[\w/-]+\.(webp|png)|tools\/(?:ox\w+|pavements|city|complexity)\.js|tools\/oxdevelop\.html|tools\/oxcomponents\.json)$/.test(file))return fail(404)
  try{
    if(fs.realpathSync(file)!==path.resolve(file))return fail(403)
    res.setHeader('Content-Type',types[path.extname(file)])
    if(!file.startsWith('lib/'))watched.set(file,stamp(file))
    if(file.startsWith('src/')&&file.endsWith('.js'))res.end(instrument(file,fs.readFileSync(file,'utf8')))
    else fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res)
  }catch(error){
    if(error.code!=='ENOENT')console.error(error)
    fail(404,error.message)
  }
}
exports.command=async(req,browser)=>{
  if(!server){
    server=http.createServer(serve)
    await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve))
    origin='http://127.0.0.1:'+server.address().port
  }
  const params=new URLSearchParams({id:req.id})
  if(req.touch)params.set('touch','1')
  if(req.elevation)params.set('elevation',req.elevation)
  if(req.action==='develop'){
    for(const key of ['component','variant','part'])if(req[key])params.set(key,req[key])
    if(req.survey){
      if(!/^[a-f0-9]{20}$/.test(req.survey))throw Error('Invalid survey')
      surveys.add(req.survey)
      params.set('survey',req.survey)
    }
    if(req.underlay){
      if(!/^[a-f0-9]{20}$/.test(req.underlay.key))throw Error('Invalid registration')
      underlays.add(req.underlay.key)
      params.set('underlay',JSON.stringify(req.underlay))
    }
    if(req.specimen)params.set('specimen',JSON.stringify(req.specimen))
    if(req.selection)params.set('selection',JSON.stringify(req.selection))
  }
  const state=changes(),generation=serial
  if(req.action==='sheet'||req.action==='street'){
    // Include rendering inputs in addition to the geometry seen by each camera.
    const inputs=['tools/oxviews.js','tools/oxstreet.js','tools/oxgeometry.js','src/districts/central/hall.js','tools/oxdevelop.cjs','tools/oxdevelop.js','src/data/terrain.bin']
    for(const dir of ['src/lighting','src/landscape','src/core','src/survey'])
      for(const file of fs.readdirSync(dir))if(file.endsWith('.js'))inputs.push(dir+'/'+file)
    if(!req.component&&req.views?.some(v=>['section','vertical','transverse'].includes(v)))inputs.push('tools/oxsection.js','tools/oxmembers.js')
    if(req.component)inputs.push('tools/oxcomponents.js','tools/oxprofiles.js','tools/oxcomponents.json')
    state.style=inputs.map(stamp).join('|')
  }
  if(req.action==='develop')return {url:origin+'/?'+params}
  const begin=Date.now()
  let entry=pages.get(req.touch)
  if(!entry||entry.page.isClosed()||entry.restart!==state.restart){
    await entry?.page.close()
    const page=await browser.newPage({hasTouch:req.touch})
    page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
    page.on('pageerror',e=>console.error(e))
    page.on('response',r=>{if(!r.ok())console.error(r.status(),r.url())})
    entry={page,restart:state.restart,errors:[]}
    page.on('response',r=>{if(!r.ok())entry.errors.push(r.status()+' '+r.url())})
    page.on('pageerror',e=>entry.errors.push(e.message))
    pages.set(req.touch,entry)
    await page.goto(origin+'/?headless=1&'+params)
  }
  try{
    const ready=Date.now()
    const result=await entry.page.evaluate(async req=>(await window.ready).query(req),{...req,...state})
    changes()
    if(serial!==generation)throw Error('Workshop edited during inspection. Repeat the command.')
    return {...result,generation,invalidated:state.invalidated,phases:{pageMs:ready-begin,queryMs:Date.now()-ready}}
  }catch(e){
    await entry.page.close()
    if(entry.errors.length)throw Error(e.message+"\n"+entry.errors.slice(-3).join("\n"))
    throw e
  }
}
exports.clear=()=>pages.clear()
exports.stop=()=>server?.close()
