import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'
import {chapelFloor} from './crawleyChapelLevels.js'

// OS 25-inch SP3311 plot 107 and SP3411 plot 26. A floor on bearings
// spanning the leat, accessed by short inclined aprons. Both the
// collision surface and the stone threshold use the same bank sample.
function millPlan(from,to,depth,level,doors){
  const [a,b]=from,[A,B]=to,width=Math.hypot(A-a,B-b)
  const c=(A-a)/width,s=(B-b)/width
  const point=(x,z)=>[(a+A)/2+c*x-s*z,(b+B)/2+s*x+c*z]
  const foot=([x,w,length])=>Math.max(...[-w/2,0,w/2].map(u=>heightAt(...world(...point(x+u,length)))))+.045
  function deck(e,n){
    const u=e-(a+A)/2,v=n-(b+B)/2,x=u*c+v*s,z=v*c-u*s
    if(Math.abs(x)>width/2||z< -depth)return null
    if(z<=0)return level
    for(const door of doors){
      const [station,w,length]=door
      if(Math.abs(x-station)<=w/2+.12&&z<=length)return level+(foot(door)-level)*z/length
    }
    return null
  }
  return {from,to,width,depth,level,doors,point,deck,foot}
}

export const fullingPlan=millPlan([-17128.5,-5221.4],[-17146.4,-5255.4],7.91,22.51,[[-15.38,2.19,4.85],[2.13,1.96,4.25]])
export const newMillPlan=millPlan([-16799,-4493],[-16749,-4528],10.4,20.81,[[-26.7,1.88,5.84],[-19.1,1.72,4.54],[3.8,2.14,4.22]])

const a=-17037.5,b=-5272.8,yaw=-1.104,c=Math.cos(yaw),s=Math.sin(yaw),half=19
const ends=[-1,1].map(k=>heightAt(...world(a+k*half*c,b+k*half*s)))
export {ends as crawleyEnds}
function level(u){
  const t=Math.abs(u)/half
  return 22.81+(ends[Number(u>0)]-22.81)*t*(.59+.41*(2-t))-.012*u*(1-t)
}
export const bridgeSpan={a,b,yaw,level}
export function crawleyDeck(x,z){
  if(x< -17123&&x> -17161&&z< -5213&&z> -5265)return fullingPlan.deck(x,z)
  if(x< -16738&&x> -16813&&z< -4480&&z> -4550)return newMillPlan.deck(x,z)
  if(x< -17108&&x> -17126&&z< -5650&&z> -5669)return chapelFloor(x,z)
  const u=(x-a)*c+(z-b)*s,v=(z-b)*c-(x-a)*s
  if(Math.abs(u)>half||Math.abs(v)>2.92)return null
  return level(u)
}
