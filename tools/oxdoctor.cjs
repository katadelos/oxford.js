// Exercise the launcher and the same source transforms as oxserver before
// reserving a shared city slot. No model code or external resources run.
const fs=require('node:fs')
const {chromium}=require('playwright')
const hook=require('./oxhook.cjs')
const {instrument}=require('./oxdevelop.cjs')
const trace=require('./oxtrace.cjs')
const acorn=require('../.cache/oxford/recipes/node_modules/acorn')

// A frozen scene can predate the browser modules required by today's
// server transforms. Check injected imports before loading the city.
function inspectors(){
  const required=new Set()
  let workshops=0
  for(const rel of fs.readdirSync('src',{recursive:true})){
    if(!rel.endsWith('.js'))continue
    const file='src/'+rel,source=fs.readFileSync(file,'utf8')
    const survey=trace(file,source),workshop=instrument(file,source)
    for(const code of [survey,workshop]){
      if(code===source)continue
      for(const m of code.matchAll(/from\s*['"]\/(tools\/\w+\.js)['"]/g))required.add(m[1])
    }
    if(file==='src/core/inspection.js'||source.includes('/inspection.js')){
      try{acorn.parse(workshop,{sourceType:'module',ecmaVersion:'latest'})}
      catch(error){throw Error(file+' workshop: '+error.message)}
      workshops++
    }
  }
  for(const name of required)if(!fs.existsSync(name))
    throw Error('Missing inspection module '+name+'. For a pinned scene run ./oxford scene sync NAME --tools')
  return workshops
}

async function check(){
  const app=fs.readFileSync('src/app.js','utf8')
  const modes={survey:()=>hook(app,true),render:()=>hook(app,false),simulate:()=>hook.simulation(app)}
  for(const [name,inject] of Object.entries(modes)){
    try{
      const code=inject()
      if(!code.includes('globalThis.ox='))throw Error('missing scene interface')
      acorn.parse(code,{sourceType:'module',ecmaVersion:'latest'})
    }catch(error){throw Error(name+' hook: '+error.message)}
  }
  const workshops=inspectors()
  const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']})
  try{
    const page=await browser.newPage()
    const webgl=await page.evaluate(()=>!!document.createElement('canvas').getContext('webgl2'))
    if(!webgl)throw Error('Chromium could not start a WebGL 2 context')
    console.log(JSON.stringify({node:process.version,chromium:browser.version(),webgl,hooks:Object.keys(modes),workshops}))
  }finally{await browser.close()}
}
check().catch(error=>{console.error(error.message);process.exitCode=1})
