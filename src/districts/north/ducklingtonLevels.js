import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'
import {windrushLevel,dikeLevel} from '../../survey/windrush.js'

// SP3507, FB from the smithy into 246, passage from the Square
// east between 249 and 339, and the narrow neck above the tail pool.
// The plate shows the crossings. Timber decks and piers are inferred.
export const duckSpans=[
  [-15092,-1258,5,-13,1.75],
  [-14944,-1174,13,1,4.18],
  [-14850,-794,3,-11,3.27],
  // OS Oxfordshire XXXI.8/12. Crossing below The Crofts, Emma
  // Bridge (Oxfordshire Bridges Book, 1905, p.13 no.54), then the
  // F.B. across the dike at 320. The parapet and span types are inferred.
  [-15791,-2663,10,-5,5.38,dikeLevel,true],
  [-15525,-2133,10,-5,6.69,dikeLevel,true],
  // The path bends north at the final board of the Moors FB.
  // Stop the north handrail one stride short to clear the turn.
  [-15494,-2037,7.6,-3.8,1.66,dikeLevel,false,.84]
].map(([a,b,x,z,w,water=windrushLevel,stoneDeck=false,railCut=0])=>{
  const r=Math.hypot(x,z)
  const ground=k=>heightAt(...world(a+k*x,b+k*z))+.06
  return {a,b,c:x/r,s:z/r,r,w,ends:[ground(-1),ground(1)],level:water(b)+1.05,stoneDeck,railCut}
})
export function deckLevel({r,ends,level},x){
  return level+Math.max(0,(Math.abs(x)-r+4.6)/4.6)*(ends[Number(x>0)]-level)
}

// OS marks F.B. and Sl. at the head of the mill yard, beside 58.
// The bridge is aligned with the modelled eleven-metre reach. Timber
// trestles, lift screws and the planked approaches are interpretive.
const bridgeA=-14891.7,bridgeB=-845.5,bridgeTurn=-Math.atan(.24)
export const millSpan={bridgeA,bridgeB,bridgeTurn}
const c=Math.cos(bridgeTurn),s=Math.sin(bridgeTurn)
const water=windrushLevel(bridgeB)
export const millLevels={landing:[0,0],sill:water+1.21}
export function bridgeHeight(x){
  const {landing,sill}=millLevels
  return sill+Math.max(0,(Math.abs(x)-6.5)/4.4)*(landing[Number(x>0)]-sill)
}

export function duckMillDeck(a,b){
  if(b< -2670||b> -780||a< -15803||a> -14842)return null
  for(const p of duckSpans){
    const u=a-p.a,v=b-p.b,x=p.c*u+p.s*v
    if(Math.abs(x)<=p.r&&Math.abs(v*p.c-u*p.s)<p.w/2)return deckLevel(p,x)
  }
  const A=a-bridgeA,B=b-bridgeB
  if(Math.abs(A)>12||Math.abs(B)>4)return null
  const x=c*A+s*B,z=c*B-s*A
  if(Math.abs(x)>10.9||Math.abs(z)>.97)return null
  return Math.max(heightAt(...world(a,b)),bridgeHeight(x))
}
