import {profiledStreet} from './streetProfile.js'

// OXWOCPBA fig 10 (OS 1900), OS city plate for the two returns under
// lettering. The school walk comes out beyond the seven lights. The
// setts run right up to the walls, with a narrow channel on the inside
// of the turn in POX0012694. The two walls open out towards the mews.
function lane(points,finish){
  return profiledStreet(points.map(([a,b,w])=>[a,b,w,0,0]),finish)
}
export const bulwarks=lane([
  [41,227,4.22],[41.4,230.82,4.05],[41.39,235.15,3.89],
  [41.32,239.27,3.64],[41.37,242.42,3.34],[41.66,243.84,3.46],
  [42.56,244.94,3.76],[44.14,245.82,3.83],[50.21,248.35,4.08],
  [56.77,251.01,3.84],[63.41,253.78,3.61],[71.23,257.77,3.36],
  [79.71,263.36,3.16],[85.32,267.74,2.97],[92.71,274.95,2.7],
  [97.29,280.96,2.39],[102,288,2.3],[106.41,296.44,2.07],
  [109,303,2.14],[110.96,312.67,4.65],[111.97,321.08,3.99],
  [112.81,324.15,3.74],[113.33,329.05,3.74],[113.66,334.41,3.76],
  [113.48,337.2,4.12],[112,343.5,4.58]
],true)
export const schoolLane=lane([
  [140.8,218,2.22],[133,220,2.18],[115.46,224.57,2.49],
  [101.01,230.94,2.47],[96,233.04,2.42],[78,243,2.18],
  [69.14,246.5,2.26],[66.77,248.01,2.39],[63.41,253.78,2.68]
],'cobbles')

// Steps at the New Road mouth. The OS returns locate the narrow neck.
// Aug 2024 view up beside the Registry: broad stone treads between a
// curved parapet and the print shop. Their date, number and the upper
// landing's gradient before the rebuilding of the yards are uncertain.
// Follow the skew of both walls. Measure v uphill from the bottom nose.
export const tread=.411,risers=6,riser=.125,runUp=7.97
const skew=.106,datum=329.05
export function stepPoint(u,v){
  return [113.33+u-skew*v,datum-v-skew*u]
}
export function stepHeight(v){
  if(v<0||v>runUp)return 0
  const landing=tread*(risers-1)
  if(v>=landing)return risers*riser*(runUp-v)/(runUp-landing)
  return (1+Math.floor(v/tread))*riser
}
export function stepRise(a,b){
  const v=(datum-b-skew*(a-113.33))/(1+skew*skew)
  if(Math.abs(a-113.33+skew*v)<1.926)return stepHeight(v)
}
