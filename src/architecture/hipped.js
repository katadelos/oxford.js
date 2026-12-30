import {streetRange} from './stoneRange.js'
import {trim} from './range.js'
import {roofPlanes} from './roofs/roofPlanes.js'

// Centred at eaves level in plan. Ridge parallel to local X, or a
// single apex for towers and narrow hoods. Wind all slopes skyward.
export function hip(f,w,d,h,r,colour){
  const a=w/2+.11,b=d/2+.11
  roofPlanes(f,{wings:[{width:2*a,depth:2*b,y:h,rise:r,hip:Math.min(a,b)}],
    colour,thickness:Math.min(.096,r*.18)})
}

// A corniced hip exposes four returns. The plainer boarded hip can
// share a party wall and uses the exposed ends supplied by the site.
export function rangeRoof(rise,cover,hipped,cornice=trim){
  return hipped?{kind:'hipped',rise,cover,cornice}:{kind:'pitched',rise,cover}
}

export function hippedRange(site,s){
  const roof={...site.roof,kind:'hipped',cornice:site.cornice??trim}
  return streetRange({...site,roof},s)
}
