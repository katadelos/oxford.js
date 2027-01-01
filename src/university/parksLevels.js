import {pleasureWalk} from '../survey/parksSurvey.js'

// South Parks and Mesopotamia footbridges and the weir. The timber superstructure
// of the weir is conjectural. Deck levels are in the terrain datum.
export const crossings=[
  [1128,-243.35,1156,-250.3,2.62,.54], // Napper’s Bridge, Manor Road
  [1262,-498,1272.97,-468.75,1.86,.53],
  // Timber crossings on the Mesopotamia path, and the narrow
  // footbridge beside the Oxford Road brook, OS 25-inch SP 52 06/07.
  // Mill Walk. The 25-inch path changes bearing above the channel.
  // Carry the last boards back to the bank. Level at the knee inferred.
  [1485,-384.375,1500,-377.5,2.32,.086,undefined,-8.18],
  [1500,-377.5,1539,-346,2.32,.58,-8.18],
  // SP525068, second Foot Bridge, across the eastern channel to
  // Trinity's rail gap. Infer the span from the two dry landings.
  [1553.28,-333.4,1577,-351.95,1.82,.46],
  [1656,-165.8,1686,-166.4,2.37,.52],
  [1772,-1365,1772,-1390,2.12,.31],
  [1786,-1368,1776,-1390.5,6.22,.14],
  [1020,-580,1037,-585.18,2.42,.46,-7.04,-7.62],
  [1123,-579.95,1141,-579.3,2.36,.48,-7.94,-8.02],
  ...pleasureWalk.slice(1).map(([X,Z,Y],i)=>{
    const [x,z,y]=pleasureWalk[i]
    return [x,z,X,Z,1.77,i===5?.13:.026,y,Y]
  })
]

export const parksDecks=[]
// At the change of bearing on Mill Walk each board ends on the same
// fraction of the two stringers. Invert that cut for feet at either edge.
export function station({d,entry,exit},fraction,v){
  return fraction*d+v*((1-fraction)*entry-fraction*exit)
}
export function profile({y,Y,rise,d,w,entry,exit},u,v=0){
  const t=u/d,h=4*t*(1-t)
  // Ease both gradients to a level bearing over the shared trestle.
  if(entry||exit)return y+(Y-y)*t*t*(3-2*t)+rise*h*h
  const crown=w>5?.032*(1-(2*v/w)**2)*Math.min(1,u/3,(d-u)/3):0
  return y+(Y-y)*t+rise*h*(1+h)/2+crown
}

export function parksBridgeHeight(a,b){
  for(const bridge of parksDecks){
    const {x,z,d,w,c,t,entry,exit}=bridge
    const v=c*(b-z)-t*(a-x)
    if(Math.abs(v)>w/2)continue
    const u=c*(a-x)+t*(b-z)-entry*v,L=d-(entry+exit)*v
    if(u>=-1e-6&&u<=L+1e-6)return profile(bridge,d*u/L,v)
  }
  return null
}
