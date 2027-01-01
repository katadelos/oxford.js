// Grandpont 25-inch inset. The two wharves meet the raised road at
// different stations. Keep the backwater open below the southern range.
export const deckLevel=54.86+3.65-64
export const axis=b=>432+.086*(b-900)
// Continue the metalling beyond the last girder to the raised bank.
// The two end joints are square to the deck rather than due east.
export const deckStart=920,deckEnd=1000
const roadTop=.037
// OS Grandpont inset, dashed kerbs between the two parapets. The
// carriageway pulls in at Harris's, then opens out beyond the girder.
export const kerbLine=3.46,walkWidth=5.77-kerbLine
export const roadScale=Math.hypot(1,.086)
const edge=kerbLine+walkWidth
export const rampEdge=edge*roadScale
// POX0106373. Keep the two running tracks level across the pitching.
// Dimensions of the fall to the channel and the flag bed are inferred.
export const roadBed=z=>roadTop-.015*Math.max(0,Math.min(kerbLine,Math.abs(z))-2.4)
export const flagLevel=z=>roadBed(kerbLine)+.09+.012*(z-kerbLine)
export function onRoad(a,b){
  const station=b+.086*(a-axis(b))/(1+.086**2)
  return station>=deckStart&&station<=deckEnd&&Math.abs(a-axis(b))<=rampEdge
}
export const islandBanks=[
  [[354,971],[376,969.1],[406,966.5],[axis(965)-10.8,965],[axis(985)-10.8,985],[405,984],[378,983],[366,980],[359,977],[354,974]],
  [[axis(969)+10.8,969],[455,969],[472,972],[480,980],[478,988],[axis(987.5)+10.8,987.5]]
]

export const ramps=[[-1,965,985],[1,969,987.5]]

export function islandFloor(a,b){
  if(b<964||b>988||a<354||a>480)return null
  const side=a<438?0:1
  const [sign,start,end]=ramps[side],offset=sign*(a-axis(b))
  if(b>=start&&b<=end&&offset>=rampEdge&&offset<=10.8){
    const t=(offset-rampEdge)/(10.8-rampEdge)
    return deckLevel+flagLevel(edge)*(1-t)-1.51*t
  }
  const bank=islandBanks[side]
  let inside=false
  for(let i=0,j=bank.length-1;i<bank.length;j=i++){
    const [x,z]=bank[i],[X,Z]=bank[j]
    if((z>b)!==(Z>b)&&a<x+(X-x)*(b-z)/(Z-z))inside=!inside
  }
  return inside?deckLevel-1.51:null
}

export function follyFloor(a,b){
  if(onRoad(a,b))return deckLevel+roadBed((a-axis(b))/roadScale)
  if(b<962||b>988||a<354||a>480)return null
  if(a>=444&&a<=455&&b>=962.8&&b<=965.25)return deckLevel-3.148
  if(a>=449.26&&a<=451.74&&b>965.25&&b<969)return deckLevel-2.995+.166*Math.floor((b-965.25)/.38)
  return islandFloor(a,b)
}
