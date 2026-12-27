import {millStorey} from './millLayout.js'
import {millRooms} from './witneyMill.js'

// The site plans (OHC B1/8/1/2Y) are catalogued but not digitised.
// Infer timber dog-leg stairs against end walls. The flight, floor
// cut and walking surface all use metres from the same yard frontage.
export const front=1.65,flight=1.34,half=millStorey/2
function flightPlan(steps,tread,landing){
  const length=steps*tread,turn=front+length
  return {steps,tread,length,turn,back:turn+landing}
}
// Keep the half landing short of the rear row of machines. The
// narrower workrooms take nine risers per flight instead of ten.
const full=flightPlan(10,.286,1.42),short=flightPlan(9,.238,1.12)
export function stairPlan(room){
  return room===millRooms.upper||room===millRooms.leat||room===millRooms.east?short:full
}
export function stairSide(room){
  return room===millRooms.main||room===millRooms.upper||room===millRooms['south-return']?-1:1
}
export function stairCentre(room){
  return stairSide(room)*(room.width/2-.58-flight)
}

// undefined is ordinary floor, null is a rail, a closed end or a
// blocked approach. Pick the flight underfoot rather than teleporting
// to the next flight occupying the same horizontal space.
export function stairLevel(room,x,z,feet){
  if(room.levels<2)return
  const {turn,back,length}=stairPlan(room)
  const q=(x-stairCentre(room))*stairSide(room),u=-z
  if(Math.abs(q)>flight+.23||u<front-.08||u>back+.23)return
  if(Math.abs(q)>flight-.17||u>back-.17)return null
  const h=feet-room.floor
  let y
  if(u>=turn){
    const n=Math.floor(h/millStorey)
    if(n<0||n>=room.levels-1)return null
    y=n*millStorey+half
  }else{
    if(Math.abs(q)<.18)return null
    const rise=Math.max(0,u-front)/length*half
    const part=q>0?rise:millStorey-rise
    const n=Math.round((h-part)/millStorey)
    if(n<0||n>=room.levels-1)return null
    y=part+n*millStorey
  }
  return Math.abs(h-y)<.32?room.floor+y:null
}
