import {lowerPaths,lowerBanks,newbridgeHedges,hytheTrees,millTrees,moretonTrees,stantonTrees} from './lowerMeadows.js'
import {hardwickMasks} from './hardwickMasks.js'
import {standlakeMasks} from './standlakeMasks.js'
import {suttonPaths} from './sutton.js'

export const lowerMasks=[
  ...hardwickMasks,...standlakeMasks,
  ...suttonPaths.map(({points,width})=>({points,width:width+4})),
  ...lowerPaths.map(({points,width})=>({points,width:width+5})),
  // A mapped line of elms runs alongside the drain of Stanton 28.
  // Suppress the inferred standards there but retain the mapped stems.
  ...lowerBanks.map(({points})=>({points,width:12,targets:['boundary','standard']})),
  ...newbridgeHedges.map(([points])=>({points,width:12})),
  ...[...hytheTrees,...millTrees,...moretonTrees,...stantonTrees].map(([a,b])=>({points:[[a,b]],width:12})),
  // False sheet lines through the open south end of Standlake Common
  // and across the Northmoor road. Keep the transverse field hedges.
  {points:[[-12445,4401],[-12445,4780]],width:12},
  {points:[[-10038,3705],[-10033,4130]],width:12},
  // Newbridge mill race, gate, landing and towing paths on SP4001.
  {points:[[-10843,4705],[-10847,4668],[-10856,4643],[-10856,4629]],width:11},
  {points:[[-10834,4714],[-10834,4704],[-10843,4705]],width:8},
  {points:[[-10631,5071],[-10624.6,5076],[-10622.58,5085]],width:11},
  {points:[[-10644,5146],[-10654,5139],[-10670,5132],[-10696,5129]],width:8},
  {points:[[-10627,5079],[-10607,5090],[-10582,5093],[-10554,5095],[-10524,5099]],width:9},
  {points:[[-10957,4494],[-10970,4501],[-10976,4504]],width:9},
  {points:[[-10717,4892],[-10729,4894],[-10736,4896]],width:10},
  {points:[[-10766,5484],[-10770,5492],[-10775,5506]],width:9}
]
