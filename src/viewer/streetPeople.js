import {Quaternion,Vector3} from 'three'
import {profile} from '../engine/profile.js'

// Presentation can retain the last street crowd between compact poses.
// Riders, moving shadows, turns and location changes need a fresh pose.
export function streetPeople(population,shadows,flyBirds,native){
  const eye=new Vector3(),facing=new Quaternion()
  let elapsed=0,cost=0
  return function present(camera,seconds,alpha,street,riders,hidden,height,activity,range,visible,casting){
    elapsed+=seconds
    if(!visible){
      elapsed=0
      street?.finish()
      return
    }
    if(profile.compact&&(range<=1||cost>=5)&&elapsed<1/24&&seconds&&!casting&&
      eye.distanceToSquared(camera.position)<=1&&facing.angleTo(camera.quaternion)<=.09){
      population.advancePeople(elapsed,alpha)
      return
    }
    const start=performance.now()
    const lamps=shadows.select(camera)
    const walkers=population.animate(elapsed,camera,lamps,street,riders,hidden,height,alpha)
    flyBirds(elapsed,camera,activity,height)
    if(!native)shadows.render(camera,lamps,walkers)
    street?.finish()
    elapsed=0
    cost=cost*.8+(performance.now()-start)*.2
    eye.copy(camera.position)
    facing.copy(camera.quaternion)
  }
}
