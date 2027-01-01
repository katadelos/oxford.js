import {rampFraction} from '../../survey/bridgeGrade.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'

// Angle along the road, clear width between parapets, half-span
// including bearings, level of the crown and lengths of the two ramps.
export function bridgeSite([a,b,angle,w,r,y,east=11.2,west=11.2]){
  return {a,b,angle,w,r,y,c:Math.cos(angle),s:Math.sin(angle),west:r+west,east:r+east}
}

export function level({a,b,c,s,r,west,east,y},x){
  if(Math.abs(x)<=r)return y
  const length=x<0?west:east,end=Math.sign(x)*length,t=(Math.abs(x)-r)/(length-r)
  // Bury the end of the bedding in the bank. Walking and drawing
  // both take the higher of this plane and the natural ground.
  return y+(heightAt(...world(a+end*c,b+end*s))+.025-y)*rampFraction(t)
}

export function bridgeLevel(q,u,v){
  const a=u-q.a,b=v-q.b,x=a*q.c+b*q.s,z=b*q.c-a*q.s
  if(x>=-q.west&&x<=q.east&&Math.abs(z)<=q.w/2+.04)return Math.max(level(q,x),heightAt(...world(u,v)))
  return null
}
