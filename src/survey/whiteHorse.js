// Broad Street, no. 52. The two adjoining fronts turn independently.
// x follows the signboard towards Blackwell's, d goes into the house.
export const west=[465.16,31.82],books=[469.35,30.96],depth=9
export const origin=[(west[0]+books[0])/2,(west[1]+books[1])/2],rise=.15
export const door=-1.25,step=.32
const dx=books[0]-west[0],dy=books[1]-west[1],span=Math.hypot(dx,dy)
const c=dx/span,s=dy/span
export const bounds=[west[0]+s*depth,books[1]-c*depth,books[0],west[1]+step]
export function inside(east,south){
  const a=east-origin[0],b=south-origin[1],x=a*c+b*s,d=a*s-b*c
  return d<depth&&Math.abs(x)<span/2&&(d>=0||d>=-step&&Math.abs(x-door)<.615)
}

function view(name,x,d,heading,pitch){
  return ['White Horse, '+name,origin[0]+c*x+s*d,origin[1]+s*x-c*d,heading,1.65,pitch,3]
}
export const views=[view('public bar',-.97,1.57,27,-10),view('snug',-.53,5.84,5,-19)]
