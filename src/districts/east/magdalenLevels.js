export const cherwellDecks=[]
export const profile=(u,d,y,Y,rise)=>y+(Y-y)*u/d+4*rise*u*(d-u)/(d*d)
export function cherwellDeck(a,b){
  if(a<1170||a>1660||b< -168||b>421)return null
  for(const {x,z,d,c,t,w,y,Y,rise} of cherwellDecks){
    const u=(a-x)*c+(b-z)*t
    if(u>=0&&u<=d&&Math.abs((b-z)*c-(a-x)*t)<w/2)return profile(u,d,y,Y,rise)
  }
  return null
}
