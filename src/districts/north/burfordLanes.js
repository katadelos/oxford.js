import {burfordEast} from './burfordEast.js'
import {sheepStreet} from './burfordSheep.js'
import {burfordStreets} from './burfordStreets.js'
import {burfordPriory} from './burfordPriory.js'
import {burfordChurch} from './burfordChurch.js'
import {burfordBridges,burfordDeck} from './burfordBridge.js'
export {burfordDeck}

export function burfordLanes(g){
  burfordBridges()
  burfordChurch(g)
  burfordPriory(g)
  burfordStreets(g)
  sheepStreet(g)
  burfordEast(g)
}
