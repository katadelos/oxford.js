import {rampFraction} from '../../survey/bridgeGrade.js'
import {camber} from './westCrossfall.js'

// OS city sheet. Along-street stations increase eastwards. Hythe's origin
// is on the island between the two crossings. Keep the level work over
// the girders, vaults and canal. The toes below are EA levels on the
// streets beyond the masonry. Intervening grades and easing inferred.
// Swan's western approach ends in the mill yard against the back stream.
export const millBridges=[
  ['hythe', -160,153.7,-.196,7.30,3.75,22,34,-4.21,51,-6.54,49,-5.36],
  ['paceys',-149,233,  -.049,7.25,5.60, 8,21,-5.33,28,-6.25,26,-5.74],
  ['quaking',-102.1,343.6,-.44,4.05,3,5.35,17,-5.72,24,-6.77,23,-6.29],
  ['swan',-71.6,415,.535,4.10,2.36,14,24,-5.6,32,-7.18,36,-6.97]
].map(([id,x,z,bearing,edge,kerb,flat,end,top,west,left,east,right])=>({
  id,x,z,bearing,c:Math.cos(bearing),t:Math.sin(bearing),edge,kerb,flat,end,top,west,left,east,right
}))

export const kerbRise=.10
// Two short vertical curves join a constant gradient. Continue the
// tangent through the last masonry joint onto the retained earth.
export function bridgeRoad({flat,top,west,left,east,right},u){
  const run=(u<0?west:east)-flat
  return top+((u<0?left:right)-top)*rampFraction((Math.abs(u)-flat)/run,3/run)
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
    if(v<=edge&&Math.abs(u)<=end)return bridgeRoad(bridge,u)+(v>=kerb?kerbRise:camber(kerb,v,end-Math.abs(u)))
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
