import {canalLevel} from '../survey/lockSites.js'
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

// OS Jericho, Walton Bridge. A short return from the west approach
// connects the horse road to the bridge crown. Profile inferred from
// the road grade and the bank on the north side.
const landing=[-605,-823.87],foot=[-602.6,-836]
const dx=foot[0]-landing[0],dz=foot[1]-landing[1],length=Math.hypot(dx,dz)
const crest=()=>-2.68+(ground(-613.745,-822.186)+2.68)*.303
export function canalBanksDeck(a,b){
  if(b< -2539||b> -820)return null
  if(b< -2257)return liftDeck(lifts[0],a,b)??liftDeck(lifts[1],a,b)
  const x=a-landing[0],z=b-landing[1],u=(x*dx+z*dz)/length
  if(u<0||u>length||Math.abs(x*dz-z*dx)>length*1.19)return null
  return crest()+(ground(...foot)+.04-crest())*u/length
}

export {lifts,seat,rampEnd,ground,landing,foot,dx,dz,length,crest}
