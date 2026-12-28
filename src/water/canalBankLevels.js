import {canalLevel} from '../survey/lockSites.js'
import {waltonFeet} from '../survey/canalSurvey.js'
import {bridges} from './canalLevels.js'
import {heightAt} from '../landscape/terrain.js'
import {world} from '../survey/southRoads.js'
const ground=(x,z)=>heightAt(...world(x,z))

// NHLE 1046593 and 1184772, both counterweighted timber drawbridges.
// Cherwell Community Archaeology Group, Lift Bridges, tables for the
// 1892–1914 OS. "Swing Bridge" is also the usual label for a lift.
// Geograph 1388675 (P. Halling, 2009), looking up the cut at No 238:
// eastern fulcrum, long paired beams, flared brickwork with stone nosings.
// The earlier bridge at Hayfield is less certain. Oxford Inciter, 6 Aug
// 2007, places it south of Frenchay Road. Assume the same lift mechanism,
// untreated timber and a wider cart deck. All shown open to working boats.
const lifts=[
  [237,-1003,-2529.3,-.533,2.45,.84],
  [238,-837.9,-2266.6,-.618,2.64,.806],
  [239,-558.7,-1683,-.036,3.12,.86]
].map(([number,a,b,angle,width,lift])=>({number,a,b,angle,width,lift,c:Math.cos(angle),s:Math.sin(angle)}))

const seat=canalLevel+1.18
export const hayfieldEnds=[]
function rampEnd(f,k){
  if(f.number===239&&hayfieldEnds[Number(k>0)]!==undefined)return hayfieldEnds[Number(k>0)]
  return ground(f.a+k*10*f.c,f.b+k*10*f.s)+.035
}
function liftDeck(f,a,b){
  const u=a-f.a,v=b-f.b
  if(Math.abs(u)>11||Math.abs(v)>9)return null
  const x=u*f.c+v*f.s,z=v*f.c-u*f.s
  if(Math.abs(x)<3.08||Math.abs(x)>10||Math.abs(z)>f.width/2)return null
  const t=Math.max(0,(Math.abs(x)-4)/6)
  return Math.max(ground(a,b),seat+(rampEnd(f,Math.sign(x))-seat)*t)
}
export function hayfieldDeck(a,b){return liftDeck(lifts[2],a,b)}

// OS Jericho, Walton Bridge. The horse road stays on the west side.
// The gradients of the two returns are inferred. Set the heads on
// opposite edges of the same road ramp, before the parapet begins.
export const waltonReturns=waltonFeet.map(({point:foot,level:toe},i)=>{
  const {x,z,c,t,w,d,y,ramp,ends}=bridges[0]
  const edge=(i?1:-1)*d/2
  const u=(-605-x-edge*t)/c,landing=[-605,z-u*t+edge*c]
  const dx=foot[0]-landing[0],dz=foot[1]-landing[1],length=Math.hypot(dx,dz)
  // Project the first course onto the edge of the bridge, matching
  // the crossfall imposed by its western ramp at both outer corners.
  const skew=(dz*t-dx*c)/(dx*t+dz*c),slide=(-dz*c-dx*t+skew*(dx*c-dz*t))/length
  function crest(v=0){
    const k=w/2+ramp,h=ends[0]??ground(x-k*c,z+k*t)
    return y+(h-y)*(-u-v*slide-w/2)/ramp
  }
  return {landing,foot,dx,dz,length,skew,crest,toe,side:i?1:-1}
})
export function canalBanksDeck(a,b){
  if(b< -2539||b> -797)return null
  if(b< -2257)return liftDeck(lifts[0],a,b)??liftDeck(lifts[1],a,b)
  const {landing,dx,dz,length,skew,crest,toe}=waltonReturns[Number(b> -821)]
  const x=a-landing[0],z=b-landing[1],u=(x*dx+z*dz)/length,v=(z*dx-x*dz)/length
  if(u<v*skew||u>length||Math.abs(v)>1.19)return null
  const h=crest(v)
  return h+(toe-h)*(u-v*skew)/(length-v*skew)
}

export {lifts,seat,rampEnd,ground}
