import {buildChapel} from './newCollegeChapel.js'
import {newCollegeLane} from '../districts/central/newCollegeLane.js'
import {holywellBuildings} from './newCollegeHolywell.js'
import {newCollegeGrounds} from './newCollegeGrounds.js'
import {buildWest} from './newCollegeWest.js'

// Early 1914, with the completed Holywell frontage and before the
// hospital works (Shire, New College Notes 23, appendix 1). Wykeham's
// east and west gates look along z = −23.44 to the garden screen.
export function newCollege(g){
  newCollegeLane(g)
  buildWest(g)
  buildChapel(g)
  newCollegeGrounds(g)
  holywellBuildings(g)
}
