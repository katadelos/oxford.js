import {broadShelter} from '../survey/castleSurvey.js'
import {world} from '../survey/southRoads.js'
import {isPair,rearAxle} from './cabSeats.js'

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
export function envelope({kind,motor}){
  if(motor){
    const {width,length}=motor.spec
    const radius=width/2+.105,half=length/2-radius+.17
    return {offsets:[1.45-half,1.45-half/2,1.45,1.45+half/2,1.45+half],radii:Array(5).fill(radius)}
  }
  const axle=rearAxle(kind),pair=isPair(kind)
  // Keep the rear corners of the four-wheelers inside the rear disc
  // even on the short wheelbase. A pair fills the track up to the bits.
  const rear=axle?Math.min(-.59,axle):-.48
  return {
    offsets:[rear,axle?(rear+1.38)/2:.5,1.38,2.36,3.25,pair?3.78:4.08],
    radii:[axle?1.09:1.07,1.09,1.06,pair?1.08:.75,pair?1.09:.68,pair?.92:.56]}
}
