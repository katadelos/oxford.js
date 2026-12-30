import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'

// Both the workshop registry and the component catalogue call builders by
// name. Expose just those imports, leaving other exports open to inspection.
function workshop(){
  const units=JSON.parse(execFileSync('python3',['-B','-c',
    'import json,oxregistry; print(json.dumps(oxregistry.workshop_units()))'],{cwd:'tools'}))
  const imports=[]
  function use(file,name){
    imports.push(`import {${name} as builder${imports.length}} from '../src/${file}.js'`)
  }
  for(const [file,build,selection] of units){
    use(file,build)
    if(selection&&selection!=='ground'&&selection!=='world')use(file,selection)
  }
  for(const {module,recipe} of JSON.parse(readFileSync('tools/oxcomponents.json','utf8')))use(module,recipe)
  return imports.join('\n')
}

export default {
  entry:[
    'src/simulation.js','src/engine/simulation/bridgeWorker.js','src/survey/plates.js',
    'src/landscape/v2/nursery.js','src/data/{botanic,crawley}Habitat.js',
    'mac-native/tools/{world.js,export.cjs}','tools/oxregistry.py',
    'tools/**/*.{cjs,mjs}','tools/mobile/preview.js','tools/oak/{view,chunk}.js','tools/{compile-city,relief-worker,loader,sim-world,sim-terrain}.js',
    'tools/{unit-light,unit-compiler,unit-terrain,district-plans,district-paint}.js',
    'tools/ox{develop,production,viewer,owners,buildingcost,dependencies,profiles,parts}.js',
    'tools/{city,pavements,glass*,walkInspector,complexity}.js'
  ],
  compilers:{py:workshop},
  paths:{'/src/*':['./src/*'],'/tools/*':['./tools/*']},
  project:['src/**/*.{js,cjs}','tools/**/*.{js,cjs,mjs}','mac-native/tools/*.{js,cjs}'],
  include:['files','exports'],
  ignoreExportsUsedInFile:true
}
