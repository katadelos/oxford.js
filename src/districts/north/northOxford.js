import {profiledStreet} from '../../survey/streetProfile.js'
import {summertownEast,eastViews} from './summertownEast.js'
import {summertownSouth,southRoads,southViews} from './summertownSouth.js'
import {summertownCentre,centreRoads,centreViews} from './summertownCentre.js'
import {banburyExtension,easternRoads} from '../../survey/summertown.js'
import {summertownWest,westViews,westRoads} from './summertownWest.js'
import {hayfieldCanal} from './hayfieldCanal.js'
import {kingston,kingstonViews,kingstonRoads} from './kingston.js'
import {northWard,northWardViews,northWardRoads} from './northWard.js'
import {parkTown,parkTownViews,parkTownRoads} from './parkTown.js'
import {aristotle} from './aristotle.js'

// NLS OS 25-inch northward inset (SP 509 079–511 082). Trace the
// dashed kerbs between villa boundaries, interpolating across gateways.
// The top of Northmoor Road is still narrow beyond the vicarage.
export const canterbury=profiledStreet([
  [-163.9,-1103,9.1,2.8,2.8],[-129,-1119.8,9.6,2.8,2.8],[-109,-1128.6,9.6,2.8,2.8],
  [-89,-1137.7,9.5,2.8,2.8],[-69,-1146.8,9.5,2.8,2.8],[-58,-1151.5,9.2,2.7,2.7],
  [-29,-1157.6,8.8,2.5,2.5],[11,-1166.9,8.9,2.6,2.7],[31,-1173.9,9,2.6,2.6],
  [51,-1182,9.1,2.6,2.7],[91,-1196,9.3,2.6,2.7]
],false)
export const stMargaret=profiledStreet([
  [-219,-1346,8.9,2.6,2.6],[-177,-1356.3,8.8,2.6,2.6],[-137,-1368.1,9.1,2.6,2.6],
  [-97,-1379.9,9.2,2.6,2.6],[-57,-1391.6,9.1,2.5,2.6],[-17,-1403.4,9,2.5,2.6],
  [23,-1414.6,9.2,2.6,2.6],[43,-1421,9.3,2.7,2.7]
],false)
export const rawlinson=profiledStreet([
  [-235.6,-1505,8,2.6,2.6],[-211,-1510.2,8,2.6,2.6],[-171,-1519.5,8.1,2.6,2.6],
  [-131,-1532.1,7.8,2.5,2.5],[-91,-1545.6,7.8,2.5,2.5],[-51,-1557.3,7.8,2.5,2.5],
  [-31,-1560.8,8,2.6,2.6],[-11,-1563.8,8.1,2.6,2.6],[29,-1569,8.1,2.6,2.6]
],false)
export const linton=profiledStreet([
  [20,-1621,9.6,2,2.3],[42,-1628.3,9.4,2.1,2.3],[82,-1643.3,9.3,2,2.2],
  [122,-1658.3,9.3,2,2.2],[162.6,-1673.6,9.5,2.1,2.3],[202,-1690.6,9.4,2.1,2.3]
],false)
export const northmoor=profiledStreet([
  [175,-1540,9.5,2,2],[177,-1570,9.6,2,2],[177.3,-1590,9.6,2,2],
  [176.6,-1610,9.7,2,2],[174.3,-1630,9.6,2,2],[170.3,-1650,9.5,2,2],
  [162.6,-1673.6,8,2,2],[157,-1685,5.7,1.6,1.6],[154,-1700,4,1.6,1.6],
  [149,-1720,3.8,1.6,1.6]
],false)
export const northOxfordRoads=[...kingstonRoads,...northWardRoads,...parkTownRoads,
  canterbury,stMargaret,rawlinson,linton,northmoor,banburyExtension,...southRoads,...easternRoads,...centreRoads,...westRoads]
export const northOxfordViews=[...kingstonViews,...northWardViews,...parkTownViews,
  ['Summertown',-210,-2592,344,1.7,6],
  ['Summertown from above',-117,-2260,345,275,-39],
  ['Summertown plan',-325,-2500,0,910,-89.95],
  ...westViews,...centreViews,...southViews,...eastViews,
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
  for(const _ of northOxfordSteps(g)){}
}
export function* northOxfordSteps(g){
  kingston(g);yield
  northWard(g);yield
  parkTown(g);yield
  hayfieldCanal(g);yield
  aristotle();yield
  summertownSouth(g);yield
  summertownEast(g);yield
  summertownWest(g);yield
  summertownCentre(g);yield
}
