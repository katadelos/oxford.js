const top=2.9
const clamp=t=>Math.max(0,Math.min(1,t))

// The footbridge stairs turn along the platforms, facing opposite ways.
export function kidlingtonStationDeck(a,b){
  const z=b+8349,x=a+2678.5-z*.025
  if(Math.abs(x)>16||Math.abs(z)>98)return null
  if(Math.abs(z)<1.06&&Math.abs(x)<9.5)return top+4.65
  const k=Math.sign(x)
  if(Math.abs(Math.abs(x)-8.5)<1.05&&k*z>=1&&k*z<10)return top+4.65*(10-k*z)/9
  if(Math.abs(x)<3.59||Math.abs(x)>(k<0?12.6:9.75))return null
  const ramp=clamp(1+Math.min(z+39,83-z)/6)
  if(ramp)return top-1.21*(1-ramp)
  return null
}

export {clamp,top}
