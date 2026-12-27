import {summertownEast} from './summertownEast.js'
import {summertownSouth} from './summertownSouth.js'
import {summertownCentre} from './summertownCentre.js'
import {summertownWest} from './summertownWest.js'
import {hayfieldCanal} from './hayfieldCanal.js'
import {kingston} from './kingston.js'
import {northWard} from './northWard.js'
import {parkTown} from './parkTown.js'
import {aristotle} from './aristotle.js'

export function northOxford(g){
  for(const _ of northOxfordSteps(g)){}
}
export function* northOxfordSteps(g){
  kingston(g);yield
  northWard(g);yield
  parkTown(g);yield
  hayfieldCanal(g);yield
  aristotle();yield
  summertownSouth(g);yield
  summertownEast(g);yield
  summertownWest(g);yield
  summertownCentre(g);yield
}
