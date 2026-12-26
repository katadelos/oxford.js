// Instrument source responses in the survey browser only. Keep original line
// numbers and module paths, including when inspecting an older local revision.
module.exports=function instrument(path,source,replay=false){
  const original=source
  source=declarations(path,source)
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
  // Only independent architecture. Never wrap a shared road, grading or route builder.
  const leaf=path.match(/^src\/districts\/(?:west|north|east)\/(\w+)\.js$/)?.[1]
  const isolated=['botleyNorth','botleySouth','botleyParade','osneyFrontages','frideswide',
    'jerichoWharf','barnabas','rewley','jerichoWalton','stLaurence','hinkseyVillage',
    'hinkseyHill','sepulchre','southWorks','parade','waltonManor','woodstock','marston']
  const part=(isolated.includes(leaf)||path==='src/colleges/mertonMob.js')&&original.match(/^export function (\w+)\(/m)?.[1]
  if(path.endsWith('/activity/routes.js')){
    source=source.replace('return {...route,onFootway,free,at(', 'return {...route,onFootway,free,reset:()=>cache.clear(),at(')
  }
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
function declarations(path,source){
  if(!/^src\/(districts|colleges|university)\//.test(path))return source
  const ids=[]
  for(const match of source.matchAll(/\bid:\s*['"]([\w-]+\/[\w./-]+)['"]/g)){
    ids.push([match[1],source.slice(0,match.index).split('\n').length])
  }
  return ids.length?source+'\noxTrace.declare('+JSON.stringify(path)+','+JSON.stringify(ids)+')':source
}
module.exports.declarations=declarations
