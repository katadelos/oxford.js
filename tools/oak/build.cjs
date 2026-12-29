// Run from the repository root with node tools/oak/build.cjs
const fs=require('node:fs'),path=require('node:path')
const output='dist/oak'
fs.mkdirSync(output,{recursive:true})
require('../../src/renderers/webgpu/rooms.cjs')(output)
fs.mkdirSync(output+'/assets/materials',{recursive:true})
fs.copyFileSync('assets/materials/scans.bin',output+'/assets/materials/scans.bin')
fs.copyFileSync("assets/landscape/oak.jpg",output+"/bark.jpg")
fs.copyFileSync('assets/plants/bark.jpg',output+'/trees.jpg')
fs.copyFileSync('tools/oak/index.html',output+'/index.html')
require('../../.cache/oxford/node_modules/esbuild').build({
  entryPoints:['tools/oak/view.js'],bundle:true,format:'esm',outfile:output+'/view.js',
  alias:{three:'./lib/three.module.min.js'},loader:{'.wgsl':'text'},
  define:{'import.meta.webgpu':'true'},
  plugins:[{name:'local-landscape',setup(build){
    // Only replace city data providers. Keep native pipelines and shaders intact.
    build.onResolve({filter:/landscape\/terrain\.js$/},()=>({path:path.join(__dirname,"chunk.js")}))
    build.onResolve({filter:/^\.\/(survey|transport)\.js$/},args=>{
      if(args.importer.endsWith('/webgpu/native.js'))return {path:path.join(__dirname,'chunk.js')}
    })
  }}]
}).catch(()=>process.exitCode=1)
