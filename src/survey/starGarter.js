// The first 5.16 m along the bend from Buol's, as set out in
// cornmarketEast. Local x runs towards Orpwood, d back into the house.
const a=295.04,b=193.89,e=296.851548,s=198.723419
const width=Math.hypot(e-a,s-b),c=(e-a)/width,t=(s-b)/width
export const origin=[(a+e)/2,(b+s)/2],rise=.16,depth=15.35
export const barDoor=-1.54,passage=1.56
export const bounds=[294.7,188.49,311.24,198.85]

function point(x,d){
  return [origin[0]+x*c+d*t,origin[1]+x*t-d*c]
}

export function inside(east,south){
  const u=east-origin[0],v=south-origin[1],x=c*u+t*v,d=t*u-c*v
  return Math.abs(x)<=width/2&&d<=depth&&(d>=0||
    d>=-.32&&(Math.abs(x-barDoor)<=.704||Math.abs(x-passage)<=.799))
}

export const thresholds=[{kind:'cornmarket/20/passage',at:point(passage,.064),
  normal:[-t,c],width:1.414,height:2.31}]
export const views=[
  ['Star and Garter, public bar',...point(.23,2.38),42,1.65,-10,3],
  ['Star and Garter, passage',...point(1.53,1.17),64,1.65,-6,3],
  ['Star and Garter, parlour',...point(.23,10.42),37,1.65,-11,3]
]
