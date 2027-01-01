const fs=require('node:fs')
const path=require('node:path')
const os=require('node:os')
const {once}=require('node:events')
const {pathToFileURL}=require('node:url')
const {parseElements}=require('./node-stage.cjs')
const {install}=require('./node-runtime.cjs')
const root=path.resolve(__dirname,'..')
const modules=path.join(root,'.cache/oxford/node_modules')
const {build}=require(path.join(modules,'esbuild'))

async function loadSurvey(){
  const elements=parseElements(fs.readFileSync(path.join(root,'index.html'),'utf8'))
  install({elements,root})
  location.search='?lint=pavements&format=server'
  location.hash='carfax'
  globalThis.readPacket=url=>{
    if(url!=='src/data/terrain.bin')throw Error('Unexpected survey input '+url)
    return fs.promises.readFile(path.join(root,url))
  }
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'oxford-survey-'))
  try{
    const outfile=path.join(temp,'workshop.mjs')
    await build({
      absWorkingDir:root,entryPoints:['src/world/workshop.js'],bundle:true,format:'esm',platform:'node',outfile,
      nodePaths:[modules],alias:{three:'./lib/three.module.min.js'},
      define:{'import.meta.profile':JSON.stringify({capacity:'full'}),'import.meta.prebuilt':'false',
        'import.meta.nodeCompiler':'true','import.meta.worldCompiler':'false',
        'import.meta.surveyCompiler':'false','import.meta.webgpu':'false'}
    })
    const {workshopCity}=await import(pathToFileURL(outfile))
    const {survey}=await workshopCity(undefined,{phase:'survey'})
    return survey.lint
  }finally{
    fs.rmSync(temp,{recursive:true,force:true})
  }
}

async function main(){
  console.log=console.error
  const format=['city','geometry','complexity','atlas'].find(name=>process.argv.includes('--'+name))??'json'
  const lint=await loadSurvey()
  const result=lint(format)
  if(['geometry','complexity','atlas'].includes(format)){
    // The atlas can process geometry while we check the streets.
    if(!process.stdout.write(JSON.stringify(result)+'\n'))await once(process.stdout,'drain')
    const city=process.argv.indexOf('--city-output')
    if(city>=0){
      const report=lint('city')
      console.error('City coverage',report.coverage)
      fs.writeFileSync(process.argv[city+1],JSON.stringify(report)+'\n')
    }
    return
  }
  if(format==='city'){
    console.error(result.coverage)
    for(const [name,sites] of Object.entries(result.findings)){
      console.error(name,sites.length,'sites,',sites.filter(s=>s.score>=90).length,'scoring 90+')
      for(const s of sites.slice(0,5))console.error(s.score,s.near,s.at.join(','),s.reason)
    }
  }else{
    const {flags,routes,issues}=result
    const centres=issues.filter(q=>q.walker==='Centre').length
    const urgent=issues.filter(q=>q.score>=90).length
    console.error(`${flags} flag rectangles, ${routes} routes, ${issues.length} review sites, ${centres} centre contacts, ${urgent} scoring 90+`)
  }
  process.stdout.write(JSON.stringify(result,null,2)+'\n')
}
main().catch(error=>{console.error(error);process.exitCode=1})
