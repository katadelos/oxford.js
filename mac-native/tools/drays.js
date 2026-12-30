import {freightLines,dockPoint} from '../../src/activity/witneyFreightRoute.js'
import {millDoors,millWorld,millFloor,millYaw} from '../../src/survey/witneyMill.js'
import {world,angle} from '../../src/survey/southRoads.js'

// Transfer the surveyed turns and both warehouse doors once, in world metres.
export function drays(){
  const [out,back]=freightLines().map(points=>new Float64Array(points.flatMap(([a,b])=>{
    const pace=a< -15539||b> -2546?1.38:b< -3648&&a> -15278||b> -3155&&b< -3136?1.8:2.46
    return [...world(a,b),pace]
  })))
  const door=millDoors[2]
  return {out,back,doors:[
    ...millWorld(door.x,0),millFloor,-millYaw-angle,.292+(door.level-millFloor)*.768/door.length,
    ...world(...dockPoint(0,0)),-Math.atan2(11.6,11)-angle
  ]}
}
