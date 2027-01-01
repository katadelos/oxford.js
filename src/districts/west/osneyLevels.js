import {rampFraction} from '../../survey/bridgeGrade.js'
import {camber} from './westCrossfall.js'
import {osneyPool,bayHead,bayTail} from '../../water/thamesLevels.js'

// The causeway crossed the mill leat, a flood relief opening and
// Bulstake Stream. The number of small arches at Seven Arches and the
// parapet limits follow the OS. Other spans and masonry profiles inferred.
// See Oxford Urban Archaeological Resource Assessment, Post-medieval p 29.
// Botley, OS plot 92. The flagged returns continue beyond the masonry
// by a terrain cell. Keep the sloping bank out from under the side eyes.
export const returnRun=4.4
export const seacourt=[-1943,204,.112,36,2,-5.14,3.64]
// The same kerb section continues along all three masonry crossings.
export const causewayWalk={kerb:4.85,edge:6.24,rise:.098}
export const osneySection={kerb:3.865,edge:5.325,rise:.12}
// The north kerb returns 6.35 m from midspan at Botley Road. At
// West Street the two walks meet the splay at the end of the planks.
export const bridgeStreetWalk={kerb:1.81,edge:2.85,rise:.098,north:6.35}
function roadLevel(u,v,y,from,to,{kerb,rise}){
  return y+(v>=kerb?rise:camber(kerb,v,Math.min(u-from,to-u)))
}
export const crossings=[
  [-1624,234,.103,44,7,-5.21,2.04],
  // EA 1 m DTM at Bulstake gives a bed near -8.95.
  [-1293.4,272.5,.101,27,3,-5.37,3.54]
]
// Binsey Lane by the laundry. OS BM 189.4 ft. Infer a simple
// timber-railed deck between masonry abutments on the narrow crossing.
export const binsey=[-1183,101,Math.atan2(12.6,7.3),29.12,1,189.4*.3048-64,2.55,2.58]
export const decks=[seacourt,...crossings,binsey]
function botleyDeck(a,b){
  for(const span of decks){
    const [x,z,t,w,,level,,halfWidth=causewayWalk.edge]=span
    const u=a-x,v=b-z,c=Math.cos(t),s=Math.sin(t)
    const across=Math.abs(v*c-u*s)
    const along=u*c+v*s,end=w/2+(span===binsey?0:returnRun)
    if(Math.abs(along)<=end&&across<=halfWidth)
      return span===binsey?level:roadLevel(along,across,level,-end,end,causewayWalk)
  }
  return null
}

// Crossing positions follow the 25-inch plate. Light timber spans are
// inferred, as are the walkways alongside the sluice gates.
export const lockX=-641.9,lockZ=636.1,lockYaw=.622,coping=-7.23
export const millSpans=[
  [-629.2,596.6,.35,14.9,2.34,-7.03],
  [-607.4,637.3,.632,14.41,2.03,-7.32],
  [-680.1,604.55,-1.002,14.6,2.28,-7.16],
  [-710.4,597.8,.043,11.82,1.86,-7.11],
  [-637,675,1.01,20.51,2.15,-7.63]
]
function millDeck(a,b){
  if(a< -718||a> -596||b<586||b>686)return null
  // Walk on the coping along both sides of the chamber.
  const dx=a-lockX,dz=b-lockZ,c=Math.cos(lockYaw),s=Math.sin(lockYaw)
  const across=Math.abs(dx*c-dz*s)
  if(across>=2.56&&across<=4.12&&Math.abs(dx*s+dz*c)<=17.96)return coping
  for(const [x,z,t,w,d,y] of millSpans){
    const c=Math.cos(t),s=Math.sin(t),u=a-x,v=b-z
    if(Math.abs(u*c-v*s)<w/2&&Math.abs(u*s+v*c)<d/2)return y
  }
  return null
}

export const bayFoot=190.2*.3048-64
export const upper=bayHead+.53,lower=bayTail+.59
export const clamp=x=>Math.min(1,Math.max(0,x))
function bayDeck(x,z){
  if(x< -860||x> -645||z< -84||z> -39)return null
  if(z>=-78.05&&z<=-58.34&&Math.abs(x+649-(z+78)*1.6/19.6)<1.08)
    return bayFoot-.22*clamp((z+63)/4.6)
  if(Math.abs(x+752)<.94&&z>=-67&&z<=-43.5)return upper+.09
  if(x>=-754&&x<=-714&&Math.abs(z+65.64-(x+752)*.27)<1.07)return upper
  if(x>=-855.05&&x<=-777.95&&Math.abs(z+47.2+(x+855)*.25)<.96)return lower
  if(x>=-705&&x<=-697&&Math.abs(z+76)<1.22)return upper
  if(x>=-680&&x<=-668&&Math.abs(z+82)<1.22)return upper
  return null
}

// Follow the centre of the timber span before turning into Swan Street.
// OS 25-inch FB. Width and bearing inferred between the two banks.
export const schoolDeck=-7.15,schoolAngle=.052
const landing=k=>[-886+k*9.5*Math.cos(schoolAngle),465-k*9.5*Math.sin(schoolAngle)]
export const schoolEast=landing(1),schoolWest=landing(-1)

// Give the carriageway, stone footways and handrails one level over the river.
// 1929 Thames Survey (transcribed at thames.me.uk/s01770.htm)
// gives 8 ft 9 in headway before the 1932 pipeline. Use as a proxy
// for 1909 at the EA 56.14 m pool. Allow for the deck and rib flange.
export const deckLevel=osneyPool+8.75*.3048+.516,turn=.079,cos=Math.cos(turn),sin=Math.sin(turn)
// The North Street kerb runs 2.6 m north of the road axis. Land on
// the pavement above the bank, with room to turn behind the last post.
export const footYaw=-1.34,footDrop=2.47,footLength=14.45
export function footLevel(u){return deckLevel+osneySection.rise-footDrop*rampFraction(u/footLength,.07)}
// Short spans over the backwater at Bridge Street and Swan Street.
// Deck heights and simple timber parapets are inferred from the approaches.
export const spans=[[-773,289,Math.PI/2,16,6.3,-6.85],[-886,465,schoolAngle,19,2.36,schoolDeck]]
export function osneyDeck(a,b){
  const deck=botleyDeck(a,b)??millDeck(a,b)??bayDeck(a,b)
  if(deck!=null)return deck
  for(const [x,z,t,length,width,h] of spans){
    const u=a-x,v=b-z,c=Math.cos(t),s=Math.sin(t)
    const along=u*c-v*s,across=Math.abs(u*s+v*c)
    if(Math.abs(along)<=length/2&&across<=width/2)
      return x===-773&&along<=bridgeStreetWalk.north?
        roadLevel(along,across,h,-length/2,bridgeStreetWalk.north,bridgeStreetWalk):h
  }
  const x=a+688,z=b-270
  const along=(a+713)*Math.cos(footYaw)-(b-277.3)*Math.sin(footYaw)
  const cross=(a+713)*Math.sin(footYaw)+(b-277.3)*Math.cos(footYaw)
  if(along>=0&&along<=footLength&&Math.abs(cross)<=.88)return footLevel(along)
  const u=x*cos-z*sin
  if(u< -29||u>17)return null
  const v=Math.abs(x*sin+z*cos)
  return v<=osneySection.edge?roadLevel(u,v,deckLevel,-29,17,osneySection):null
}
