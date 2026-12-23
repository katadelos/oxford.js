// Run after make build. Serve dist/webgpu on HTTPS or localhost.
const fs=require('node:fs')
const path=require('node:path')
const {execFileSync}=require('node:child_process')
const root=path.resolve(__dirname,'../..')
const modules=path.join(root,'.cache/oxford/node_modules')
const {buildSync}=require(path.join(modules,'esbuild'))
const site=path.join(root,'dist/pages')
const output=path.join(root,'dist/webgpu')
const html=fs.readFileSync(path.join(site,'index.html'),'utf8')
const world=html.match(/id="terrain" href="(world-[\da-f]+)\/horizon.bin"/)[1]
const archive=path.join(output,world)
fs.mkdirSync(archive,{recursive:true})
for(const entry of fs.readdirSync(path.join(site,world))){
  if(entry==='viewer.bin')continue
  const dest=path.join(archive,entry)
  if(!fs.existsSync(dest))fs.cpSync(path.join(site,world,entry),dest,{recursive:true,mode:fs.constants.COPYFILE_FICLONE})
}
for(const entry of ['assets','lib'])fs.cpSync(path.join(site,entry),path.join(output,entry),{recursive:true,mode:fs.constants.COPYFILE_FICLONE})
execFileSync(process.execPath,['tools/build-city.cjs',archive,'--webgpu'],{
  cwd:root,stdio:'inherit',env:{...process.env,NODE_PATH:modules}})
const walk=path.join(output,'walk')
fs.mkdirSync(walk,{recursive:true})
buildSync({absWorkingDir:root,entryPoints:['tools/webgpu/street.js'],bundle:true,format:'esm',
  alias:{three:'./lib/three.module.min.js'},nodePaths:[modules],outfile:path.join(output,'street.js'),
  loader:{'.wgsl':'text'},define:{'import.meta.prebuilt':'true','import.meta.packed':'true','import.meta.pagesOnly':'true'}})
fs.writeFileSync(path.join(walk,'index.html'),fs.readFileSync(path.join(__dirname,'index.html'),'utf8').replace('WORLD','../'+world).replace('./street.js','../street.js'))
// The viewer changes independently of the compiled district archive.
const version=Math.trunc(fs.statSync(path.join(archive,'viewer.bin')).mtimeMs)
fs.writeFileSync(path.join(output,'index.html'),html.replace("'viewer.bin'", "'viewer.bin?v="+version+"'").replace('<title>','<title>WebGPU · ').replace("'Oxford could not start. Please try again.'","error.message"))
console.log(output,world)
