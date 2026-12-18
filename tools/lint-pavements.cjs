// Run the source viewer in Chromium with a local-only origin. Serve the
// same files as make dev without depending on a particular port.
const {chromium}=require('playwright')
const path=require('node:path')
const root=path.resolve(__dirname,'..')

async function main(){
  const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']})
  try{
    const page=await browser.newPage()
    page.setDefaultTimeout(120000)
    await page.route('**/*',route=>{
      const url=new URL(route.request().url())
      if(url.origin!=='http://localhost')return route.abort()
      const file=path.resolve(root,'.'+decodeURIComponent(url.pathname))
      if(!file.startsWith(root+path.sep))return route.abort()
      return route.fulfill({path:file})
    })
    const geometry=process.argv.includes('--geometry')
    await page.goto('http://localhost/index.html?lint=pavements&format='+(geometry?'geometry':'json')+'#carfax')
    const result=await page.locator('body > pre,#loading button:not([hidden])').evaluate(node=>{
      if(node.tagName!=='PRE')throw Error(node.parentElement.innerText)
      return JSON.parse(node.textContent)
    })
    if(geometry){process.stdout.write(JSON.stringify(result));return}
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
