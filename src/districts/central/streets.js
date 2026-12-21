import {cornmarketEast} from './cornmarketEast.js'
import {cornmarketWest} from './cornmarketWest.js'
import {marketYards} from './marketYards.js'
import {shipNorth} from './shipNorth.js'
import {shipSouth} from './shipSouth.js'

export function* streets(){
  yield* cornmarketWest()
  yield
  shipSouth()
  shipNorth()
  yield
  cornmarketEast()
  yield
  marketYards()
}
