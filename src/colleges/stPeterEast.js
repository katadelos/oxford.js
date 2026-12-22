import {churchOrigin,bearing} from './stPeterPlan.js'
import {crypt} from './stPeterCrypt.js'
import {path} from '../landscape/cover.js'
import {stPeterWalks} from './stPeterWalks.js'
import {naveArcade} from './stPeterArcade.js'
import {site} from '../core/site.js'
import {stPeterNave} from './stPeterNave.js'
import {stPeterTower} from './stPeterTower.js'
import {stPeterChancel} from './stPeterChancel.js'
import {northChapels} from './stPeterNorth.js'
import {churchyard} from './stPeterYard.js'

// The 1907 Taunt plan POX0096135 predates the library conversion.
// South-west corner of the nave and the south-east chancel turret
// on the OS east plate set the common bearing of the 1910 church.
export function stPeter(ground){
  const root=site(0,0,...churchOrigin,-bearing)
  stPeterNave(root)
  stPeterTower(root)
  stPeterChancel(root)
  northChapels(root)
  crypt(root)
  naveArcade(root)
  churchyard(ground)
  for(const [points,width] of stPeterWalks)path(points,width)
}
