import {plantStand} from './trees.js'
import {plantings} from './habitat.js'

export function windrushLandscape(g){
  return plantStand(g,plantings('windrush'))
}
