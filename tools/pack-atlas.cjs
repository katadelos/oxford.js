// Keep the survey and vehicle models on the compiler side of the map.
// The opening sheet needs only printed vectors, pin locations and labels.
const {build}=require('esbuild')
const path=require('node:path')

function encode(layers){
  const bytes=[]
  function write(value){
    while(value>=128){
      bytes.push((value&127)|128)
      value>>>=7
    }
    bytes.push(value)
  }
  function delta(value){write((value<<1)^(value>>31))}
  for(const layer of layers){
    write(layer.length)
    let x=0,y=0
    for(const line of layer){
      write(line.length)
      for(const [east,south] of line){
        const a=Math.round(east*1024),b=Math.round(south*1024)
        delta(a-x);delta(b-y)
        x=a;y=b
      }
    }
  }
  return Buffer.from(bytes).toString('base64')
}

module.exports=async function packAtlas(root){
  const options={
    absWorkingDir:root,bundle:true,write:false,metafile:true,minify:true,
    alias:{three:'./lib/three.core.min.js'},
    define:{'location.hash':'""','import.meta.profile':'{"capacity":"full"}',
      'import.meta.prebuilt':'true','import.meta.webgpu':'true','import.meta.nodeCompiler':'false',
      'import.meta.worldCompiler':'false','import.meta.surveyCompiler':'false'}
  }
  const survey=await build({...options,entryPoints:['src/viewer/atlasSurvey.js'],format:'cjs',
    loader:{'.wgsl':'text'},
    plugins:[{name:'atlas-survey',setup(ctx){
      ctx.onResolve({filter:/^\.\.?\//},arg=>{
        const file=path.resolve(arg.resolveDir,arg.path)
        const name=path.relative(root,file)
        // Viewpoint heights are evaluated on a visit, never to place
        // pins. Don't open the terrain workers or the city builders.
        if(name==='src/landscape/terrain.js')return {path:path.join(root,'tools/unit-terrain.js'),external:true,sideEffects:false}
        if(name==='src/world/construction.js')return {path:file,external:true,sideEffects:false}
        return {path:file,sideEffects:false}
      })
    }}]})
  const unit={exports:{}}
  new Function('module','require',survey.outputFiles[0].text)(unit,require)
  const data=unit.exports.atlasSurvey()
  data.lines=encode(data.lines)
  const sheet=await build({...options,format:'esm',stdin:{resolveDir:root,contents:
    `import {atlas} from './src/viewer/atlas.js'
     export function createAtlas(compact){return atlas(${JSON.stringify(data)},compact)}`}})
  const inputs=new Set([...Object.keys(survey.metafile.inputs),...Object.keys(sheet.metafile.inputs)])
  return {source:sheet.outputFiles[0].text,inputs:[...inputs].filter(file=>!file.startsWith('<'))}
}
