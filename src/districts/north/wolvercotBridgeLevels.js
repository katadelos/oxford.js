import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'

import {wolvercot,along} from '../../survey/lockSites.js'
import {railway,firstTurnBridge,toll,godstow,eastDrain,westDrain,leat,wharf} from '../../survey/wolvercot.js'
import {branchStep,minnisCrossing} from '../../survey/yarntonLinks.js'
const limestone='#b4a689',red='#874d3a',grit='#a79a80',rail='#4f4941'
function crossing(axis,flat,width,top,spans,wall=limestone){
  return {...axis,flat,width,top,spans,wall}
}
// The deck axis follows each OS crossing. Lengths include the ramps.
// Godstow: Thacker, The Stripling Thames (1909), and Taunt HT4596.
// Two brick arches above the navigation and two smaller stone arches
// beside the inn. Exact spring levels and skew of the cutwaters inferred.
const crossings=[
  crossing(railway,39,6.15,1.07,[[-22,10.7,-3.99],[22,4.4,-5.74]],red),
  crossing(firstTurnBridge,12,6.36,6.31,[[0,9.7,.19]],red),
  crossing(toll,14,5.32,-3.32,[[-6.3,5,-6.63],[6.3,5,-6.63]]),
  crossing(godstow,22,5.24,-2.31,[[-15.1,3.35,-5.87],[-7.2,3.3,-5.87],
    [2.25,5.34,-5.83,red],[14.35,5.38,-5.83,red]]),
  crossing(eastDrain,6,5.36,-4.34,[[0,4.2,-6.11]]),
  crossing(westDrain,6,5.36,-4.31,[[0,4.2,-6.18]]),
  crossing(leat,6,5.36,-4.53,[[0,4.2,-6.82]]),
  // Ball's Bridge. NHLE 1184763 and Geograph 4527811. Red brick,
  // dark coping and rounded soffit. Rise inferred.
  crossing(wharf,5.9,2.5,-3.04,[[0,4.15,-6.46]],red)
]
function level(bridge,x){
  const {a,b,c,s,top,flat,length}=bridge
  const k=Math.sign(x),t=Math.max(0,(Math.abs(x)-flat)/(length-flat))
  if(!t)return top
  const end=heightAt(...world(a+k*c*length,b+k*s*length))+.047
  // Round the crest and foot of a level-gradient approach.
  const ramp=t<.2?2.5*t*t:t>.8?.8-2.5*(1-t)**2:t-.1
  return top+(end-top)*ramp/.8
}

// OS SP 4909: the towing bank is hemmed in between the canal and
// railway. The plate does not resolve the vertical connection to
// Godstow Road. Paired flights here are a reconstruction, with a
// short level landing to the west foot of the lock.
const lockLanding=along(wolvercot,16.3,2.8)
const toeX=16.5,headX=5.58,flight=toeX-headX,roadTop=crossings[0].top
const bankLevel=k=>k<0?wolvercot.high+.48:heightAt(...world(-1640.6,-3338))+.044
function stairLevel(x,k){
  const run=Math.max(0,Math.min(1,(x-headX)/flight))
  return roadTop+(bankLevel(k)-roadTop)*run
}
// The F.P. from Lower Cassington and the one west of Minnis Farm.
// OS 25-inch SP 46 10 / 48 11. Interpret as planked crossings. Set
// boards below the running surface, leaving the flangeways clear.
// Bearings and rail heads follow the Witney and Birmingham formations.
const fieldSteps=[
  {point:branchStep,bearing:.907,head:-3.395,offset:[0]},
  {point:minnisCrossing,bearing:.016,head:-3.382,offset:[-1.83,1.83]}
]
function fieldStepHeight(u,v){
  for(const p of fieldSteps){
    const a=u-p.point[0],b=v-p.point[1]
    if(Math.abs(a)>6||Math.abs(b)>6)continue
    const c=Math.cos(p.bearing),s=Math.sin(p.bearing),x=a*c+b*s
    const edge=p.offset.at(-1)+1.46
    if(Math.abs(b*c-a*s)>.79||Math.abs(x)>edge+1.65)continue
    const y=p.head-.035
    if(Math.abs(x)<=edge)return y
    const end=Math.sign(x)*(edge+1.65)
    const h=heightAt(...world(p.point[0]+end*c,p.point[1]+end*s))+.052
    return y+(h-y)*(Math.abs(x)-edge)/1.65
  }
  return null
}
export function wolvercotDeck(u,v){
  if(v< -4180)return fieldStepHeight(u,v)
  const x=u+1716,z=v+3372.5
  const across=Math.abs(z*.643-x*.766)
  if(Math.abs(x*.643+z*.766)<44.5&&across>7.46&&across<11.38)return -3.425
  if(u< -3380||u> -1195||v< -3730||v> -2240)return null
  for(const f of crossings){
    const a=u-f.a,b=v-f.b
    if(Math.abs(a)>f.length+6||Math.abs(b)>f.length+6)continue
    const x=a*f.c+b*f.s,z=b*f.c-a*f.s
    if(Math.abs(x)<=f.length&&Math.abs(z)<=f.width/2+.08)return Math.max(level(f,x),heightAt(...world(u,v)))
    if(f.a===railway.a&&x>=3.17&&x<21){
      if(x<=17.51&&Math.abs(z)<6.12)return stairLevel(x,Math.sign(z))
      if(z< -4.65&&z> -10.1&&Math.abs((x-toeX)*.81+(z+4.95)*.59)<1.05)return bankLevel(-1)
    }
  }
  return null
}

export {limestone,red,grit,rail,crossings,level,lockLanding,toeX,headX,flight,roadTop,bankLevel,stairLevel,fieldSteps}
