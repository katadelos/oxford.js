import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'
// NHLE 1047307, four timber spans. The east end of the terrace leads
// across to the narrow spit. The camber and lattice pattern are inferred.
const north=[-2544,-2757],south=[-2547,-2726]
const dx=south[0]-north[0],dz=south[1]-north[1],length=Math.hypot(dx,dz)
function deckLevel(t){
  const a=heightAt(...world(...north)),b=heightAt(...world(...south))
  return a+(b-a)*t+.058+1.25*t*(1-t)
}
export function troutDeck(x,z){
  const a=x-north[0],b=z-north[1]
  if(Math.abs(a)>Math.abs(dx)+1||Math.abs(b)>Math.abs(dz)+1||Math.abs(a*dz-b*dx)>.88*length)return null
  const t=(a*dx+b*dz)/(length*length)
  return t<0||t>1?null:Math.max(deckLevel(t),heightAt(...world(x,z)))
}

export {north,south,deckLevel}
