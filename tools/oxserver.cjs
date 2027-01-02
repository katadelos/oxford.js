// A Unix socket owned by the local CLI. No TCP server, remote browser
// access, or writes to the project are required to inspect a revision.
const {chromium}=require('playwright')
const net=require('node:net')
const fs=require('node:fs')
const path=require('node:path')
const root=process.cwd(),socket=process.argv[2]
const origin='http://localhost'
const hook=require('./oxhook.cjs')
// A city-only session never imports the workshop. Editing workshop hooks
// must not evict its survey between the area and clipped path requests.
const version=files=>files.map(file=>stamp(path.resolve(__dirname,file))).join(':')
const cityVersion=()=>version([__filename,'oxhook.cjs','oxtrace.cjs','oxregister.cjs'])
const workshopVersion=()=>version(['oxdevelop.cjs'])
const pages=new Map(),started=cityVersion()
let browser,develop,workshop,serial=0
async function openBrowser(){
  if(!browser?.isConnected())browser=await chromium.launch({
    executablePath:process.env.CHROME,args:process.platform==='darwin'
      ?['--enable-gpu','--use-angle=metal']:['--enable-unsafe-swiftshader']
  })
}
// A second request can run between a window and its clipped street probes.
// Never combine measurements across a restart, idle eviction or another edit.
const epoch=process.pid+'-'+Date.now()
const ticket=()=>epoch+'-'+(++serial)

function stamp(file){
  const stat=fs.statSync(file,{throwIfNoEntry:false})
  return stat&&stat.mtimeMs+':'+stat.size
}
function stale(state){
  return state.page.isClosed()||[...state.files].some(([file,value])=>stamp(file)!==value)
}

