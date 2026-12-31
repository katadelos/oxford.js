import {capePump as cape} from '../../survey/cape.js'
// Keeper coordinates, facing +Z. Lamb & Flag, Eagle & Child, Roebuck, Cape.
// The swan neck stays fixed while the upright travels back to the keeper.
export const beerPivots=[[-.145,1.396,.49],[-.145,1.206,.49],[-.145,1.353,.49],
  [-cape.hand,cape.pivot,cape.stand-cape.axis]]
export const gripHeight=[.18,.276,.191,cape.grip]
export const nozzles=[[-.145,1.1195,.253],[-.145,.986,.256],[-.145,1.186,.282],
  [-cape.hand,cape.lip,cape.stand-cape.jet]]
const strokes=[.22,.478]
function ease(t,start,duration){
  const u=Math.max(0,Math.min(1,(t-start)/duration))
  return u*u*(3-2*u)
}

function travel(t){
  let pull=0
  for(const start of strokes)
    pull+=ease(t,start,.198)-ease(t,start+.198,.06)
  return pull
}

export function pullAngle(index,t){
  // Interpolate on the same stations as the baked wrists and native
  // lever, especially through the quick return between pulls.
  const u=32*t,j=Math.floor(u),r=u-j
  const stop=index===3?.76:.84
  return stop*((1-r)*travel(j/32)+r*travel((j+1)/32))
}

// Half a pint per pull. The beer trails the lever by about 65 ms.
// Keep the free jet attached to the lip of the spout as it runs out.
export function drawPint(t){
  let fill=0,flow=0
  for(const start of strokes){
    const jet=start+.013
    fill+=.5*ease(t,jet+.012,.199)
    flow+=ease(t,jet,.045)-ease(t,jet+.154,.045)
  }
  return {fill,flow}
}
