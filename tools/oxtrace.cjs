const fs=require('node:fs'),paths=require('node:path')

// Only independent, synchronous architecture. In particular, osney's rows,
// gardens and distant allotments share a random stream inside the assembler.
// Never replay a callback into that spent closure. The Botley helpers are
// pure module functions; changes to their containing road module go cold.
const builders=new Map()
for(const [district,names] of Object.entries({
  west:['botleyNorth','botleySouth','botleyParade','osneyFrontages','frideswide',
    'jerichoWharf','barnabas','rewley','jerichoWalton','stLaurence','hinkseyVillage',
    'hinkseyHill','sepulchre','southWorks','osneyNorthTerraces'],
  east:['iffleyNurseryStreets'],
  north:['parade','waltonManor','woodstock','gilesEast']
}))for(const name of names)builders.set('src/districts/'+district+'/'+name+'.js',name==='woodstock'?'woodstockVillas':name)
builders.set('src/colleges/mertonMob.js','mobQuad')
builders.set('src/districts/east/newHeadingtonWindmill.js','windmillHouses')

// The registry already parsed each scene module. Keep just the source
// locations and reparse edited modules against their current text. A pin
// and a live session have distinct source trees and distinct registries.
const inspect=require('./oxregister.cjs')
let index
function locations(file,source){
  if(!index){
    index=new Map()
    const pin=process.env.OXFORD_PINNED
    const cache=pin&&paths.resolve(pin,'root')===process.cwd()?pin:'.cache/oxford'
    const registry=paths.join(cache,'live/registry/modules.json')
    if(fs.existsSync(registry)){
      const {parser,modules}=JSON.parse(fs.readFileSync(registry,'utf8'))
      const current=fs.statSync(require.resolve('./oxregister.cjs'),{bigint:true})
      if(parser?.[0]===Number(current.mtimeNs)&&parser[1]===Number(current.size))
        for(const [path,{stamp,trace}] of Object.entries(modules))if(trace)index.set(path,{stamp,trace})
    }
  }
  const stat=fs.statSync(file,{bigint:true,throwIfNoEntry:false})
  if(!stat)return inspect(file,source).trace
  const entry=index.get(file),time=Number(stat.mtimeNs),size=Number(stat.size)
  if(entry&&entry.stamp[0]===time&&entry.stamp[1]===size)return entry.trace
  const {trace}=inspect(file,source)
  index.set(file,{stamp:[time,size],trace})
  return trace
}

// Retain the actual edges of the loaded page. Changing the declaration
// itself requires a new page so no old imported binding survives a rewire.
function dependencies(file,source,{edges,unknown}){
  const deps=[],signature=[]
  for(const [start,end,,spec,binding] of edges){
    signature.push(source.slice(start,end))
    if(spec==='three')continue
    const dep=paths.join(paths.dirname(file),spec),name=builders.get(dep)
    if(name&&name!==binding)unknown=true
    deps.push(dep)
  }
  const unsafe=/\b(?:Math\s*\.\s*random|gradeTerrain|recordFlag|layFlag|laidFlags|finishSites|collectFlags)\b/.test(source)
  return {deps,unsafe,unknown,signature:signature.join('\n')}
}

// Version module specifiers and lazy paint identities in a single pass.
// The offsets come from the same untouched source as the ownership lines.
function versioned(file,source,{edges,paint},suffix,stamp){
  const edits=[]
  for(const [,,at,spec] of edges)if(spec!=='three'){
    const change=suffix(paths.join(paths.dirname(file),spec))
    if(change)edits.push([at,change])
  }
  if(stamp&&paint.length){
    const revision='@'+stamp(file)
    for(const at of paint)edits.push([at,revision])
    edits.sort((a,b)=>a[0]-b[0])
  }
  if(!edits.length)return source
  let output='',start=0
  for(const [end,add] of edits){
    output+=source.slice(start,end)+add
    start=end
  }
  return output+source.slice(start)
}

