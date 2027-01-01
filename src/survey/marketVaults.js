// The last apportioned frontage of 369,324 → 392,317. Take the east
// party line from 133's return, normal to the next run of the High.
const fraction=5.89/(4+4.9+5.9+6.07+5.89),span=Math.hypot(23,7)
export const origin=[392-11.5*fraction,317+3.5*fraction],rise=.16
export const half=span*fraction/2,depth=16,entry=1.49,doorWidth=1.24
export const skew=(30*7-5*23)/(30*23+5*7),eastWall=d=>-half+skew*d
const c=-23/span,t=7/span
const point=(x,z)=>[origin[0]+c*x-t*z,origin[1]+t*x+c*z]
export const bounds=[386.93,317,394.66,333.85]

export function inside(east,south){
  const u=east-origin[0],v=south-origin[1],x=u*c+v*t,z=v*c-u*t
  if(z>0)return z<=.38&&Math.abs(x-entry)<=.806
  return z>=-depth&&x>=eastWall(-z)&&x<=half
}
const view=(name,x,z,heading,pitch)=>[name,...point(x,z),heading,1.65,pitch,3]
export const views=[
  view('Market Vaults Hotel, bar',-.98,-3.47,209,-10),
  view('Market Vaults Hotel, fireside',-.37,-8.22,192,-12),
  view('Market Vaults Hotel, window table',.23,-3.48,32,-11)
]
