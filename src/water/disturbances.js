import {angle,world} from '../survey/southRoads.js'
import {millRace} from '../survey/witneyMill.js'
import {ducklingtonCentre,ducklingtonDucks} from './valley.js'

// Keep both renderers on the model's waterline. A frame holds a world
// position in XZ and the forward unit vector of the bird or the race.
export function waterConstants(wgsl=false){
  const vector=wgsl?'vec4f':'vec4'
  const frame=(a,b,yaw)=>vector+'('+[...world(a,b),Math.cos(yaw),Math.sin(yaw)]+')'
  const [x,z]=ducklingtonCentre
  const ducks=ducklingtonDucks.map(([u,v,h])=>frame(x+u,z+v,angle-h))
  const {a,b,yaw,radius,dip,width,radians}=millRace
  const reach=Math.sqrt(dip*(2*radius-dip))
  const wheel=frame(a,b,angle+yaw)
  const contact=vector+'('+[reach,width/2,radians*radius,dip]+')'
  const n=ducks.length
  return wgsl?`
    const wheelFrame=${wheel};
    const paddle=${contact};
    const flockSize=${n};
    const flock=array<vec4f,${n}>(${ducks});
  `:`
    const vec4 wheelFrame=${wheel};
    const vec4 paddle=${contact};
    const vec4 flock[${n}]=vec4[${n}](${ducks});
  `
}
