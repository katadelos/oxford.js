// Pause the local source build at the survey or render boundary. These
// hooks also work in a git archive without changing that revision's app.
module.exports=function hook(source,survey,agent=survey){
  const marker=survey?'const clearField=':'\nlinkedView()\n'
  if(!source.includes(marker))throw Error('Missing scene hook in src/app.js: '+marker)
  const boundary='function populate(){'
  if(!source.includes(boundary))throw Error('Missing static scene boundary')
  if(survey){
    // Route clearance needs the train. Keep only the static roots from
    // before life(), just as the interactive and one-shot scans do.
    const train=source.match(/^const train=shuttle\(.*$/m)?.[0]
    if(!train)throw Error('Missing train hook')
    // Load the registry before the city. Instrumented district builders
    // import it in turn, while the plan collects roads from those districts.
    if(agent){
      if(!source.includes('walkingGround(s,plots,clearSites)'))throw Error('Missing route clearance hook')
      source='import * as oxParts from "/tools/oxparts.js";'+source.replace('walkingGround(s,plots,clearSites)','walkingGround(s,plots,(a,b)=>clearSites(a,b)&&oxParts.free(a,b))')
    }
    source=source.replace(boundary, 'let roots;'+boundary+'roots=scene.children.slice();')
      .replace(train,'').replace(marker,train+';scene.children=roots;'+marker)
  }else{
    // The paused crowd and trains have not been posed for a destination.
    // Keep door batches registered by life() and colour streams subsequently
    // allocated by sceneDetail. Only omit the moving roots from cost queries.
    source=source.replace(boundary, 'let lifeAt;'+boundary+'lifeAt=scene.children.length;')
      .replace('const clearField=', 'const movingRoots=scene.children.slice(lifeAt).filter(o=>!o.bindInstances);const clearField=')
      .replace('const ship=airship(', 'const vehiclesAt=scene.children.length;const ship=airship(')
  }
  const api=survey?(agent?'parts:oxParts,free,':'')+'lint:review.survey(scene,walkingRoutes(),places,elevation)':
    'T,scene,renderer,updateDetail,shadows,vegetation,flow,air,patron,deposits,display,shadowView,camera,nav,anchorFor,'+
    'moving:new Set([...movingRoots,...scene.children.slice(vehiclesAt)])'
  return source.replace(marker,'globalThis.ox={places,world,grid,angle,elevation,'+api+'};await new Promise(()=>{});\n'+marker)
}

// Pause before the first population consumes the door registrations.
// A fresh population can then reuse the same streets and terrain.
module.exports.simulation=function(source){
  const start='const people=life(',end='const {inPlot,pavement,footways}=plots'
  if(!source.includes(start)||!source.includes(end))throw Error('Missing street simulation boundary')
  // Use the same ground and spatial index prepared inside populate().
  return source.replace(start,`
    globalThis.ox={scene,T,world,grid,elevation,streetClear,footways,pavement,kerb,index,air:air.uniforms}
    return
    ${start}`).replace(end,'await new Promise(()=>{});'+end)
}