async function load(kind,force=[],fresh=false,request){
  const compiled=request&&(process.env.OXFORD_VERIFY_GENERATION||request.compiled)
  const directory=compiled&&(process.env.OXFORD_VERIFY_GENERATION?root:
    path.join(root,'.cache/oxford/builds/g'+Number(compiled)+'/root'))
  const old=pages.get(kind)
  let invalidated=[],rebuild=fresh?'integrated':'cold'
  if(old&&old.compiled!==compiled)fresh=true
  if(old&&!old.page.isClosed()){
    const changed=[...old.files].filter(([file,value])=>stamp(file)!==value).map(([file])=>path.relative(root,file))
    const paths=[...new Set([...changed,...force])]
    if(!paths.length&&!fresh){
      old.invalidated=[]
      old.changed=[]
      old.rebuild=undefined
      old.update='cached'
      return old
    }
    invalidated=paths
    if(!fresh)rebuild='shared or untracked dependency'
    const roots=kind==='survey'&&!fresh&&old.trace.replacements(old,paths)
    if(roots?.length){
      try{
        const updated=await old.page.evaluate(paths=>window.ox.lint.replace(paths),roots)
        if(updated.rebuild)rebuild=updated.rebuild
        else if(!await old.page.evaluate(()=>window.ox.parts.routesValid()))rebuild='walking decision'
        else{
          old.cache.clear()
          old.ticket=ticket()
          old.invalidated=paths
          old.changed=updated.changes
          old.rebuild=undefined
          old.update=roots
          return old
        }
      }catch(error){
        pages.delete(kind)
        await old.page.close()
        throw error
      }
    }
  }
  pages.delete(kind)
  await old?.page.close()
  await openBrowser()
  const survey=kind==='survey',files=new Map()
  const page=await browser.newPage({hasTouch:kind==='touch',viewport:{width:800,height:480}})
  const state={page,files,invalidated,rebuild,changed:[],ticket:ticket(),parents:new Map(),versions:new Map(),generation:0,cache:new Map(),update:'full'}
  state.compiled=compiled
  let failure
  page.on('pageerror',error=>{failure=error})
  page.on('console',msg=>{if(msg.type()==='error')failure=Error(msg.text())})
  page.on('crash',()=>page.close().catch(()=>{}))
  try{
    // cityVersion restarts the server when the parser or hooks change.
    // Share their source index across the workshop and fresh survey pages.
    if(survey)state.trace=require('./oxtrace.cjs')
    await page.addInitScript(()=>{
      let seed=1897
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
    })
    await page.route('**/*',async route=>{
      const url=new URL(route.request().url())
      if(url.origin!==origin)return route.abort()
      const file=path.resolve(root,'.'+decodeURIComponent(url.pathname))
      if(!file.startsWith(root+path.sep))return route.abort()
      const name=path.relative(root,file)
      try{
        if(compiled&&/^dist\/world\/(manifest\.json|objects\/[a-f0-9]{24}\.bin)$/.test(name))
          return await route.fulfill({path:path.join(directory,name)})
        if(name==='landscape.wasm'){
          const repo=path.resolve(__dirname,'..')
          const wasm=path.join(repo,'.cache/oxford/cargo-target/wasm32-unknown-unknown/release/oxford_bridge.wasm')
          if(process.env.OXFORD_VERIFY_GENERATION){
            if(!fs.existsSync(wasm))throw Error('This build has no landscape WebAssembly. Use a build or mac generation for drawing, or street --numeric for compiled paths.')
          }else require('node:child_process').execFileSync('make',['sim-wasm'],{cwd:repo})
          files.set(wasm,stamp(wasm))
          return await route.fulfill({path:wasm,contentType:'application/wasm'})
        }
        files.set(file,stamp(file))
        if(name==='src/app.js'||(survey||compiled)&&name.startsWith('src/')&&name.endsWith('.js')){
          let source=fs.readFileSync(file,'utf8')
          if(compiled)source='import.meta.prebuilt=true;\n'+source
          if(survey)source=state.trace(name,source,url.searchParams.has('part'),state)
          if(name==='src/app.js')source=hook(source,survey)
          await route.fulfill({body:source,contentType:'text/javascript'})
        }else await route.fulfill({path:file})
      }catch(error){
        failure=error
        await route.abort().catch(()=>{})
      }
    })
    const capacity=kind==='touch'?'compact':'full'
    const query=new URLSearchParams({lint:'pavements',format:'server',capacity})
    if(survey)query.set('agent','1')
    if(compiled){
      const at=request.views?.[0]?.at
      query.set('compiled',Array.isArray(at)?at.join(','):'0,0')
    }
    await page.goto(origin+'/index.html?'+query,{waitUntil:'commit'})
    await page.waitForFunction(()=>!!window.ox||document.querySelector('#retry')?.hidden===false,null,{timeout:120000})
    if(!await page.evaluate(()=>!!window.ox))throw failure??Error('Scene failed to start')
    // The atlas loads the terrain mask asynchronously. The first exposure
    // needs the same roads and vegetation as all subsequent exposures.
    if(!survey){
      await page.evaluate(async()=>{window.ox.ground=await import('/src/landscape/ground.js')})
      await page.waitForFunction(()=>window.ox.ground.landRevision>=2)
    }
    if(survey)state.parts=await page.evaluate(()=>window.ox.parts.modules())
    pages.set(kind,state)
    return state
  }catch(error){
    await page.close()
    throw failure??error
  }
}

async function lint(state,format){
  if(!state.cache.has(format)){
    const result=await state.page.evaluate(kind=>JSON.stringify(window.ox.lint(kind)),format)
    state.cache.set(format,Buffer.from(result+'\n'))
  }
  return state.cache.get(format)
}

