// The footbridges onto the meadow are marked on the 1898 revision. Their
// construction is interpretive. Both planks and walking use the same profile.
function crossing(x,z,X,Z,w){
  const length=Math.hypot(X-x,Z-z)
  return {x,z,X,Z,w,length,c:(X-x)/length,t:(Z-z)/length}
}
export const plainCrossings=[crossing(1151.381,501.518,1177.7,506.23,2.102),crossing(1085.1,705,1119.3,728.6,1.714)]
export function profile(b,t){
  return b.left+(b.right-b.left)*t+b.camber*4*t*(1-t)
}
export function plainWestDeck(x,z){
  if(x>1179||x<1083||z<499||z>731)return null
  for(const b of plainCrossings){
    const along=(x-b.x)*b.c+(z-b.z)*b.t
    if(along<0||along>b.length||Math.abs((z-b.z)*b.c-(x-b.x)*b.t)>b.w*.515)continue
    return profile(b,along/b.length)
  }
  return null
}
