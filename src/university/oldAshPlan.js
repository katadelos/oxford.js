import {world} from '../survey/southRoads.js'
import {heightAt} from '../landscape/terrain.js'

// RCHME City of Oxford, University Buildings no. 4, ground plan.
// 191 divisions between 0 and 20 ft. Hold the west joint with Exeter
// and the OS street bearing. Easting and southing are survey metres.
export const width=18.91,depth=9.069,back=15.188,west=6.385,east=-6.174
export const yaw=Math.PI+.235
const c=Math.cos(yaw),s=Math.sin(yaw)
export const origin=[480.084-c*width/2,60.595+s*width/2]
function local(e,n){
  return [c*(e-origin[0])-s*(n-origin[1]),s*(e-origin[0])+c*(n-origin[1])]
}
function grade(x,z){
  return heightAt(...world(origin[0]+c*x+s*z,origin[1]+c*z-s*x))
}

// On the plan the first three treads wrap the bases and the top ones
// continue inside the east recess. The shorter flight climbs under an
// arch through the screen. The number of risers is estimated.
export const flights=[
  {axis:-depth/2,wall:-width/2,head:-1.354,foot:2.437,count:15,half:1.259},
  {axis:-(back+depth)/2,wall:east,head:.022,foot:4.141,count:15,half:.768}
]
export const threshold=2.87
export function stepWidth(stair,i){
  if(stair===flights[1])return i<3?1.123:stair.half
  return i<3?2.71-.239*i:i<5?1.463:stair.half
}
export function stepLevel(stair,i){
  const low=grade(stair.wall-stair.foot,stair.axis)
  const high=grade(0,0)+threshold
  return low+(i+1)*(high-low)/stair.count
}
export function oldAshHeight(a,b,h){
  const [x,z]=local(a,b)
  for(const stair of flights){
    const {axis,wall,head,foot,count}=stair,v=wall-x
    if(v<head||v>foot)continue
    const i=Math.min(count-1,Math.floor(count*(foot-v)/(foot-head)))
    if(Math.abs(z-axis)<=stepWidth(stair,i))return Math.max(h,stepLevel(stair,i))
  }
}
