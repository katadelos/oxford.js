const path=require('node:path')
const {build}=require('esbuild')

// Only the drawing is reachable. An accidental dependency on live ground,
// render state or a custom mesh must fail here before we publish a plan.
module.exports=async function districtJobs(root,ids){
  // Match the layout engine's trigonometry exactly, including the last
  // bit of rotated footprint corners. Build one worker for all misses.
  const imports=ids.map((id,i)=>`import {drawDistrict as draw${i}} from ${JSON.stringify('./src/districts/'+id+'.js')}`)
  const drawings=ids.map((id,i)=>`[${JSON.stringify(id)},districtBytes(${JSON.stringify(id)},draw${i})]`)
  const contents=`${imports.join('\n')}
    import {districtBytes} from './tools/house-plans.js'
    postMessage([${drawings.join(',')}])`
  const result=await build({
    absWorkingDir:root,format:'esm',bundle:true,write:false,metafile:true,minifyWhitespace:true,
    alias:{three:'./lib/three.module.min.js'},stdin:{contents,resolveDir:root},
    define:{'import.meta.worldCompiler':'false'},
    plugins:[{name:'survey-drawing',setup(ctx){
      ctx.onResolve({filter:/\/landscape\/trees\.js$/},()=>({path:path.join(root,'tools/district-plans.js')}))
      ctx.onResolve({filter:/\/(landscape\/terrain|core\/site|architecture\/nearby)\.js$/},
        args=>({path:args.path,external:true,sideEffects:false}))
    }}]
  })
  for(const info of Object.values(result.metafile.outputs))
    for(const edge of info.imports)throw Error('Live import in district drawing '+edge.path)
  return result.outputFiles[0].contents
}
