const path=require('node:path')

exports.converter=async (esbuild,modules)=>esbuild.build({
  absWorkingDir:path.resolve(__dirname,'../..'),
  bundle:true,
  define:{'import.meta.profile':JSON.stringify({capacity:'full',crowdRadius:240,interactionRange:90}),'import.meta.prebuilt':'true',
    'import.meta.worldCompiler':'false','import.meta.surveyCompiler':'false','import.meta.webgpu':'false'},
  entryPoints:[path.join(__dirname,'world.js')],nodePaths:[modules],
  alias:{three:'./lib/three.module.min.js'},format:'esm',write:false,
  plugins:[{name:'apple-terrain',setup(build){
    build.onResolve({filter:/^\.\/terrainTiles\.js$/},()=>({path:path.resolve(__dirname,'../../tools/sim-terrain.js')}))
  }}]
})
