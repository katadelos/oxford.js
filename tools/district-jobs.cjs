const path=require('node:path')
const fs=require('node:fs')
const {createHash}=require('node:crypto')
const {build}=require('esbuild')

// Only the drawing is reachable. An accidental dependency on live ground,
// render state must fail here before we publish a plan.
module.exports=async function districtJobs(root,ids,local=false){
  // Match the layout engine's trigonometry exactly, including the last
  // bit of rotated footprint corners. Only bundle drawings we need,
  // sharing the same module between the survey's worker lanes.
  const imports=ids.map((id,i)=>`import {drawDistrict as draw${i}} from ${JSON.stringify('./src/districts/'+id+'.js')}`)
  const drawings=ids.map((id,i)=>`[${JSON.stringify(id)},draw${i}]`)
  const contents=`${imports.join('\n')}
    const drawings=new Map([${drawings.join(',')}])
    ${local?`import {districtBytes} from './tools/house-plans.js'
      export const drawing=id=>districtBytes(id,drawings.get(id)).arrayBuffer()`:
      `import {drawPlans} from './tools/district-plans.js'
      self.onmessage=({data})=>drawPlans(data,drawings)`}`
  const result=await build({
    absWorkingDir:root,format:'esm',bundle:true,write:false,metafile:true,minifyWhitespace:true,
    alias:{three:'./lib/three.module.min.js'},stdin:{contents,resolveDir:root},
    define:{'import.meta.worldCompiler':'false'},
    plugins:[{name:'survey-drawing',setup(ctx){
      ctx.onResolve({filter:/\/landscape\/trees\.js$/},()=>({path:path.join(root,'tools/district-plans.js')}))
      // A live garden may also reach terrain via ../terrain.js. Exclude
      // the same module from the drawing regardless of the importer's path.
      const live=new Set(['src/landscape/terrain.js','src/core/site.js'].map(file=>path.join(root,file)))
      ctx.onResolve({filter:/\/(terrain|site)\.js$/},args=>{
        if(live.has(path.resolve(args.resolveDir,args.path)))
          return {path:args.path,external:true,sideEffects:false}
      })
    }}]
  })
  for(const info of Object.values(result.metafile.outputs))
    for(const edge of info.imports)throw Error('Live import in district drawing '+edge.path)
  return result.outputFiles[0].contents
}

// Remove only the independent drawing. Everything else the module publishes
// must stay intact. In particular Jericho also builds walls here and Bradmore
// exports a villa used on the neighbouring Woodstock Road.
module.exports.boundary=async function boundary(file,district){
  let contents=await fs.promises.readFile(file,'utf8')
  if(district){
    contents=contents.replace('export function drawDistrict(', 'function drawDistrict(')
      .replace(/(districtPlan\(s,'[^']+'),drawDistrict\)/,'$1)')
  }
  const result=await build({stdin:{contents},bundle:true,external:['*'],format:'esm',
    write:false,metafile:true,minifyWhitespace:true,treeShaking:true})
  const info=result.metafile.inputs['<stdin>']
  const hash=createHash('sha256').update(JSON.stringify(info.imports))
  // Eagle's live street work has a separate source. Only its dependency
  // edges need checking here. Rebundle its entire workshop on a local edit.
  if(district)hash.update(result.outputFiles[0].contents)
  return hash.digest('hex')
}
