import {innNorth} from '../districts/central/innNorth.js'
import {innEast} from '../districts/central/innEast.js'
import {innBacks} from '../districts/central/innBacks.js'
import {frewinGate} from '../colleges/frewinGate.js'
import {frewinSouth} from '../colleges/frewinSouth.js'
import {unionGarden} from './unionGarden.js'
import {unionLibrary} from './unionLibrary.js'
import {unionChamber} from './unionChamber.js'
import {writingRoom} from './writingRoom.js'
import {unionCourts} from './unionCourts.js'
import {unionStreet} from './unionStreet.js'
import {unionWest} from './unionWest.js'
import {frewin} from '../colleges/frewin.js'

export function* union(s){
  unionStreet(s)
  yield
  unionWest(s)
  yield
  innNorth(s)
  innEast(s)
  yield
  innBacks(s)
  yield
  unionLibrary(s)
  yield
  unionChamber(s)
  yield
  writingRoom(s)
  yield
  frewin(s)
  yield
  frewinGate()
  frewinSouth(s)
  yield
  unionCourts(s)
  unionGarden(s)
}
