import {compilePlacements} from '../src/core/scene.js'
import {emitPremises} from '../src/districts/central/highPremises.js'
import {eagleAndChild} from '../src/districts/north/eagle.js'
import {PlacementList} from './placement-list.js'
import {drawUnit} from './unit-construction.js'
import {useGround} from './unit-terrain.js'

compilePlacements(PlacementList)

export function draw(plan,ground,place){
  useGround(ground)
  if(plan.id==='district/north/eagle')return drawUnit(plan,(_,s)=>eagleAndChild(s))
  if(place)return drawUnit(plan,(_,s)=>place(s))
  return drawUnit(plan,emitPremises)
}
