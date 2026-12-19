import * as T from 'three'
import {workshop} from './scene.js'
import {placed} from './placement.js'
import {surveyPoint} from '../landscape/terrain.js'
import {world} from '../survey/southRoads.js'

const blocks=[]
export {blocks as siteBlocks}
let group=new T.Group(),build=workshop(group,true,{blocks,architecture:true})
export function site(x,z,a,b,bearing=0){
  return placed(build,a,b,-bearing,surveyPoint(...world(a,b))[2],x,z)
}
export const addAtLevel=mesh=>build.add(mesh)
export const clearSites=build.free
export function* finishSites(parent,footprints){
  yield* build.finishSteps()
  group.traverse(o=>o.userData.surveyed=true)
  footprints.push(...build.footprints)
  parent.add(group)
  group=new T.Group()
  build=workshop(group,true,{blocks,architecture:true})
}
