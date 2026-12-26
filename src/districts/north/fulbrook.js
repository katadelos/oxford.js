import {fulbrookChurch} from './fulbrookChurch.js'
import {fulbrookSchool} from './fulbrookSchool.js'
import {fulbrookGreen,fulbrookChapel} from './fulbrookGreen.js'
import {fulbrookPytts,fulbrookVillage,fulbrookHill} from './fulbrookVillage.js'
import {fulbrookManor,fulbrookFarms} from './fulbrookFarms.js'
import {fulbrookLanes} from './fulbrookLanes.js'
import {fulbrookFields} from './fulbrookFields.js'

// Fulbrook, 1913. Westhall Hill and the two village forks before
// the roadside memorial and later widening. School and church set
// their own foundation levels before the adjoining walls are laid.
export function fulbrook(g){
  fulbrookSchool()
  fulbrookChurch(g)
  fulbrookChapel()
  fulbrookGreen(g)
  fulbrookPytts()
  fulbrookVillage()
  fulbrookHill()
  fulbrookManor()
  fulbrookFarms()
  fulbrookLanes(g)
  fulbrookFields(g)
}
