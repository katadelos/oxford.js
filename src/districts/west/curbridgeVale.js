import {build as brizeNorton} from './curbridgeValeNorth.js'
import {build as railway} from './curbridgeValeRail.js'
import {build as haddon} from './curbridgeValeHaddon.js'
import {build as wealdAndCote,boards} from './curbridgeValeSouth.js'
import {site} from '../../core/site.js'
import {lew,ridge,yelford} from './curbridgeValeFarms.js'
import {woods} from './curbridgeValeWoods.js'

// OS 25-inch, SP3004–3105. Distances from the plate. The cut and
// lettering of each milestone follow the Burford road at Minster.
function milepost(a,b,angle,miles){
  const f=site(0,0,a,b,angle)
  const stone='#c9bd9e',ink='#3a3028'
  f.box(0,.33,0,.79,1.27,.37,stone)
  f.cyl(0,.96,0,.395,.395,.37,stone,16,0,Math.PI/2)
  f.sign('BURFORD '+(7-miles),0,.924,.19,.718,.14,stone,ink)
  f.sign('BAMPTON '+miles,0,.665,.19,.718,.14,stone,ink)
  f.obstacle(0,0,.79,.37)
}

export function crossings(){
  milepost(-20415.6,356,-1.84,2)
  milepost(-19937.4,1908,-1.79,1)
  boards(-20848.03,2428.16,-20844.03,2434.86,1.81)
  boards(-20317.62,2016.86,-20314.38,2024.14,1.87)
  boards(-15304.09,2324.79,-15298.34,2324.04,1.82)
}

export function build(g){
  brizeNorton(g)
  railway()
  haddon(g)
  crossings()
  lew(g)
  ridge(g)
  yelford(g)
  woods(g)
  wealdAndCote(g)
}
