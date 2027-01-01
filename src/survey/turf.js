// Turf Tavern, 1913. Measured from the threshold looking in from the
// short return of St Helen's Passage. Positive d goes towards Bath Place.
export const front=[[642.411,19.087],[649.142,19.316]],depth=11.66,rise=.143
const [[a,b],[e,s]]=front
export const origin=[(a+e)/2,(b+s)/2]
const w=Math.hypot(e-a,s-b),c=(e-a)/w,t=(s-b)/w
export const bounds=[642.39,7.08,650.1,19.64],sideDoor=4.435,landing=.105
export const going=.311,drops=[.178,.311]
// The solid treads stand high above Bath Place. Include their tops
// in the deck survey before the street fittings are measured.
export function stepHeight(east,south){
  const u=east-origin[0],v=south-origin[1],d=u*t-v*c
  if(Math.abs(d-sideDoor)>.569)return
  const i=Math.floor((u*c+v*t-w/2-landing)/going)
  if(i>=0&&i<drops.length)return rise-drops[i]
}
export function inside(east,south){
  const u=east-origin[0],v=south-origin[1],x=u*c+v*t,d=u*t-v*c
  return Math.abs(x)<=w/2&&d>=0&&d<=depth||
    Math.abs(x)<=.627&&d<0&&d>=-.38||
    x>w/2&&x<=w/2+landing&&Math.abs(d-sideDoor)<=.577
}

function eye(name,x,d,heading,pitch){
  return [name,origin[0]+c*x+t*d,origin[1]+t*x-c*d,heading,1.65,pitch,3]
}
export const views=[
  eye('Turf Tavern, public bar',1.39,3.93,298,-9),
  eye('Turf Tavern, fireside',-.074,6.92,115,-13),
  eye('Turf Tavern, snug',.1,8.61,316,-11)
]
