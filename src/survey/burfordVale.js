import {lanes} from './burfordValeLanes.js'
import * as north from './burfordValeNorth.js'
import * as south from './burfordValeSouth.js'
import * as kencot from './burfordValeKencot.js'
import {boards,water as shill} from './burfordValeWater.js'
import {fields as closes} from './burfordValeFields.js'
import * as signet from './signet.js'
import {signetFields} from './signetFields.js'

export const fields=[...closes,...signetFields]
export function water(add){
  signet.water(add)
  shill(add)
}

// Follow the dry boards exactly, including the turn at each landing.
export const roads=[...lanes,...north.roads,...south.roads,...kencot.roads,...signet.roads,
  [boards.map(([a,b])=>[a,b]),1.56,false]]
export const views=[
  ...north.views,...south.views,...kencot.views,...signet.views,
  ['Shilton Ford',-24294,-2008,67,1],
  ['Shill Bridge',-23753,151,340,2],
  ['Alvescot railway bridge',-23240,2293.6,227,0]
]
export const landmarks=[...north.landmarks,...south.landmarks,...kencot.landmarks,...signet.landmarks,
  ['Shill Bridge','bridge']]
