export const parksDecks=[]
export const profile=({y,Y,rise,d},u)=>y+(Y-y)*u/d+4*rise*u*(d-u)/(d*d)

export function parksBridgeHeight(a,b){
  for(const bridge of parksDecks){
    const {x,z,d,w,c,t}=bridge
    const u=c*(a-x)+t*(b-z)
    if(u>=0&&u<=d&&Math.abs(c*(b-z)-t*(a-x))<=w/2)return profile(bridge,u)
  }
  return null
}
