// The skew plots follow POX0081074. Floors are inferred just
// above the local setts. Use the same sleeves through the doorways
// as the room, keeping the open arch between the two stable wings.
function rectangle([a,b],[A,B],depth){
  const w=Math.hypot(A-a,B-b),x=(B-b)*depth/w,z=(a-A)*depth/w
  return [[a,b],[A,B],[A+x,B+z],[a+x,b+z]]
}
export const yardPlans={
  offices:[[-157.14,364.9],[-168.8,366.16],[-168.33,376.6],[-157.82,375.74]],
  stores:[[-168.8,366.16],[-183,365.71],[-181.75,377.16],[-168.33,376.6]],
  smithy:[[-199.43,415.91],[-217.86,417.84],[-217.86,427.42],[-199.43,427.42]],
  maltings:[[-138.475,411.27],[-175.84,411.27],[-175.84,427.42],[-132.92,427.42]],
  wheel:[[-134.13,391.85],[-145.04,392.18],[-132.92,427.42],[-124.31,427.42]],
  boiler:rectangle([-175.84,411.27],[-194.57,411.27],16.15),
  east:rectangle([-167.12,328.803],[-165.299,349.72],4.263),
  west:rectangle([-174.62,348.346],[-176.331,326.346],4.454),
  loft:rectangle([-176.331,326.346],[-166.912,327.071],4.143)
}
export const yardLevel={offices:-6.926,stores:-6.96,smithy:-6.936,maltings:-7.005,
  wheel:-7.13,boiler:-6.933,east:-6.92,west:-6.979,loft:-6.968}
export const stableGate={a:[-174.5,357.6],b:[-158.6,357],depth:6.981,width:4.826}
const {a,b,depth,width}=stableGate
const w=Math.hypot(b[0]-a[0],b[1]-a[1]),end=x=>a.map((v,i)=>v+(b[i]-v)*x/w)
yardPlans.tack=rectangle(a,end((w-width)/2),depth)
yardPlans.feed=rectangle(end((w+width)/2),b,depth)
yardLevel.tack=-6.905
yardLevel.feed=-6.848

const rooms=Object.entries(yardPlans).map(([key,plan])=>{
  const edges=plan.map(([x,z],i)=>{
    const [u,v]=plan[(i+1)%4],d=Math.hypot(u-x,v-z)
    return {x,z,c:(u-x)/d,t:(v-z)/d}
  })
  return {edges,level:yardLevel[key]}
})
export function lionYardFloor(a,b){
  next:for(const {edges,level} of rooms){
    for(const {x,z,c,t} of edges)if((b-z)*c-(a-x)*t>.018)continue next
    return level
  }
}
