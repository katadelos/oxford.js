import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'

// OS SP3312 72. Grade the threshold to the south apron.
const A=-17119.33,B=-5654.17,yaw=.383,c=Math.cos(yaw),s=Math.sin(yaw)
const w=6.74,d=11.41,apron=2.7
const at=(x,z)=>heightAt(...world(A+c*x-s*z,B+s*x+c*z))
function floor(){
  return Math.max(at(0,0),at(-3,-11),at(3,-11),at(3,0),at(-3,0))+.09
}
export const chapel={A,B,yaw,w,d,apron,at,floor}
export function chapelFloor(a,b){
  const x=(a-A)*c+(b-B)*s,z=(b-B)*c-(a-A)*s
  if(Math.abs(x)>w/2||z< -d||z>apron)return null
  if(z<=0)return floor()
  if(Math.abs(x)>.92)return null
  return floor()+(at(0,apron)+.04-floor())*z/apron
}
