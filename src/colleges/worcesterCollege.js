import {origin,bearing} from './worcesterLevels.js'
import {placed} from '../core/placement.js'
import {worcesterQuad} from './worcesterQuad.js'
import {worcesterCamerae} from './worcesterCamerae.js'
import {worcesterClassical} from './worcesterClassical.js'
import {worcesterService} from './worcesterService.js'

// September 1909, POX0101219 looking west from Beaumont Street. OS north
// sheet registered on the loggia and Lodging, checked against EA 1 m DSM.
export function worcesterCollege(s){
  const p=placed(s.level(...origin),...origin,bearing,0)
  worcesterQuad(p)
  worcesterService(p)
  worcesterCamerae(p)
  worcesterClassical(p)
}
