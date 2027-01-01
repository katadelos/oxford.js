// Jolly Farmers, Paradise Street, 1907. x runs west along the jetty,
// d south from the street face. The two stones project over the flags.
export const frontage=[2.08,461.13,-6.62,460.93],depth=5.18,rise=.16
const [a,b,e,s]=frontage,w=Math.hypot(e-a,s-b),c=(e-a)/w,t=(s-b)/w
export const origin=[(a+e)/2,(b+s)/2]
export const tap=-1.52,parlour=.91,step=.355,stoneWidth=1.164
export const bounds=[e+t*depth,origin[1]+t*(parlour+stoneWidth/2)+c*step,a,b-c*depth]
export function inside(east,south){
  const u=east-origin[0],v=south-origin[1]
  const x=u*c+v*t,d=u*t-v*c
  return d>=0?d<=depth&&Math.abs(x)<=w/2:
    d>=-step&&(Math.abs(x-tap)<=stoneWidth/2||Math.abs(x-parlour)<=stoneWidth/2)
}
function view(place,x,d,heading,pitch){
  return ['Jolly Farmers, '+place,origin[0]+x*c+d*t,origin[1]+x*t-d*c,heading,1.65,pitch,3]
}
export const views=[
  view('public bar',-2.4,2.39,238,-9),
  view('parlour hearth',1.12,2.21,275,-12),
  view('cribbage table',-1.84,2.5,143,-18)
]
