export const cherwellDecks=[]
// Keep the surveyed landing levels and midspan rise. Ease the join
// with the path by carrying half the parabolic gradient at each end.
export function profile(u,d,y,Y,rise){
  const t=u/d,h=4*t*(1-t)
  return y+t*(Y-y)+rise*h*(1+h)/2
}
export function cherwellDeck(a,b){
  if(a<1170||a>1660||b< -168||b>421)return null
  for(const {x,z,d,c,t,w,y,Y,rise} of cherwellDecks){
    const u=(a-x)*c+(b-z)*t
    if(u>=0&&u<=d&&Math.abs((b-z)*c-(a-x)*t)<w/2)return profile(u,d,y,Y,rise)
  }
  return null
}
