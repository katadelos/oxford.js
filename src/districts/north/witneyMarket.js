import {gardenBuildings} from './witneyGardens.js'
import {backBuildings} from './witneyBacks.js'
import {southBuildings} from './witneySouth.js'
import {engineHouse,blanketHall} from './witneyHall.js'
import {witneyHigh} from './witneyHigh.js'
import {courts} from './witneyCourts.js'
import {lowerEast} from './witneyLowerEast.js'
import {lowerWest} from './witneyLowerWest.js'
import {lamp} from '../central/pavement.js'
import {site} from '../../core/site.js'
import {broadleaf} from '../../landscape/trees.js'
import {witneyHill} from './witneyHill.js'
import {marketEast,marketWest} from './witneySquare.js'
import {highStreet} from './witneyMarketHigh.js'
import {parcel,gravel,clay} from '../../landscape/cover.js'

// Witney, c. March 1905. NLS OS 25-inch SP 3509
// and SP 3510. Divisions read across the street from the facing plot;
// EA 1 m DSM/DTM E434500–436700 N206800–211000 for ridge directions
// and heights. The C20 shop fascias are omitted. Unidentified shops,
// most yard uses, exact glazing and the colours are conjectural.
// West kerb opposite the Wesleyan chapel, Taunt POX0118738 (1903).
// The Gazette and the end of the row also appear in the July 1915
// flood views POX0132814 and POX0069739. Spacing inferred between
// the entrances. The crowns thin out towards Gloucester Place.
function highPlanting(g){
  for(const [a,b,h] of [
    [-15305.83,-3508,9.6],[-15312.4,-3496,10.1],[-15326.93,-3472,9.7],
    [-15335.43,-3460,9.3],[-15344.24,-3447,10.4],[-15351.92,-3434,10.7],
    [-15359.59,-3421,9.1],[-15367.45,-3403,9.5],[-15372.2,-3390,10.4],
    [-15377.15,-3376,11.2],[-15381,-3363,9.7],[-15385.14,-3349,10.7],
    [-15393.72,-3322,10.1],[-15398.43,-3308,9.8]
  ]){
    broadleaf(g,a,b,h)
    site(0,0,a,b).obstacle(0,0,.38,.38)
  }
  lamp([-15371.52,-3396])
}

export function witneyMarket(g){
  witneyHill(g)
  highPlanting(g)
  lowerEast(g)
  lowerWest(g)
  engineHouse()
  courts()
  marketEast()
  marketWest()
  witneyHigh()
  blanketHall()
  highStreet()
  southBuildings()
  backBuildings()
  gardenBuildings()
  parcel([[-15427,-3245],[-15404,-3244],[-15392,-3184],[-15380,-3081],[-15425,-3081]],gravel)
  parcel([[-15455,-3240],[-15433,-3240],[-15432,-3110],[-15454,-3110]],clay)
}
