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
const initial=JSON.parse(html.match(/^const worldFiles=(.+)$/m)[1])
const catalogue=fs.readFileSync(path.join(site,initial['catalogue.bin']))
const files={...initial,...JSON.parse(require('node:zlib').gunzipSync(catalogue))}
fs.mkdirSync(output,{recursive:true})
for(const name of ['people.bin','botanic.bin','crawley.bin','steps.bin','catalogue.bin'])
  fs.copyFileSync(path.join(site,files[name]),path.join(output,files[name]))
const archive=path.join(output,'world')
fs.cpSync(path.join(site,'world'),archive,{recursive:true,mode:fs.constants.COPYFILE_FICLONE})
for(const entry of ['assets','lib'])fs.cpSync(path.join(site,entry),path.join(output,entry),{recursive:true,mode:fs.constants.COPYFILE_FICLONE})
execFileSync(process.execPath,['tools/build-city.cjs',output,'--webgpu'],{
  cwd:root,stdio:'inherit',env:{...process.env,NODE_PATH:modules}})
const walk=path.join(output,'walk')
fs.mkdirSync(walk,{recursive:true})
buildSync({absWorkingDir:root,entryPoints:['tools/webgpu/street.js'],bundle:true,format:'esm',
  alias:{three:'./lib/three.module.min.js'},nodePaths:[modules],outfile:path.join(output,'street.js'),
  loader:{'.wgsl':'text'},define:{'import.meta.prebuilt':'true','import.meta.packed':'true','import.meta.pagesOnly':'true'}})
fs.writeFileSync(path.join(walk,'index.html'),fs.readFileSync(path.join(__dirname,'index.html'),'utf8').replace('HORIZON','../'+files['horizon.bin']).replace('WORLD_FILES',JSON.stringify(files)).replace('./street.js','../street.js'))
// The viewer changes independently of the compiled district archive.
const version=Math.trunc(fs.statSync(path.join(output,'viewer.bin')).mtimeMs)
const dev={...initial,'viewer.bin':'viewer.bin?v='+version,'webgpu.bin':'viewer.bin?v='+version,'rooms.bin':'rooms.bin?v='+version}
fs.writeFileSync(path.join(output,'index.html'),html.replace(/^const worldFiles=.+$/m,'const worldFiles='+JSON.stringify(dev)).replace('<title>','<title>WebGPU · ').replace("'Oxford could not start. Please try again.'","error.message"))
console.log(output)
