import {compilePlacements} from '../src/core/scene.js'
import {emitPremises} from '../src/districts/central/highPremises.js'
import {PlacementList} from './placement-list.js'
import {drawUnit} from './unit-construction.js'
import {useGround} from './unit-terrain.js'

compilePlacements(PlacementList)

export function draw(plan,ground){
  useGround(ground)
  return drawUnit(plan,emitPremises)
}
