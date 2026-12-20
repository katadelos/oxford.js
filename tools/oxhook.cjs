// Pause the local source build at the survey or render boundary. These
// hooks also work in a git archive without changing that revision's app.
module.exports=function hook(source,survey,agent=survey){
  const marker=survey?'const clearField=':'\nlinkedView()\n'
  if(!source.includes(marker))throw Error('Missing scene hook in src/app.js: '+marker)
  if(survey){
    // Route clearance needs the train. Keep only the static roots from
    // before life(), just as the interactive and one-shot scans do.
    const train=source.match(/^const train=shuttle\(.*$/m)?.[0]
    if(!train||!source.includes('let streetSolids='))throw Error('Missing static scene boundary')
    // Load the registry before the city. Instrumented district builders
    // import it in turn, while the plan collects roads from those districts.
    if(agent){
      if(!source.includes('&&clearSites(a,b)'))throw Error('Missing route clearance hook')
      source='import * as oxParts from "/tools/oxparts.js";'+source.replace('&&clearSites(a,b)','&&clearSites(a,b)&&oxParts.free(a,b)')
    }
    source=source.replace('let streetSolids=', 'const roots=scene.children.slice();let streetSolids=')
      .replace(train,'').replace(marker,train+';scene.children=roots;'+marker)
  }
  const api=survey?(agent?'parts:oxParts,':'')+'lint:review.survey(scene,walkingRoutes(),places,elevation)':
    'T,scene,renderer,updateDetail,shadows,vegetation,flow,air,patron,deposits,display,shadowView'
  return source.replace(marker,'globalThis.ox={places,world,grid,angle,elevation,'+api+'};await new Promise(()=>{});\n'+marker)
}
