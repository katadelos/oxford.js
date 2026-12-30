import {face,pi} from '../architecture/range.js'

// Local x runs north, z out towards Mansfield Road. All five ranges
// take their level from the same point, including when built alone.
export function manchesterFrame(s){
  return face(s.level(738.25,-94.81),738.25,-94.81,pi/2-.023)
}

// Common level and clear widths at the two crossing vaults.
export const floor=.364,jamb=1.18,front=-5.92,back=-8.15
