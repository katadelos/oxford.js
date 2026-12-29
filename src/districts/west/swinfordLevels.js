import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'
import {bridgeSite,bridgeLevel} from './valeBridgeLevels.js'

// OS 25-inch SP4308–4408. Crossings in order from Eynsham. The
// railway axis and rail height are in rail/west.js. The parapet
// BM 217.4 at Swinford is about 2.26 m above scene zero. Infer the
// running surface below it. Heights of the two lesser decks estimated.
function crossing(a,b,angle,width,r,west,top,fall,east=west){
  return {a,b,angle,c:Math.cos(angle),s:Math.sin(angle),width,r,west,east,top,fall}
}
export const railway=crossing(-7139.5,-2482.8,.536,6.74,11,92,4.85,.204)
// The gravel causeway east of the abutment runs past the depression
// in the DTM before dropping back to the meadow. Leave the west fork open.
export const wharf=crossing(-6997,-2395,.592,6.38,12,23,-.39,.247,39)
export const swinfordBridge=crossing(-6694.8,-2107,.87,6.14,45,82,1.172,2.042)
export const crossings=[railway,wharf,swinfordBridge]
// The Chil Brook cuts across the short lane behind the Talbot.
// Short plank span and the incline into the basin are inferred.
export const chil=bridgeSite([-7025,-2389,1.84,2.92,4.39,-2.49,9.1,6.15])

export function grade(q,x){
  const distance=Math.abs(x)
  if(distance<=q.r)return q.top-q.fall*distance/q.r
  const end=x<0?-q.west:q.east
  const ground=z=>heightAt(...world(q.a+q.c*end-q.s*z,q.b+q.s*end+q.c*z))
  // Bury both wings across the full turnpike where the outer wheel
  // tracks run lower than the crown on the river banks.
  const y=(q===swinfordBridge?Math.min(ground(-q.width/2),ground(0),ground(q.width/2)):ground(0))-.032
  return q.top-q.fall+(y-q.top+q.fall)*(distance-q.r)/(Math.abs(end)-q.r)
}

// The wharf road turns off at the west abutment while the turnpike
// is still above the meadow. Follow its two tangents in bridge axes,
// continuing the same grade across the joint under the wheel track.
export const slipStart=-3.65,slipBend=-14.3644,slipEnd=-20
export function slipAxis(z){
  return -14.48+(z-slipBend)*(z>slipBend?.17837:-.30174)
}
export function slipGrade(x,z){
  const q=wharf,u=slipAxis(slipEnd)+x-slipAxis(z)
  const h=heightAt(...world(q.a+q.c*u-q.s*slipEnd,q.b+q.s*u+q.c*slipEnd))-.04
  const y=grade(q,slipAxis(slipStart)+x-slipAxis(z))
  return y+(h-y)*(z-slipStart)/(slipEnd-slipStart)
}

export function swinfordDeck(a,b){
  for(const q of crossings){
    const u=a-q.a,v=b-q.b,x=u*q.c+v*q.s,z=v*q.c-u*q.s
    if(q===wharf&&z>=slipEnd&&z< -3.32&&Math.abs(x-slipAxis(z))<=1.84){
      const h=z>=slipStart?grade(q,x):slipGrade(x,z)
      return Math.max(h,heightAt(...world(a,b)))
    }
    if(x< -q.west||x>q.east||Math.abs(z)>q.width/2+.13)continue
    return Math.max(grade(q,x),heightAt(...world(a,b)))
  }
  return bridgeLevel(chil,a,b)
}
