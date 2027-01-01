// The four gables share one datum. Reserve the southern shop at No. 10.
// X increases up Turl Street, Z out towards Lincoln.
export const front=[[450.61,220.5],[446.73,207.32]],depth=7.24,entry=1.8,rise=.16
const [[a,b],[e,s]]=front,w=Math.hypot(e-a,s-b),c=(e-a)/w,t=(s-b)/w
export const origin=[(a+e)/2,(b+s)/2]
export const bounds=[e+t*depth,s,origin[0]-c*w/4,origin[1]-t*w/4-c*depth]

export function inside(east,south){
  const u=east-origin[0],v=south-origin[1],x=u*c+v*t,z=v*c-u*t
  return x>=-w/4&&x<=w/2&&z>=-depth&&(z<=0||Math.abs(x-entry)<=.875&&z<=.36)
}

function view(name,x,z,heading,pitch){
  return ['Maidenhead Hotel, '+name,origin[0]+c*x-t*z,origin[1]+t*x+c*z,heading,1.65,pitch,3]
}
export const views=[
  view('bar',.68,-1.88,281,-9),
  view('smoking room',.52,-3.9,158,-10),
  view('window table',3.63,-3.55,22,-11)
]
