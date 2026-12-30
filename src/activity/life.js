import {streetPoses} from './streetPoses.js'
import {streetFigures} from '../viewer/streetFigures.js'
import {buildingDoors,releaseDoors} from './doors.js'
import {motorTraffic} from './motorTraffic.js'
import {traffic} from './traffic.js'
import {planningWorker} from './passing.js'
import {pedestrians} from '../engine/simulation/pedestrians.js'
import {profile} from '../engine/profile.js'

export function life(s,elevation,unoccupied,ground,air,footways,onFootway,kerb,index,doors=buildingDoors(s)){
  const poses=streetPoses()
  const figures=streetFigures(air,elevation,profile.crowdRadius,poses.sample)
  const {batches,pedestrians:actors,photograph,occupations,advancePeople}=figures
  const carts=traffic(batches,elevation,actors,ground,onFootway,motorTraffic(actors,elevation),index.space)
  const population=pedestrians({elevation,unoccupied,ground,air,footways,onFootway,kerb,index,
    doors,poses,carts,photograph,plan:planningWorker})
  figures.setPassengers(population.people.length)
  figures.attach(s,carts)
  function addDoors(builder,entries=buildingDoors(builder)){
    population.addDoors(entries)
  }
  function removeDoors(entries){
    population.removeDoors(entries)
    releaseDoors(entries)
  }
  function animate(dt,camera,lamps,street,riders,hidden,pixels,alpha){
    return figures.animate(dt,camera,lamps,street,riders,hidden,pixels,alpha,population.time,population.interval)
  }
  const {simulate,observe,people,walk,trips,meetTraffic,interactionRange,advanceCrossingWalkers,
    disturbance,crowded,walkingRoutes}=population
  return {simulate,observe,people,walk,trips,meetTraffic,interactionRange,advanceCrossingWalkers,
    carts,disturbance,crowded,walkingRoutes,animate,occupations,patron:actors.patron,advancePeople,addDoors,removeDoors}
}
