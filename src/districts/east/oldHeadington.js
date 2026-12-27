import {headingtonLanes} from './oldHeadingtonLanes.js'
import {londonRoad} from './oldHeadingtonLondon.js'
import {greatHouses} from './oldHeadingtonHouses.js'
import {stAndrew} from './oldHeadingtonChurch.js'
import {oldHigh} from './oldHeadingtonHigh.js'
import {dunstanOrchards} from './headingtonFields.js'

export function oldHeadington(s){
  stAndrew(s)
  oldHigh(s)
  londonRoad(s)
  greatHouses(s)
  headingtonLanes(s)
  dunstanOrchards(s)
}
