import {evenlodeUpper,evenlodeLeat,evenlodeFordLoop} from './evenlodeUplandsNorth.js'
import {uplandPoint} from './evenlodeUplands.js'

// NLS County Series SP37–39 15–17. EA 4 m grid lows either side of
// the GWR bank, Ashford (13.19 above datum), ford (12.31) and Lower
// Riding (11.81). Interpolate through the bends. Weir drop inferred.
const clamp=t=>Math.min(1,Math.max(0,t))
const upper=(b,a)=>13.77+1.89*clamp((-12464-a)/1536)
const meadows=(b,a)=>13.17+.6*clamp((-b-9210)/290)-.45*clamp((a+12416)/624)
const ford=(b,a)=>12.72-.91*clamp((a+11792)/414)
const lower=(b,a)=>11.81-.39*clamp((a+11378)/278)
const ashford=[1584,460]
export const uplandWaters=[
  [evenlodeUpper,10,upper],
  [[[1536,0],[1541,20],[1536,38],[1549,73],[1548,115],[1526,134],[1503,143],[1496,165],
    [1512,220],[1498,245],[1501,285],[1494,310],[1526,342],[1579,406],ashford,
    [1638,500],[1702,502],[1765,534],[1826,549],[1831,575],[1920,582],[1977,575],
    [2055,546],[2119,493],[2169,429],[2187,389],[2186,350],[2214,287],[2206,217],
    [2219,141],[2194,38],[2208,0]].map(uplandPoint),9.6,meadows],
  [[...evenlodeLeat,...[[1435,60],[1463,141],[1462,234],[1468,294],[1500,334],[1543,405],ashford].map(uplandPoint)],7,
    (b,a)=>13.17+1.02*clamp((-b-9040)/150)],
  [evenlodeFordLoop,10,ford],
  [[[2622,0],[2641,49],[2746,102],[2836,147],[2891,260],[2887,365],[2878,453],[2900,465]].map(uplandPoint),10,lower]
]

// OS Ashford Bridge and the footbridge beside Stonesfield Ford.
// Span heights and widths estimated. Landings meet the graded terrain.
export const uplandSpans=[
  [-12431,-9023.2,-12405.5,-9057,5.4,14.53,14.14,13.63],
  [-11675,-9968,-11683,-9925,2.15,13.09,12.62,12.31]
].map(([a,b,A,B,w,level,start,end])=>{
  const length=Math.hypot(A-a,B-b)
  return {a,b,A,B,w,level,start,end,length,c:(A-a)/length,s:(B-b)/length}
})
export function spanHeight(p,x){
  const t=clamp(Math.min(x,p.length-x)/9)
  return p.level*t+(x<p.length/2?p.start:p.end)*(1-t)
}
export function uplandDeck(a,b){
  for(const p of uplandSpans){
    const u=a-p.a,v=b-p.b,x=u*p.c+v*p.s
    if(x>=0&&x<=p.length&&Math.abs(v*p.c-u*p.s)<p.w/2)return spanHeight(p,x)
  }
  return null
}
