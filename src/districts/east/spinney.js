import {farmTrack} from '../../landscape/v2/wear.js'
import {workedField} from '../../landscape/v2/cultivation.js'
import {spinneyWays,spinneyWest} from '../../survey/eastHedges.js'

// NLS OS 25-inch, Shotover Park, c.1910. The county plants the long
// western compartment. The irregular south and east pieces have mixed
// symbols too, but leave the narrow 161 by the sluice and the run of
// the lower fish ponds open. Widths, underwood and species inferred.
export function spinney(trees){
  for(const points of spinneyWays){
    trees.reserve(points,2.36)
    farmTrack(points,1.75)
  }
  const east=[[6909,-170],[6923,-52],[6914,-34],[6869,34],[6841,81],[6822,88],
    [6847,37],[6820,7],[6820,-43],[6841,-65],[6862,-98]]
  const south=[[6580,329],[6613,317],[6645,286],[6679,273],[6748,194],
    [6770,163],[6811,197],[6782,165],[6810,145],[6905,241],[6886,257],[6700,355]]
  for(const points of [spinneyWest,east,south])workedField({points,use:'wood',priority:-4})
  trees.wood(east,12.9,9,17,.29)
  trees.wood(south,13,11,20,.38)
}
