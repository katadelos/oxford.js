// OS city sheet. Along-street stations increase eastwards. Hythe's origin
// is on the island between the two crossings. Its approaches match the
// existing canal deck. The others rise above the graded riverbed, with
// inferred crowns and the EA road samples at the two feet of each ramp.
export const millBridges=[
  ['hythe', -160,153.7,-.196,7.30,3.75,22,34,-4.21,-6.392,-5.375],
  ['paceys',-149,233,  -.049,7.25,5.60, 8,21,-5.33,-6.425,-5.873],
  ['quaking',-102.1,343.6,-.44,4.05,3,5.35,17,-5.72,-6.894,-6.675],
  ['swan',-71.6,415,.535,4.10,2.36,14,24,-5.6,-7.181,-7.051]
].map(([id,x,z,bearing,edge,kerb,flat,end,top,left,right])=>({
  id,x,z,bearing,c:Math.cos(bearing),t:Math.sin(bearing),edge,kerb,flat,end,top,left,right
}))

export const kerbRise=.10
export function bridgeRoad({flat,end,top,left,right},u){
  return top+((u<0?left:right)-top)*Math.max(0,Math.abs(u)-flat)/(end-flat)
}

export function castleMillLanding(index,u){
  const bridge=millBridges[index]
  return Math.abs(u)<=bridge.end?bridgeRoad(bridge,u)+kerbRise:null
}

export function castleMillDeck(a,b){
  if(a< -196||a> -47||b<139||b>432)return null
  for(const bridge of millBridges){
    const {x,z,c,t,edge,kerb,end}=bridge
    if(Math.abs(b-z)>18)continue
    const u=(a-x)*c+(b-z)*t,v=Math.abs((b-z)*c-(a-x)*t)
    if(v<=edge&&Math.abs(u)<=end)return bridgeRoad(bridge,u)+(v>=kerb?kerbRise:0)
  }
  return null
}

// Signed station of the bridge's meeting with the mitred retaining face.
// Share it between the ends of the rail and the adjoining pavement.
export function bankStation({x,z,c,t},bank,v){
  const distance=([a,b])=>(b-z)*c-(a-x)*t-v
  const i=bank.findIndex(p=>distance(p)>=0)
  const a=bank[i-1],b=bank[i],k=distance(a)/(distance(a)-distance(b))
  return (a[0]-x+k*(b[0]-a[0]))*c+(a[1]-z+k*(b[1]-a[1]))*t
}
