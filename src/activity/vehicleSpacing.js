import {broadShelter} from '../survey/castleSurvey.js'
import {world} from '../survey/southRoads.js'
import {cabTypes,isPair,rearAxle} from './cabSeats.js'

// The rank occupies the centre of the carriageway. Use the same clear
// lane for a booked cab and a scheduled cart. Include the approach where
// the horse enters that lane before either axle reaches the stand.
const [east,south]=world(broadShelter.a,broadShelter.b)
export function atRank(x,z){
  return (x-east)**2+(z-south)**2<42**2
}

// The rigid model looks from the carriage origin to the horse, even on a bend.
// Cover the two wheels, shafts and horse separately so opposing horses
// can pass in a narrower gap than the coachwork.
function envelope(kind){
  const axle=rearAxle(kind),pair=isPair(kind)
  // Keep the rear corners of the four-wheelers inside the rear disc
  // even on the short wheelbase. A pair fills the track up to the bits.
  const rear=axle?Math.min(-.59,axle):-.48
  return {back:axle?1.8:1.54,pair,
    offsets:[rear,axle?(rear+1.38)/2:.5,1.38,2.36,3.25,pair?3.78:4.08],
    radii:[axle?1.09:1.07,1.09,1.06,pair?1.08:.75,pair?1.09:.68,pair?.92:.56]}
}
const freight=envelope(),coaches=Object.fromEntries(Object.keys(cabTypes).map(kind=>[kind,envelope(kind)]))

export const gateLane=p=>Math.min(1.58,p.width/2-1.97)

// Survey the team's initial heading across its two contact stations.
export function body({route,start,travel,motor,kind}){
  const at=d=>route.at((start+travel+d+route.length)%route.length)
  const rear=at(motor?1.45-motor.wheelbase/2:0)
  const horse=at(motor?1.45+motor.wheelbase/2:2.91)
  const dx=horse.x-rear.x,dz=horse.z-rear.z,l=Math.hypot(dx,dz)
  const u=dx/l,v=dz/l
  return {u,v,x:motor?rear.x+dx*.5-1.45*u:rear.x,z:motor?rear.z+dz*.5-1.45*v:rear.z,
    envelope:motor?motor.envelope:kind?coaches[kind]:freight}
}
