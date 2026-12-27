import {MathUtils} from 'three'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'

const crown=-3.21
// Bridge 240, HE 1046594, c.1790. OS 25-inch: the channel pinches
// under Aristotle Lane at the south end of the wharf. Rise and coping
// profile are estimated. Keep the deck and the walking surface together.
const a=-522,b=-1403.4,yaw=-.199,c=Math.cos(yaw),t=Math.sin(yaw)
const ends=[]
export {ends as aristotleEnds}
function profile(x){
  const u=Math.abs(x)
  if(u<6)return crown-.014*u*u
  return MathUtils.lerp(crown-.504,ends[x>0?1:0],(u-6)/14)
}
export function aristotleDeck(A,B){
  if(Math.abs(A-a)>21||Math.abs(B-b)>7)return null
  const x=c*(A-a)+t*(B-b),z=c*(B-b)-t*(A-a)
  if(Math.abs(x)>20||Math.abs(z)>2.69)return null
  return Math.max(profile(x),heightAt(...world(A,B)))
}

export {a,b,yaw,ends,profile}
