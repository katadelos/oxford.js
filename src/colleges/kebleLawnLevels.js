// OS north plate and Keble archive AD 62/3/27 (1880s). The crossing
// lies well to the south-west of centre. EA 1 m DTM gives 63.26 and
// 61.94 m for the walks and turf. Bank radii and riser count estimated.
const walk=-.74,turf=-2.06,bank=3.2,steps=8
const A=27,B=26.55,radius=8,cx=-37.65,cz=-29.4
const px=-11.68,pz=5.78,half=1.84
const yaw=.31,skew=.032,c=Math.cos(yaw),s=Math.sin(yaw)
const C=Math.cos(skew),S=Math.sin(skew)
const left=-70.2,right=-4.9,top=-65.98,bottom=5.2

function coordinates(a,b){
  const x=(a-367)*c-(b+455)*s,z=(a-367)*s+(b+455)*c
  const u=(x-cx)*C-(z-cz)*S,v=(x-cx)*S+(z-cz)*C
  const edge=Math.max(left-x,x-right,top-z,z-bottom)
  const depth=radius-Math.hypot(Math.max(0,Math.abs(u)-A+radius),Math.max(0,Math.abs(v)-B+radius))
  return {edge,depth,u,v}
}

export function kebleHeight(a,b,h){
  if(a<270||a>370||b< -525||b> -425)return h
  const {edge,depth,u,v}=coordinates(a,b)
  if(edge>0)return h
  if(depth<=0)return walk
  const path=Math.abs(u-px)<=half||Math.abs(v-pz)<=half
  if(depth>=bank)return turf
  const fraction=depth/bank
  return walk-(walk-turf)*(path?Math.floor(fraction*steps)/steps:fraction)
}

export {walk,turf,bank,steps,A,B,radius,cx,cz,px,pz,half,yaw,skew,left,right,top,bottom,coordinates}
