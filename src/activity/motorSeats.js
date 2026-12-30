import {seatHeight} from './people/rig.js'

// All car builders measure +X right, -Z forward, from midway between axles.
// The physical pose trails that point. The body clears the roadway by 4 mm.
export const motorCentre=1.45,motorClearance=.004
export const motorEye=([right,height,back])=>[motorCentre-back+.112,height+.786+motorClearance,right]

// The patron and chauffeur share the same cushion and steering column.
// The web rig scales its Morris clip to fit. At export the Apple skin can
// reach the actual rim directly, using these same grip measurements.
export function motorSeat({driver:[x,y,z],wheel,wheelRadius}){
  const scale=Math.max(.95,Math.min(1.045,(wheel[1]-y)/.461))
  const reach=z-wheel[2]
  return {seat:[x,y-seatHeight*scale,z],scale,reach,radius:wheelRadius,
    width:Math.min(1.1,wheelRadius/.178),depth:reach/.444}
}

// Fill from the back of the bench, leaving the front free when possible.
export function passengerSeat(passengers,i,actor){
  const [x,y,z]=passengers.at(-1-i)
  return [x,y-.458*actor.scale,z]
}
