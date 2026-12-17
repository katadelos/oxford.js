import {hayfieldCanal} from './hayfieldCanal.js'
import {kingston,kingstonViews,kingstonRoads} from './kingston.js'
import {northWard,northWardViews,northWardRoads} from './northWard.js'
import {parkTown,parkTownViews,parkTownRoads} from './parkTown.js'
import {aristotle} from './aristotle.js'

export const canterbury=[[[-164,-1101],[-124,-1117],[-86,-1134],[-58,-1150],[12,-1169],[53,-1184],[91,-1192]],7.2,false]
export const stMargaret=[[[-219,-1346],[-180,-1356],[-115,-1373],[-74,-1384],[-7,-1400],[21,-1407],[43,-1421]],8.4,false]
export const rawlinson=[[[-234,-1505],[-208,-1509],[-171,-1518],[-106,-1538],[-47,-1555],[29,-1569]],7.4,false]
// OS 25-inch. Linton Road at St Andrew's, and Northmoor Road
// continuing north from the Park Town sheet.
export const linton=[[[20,-1621],[33,-1625],[85,-1644],[142,-1665],[162,-1672],[202,-1690]],8.1,false]
export const northmoor=[[[175,-1540],[174,-1586],[172,-1613],[168,-1644],[162,-1672],[149,-1720]],7.2,false]
export const northOxfordRoads=[...kingstonRoads,...northWardRoads,...parkTownRoads,
  canterbury,stMargaret,rawlinson,linton,northmoor]
export const northOxfordViews=[...kingstonViews,...northWardViews,...parkTownViews,
  ['Hayfield swing bridge',-539,-1683.6,268,1.7,3],
  ['Canal towpath',-543.7,-1259,10,1.7,3],
  ['Aristotle Lane bridge',-531,-1381,23,1.7,4],
  ['Aristotle Lane',-502,-1406.7,259,1.7,4],
  ['Canterbury Road',-102,-1127,66,1.7,9],
  ['Ss Philip and James',-158,-1077,111,1.7,20],
  ['Rawlinson Road',-197,-1511,73,1.7,9],
  ['Rawlinson villas',-116,-1535,24,1.7,12],
  ['Woodstock Road villas',-233,-1469,89,1.7,10],
  ['Banbury and Linton Roads',18,-1622,60,1.7,7],
  ['Church west door',-147,-1042,67,1.7,23],
  ['Church Walk',-134,-1019,70,1.7,6],
  ['The Lawn',55,-1262,250,1.7,9],
  ['The Mount',31,-1311,286,1.7,9],
  ['North Parade Avenue',58.4,-1089.3,247,1.7,8],
  ['North Parade from above',-44,-889,353,160,-43],
  ['North Oxford plan',-76,-1254,0,614,-89.95],
  ['North Oxford from above',-99,-865,353,414,-41]
]
export function northOxford(g){
  kingston(g)
  northWard(g)
  parkTown(g)
  hayfieldCanal(g)
  aristotle()
}
