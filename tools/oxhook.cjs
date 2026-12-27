// Select a public construction boundary before the app runs. Import the
// survey observer first so instrumented district roots share its registry.
function observe(source,phase,agent=false){
  const parts=agent?'import * as oxParts from "/tools/oxparts.js";':''
  return parts+'globalThis.oxWorkshop={phase:'+JSON.stringify(phase)+
    (agent?',parts:oxParts':'')+',ready(value){globalThis.ox=value;return new Promise(()=>{})}};\n'+source
}
module.exports=(source,survey,agent=survey)=>observe(source,survey?'survey':'render',agent)
module.exports.simulation=source=>observe(source,'simulation')
