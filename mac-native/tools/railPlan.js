// Geometry for bogie placement, crank rotation and platform-side doors.
import {timetable} from '../../src/rail/timetable.js'
import {coachCount,coachLength,bogieOffset,locomotiveDimensions,driverRadius,motorDimensions} from '../../src/rail/dimensions.js'

const trip=({road})=>({knots:road.line.map(({x,y,z,s})=>[x,y,z,s])})
const station=({name,s,side})=>({name,s,side})
function service({kind,number,schedule,outTrip,backTrip}){
  const legs=schedule.map(({stop,next,dir})=>({stop:station(stop),next:station(next),dir}))
  return {number,radius:driverRadius(kind),out:trip(outTrip),back:trip(backTrip),legs,
    coachCount:coachCount(kind),engine:locomotiveDimensions(kind),
    motor:kind==='motor'?motorDimensions(number):null}
}
export function railPlan(){
  return {services:timetable.map(service),layout:{coachLength,bogieOffset}}
}