async function dispatch(req){
  if(req.op==='dev'){
    if(!develop){
      workshop=workshopVersion()
      develop=require('./oxdevelop.cjs')
    }
    if(req.action!=='develop')await openBrowser()
    return develop.command(req,browser)
  }
  if(req.op==='stop')return {}
  if(req.op==='reload'){
    await Promise.all([...pages.values()].map(state=>state.page.close()))
    pages.clear()
    // Recreate each page only when a client requests it.
  }
  if(req.op==='status'||req.op==='reload')return {
    root,running:true,generation:pages.get('survey')?.ticket,parts:pages.get('survey')?.parts,update:pages.get('survey')?.update,staleRestart:started!==cityVersion()||!!develop&&workshop!==workshopVersion(),
    pages:[...pages.keys()],stale:[...pages.values()].some(stale),
    cached:[...pages.get('survey')?.cache.keys()??[]]
  }
  const startedAt=Date.now()
  if(['audit','plan','probe'].includes(req.op)){
    const state=await load('survey',[],req.integrated)
    const loaded=Date.now()
    if(req.generation&&req.generation!==state.ticket)
      throw Error('Survey generation changed before path check. Repeat the audit.')
    let result
    if(req.op==='audit'){
      const json=await state.page.evaluate(bounds=>JSON.stringify(window.ox.lint.window(bounds)),req.bounds)
      state.dependencies??=state.trace.dependencies(state)
      result={data:JSON.parse(json),dependencies:state.dependencies}
    }else if(req.op==='plan'){
      result=await state.page.evaluate(({bounds,source,streets})=>window.ox.parts.windowPlan(bounds,source,streets),req)
    }else{
      result=await state.page.evaluate(({paths,streetBounds})=>{
        const {lint,free,world}=window.ox
        const streets=streetBounds?lint.streetPaths(streetBounds).map(r=>[r.street,r.points]):[]
        const routes=paths.concat(streets.map(r=>r[1]))
        return {streets,paths:routes.map(points=>lint.probe(points,world,free))}
      },req)
    }
    if(stale(state))throw Error('Scene edited during survey. Repeat the command.')
    return {...result,generation:state.ticket,update:state.update,invalidated:state.invalidated,
      changed:state.changed,rebuild:state.rebuild,phases:{loadMs:loaded-startedAt,checkMs:Date.now()-loaded}}
  }
  if(req.op==='cost'){
    const state=await load(req.touch?'touch':'render',[],false,req)
    const loaded=Date.now()
    const views=await state.page.evaluate(async request=>{
      const {cost}=await import('/tools/oxcost.js')
      return cost(window.ox,request)
    },req)
    if(stale(state))throw Error('Scene edited during measurement. Repeat the command.')
    return {views,update:state.update,invalidated:state.invalidated,phases:{loadMs:loaded-startedAt,costMs:Date.now()-loaded}}
  }
  if(req.op!=='lint'&&req.op!=='render')throw Error('Unknown request: '+req.op)
  if(!path.isAbsolute(req.output))throw Error('An absolute output path is required')
  const isLint=req.op==='lint'
  let state=await load(isLint?'survey':req.touch?'touch':'render',req.modules,false,isLint?null:req)
  const loaded=Date.now()
  // Keep one completed exposure per device, including every camera input.
  const {output,...options}=req
  const key=JSON.stringify([path.extname(output),options])
  const cached=isLint?state.cache.has(req.format):state.last?.key===key
  const result=isLint?await lint(state,req.format):cached?state.last.pixels:
    Buffer.from(await state.page.evaluate(render,req),'base64')
  const drawn=Date.now()
  if(!isLint){
    if(stale(state))throw Error('Scene edited during render. Repeat the command.')
    state.last={key,pixels:result}
  }
  const temp=output+'.'+process.pid+'.tmp'
  try{
    fs.writeFileSync(temp,result)
    fs.renameSync(temp,output)
  }finally{fs.rmSync(temp,{force:true})}
  return {cached,output,update:state.update,invalidated:state.invalidated,bytes:result.length,
    phases:{loadMs:loaded-startedAt,drawMs:drawn-loaded,writeMs:Date.now()-drawn}}
}

