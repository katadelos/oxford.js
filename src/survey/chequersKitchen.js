// Chequers, Hall's 67/C/6/2, April 1952. The old stair lies between
// two chimneyed rooms. Kitchen coordinates run south and then east
// from the middle of the yard wall. The passage itself runs NNW.
import {stairFlight} from './stairFlight.js'
export const kitchenLoft=2.816
export const kitchenStairs=[-1,1].map(k=>{
  const lower=k<0,x=-.35+.42*k,start=lower?0:kitchenLoft/2
  return stairFlight({from:[x,lower?-2.51:-4.309],to:[x,lower?-4.309:-2.51],
    count:8,width:.774,low:start,high:start+kitchenLoft/2,cheek:.043,railHeight:.865,rails:[-1]})
})
const pitch=.0719,along=Math.sqrt(1-pitch*pitch)
export function yardPoint(x,z){
  return [407.55+(6*z-x)/Math.sqrt(37),323.67-(6*x+z)/Math.sqrt(37)]
}
export function kitchenPoint(u,v){
  return yardPoint(-15.25-along*u-pitch*v,1.307-pitch*u+along*v)
}
export const upperBlocks=[
  [-1.19,.74,.106,.56],[.49,.74,.106,.56],
  [-1.19,3.709,.106,3.164],[.49,3.709,.106,3.164],
  [-2.84,4.982,1.083,.538],[2.718,4.973,1.063,.557],
  [-3.498,2.463,.707,1.82],[-2.55,.729,1.537,.514],
  [2.424,3.211,1.591,.773],[2.465,2.575,.422,.426],
  [2.479,3.817,.422,.426],[1.414,.734,1.253,.56]
]
