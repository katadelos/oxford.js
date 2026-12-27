import {brodieWing} from './stHildasNorth.js'
import {oldHall} from './stHildasHall.js'
import {dayWing} from './stHildasDay.js'
import {site} from '../core/site.js'
import {stHildasAxis} from '../survey/eastStreetSurvey.js'
import {riverBay} from './stHildasRiver.js'

export function stHildas(){
  const f=site(0,0,...stHildasAxis.origin)
  oldHall(f)
  riverBay(f)
  brodieWing(f)
  dayWing(f)
}
