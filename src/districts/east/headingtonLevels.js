import {cutting} from '../../survey/headingtonSurvey.js'

export const clamp=t=>Math.max(0,Math.min(1,t))
export const profile=cutting.slice(1).map(([A,B,H,K],i)=>{
  const [a,b,h,k]=cutting[i],w=Math.hypot(A-a,B-b)
  return {a,b,h,k,w,c:(A-a)/w,t:(b-B)/w,rise:H-h,walk:K-k}
})
export function section(x,z){
  let best=Infinity,point
  for(const {a,b,h,k,w,c,t,rise,walk} of profile){
    const u=(x-a)*c-(z-b)*t,v=(x-a)*t+(z-b)*c,f=clamp(u/w)
    const d=(u-w*f)**2+v*v
    if(d<best){
      best=d
      point=[v,h+rise*f,k+walk*f]
    }
  }
  return point
}
export function headingtonDeck(a,b){
  if(a<2084||a>2381||b< -60||b>123)return null
  const [v,,k]=section(a,b)
  return v< -7&&v> -12?k+.055:null
}
