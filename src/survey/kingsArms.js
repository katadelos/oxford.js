// No. 40, 1907. Measure x along Holywell and depth towards the inn yard.
// The low stone tread projects from the Parks Road end, facing west.
export const from=[561.71,-18.998],to=[571.161,-21.234],depth=10.929
const dx=to[0]-from[0],ds=to[1]-from[1],w=Math.hypot(dx,ds),c=dx/w,t=ds/w
export const origin=[from[0]+dx/2,from[1]+ds/2],rise=.236
export const bounds=[559.18,-31.88,571.17,-18.99]
export const thresholds=[{kind:'holywell/40/west/door',width:1.839,height:2.116,
  at:[from[0]+t*depth/2,from[1]-c*depth/2],normal:[-c,-t]}]

export function inside(east,south){
  const a=east-origin[0],b=south-origin[1],x=c*a+t*b,d=t*a-c*b
  return d>=0&&d<=depth&&x<=w/2&&
    (x>=-w/2||x>=-w/2-.34&&Math.abs(d-depth/2)<=1.015)
}

function view(name,x,d,heading,pitch){
  return ['King’s Arms, '+name,origin[0]+c*x+t*d,origin[1]+t*x-c*d,heading,1.65,pitch,3]
}
export const views=[
  view('hotel bar',-1.27,5.46,18,-6),
  view('Holywell room',2.58,3.42,230,-8),
  view('fireside',1.56,6.26,95,-13)
]
