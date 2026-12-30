// Gate axis on the line of the royal door. Five segmental treads on
// Broad Street (Google yqqqGB3ohQJOOswgjjPjMA, Apr 2026). The transition
// to the court behind the open leaves is inferred. Distances in metres.
export const axis=[512,34.5],yaw=Math.PI+.246,going=.297,rise=.126
export const bow=(x,r)=>Math.sqrt(r*r-x*x)-3
export const treadRadius=i=>3.53+i*going
export const treadWidth=i=>1.338+i*.313
export const treadTop=i=>(5-i)*rise
export function gateRise(a,b){
  const u=a-axis[0],v=b-axis[1],c=Math.cos(yaw),s=Math.sin(yaw)
  const x=Math.abs(u*c-v*s),z=u*s+v*c
  if(z<-.31){
    if(x<=1.38&&z>-.31-4*going)return treadTop(Math.ceil((-z-.31)/going))
  }else for(let i=0;i<5;i++)if(x<=treadWidth(i)&&z<=bow(x,treadRadius(i)))return treadTop(i)
  return 0
}
