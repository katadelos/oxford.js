import {civicFront} from './townHallCivic.js'
import {blueBoar} from './townHallBlue.js'
import {courts} from './townHallCourts.js'
import {mainHall} from './townHallMain.js'
import {policeYard} from './townHallYard.js'

// Municipal Buildings, July 1911. The council offices still stop at the
// Savings Bank. The east yard is open before the Ebor House extension.
export function townHall(s){
  const level=s.level(365.95,373.25)
  const civic=civicFront(level)
  courts(level,civic)
  mainHall(level)
  blueBoar(level)
  policeYard(level)
}
