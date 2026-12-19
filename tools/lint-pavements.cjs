// Run the source viewer in Chromium with a local-only origin. Serve the
// same files as make dev without depending on a particular port.
const {chromium}=require('playwright')
const fs=require('node:fs')
const path=require('node:path')
const hook=require('./oxhook.cjs')
const root=path.resolve(__dirname,'..')

async function main(){
  const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']})
  try{
    const page=await browser.newPage()
    const source=hook(fs.readFileSync(path.join(root,'src/app.js'),'utf8'),true,false)
    let failure
    page.on('pageerror',error=>{failure=error})
    page.on('console',msg=>{if(msg.type()==='error')failure=Error(msg.text())})
    await page.route('**/*',route=>{
      const url=new URL(route.request().url())
      if(url.origin!=='http://localhost')return route.abort()
      const file=path.resolve(root,'.'+decodeURIComponent(url.pathname))
      if(!file.startsWith(root+path.sep))return route.abort()
      if(url.pathname==='/src/app.js')return route.fulfill({contentType:'text/javascript',body:source})
      return route.fulfill({path:file})
    })
    const format=['city','geometry','complexity','atlas'].find(name=>process.argv.includes('--'+name))??'json'
    await page.goto('http://localhost/index.html?lint=pavements&format=server#carfax',{waitUntil:'commit'})
    await page.waitForFunction(()=>!!window.ox||document.querySelector('#retry')?.hidden===false,null,{timeout:120000})
    if(!await page.evaluate(()=>!!window.ox))throw failure??Error('Scene failed to start')
    // Read the result directly, without asking the browser to lay out
    // the entire city as one unbroken line of text in a <pre>.
    const read=kind=>page.evaluate(key=>JSON.stringify(window.ox.lint(key)),kind)
    const raw=await read(format)
    if(['geometry','complexity','atlas'].includes(format)){
      // Let the atlas work on the map while Chromium checks the streets.
      process.stdout.write(raw+'\n')
      const city=process.argv.indexOf('--city-output')
      if(city>=0){
        const report=await read('city')
        console.error('City coverage',JSON.parse(report).coverage)
        fs.writeFileSync(process.argv[city+1],report+'\n')
      }
      return
    }
    const result=JSON.parse(raw)
    if(format==='city'){
      console.error(result.coverage)
      for(const [name,sites] of Object.entries(result.findings)){
        console.error(name,sites.length,'sites,',sites.filter(s=>s.score>=90).length,'scoring 90+')
        for(const s of sites.slice(0,5))console.error(s.score,s.near,s.at.join(','),s.reason)
      }
      process.stdout.write(JSON.stringify(result,null,2)+'\n')
      return
    }
    const {flags,routes,issues}=result
    const centres=issues.filter(q=>q.walker==='Centre').length
    const urgent=issues.filter(q=>q.score>=90).length
    console.error(`${flags} flag rectangles, ${routes} routes, ${issues.length} review sites, ${centres} centre contacts, ${urgent} scoring 90+`)
    process.stdout.write(JSON.stringify(result,null,2)+'\n')
  }finally{
    await browser.close()
  }
}
main().catch(error=>{console.error(error);process.exitCode=1})
