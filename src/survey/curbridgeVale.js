import * as north from './curbridgeValeNorth.js'
import * as rail from './curbridgeValeRail.js'
import * as south from './curbridgeValeSouth.js'
import {lanes} from './curbridgeValeLanes.js'
import {closes} from './curbridgeValeFields.js'
import {brooks} from './curbridgeValeWater.js'

export const roads=[...north.roads,...rail.roads,...lanes,...south.roads]
export const fields=[...north.fields,...closes,...south.fields]
export {masks} from './curbridgeValeSouth.js'
export function water(add){
  north.water(add)
  brooks(add)
  south.water(add)
}

export const views=[
  ...north.views,...rail.views,
  ['Marsh Haddon Farm',-20651,82,253,3],
  ['Lower Haddon Farm',-20822,982,313,5],
  ['Mill Barn, Haddon',-20899,1284,214,4],
  ['Ven Bridge',-20187,794,86,5],
  ['Lew',-18568,119,313,6],
  ['Holy Trinity, Lew',-18582,100,322,9],
  ['The avenue, Lew House',-18535,46,121,6],
  ['Lew House',-18451,95,133,6],
  ['Lew School',-18902,516,170,5],
  ['University Farm, Lew',-18948,554,129,5],
  ['Manor Farm, Lew',-18172,268,68,4],
  ['Lew Lodge',-18378,1247,151,5],
  ['Newhouse Farm',-16611,1244,96,2],
  ['Barleypark Wood',-16479,212,67,5],
  ['Claywell Farm',-15911,1231,116,2],
  ['Yelford',-15114,1805,322,9],
  ['Yelford Manor',-15075,1761,88,8],
  ...south.views
]
export const landmarks=[
  ...north.landmarks,...rail.landmarks,
  ['Lower Haddon Farm','farm'],['Lew','houses'],['Barleypark Wood','trees'],
  ['Yelford','spire'],['Aston','houses'],...south.landmarks
]
