import {widfordMill} from './widfordMill.js'
import {widfordManor} from './widfordManor.js'
import {swan} from './swinbrookSwan.js'
import {churchView,pebbleCourt} from './swinbrookVillage.js'
import {endowedSchool} from './swinbrookSchool.js'
import {lowerFarm,manorFarm,northLane} from './swinbrookFarms.js'
import {swinbrookFields} from './swinbrookFields.js'
import {lanes} from './swinbrookWalls.js'

// The two churchyards have their own entrances in windrushChurches.
// Burford retains Whitehill Farm and paints the surveyed meadow walks.
export function swinbrook(g){
  swinbrookFields(g)
  lanes(g)
  widfordMill(g)
  widfordManor(g)
  swan(g)
  lowerFarm(g)
  pebbleCourt(g)
  churchView(g)
  endowedSchool(g)
  manorFarm(g)
  northLane(g)
}
