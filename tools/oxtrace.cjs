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

// Retain the actual edges of the loaded page. A change to the graph itself
// needs a new page, so an old import can never silently survive a rewire.
const imports=/(\b(?:import|export)\s*(?:(?:\{[^{}]*\}|\*(?:\s+as\s+\w+)?|\w+)\s*from\s*)?['"])(\.{1,2}\/[\w./-]+\.js|three)(['"])/g
function dependencies(file,source){
  const edges=[...source.matchAll(imports)]
  const deps=edges.filter(m=>m[2]!=='three').map(m=>paths.join(paths.dirname(file),m[2]))
  // The viewer imports inspection tools dynamically. Any unrecognised
  // source edge makes ownership incomplete, including a new dynamic import.
  const rest=source.replace(imports,'').replace(/\bimport\(['"]\.\.\/tools\/[\w./-]+\.js['"]\)/g,'')
    .replace(/^\s*\/\/.*$/gm,'')
  const unknown=/\bimport\b(?!\s*\.)|\bexport\s*(?:\*|\{[^{}]*\}\s*from)/.test(rest)
  const unsafe=/\b(?:Math\s*\.\s*random|gradeTerrain|recordFlag|layFlag|laidFlags|finishSites|collectFlags)\b/.test(source)
  const escapes=edges.some(([,pre,spec])=>{
    const name=builders.get(paths.join(paths.dirname(file),spec))
    return name&&!pre.replace(/\s/g,'').startsWith('import{'+name+'}from')
  })
  return {deps,unsafe,unknown:unknown||escapes,signature:edges.map(m=>m[0]).join('\n')}
}
module.exports=function instrument(path,source,replay=false){
  const original=source
  source=declarations(path,source,replay)
  // Only the stock glazier in a measured, cut wall is replayable from
  // survey data. Bespoke callbacks and gable/mitre cuts require a recipe.
  if(path.endsWith('/core/facade.js')){
    source=source.replace('return (x,y,width,height)=>{','const cut=(x,y,width,height)=>{')
      .replace('return -.12\n  }','return -.12\n  };cut.leaf=depth;return cut')
  }
  if(path.endsWith('/architecture/building.js')){
    source=source.replace('face.openings.push(item)',
      'if(!glazier&&f.cut?.leaf&&item.depth<0&&!item.blind)item.leaf=f.cut.leaf;face.openings.push(item)')
  }
  if(path.endsWith('/core/scene.js')){
    const matrix='const m=transform.elements,x=m[12],z=m[14]'
    if(!source.includes(matrix))throw Error('Missing workshop transform hook')
    source=source.replace(matrix,matrix+';oxTrace.check(key,m,x,z)')
      .replace('const api={','const api={surveyParent:scene,describe:item=>oxTrace.describe(scene,item),')
  }
  source=source.replace(/\b((?:\w+\.)?footprints)\.push\((?!\.\.\.)/g,'oxTrace.record($1,')
  for(const match of original.matchAll(/^export const (\w+(?:Roads|Paths)|marstonLink|streets)\s*=\s*\[/gm)){
    const line=original.slice(0,match.index).split('\n').length
    source+='\noxTrace.roads('+match[1]+',"'+path+'",'+line+',"'+match[1]+'")'
  }
  if(path.endsWith('/survey/plan.js')){
    source=source.replace('southRoads(street=>streets.push(street))',
      'southRoads(street=>{oxTrace.mark(street[0]);streets.push(street)})')
    source=source.replace('outlines.push(transform?', 'oxTrace.transfer(outlines,footprint,transform?')
  }
  if(path.endsWith('/survey/plotscape.js')){
    source=source.replace('outlines.push(', 'oxTrace.record(outlines,')
  }
  if(path.endsWith('/survey/streetProfile.js')){
    source=source.replace('return [line,Math.max','oxTrace.mark(line);return [line,Math.max')
  }
  if(path.endsWith('/core/site.js')){
    source+='\nexport function withSite(next,fn){const previous=build;try{if(next)build=next;return fn(group,previous)}finally{build=previous}}'
  }
  // Isolated workshops keep their own collision indexes. Include their
  // rectangles in the two production passes that read district rows directly.
  function observe(needle,replacement){
    if(!source.includes(needle))throw Error('Missing survey dependency in '+path+': '+needle)
    source=source.replace(needle,replacement)
  }
  if(path==='src/survey/plotscape.js')
    observe('[siteBlocks,yardBlocks,southBlocks]','[siteBlocks,yardBlocks,southBlocks,...oxDeps.districts]')
  if(path==='src/survey/pavementPlan.js'){
    observe('for(const f of features.at','oxDeps.panel(i,j,cell);for(const f of features.at')
  }
  if(path==='src/activity/footmesh.js'){
    observe('walls(southBlocks,false)','walls(southBlocks,false);for(const rows of oxDeps.districts)walls(rows,false)')
    observe('function tile(i,j){','function tile(i,j){oxDeps.tile(i,j,size);')
  }
  if(path==='src/survey/streetFittings.js'){
    observe('function streetFittings(scene){','function streetFittings(scene,oxRaw=false){')
    observe('const nearby=parts.at(x,z)','if(oxRaw){rows.push(x,z,c,s,w,d,+raised);continue}const nearby=parts.at(x,z)')
    observe('function close(x,z,c,s,w,d){','oxDeps.paths(close);function close(x,z,c,s,w,d){')
  }
  if(source.includes('oxDeps.'))source="import * as oxDeps from '/tools/oxdependencies.js';"+source
  const part=builders.get(path)
  if(path.endsWith('/activity/doors.js')){
    // The paused survey never consumes animated doors. Do not retain discarded parents.
    source=source.replace('entries.push({parent,door})','')
  }
  if(part&&!replay){
    const signature='export function '+part+'('
    if(source.includes(signature)){
      source=source.replace(signature,'function '+part+'(')
      source+='\nimport {register as oxRegister} from "/tools/oxparts.js";export function oxBuild(...args){return oxRegister("'+path+'","'+part+'",'+part+',args)};export {oxBuild as '+part+'}'
    }
  }
  return original===source?source:"import * as oxTrace from '/tools/oxowners.js';"+source
}

// A row's call stack ends at its loop. Index explicit plot IDs at their
// declarations without adding fields to production specifications.
function declarations(path,source,replay=false){
  if(!/^src\/(districts|colleges|university)\//.test(path))return source
  const ids=[]
  for(const match of source.matchAll(/\bid:\s*['"]([\w-]+\/[\w./-]+)['"]/g)){
    ids.push([match[1],source.slice(0,match.index).split('\n').length])
  }
  return ids.length||replay?source+'\noxTrace.declare('+JSON.stringify(path)+','+JSON.stringify(ids)+')':source
}
module.exports.declarations=declarations

module.exports.imports=function(state,file,source){
  const graph=state.graph??=new Map()
  if(!graph.has(file)){
    const info=dependencies(file,source)
    graph.set(file,info)
    if(info.unknown)state.incomplete=true
    for(const dep of info.deps){
      if(!state.parents.has(dep))state.parents.set(dep,new Set())
      state.parents.get(dep).add(file)
    }
  }
  return source.replace(imports,(_,pre,spec,post)=>{
    const rev=state.versions.get(paths.join(paths.dirname(file),spec))
    return pre+spec+(rev?'?part='+rev:'')+post
  })
}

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
    const source=fs.readFileSync(file,'utf8'),info=dependencies(file,source)
    if(info.unsafe||info.unknown||info.signature!==state.graph.get(file).signature)return
    if(roots.has(file)&&!source.includes('export function '+builders.get(file)+'('))return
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
