import {lionCourt} from './redLionCourt.js'
import {redLionSouth} from './redLionSouth.js'
import {redLionFront} from './redLionFront.js'
import {redLionYards} from './redLionYards.js'
import {friarsEntry} from './friarsEntry.js'
import {magdalenShops} from './magdalenShops.js'

export function redLion(lots){
  friarsEntry()
  redLionFront()
  redLionYards()
  redLionSouth()
  magdalenShops()
  lionCourt(lots)
}