// A live editor polls over HTTP independently of CLI requests. Release
// headless pages after three minutes and retire both listeners once quiet.
const idleMs=180000
let queue=Promise.resolve(),idle,pending=0,stopping=false
function scheduleIdle(delay=idleMs){
  clearTimeout(idle)
  if(pending||stopping)return
  idle=setTimeout(()=>{
    queue=queue.then(async()=>{
      if(pending||stopping)return
      const remaining=idleMs-(develop?.sincePoll()??Infinity)
      if(remaining<=0)return stop()
      scheduleIdle(remaining)
      if(browser)await releaseBrowser()
    })
  },delay)
}
async function releaseBrowser(){
  develop?.clear()
  pages.clear()
  await browser?.close()
  browser=null
}
const server=net.createServer({allowHalfOpen:true},client=>{
  let input=''
  pending++
  clearTimeout(idle)
  client.setTimeout(30000,()=>client.destroy())
  client.once('close',()=>{
    if(!input.includes('\n')){
      pending--
      scheduleIdle()
    }
  })
  client.on('error',()=>{})
  client.setEncoding('utf8')
  client.on('data',chunk=>{
    input+=chunk
    if(!input.includes('\n'))return
    client.setTimeout(0)
    client.pause()
    const queued=Date.now()
    clearTimeout(idle)
    queue=queue.then(async()=>{
      clearTimeout(idle)
      const start=Date.now()
      let reply,req
      try{
        req=JSON.parse(input)
        reply={ok:true,...await dispatch(req)}
      }catch(error){reply={ok:false,error:error.message}}
      client.end(JSON.stringify({...reply,pid:process.pid,queueMs:start-queued,elapsedMs:Date.now()-start})+'\n')
      pending--
      if(req?.op==='stop')await stop()
      else scheduleIdle()
    })
  })
  client.on('end',()=>{if(!input.includes('\n'))client.end()})
})
async function stop(){
  if(stopping)return
  stopping=true
  clearTimeout(idle)
  develop?.stop()
  server.close()
  await releaseBrowser()
}
process.umask(0o077)
process.once('SIGINT',stop)
process.once('SIGTERM',stop)
server.listen(socket,()=>scheduleIdle())

