import {bridgeSite} from './valeBridgeLevels.js'

// NLS SU4298, 4497, 4596, 4698 and 4696. Span and masonry inferred
// from the channel widths. The road benchmarks at Piling Hill, Gosford
// and the Marcham road are 230.4, 219.4 and 184.0 feet respectively.
// Give the crown a slight rise above the adjoining EA ground samples.
export const brookBridges=[
  [-7301,6700,.172,2.37,3.91,10.89],
  [-8337,7669,.035,6.2,4.66,6.65],
  [-7245,8783,2.136,3.2,4.42,-.91],
  [-6737,9038,1.59,5.9,4.79,-1.74],
  [-6734,9109,1.54,5.9,4.54,-1.94],
  [-5781,9946,-.05,6,4.28,-5.84],
  // Land the western ramp before the mill's cart entrance.
  [-4456,6838,-.315,4.5,3.56,10.68,11.2,5.78],
  [-4066,7976,.106,6.2,4.82,2.96],
  [-4312,9597,-.208,6.1,4.91,-7.65]
].map(bridgeSite)
