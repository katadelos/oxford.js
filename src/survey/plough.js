// No. 38 from the corner in cornmarketWest.ploughRow. x runs north
// along the frontage, d west into the house. Heights use its midpoint.
// Allow for the rise of ground under the far, south-west corner.
const c=.31,s=.950737,w=5.62,length=Math.hypot(c,s),half=w*length/2
export const origin=[263.44+c*w/2,150.17+s*w/2],rise=.21
export const bounds=[251.45,150.16,265.4,159.43]
export const frontDoor=-1.877,sideDoor=11.04,step=.305
export const depth=12.6
const u=c/length,v=s/length
function point(x,d){
  return [origin[0]-u*x-v*d,origin[1]-v*x+u*d]
}
export const thresholds=[
  {kind:'cornmarket/38/bar-door',width:1.094,height:2.191,at:point(frontDoor,.046),normal:[v,-u]},
  {kind:'cornmarket/38/side-door',width:1.23,height:2.15,at:point(half-.386,sideDoor),normal:[-u,-v]}
]
export function inside(east,south){
  const a=east-origin[0],b=south-origin[1],x=-u*a-v*b,d=u*b-v*a
  return Math.abs(x)<=half&&d>=0&&d<=depth||
    Math.abs(x-frontDoor)<=.655&&d>=-step&&d<0||
    Math.abs(d-sideDoor)<=.723&&x>half&&x<=half+step
}
export const views=[
  ['The Plough, Cornmarket bar',...point(.42,4.04),185,1.65,-9,3],
  ['The Plough, fireside',...point(.47,9.66),133,1.65,-10,3],
  ['The Plough, Ship Street windows',...point(.34,3.08),84,1.65,-6,3]
]
