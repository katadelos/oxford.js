import {hardwickPark} from './hardwickPark.js'
import {hardwickWater} from './hardwickWater.js'
import {hardwickRoad} from './hardwickRoad.js'
import {hardwickWalls} from './hardwickWalls.js'
import {hardwickManor} from './hardwickManor.js'
import {hardwickFields} from './hardwickFields.js'
import {hardwickCottages} from './hardwickCottages.js'
import {hardwickFarm} from './hardwickFarm.js'

export function hardwick(s,prefix){
  hardwickFields(s)
  hardwickRoad()
  hardwickWalls()
  hardwickWater()
  hardwickCottages(prefix)
  hardwickFarm(s)
  hardwickManor()
  hardwickPark()
}
