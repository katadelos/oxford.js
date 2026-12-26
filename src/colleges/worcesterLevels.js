import {groundSection} from '../architecture/circulation/groundSection.js'
import {grid,world} from '../survey/southRoads.js'
import {heightAt} from '../landscape/terrain.js'

export const origin=[-68.12,-2.68],bearing=.044
const c=Math.cos(bearing),s=Math.sin(bearing)
export const terraceTop=.04, gardenTop=3.32
export const north=groundSection({x:-33.55,z:-17,run:6.2,count:10,halfWidth:t=>1.74+1.59*t*t})
export const fan=groundSection({x:-6,z:15.28,fan:1.86,run:2.5,count:6})
export const south=groundSection({x:-3.35,z:16.715,run:1.53,count:3,first:1,last:4,halfWidth:2.135})
export const garden=groundSection({x:5.93,z:-4.8,run:-4.56,count:19,halfWidth:.93})
export const bank=[-55,20.5]
export function quad(a,b){
  const x=a-origin[0],z=b-origin[1]
  return [c*x-s*z,s*x+c*z]
}
function ground(x,z){
  return heightAt(...world(origin[0]+c*x+s*z,origin[1]-s*x+c*z))
}
export function terraceBed(x,z,h,datum){
  const n=Math.min((z+26)/3,1-(z-north.z)/(north.run+.8),(x+62)/4)
  const east=Math.min((x+11)/6,(20.94-z)/4.58,(z+26)/3)
  const fraction=Math.min(1,Math.max(n,east))
  if(x>0||(z<4&&x> -3.8)||fraction<=0)return h
  const drop=n>east ? .24-.029*x:.56
  return Math.max(h,datum+terraceTop-.064-drop*(1-fraction))
}

// The lower passage and the lawn overlap. A walker can only enter the
// raised surface from a neighbouring tread, or snap to it at its height.
export function nearGarden(x,z){
  const [a,b]=grid(x,z)
  return a> -132&&a< -113&&b>17&&b<34
}
export function gardenFloor(x,z,feet){
  if(!nearGarden(x,z))return
  const [u,v]=quad(...grid(x,z)),a=bank[0]-u,b=bank[1]-v
  const base=ground(bank[0]+5,bank[1]),top=base+gardenTop
  const stair=garden.level(a,b,top,()=>ground(bank[0]-garden.x,bank[1]-garden.station(1)),.23)
  const onLawn=a>=-4.77&&a<=4.77&&b>=-8.35&&b<=-.45
  const landing=a>4.77&&a<=6.63&&b>=garden.z&&b<=-.45
  const y=stair??(onLawn||landing?top:undefined)
  if(y!==undefined&&Math.abs(feet-y)<.26)return y
  if(feet>heightAt(x,z)+.28)return null
}

// Ease the last strip of turf into the footpath under the west gate.
export function northBank(x,t,top){
  const y=top+t*(ground(x,north.station(1))+.052-top)
  if(x>=-57)return y
  return y+(ground(x,north.station(t))+.052-y)*Math.min(1,(-57-x)/3)
}

export function terraceFloor(a,b){
  if(a< -132||a> -66||b< -24||b>19)return
  const [x,z]=quad(a,b)
  const top=ground(0,0)+terraceTop
  if(x>=-61.1&&x<=-6&&z>=-20&&z<=north.z||x>=-6&&x<0&&z>=-20&&z<=16.72)return top
  if(x<=fan.x&&z>=fan.z&&fan.at(x,z)<0)return top
  const step=north.level(x,z,top,()=>ground(north.x,north.station(1))+.052)
    ??fan.level(x,z,top,()=>ground(-7,19.64)+.052)
    ??south.level(x,z,top,()=>ground(-3,19.26)+.052)
  if(step!==undefined)return step
  // Bank levels follow the same toe survey and diagonal as the turf patches.
  const v=north.at(x,z)
  if(v>=0&&v<=1&&x>=-60&&x<=-6-4.36*v)return northBank(x,v,top)
  const u=(-6-x)/4.36
  if(u>=0&&u<=1&&z>=north.station(u)&&z<=fan.z)return top+u*(ground(-10.36,z)+.052-top)
}
