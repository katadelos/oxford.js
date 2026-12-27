import {cameraCentre,cameraYaw} from '/src/survey/radcliffeSurvey.js'

// The Camera's perimeter is recorded in world coordinates. Its masonry
// uses site(), with the centre and angle supplied by the pinned city.
export function production(fn,{frame,args,placement}){
  const extra=placement==='radcliffeSurvey'?[...cameraCentre,cameraYaw]:args
  return s=>{
    const result=frame==='none'?fn(...extra):fn(s,...extra)
    if(result?.then||result?.[Symbol.asyncIterator])throw Error('Workshop builders must be synchronous')
    // Complete every yield before withSite restores the shared city.
    if(result?.next)while(!result.next().done){}
  }
}
