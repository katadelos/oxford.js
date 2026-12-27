import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'
const a=-7109,b=-9916,angle=1.004,c=Math.cos(angle),s=Math.sin(angle)

// OS 25 inch SP 439 164, Vanbrugh's Grand Bridge (NHLE 1052917).
// EA 1 m DSM along its axis, from the park down to the palace side.
// The DTM drops to lake level through the centre of the crossing.
const levels=[[-60,22.93],[-45,23.14],[-25,23.78],[-6,24.52],[0,24.46],
  [16,23.92],[37,23.36],[49,23.21],[60,23.16]]
function surface(x){
  for(let i=1;i<levels.length;i++){
    const [u,h]=levels[i-1],[v,H]=levels[i]
    if(x<=v)return h+(x-u)*(H-h)/(v-u)
  }
  return levels.at(-1)[1]
}
export function blenheimDeck(A,B){
  const x=c*(A-a)+s*(B-b),z=c*(B-b)-s*(A-a)
  if(Math.abs(x)>60||Math.abs(z)>5.86)return null
  return Math.max(surface(x),heightAt(...world(A,B)))
}

export {a,b,angle,surface}
