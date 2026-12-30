import {brodieWing} from './stHildasNorth.js'
import {oldHall} from './stHildasHall.js'
import {dayWing,dayPlan} from './stHildasDay.js'
import {site} from '../core/site.js'
import {stHildasAxis} from '../survey/eastStreetSurvey.js'
import {riverBay} from './stHildasRiver.js'

// OS XXXIX.3, revised 1898, published 1900 (OXHILD16 fig 12).
// Stations run south along the garden front. Preserve the surveyed
// ends and the notch behind Day. The internal division is inferred
// from the two gables in Taunt POX0150671 and the surviving valley.
const hall={north:-10.147,south:dayPlan.north,front:-.391,rear:-11.064,
  corner:10.771,returnAt:dayPlan.rear}
const centre={x:-.26,width:7.8,step:.301}

export function stHildas(){
  const f=site(0,0,...stHildasAxis.origin)
  oldHall(f,hall,centre)
  riverBay(f,hall.front,centre)
  brodieWing(f,hall)
  dayWing(f)
}
