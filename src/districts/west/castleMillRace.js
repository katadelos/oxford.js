import {east,west,water} from './castleMillPlan.js'
import {streamLine} from '../../survey/castleSurvey.js'
import {lower} from '../../survey/canalSurvey.js'

// POX0582104, 1876. Cross-race bearing checked at Quaking, St George's
// and Swan. Mill yard (0,0) lies directly over the principal outfall.
// The town plan masks parts of both channels. Interpolate under the mill
// from the two visible mouths in POX0089619 and POX0102483.
export const bearing=-.443
export function millPoint(x,z){
  const c=Math.cos(bearing),s=Math.sin(bearing)
  return [-85.05+x*c-z*s,378.85+x*s+z*c]
}

// Additional wetted width outside the continuous Castle Mill Stream.
// The western seam shares the water ribbon's actual mitred stations.
// At the fork the bed level under the building is conjectural.
const [A,B,C,D]=east.slice(17,21)
export const eastRace=[A,millPoint(10.7,-14),millPoint(10.3,-7),millPoint(10,0),
  millPoint(10.35,10),millPoint(10.4,14),millPoint(7.7,18),D]
function seam(z){
  const [[a,b],[u,v]]=z<B[1]?[A,B]:z<C[1]?[B,C]:[C,D]
  return [a+(z-b)*(u-a)/(v-b),z]
}
export const race=eastRace.map(([x,z])=>[...seam(z),x,z,water])
for(const p of [B,C]){
  const i=race.findIndex(r=>r[1]>p[1])
  const [,,a,b]=race[i-1],[,,u,v]=race[i]
  race.splice(i,0,[...p,a+(p[1]-b)*(u-a)/(v-b),p[1],water])
}

// Each of the valley ribbons has a square end normal to its own
// centreline. Fill only the open fan at each change of bearing.
function cheek([x,z],[u,v],width){
  const k=width/(2*Math.hypot(u-x,v-z))
  return [x+k*(v-z),z-k*(u-x)]
}
const outlet=streamLine.at(-1)
export const mouths=[
  [lower[0],west[0],cheek(lower[0],lower[1],17)],
  [outlet,east.at(-1),cheek(outlet,[-76,520],15)],
  // Back stream in lion.js ends square at (-77,485), heading ESE.
  [[-76.18,482.72],[-78.07,487.2],[-75.97,488.04]]
]
