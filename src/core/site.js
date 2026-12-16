import * as T from 'three'
import {workshop} from './scene.js'
import {placed} from './placement.js'
import {surveyPoint,gradeTerrain} from '../landscape/terrain.js'
import {world,grid} from '../survey/southRoads.js'

// One floor shared by the market aisles, the diagonal north frontage and
// the entrances on the High. Blend its edges into the neighbouring streets.
export const marketAngle=-.217
export function marketGrid(u,v){
  const c=Math.cos(marketAngle),t=Math.sin(marketAngle)
  return [411.35+c*u-t*(v-35),276.5+t*u+c*(v-35)]
}
export function marketFloor(){
  const c=Math.cos(marketAngle),t=Math.sin(marketAngle)
  const datum=surveyPoint(...world(411.35,276.5))[2]
  gradeTerrain(340,150,465,305,(x,z,h)=>{
    const [a,b]=grid(x,z)
    const u=c*(a-411.35)+t*(b-276.5),v=35-t*(a-411.35)+c*(b-276.5)
    const dist=Math.max(Math.abs(u)-25.5,v-35,-48-.35*u-v)
    return dist>=12?h:T.MathUtils.lerp(datum,h,T.MathUtils.smoothstep(dist,4,12))
  })
}
const group=new T.Group(),build=workshop(group,true)
export function site(x,z,a,b,bearing=0){
  return placed(build,a,b,-bearing,surveyPoint(...world(a,b))[2],x,z)
}
export const addAtLevel=build.add
export const clearSites=build.free
export function finishSites(parent,footprints){
  build.finish()
  group.traverse(o=>o.userData.surveyed=true)
  footprints.push(...build.footprints)
  parent.add(group)
}
