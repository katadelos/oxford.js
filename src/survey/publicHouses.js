import * as chequers from './chequers.js'
import * as farmers from './farmers.js'
import * as bear from './bear.js'
import * as turf from './turf.js'
import * as kingsArms from './kingsArms.js'
import * as whiteHorse from './whiteHorse.js'
import * as plough from './plough.js'
import * as crownInn from './crownInn.js'
import * as coachHorses from './coachHorses.js'
import * as starGarter from './starGarter.js'
import * as maidenhead from './maidenhead.js'
import * as marketVaults from './marketVaults.js'
import * as plumbers from './plumbers.js'
import * as bookbinders from './bookbinders.js'
import * as castleHotel from './castleHotel.js'
import * as royalBlenheim from './royalBlenheim.js'

// One street floor per house, including its projecting thresholds.
// The walking surface, simulation survey and bar views use the same plan.
export const publicHouses=[
  farmers,bear,turf,kingsArms,whiteHorse,plough,
  crownInn,coachHorses,starGarter,maidenhead,marketVaults,plumbers,bookbinders,
  castleHotel,royalBlenheim,chequers,chequers.kitchen
]
