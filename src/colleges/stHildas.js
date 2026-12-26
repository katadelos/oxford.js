import {brodieWing} from './stHildasNorth.js'
import {oldHall} from './stHildasHall.js'
import {dayWing} from './stHildasDay.js'
import {axis} from '../districts/east/cowleyPlace.js'
import {riverBay} from './stHildasRiver.js'

// OS Oxfordshire XXXIX.3, 1898 revision published 1900. Keep the existing
// Cowley Place paths and the young cedar in plainWest on the same datum.
export const stHildasAxis=axis(1193.87,604.614,1.673)

export function stHildas(){
  const f=stHildasAxis.site()
  oldHall(f)
  riverBay(f)
  brodieWing(f)
  dayWing(f)
}
