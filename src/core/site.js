import * as T from 'three'
import {workshop} from './scene.js'
import {placed} from './placement.js'
import {surveyPoint} from '../landscape/terrain.js'
import {world} from '../survey/southRoads.js'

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
