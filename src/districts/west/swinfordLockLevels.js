import {bridgeSite,bridgeLevel} from './valeBridgeLevels.js'
import {pinkhillGates,pinkhillWeir} from '../../survey/swinfordWater.js'

// OS SP4306/4407. Skinner's is labelled Langley Weir on this sheet.
// F. Thacker, The Thames Highway II, Skinner's Weir, records the view
// downstream from the surviving bridge after removal of the inn.
// Timber spans and approaches inferred. Levels guided by the adjoining
// benchmarks of 202.5 and 202.8 ft, allowing headroom at Skinner's.
export const skinners=bridgeSite([-7187,138,1.138,1.75,11.4,.19,15.5,15.5])
// The handles of the closed leaves project downstream. Carry the
// footway 2.60 m beyond the pivots so its rail clears both beams.
export const lockWalk=bridgeSite([pinkhillGates[1][0]+.46,pinkhillGates[1][1]-2.56,.1766,1.21,4.46,-2.11,9.7,9.7])
export const weirWalk=bridgeSite([...pinkhillWeir,.034,1.23,15.84,-2.13,8,8])
export const gardenWalk=bridgeSite([-7008,-588.2,-.195,1.13,2.75,-2.23,4,4])
export function swinfordLockDeck(a,b){
  if(b>0)return bridgeLevel(skinners,a,b)
  return bridgeLevel(lockWalk,a,b)??bridgeLevel(weirWalk,a,b)??bridgeLevel(gardenWalk,a,b)
}
