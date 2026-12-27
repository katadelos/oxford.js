import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'
import {burfordLevel} from '../../survey/burfordRiver.js'

// OS SP2711, SP2811, SP2911, SP3010. The street and the player
// follow the same arch crown and short approach ramps. Except for
// Asthall, the masonry openings, parapets and timber rails are inferred.
export const spans=[
  // Easting, southing, road tangent, approach length either side,
  // overall width, height above water, arch centres and radii.
  [-23751,-5307,1,.926,15.7,4.49,1.73,[[-3,2.5],[3,2.5]]],
  [-23560,-5426,1,.1,11.8,1.73,1.18],
  [-23014,-5401,1,.95,15,1.82,1.29],
  // Taunt POX0137285, POX0090309 (1897). Braced timber rails,
  // the shorter span crossed on a skew beside the mill.
  [-22796,-5305,.31,-1,15.8,5.03,1.63],
  [-22786,-5354,.207,-1,11.8,4.65,1.37],
  // The south bank stands over 3 m above the water. Run the
  // plank approach out to the toe of its path on the higher bank.
  [-22306,-4963,.57,-1,16,1.71,2.55],
  // NHLE 1053513, three round arches with a separate southern eye.
  // POX0061763 (1922–36), unequal clear spans. Keep the two
  // cutwaters on their axes and open out the middle eye.
  [-22022,-4989,0,-1,21,5.35,2.39,[[-8.25,2.14],[.04,1.58],[4.98,2.04],[9.92,1.55]]],
  [-21098,-4134,.49,-1,15,4.53,1.97,[[-3,2.5],[3,2.5]]]
].map(([a,b,u,v,r,w,h,arches])=>{
  const len=Math.hypot(u,v),c=u/len,s=v/len
  const crown=burfordLevel(b,a)+h
  const flat=r*(arches?.62:.59)
  function deck(x){
    const t=Math.max(0,(Math.abs(x)-flat)/(r-flat))
    if(!t)return crown
    const end=r*Math.sign(x)
    return crown+t*(heightAt(...world(a+c*end,b+s*end))+.058-crown)
  }
  return {a,b,c,s,w,r,flat,deck,arches}
})
export function windrushCrossing(a,b){
  if(a< -23770||a> -21080||b< -5440||b> -4109)return null
  for(const p of spans){
    const u=a-p.a,v=b-p.b,x=p.c*u+p.s*v
    if(Math.abs(x)<=p.r&&Math.abs(p.c*v-p.s*u)<=p.w/2)return p.deck(x)
  }
  return null
}
