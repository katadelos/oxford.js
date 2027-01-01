// Survey axes of the two joined ranges at 6 Alfred Street. The corner
// is on Blue Boar Street, the north jamb meets the motor works.
export const front=[[477.94,363.95],[474.94,356.54]],depth=9.62
const [[a,b],[e,s]]=front,w=Math.hypot(e-a,s-b),c=(e-a)/w,t=(s-b)/w
// The graded yard rises 420 mm above the middle of the frontage.
// Set the boards clear of it. Two inferred treads meet Alfred Street.
export const origin=[(a+e)/2,(b+s)/2],rise=.45,sill=.16,entry=1.18
export const landing=.34,going=.29,drops=[.163,.311]
export const bounds=[466.02,356.54,477.94,367.57]
export const thresholds=[{kind:'blue-boar/bear/public',width:1.55,height:2.144,
  at:[origin[0]+c*entry,origin[1]+t*entry],normal:[-t,c]}]

export function inside(east,south){
  const u=east-origin[0],v=south-origin[1],x=u*c+v*t,z=v*c-u*t
  return Math.abs(x)<=w/2&&z>=-depth&&(z<=0||Math.abs(x-entry)<=.89&&z<=landing)
}

export function stepHeight(east,south){
  const u=east-origin[0],v=south-origin[1]
  if(Math.abs(u*c+v*t-entry)>.89)return
  const i=Math.floor((v*c-u*t-landing)/going)
  if(i>=0&&i<drops.length)return rise-drops[i]
}

function view(name,x,z,heading,pitch){
  return [name,origin[0]+c*x-t*z,origin[1]+t*x+c*z,heading,1.65,pitch,3]
}
export const views=[
  view('Bear Inn, public bar',-2.36,-2.12,312,-12),
  view('Bear Inn, back room',-2.34,-6.61,325,-11),
  view('Bear Inn, snug',1.31,-1.4,188,-6)
]