// Runs in Chromium. Grid metres increase east/south; camera bearings
// increase clockwise from grid north. Each shot uses the same instant.
async function render({views,width=800,height=480,columns=1,output}){
  const {T,scene,renderer,air,shadows,display,deposits,shadowView,world,grid,elevation,updateDetail,flow,vegetation}=window.ox
  if(!views?.length||![width,height,columns].every(n=>Number.isInteger(n)&&n>0))throw Error('Invalid image dimensions or empty view list')
  columns=Math.min(columns,views.length)
  const sheet=document.createElement('canvas')
  sheet.width=width*columns
  sheet.height=height*Math.ceil(views.length/columns)
  const g=sheet.getContext('2d')
  g.fillStyle='#eeeeea'
  g.fillRect(0,0,sheet.width,sheet.height)
  const {aim}=await import('/tools/oxcamera.js')
  const rad=Math.PI/180
  function choose(id,value){
    const select=document.getElementById(id)
    const option=[...select.options].find(o=>o.value.toLowerCase()===String(value).toLowerCase())
    if(!option)throw Error('Unknown '+id+': '+value)
    select.value=option.value
  }

  async function plan(a,b,span,heading,plots){
    const {plates}=await import('/src/survey/plates.js')
    const radius=span*Math.hypot(1,height/width)/2
    g.translate(width/2,height/2)
    g.scale(width/span,width/span)
    g.rotate(-heading*rad)
    g.translate(-a,-b)
    const maps=window.ox.maps??=new Map()
    for(const [name,x,y,w,h] of plates){
      if(x>a+radius||x+w<a-radius||y>b+radius||y+h<b-radius)continue
      if(!maps.has(name)){
        if(maps.size>=4)maps.delete(maps.keys().next().value)
        const image=new Image()
        image.src='/assets/maps/'+name+'.webp'
        await image.decode()
        maps.set(name,image)
      }
      g.save()
      if(name==='cherwell'){
        g.beginPath()
        g.rect(1050,-1600,1500,1750)
        g.rect(150,-1650,1300,1500)
        g.rect(1450,50,650,550)
        g.clip()
      }
      g.drawImage(maps.get(name),x,y,w,h)
      g.restore()
    }
    if(!plots)return
    await window.ox.loadOutlines()
    const {eachOutline,streets}=await import('/src/survey/plan.js')
    const {mitres}=await import('/src/survey/streetProfile.js')
    g.lineWidth=1.35*span/width
    const stroke=color=>{g.strokeStyle=color;g.stroke();g.beginPath()}
    g.beginPath()
    eachOutline(poly=>{
      const [x,y]=grid(...poly[0])
      g.moveTo(x,y)
      for(let j=1;j<poly.length;j++)g.lineTo(...grid(...poly[j]))
      g.closePath()
    })
    stroke('#bc2117')
    for(const [line,,,sections] of streets){
      if(!sections)continue
      const normals=mitres(line)
      for(const k of [-1,1])line.forEach(([x,y],i)=>{
        const r=k*sections[i].width/2
        g[i?'lineTo':'moveTo'](x+normals[i][0]*r,y+normals[i][1]*r)
      })
    }
    stroke('#007952')
    for(const [line] of streets){
      g.moveTo(...line[0])
      for(const [x,y] of line)g.lineTo(x,y)
    }
    stroke('#075a96')
  }

  for(const [i,view] of views.entries()){
    // The CLI resolves named places once so comparisons keep the same camera.
    const {mode='street',span=100,at,fov=68,weather='Clear',time='Midday',datum,
      heading=0,pitch=mode==='top'?-90:0,above=mode==='top'?0:1.7}=view
    const [x,z]=world(...at)
    if(![x,z,heading,pitch,above,span,fov].every(Number.isFinite)||span<=0||fov<=0||fov>=180)throw Error('Invalid camera')
    g.save()
    g.translate(i%columns*width,Math.floor(i/columns)*height)
    g.beginPath()
    g.rect(0,0,width,height)
    g.clip()
    if(mode==='plots'||mode==='os'){
      await plan(...grid(x,z),span,heading,mode==='plots')
    }else{
      if(mode!=='street'&&mode!=='top')throw Error('Unknown view mode: '+mode)
      choose('time',typeof time==='number'?
        time<5||time>=21?'Night':time<11?'Morning':time<14?'Midday':time<18?'Afternoon':time<20?'Sunset':'Twilight':time)
      choose('weather',weather)
      document.getElementById('time').onchange()
      // Matched photographs can use different lenses and aspect ratios.
      // Reserve a full cell but draw each camera at its own aspect.
      const frameHeight=view.frameHeight??height
      if(!Number.isInteger(frameHeight)||frameHeight<1||frameHeight>height)throw Error('Invalid view height')
      renderer.setDrawingBufferSize(width,frameHeight,1)
      const top=mode==='top',aspect=width/frameHeight,r=span/2
      const camera=top?new T.OrthographicCamera(-r,r,r/aspect,-r/aspect,.1,view.distance?view.distance+span:Math.max(340,3*span)):new T.PerspectiveCamera(fov,aspect,.07,28000)
      await window.ox.reserveEye?.(x,z)
      const ground=elevation(x,z)
      aim(camera,x,z,ground,{heading,pitch,above,datum})
      if(top){
        const distance=view.distance??Math.max(140,span)
        camera.translateZ(distance)
        // sceneDetail uses the apparent vertical field to choose its LOD.
        camera.fov=2*Math.atan(r/aspect/Math.max(distance,span))/rad
        camera.aspect=aspect
      }
      const range=top?1.6:display.range
      await window.ox.inspect?.(camera,camera.position.y-ground,range)
      await air.settle()
      flow(0,camera.position)
      air.update(0,x,ground,z,top?span:above,camera,null)
      vegetation(camera)
      // Orthographic inspection uses forward shading. The screen-space
      // surface pass reconstructs depth from a perspective projection.
      if(renderer.shadowMap.needsUpdate){
        updateDetail(camera,true,frameHeight,range,air.shadowVolume())
        renderer.render(scene,shadowView.copy(camera,false))
      }
      updateDetail(camera,true,frameHeight,range)
      if(!top)await deposits.settleAt(camera.position,updateDetail.nearby)
      deposits.update(camera.position,updateDetail.nearby,null)
      shadows.render(camera,shadows.select(camera),[])
      if(top){
        renderer.setClearColor(scene.fog.color)
        renderer.render(scene,camera)
      }
      else display.render(scene,camera,updateDetail.forward)
      g.drawImage(renderer.domElement,0,0,width,frameHeight)
    }
    g.restore()
  }
  const type=/\.jpe?g$/i.test(output)?'image/jpeg':/\.webp$/i.test(output)?'image/webp':'image/png'
  const data=sheet.toDataURL(type,.93)
  if(!data.startsWith('data:image/'))throw Error('Could not encode image')
  return data.split(',')[1]
}
