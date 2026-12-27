import * as T from 'three'
import {workshop} from './scene.js'
import {placed} from './placement.js'
import {surveyPoint} from '../landscape/terrain.js'
import {world} from '../survey/southRoads.js'

import {siteBlocks as blocks} from '../world/obstacles.js'
let group=new T.Group(),build=workshop(group,true,{blocks,architecture:true})
export function site(x,z,a,b,bearing=0){
  return placed(build,a,b,-bearing,surveyPoint(...world(a,b))[2],x,z)
}
export const addAtLevel=mesh=>build.add(mesh)
export function* finishSites(parent,footprints){
  yield* build.finishSteps()
  group.traverse(o=>o.userData.surveyed=true)
  footprints.push(...build.footprints)
  parent.add(group)
  group=new T.Group()
  build=workshop(group,true,{blocks,architecture:true})
}

// The workshop supplies the same local construction context as a district.
// Never let a thrown builder replace the next range's frame.
export function withSite(next,fn){
  const previous=build
  try{
    if(next)build=next
    return fn(group,previous)
  }finally{build=previous}
}
