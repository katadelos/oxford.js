import * as T from 'three'
import {workshop} from '../core/scene.js'
import {finishSites} from '../core/site.js'
import {angle,world} from '../survey/southRoads.js'
import {yardBlocks as blocks} from '../world/obstacles.js'

export function district(){
  const yards=new T.Group(),lots=workshop(yards,false,{blocks})
  const [x,z]=world(0,0)
  yards.position.set(x,0,z)
  yards.rotation.y=-angle
  yards.userData.surveyed=true
  yards.userData.footprints=lots.footprints
  return {lots,*finish(s){
    yield* finishSites(yards,lots.footprints)
    yield* lots.finishSteps()
    s.add(yards)
  }}
}
