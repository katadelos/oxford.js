import {headingtonLanes} from './oldHeadingtonLanes.js'
import {londonRoad} from './oldHeadingtonLondon.js'
import {greatHouses} from './oldHeadingtonHouses.js'
import {stAndrew} from './oldHeadingtonChurch.js'
import {oldHigh} from './oldHeadingtonHigh.js'

export const oldHeadingtonViews=[
  ['Old Headington',3548.4,-1073.5,174,5],
  ['St Andrew’s, Headington',3477.4,-1101,330,13],
  ['Church Street, Headington',3533,-1092.6,281,6],
  ['Old High Street',3552.1,-1009,358,5],
  ['Headington House Lodge',3550,-856.4,336,6],
  ['Headington House',3468,-828,346,7],
  ['Bury Knowle House',3698,-882,337,6],
  ['Headington',3542.7,-618.8,66,4],
  ['Britannia Inn, Headington',3307,-499,82,5],
  ['Headington Union Workhouse',4241,-854,158,6],
  ['Old Headington from above',3634,-642,342,-39,319]
]

export function oldHeadington(s){
  stAndrew(s)
  oldHigh(s)
  londonRoad(s)
  greatHouses(s)
  headingtonLanes(s)
}