function declared(file,source,{plots,roads},survey,replay){
  const calls=[]
  if(/^src\/(districts|colleges|university)\//.test(file)&&(plots.length||replay))
    calls.push('oxTrace.declare('+JSON.stringify(file)+','+JSON.stringify(plots)+')')
  if(survey)for(const [name,line] of roads)
    calls.push('oxTrace.roads('+name+',"'+file+'",'+line+',"'+name+'")')
  return calls.length?"import * as oxTrace from '/tools/oxowners.js';"+source+'\n'+calls.join('\n'):source
}

function instrument(file,source,replay=false,state){
  // The public module owns registration. Import the initial implementation
  // through the same versioned URL as subsequent revisions.
  const part=builders.get(file)
  if(part&&!replay){
    const entry=JSON.stringify('/'+file+'?part=0')
    return [
      'export * from '+entry,
      'import {'+part+' as draw} from '+entry,
      'import {register} from "/tools/oxparts.js"',
      'export function '+part+'(...args){return register("'+file+'","'+part+'",draw,args)}'
    ].join('\n')
  }
  const trace=locations(file,source)
  if(state){
    const graph=state.graph??=new Map()
    if(!graph.has(file)){
      const info=dependencies(file,source,trace)
      graph.set(file,info)
      if(info.unknown)state.incomplete=true
      for(const dep of info.deps){
        if(!state.parents.has(dep))state.parents.set(dep,new Set())
        state.parents.get(dep).add(file)
      }
    }
    if(state.versions.size)source=versioned(file,source,trace,dep=>{
      const rev=state.versions.get(dep)
      return rev&&'?part='+rev
    })
  }
  if(file==='src/core/inspection.js')return [
    "export * as recorder from '/tools/oxowners.js'",
    "export * as queries from '/tools/oxdependencies.js'",
    "export const costs=null,profiles=null,preview=null"
  ].join('\n')
  return declared(file,source,trace,true,replay)
}
module.exports=instrument
module.exports.workshop=(file,source,suffix,stamp)=>{
  const trace=locations(file,source)
  return declared(file,versioned(file,source,trace,suffix,stamp),trace,false,false)
}
module.exports.movement=(file,source,suffix)=>versioned(file,source,locations(file,source),suffix)

// A different request (including iterate) may consume the edit before
// a named audit. Retain all the input names, not just the root's mtime.
module.exports.dependencies=function(state){
  return Object.fromEntries(state.parts.map(root=>{
    const files=new Set([root])
    for(const file of files)for(const dep of state.graph.get(file)?.deps??[])files.add(dep)
    return [root,[...files].sort()]
  }))
}

module.exports.replacements=function(state,changed){
  if(state.incomplete)return
  // Start at registered construction boundaries. Admit a helper only once
  // every importer is inside. Shared infrastructure and cycles stay outside.
  const roots=new Set(state.parts),owned=new Set(roots)
  for(const file of owned)for(const child of state.graph.get(file).deps){
    if(state.graph.has(child)&&/^src\/(architecture|districts|colleges|university)\//.test(child)&&
       [...state.parents.get(child)].every(parent=>owned.has(parent)))owned.add(child)
  }
  for(const file of changed){
    if(!owned.has(file)||!fs.existsSync(file))return
    const source=fs.readFileSync(file,'utf8'),info=dependencies(file,source,locations(file,source))
    if(info.unsafe||info.unknown||info.signature!==state.graph.get(file).signature)return
  }
  // Re-evaluate private helpers too. They can close over counters or a
  // seeded sequence. All consumers see one fresh copy, in construction order.
  const work=new Set(changed)
  for(const file of work){
    const source=state.graph.get(file)
    if(source.unsafe)return
    if(!roots.has(file))for(const parent of state.parents.get(file))work.add(parent)
    for(const dep of source.deps)if(owned.has(dep))work.add(dep)
  }
  state.generation++
  for(const file of work)state.versions.set(file,state.generation)
  return state.parts.filter(file=>work.has(file))
}
