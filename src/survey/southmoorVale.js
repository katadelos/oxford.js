import * as north from './southmoorValeNorth.js'
import * as south from './southmoorValeSouth.js'
export {roads} from './southmoorValeRoads.js'
export {water,bridges} from './southmoorValeWater.js'
export {fields} from './southmoorValeFields.js'

// Stand at the ends of the crossings so the approach and parapets
// both show. From the towpath the single eye frames the next bend.
export const views=[
  ...north.views,...south.views,
  ["Old Man's Bridge",-21051,6340,2,5],
  ['Meadow Arch Bridge',-18062,4740,146,3],
  ['Isle of Wight Bridge',-17661,5701,326,3],
  ['Tadpole Bridge',-17572,6076,95,3],
  ['Tadpole causeway',-17551,6010,170,4],
  ['Tenfoot Bridge',-15648,6894,151,3],
  ['Shifford Cut',-14339,5652,141,3],
  ['Duxford Ford',-14049,6454,41,1],
  ['Pusey Common Wood',-14594,8705,303,4]
]

export const landmarks=[
  ...north.landmarks,...south.landmarks,
  ["Old Man's Bridge",'bridge'],['Tadpole Bridge','bridge'],
  ['Tenfoot Bridge','bridge'],['Pusey Common Wood','trees']
]
