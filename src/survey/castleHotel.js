// No. 23, Park End Street. The Victoria Buildings party lines enclose
// both narrow gates. Only the house and its step carry the raised floor.
export const plot=[-389.63,262.13,-401.64,262.87],width=9.82,depth=10.31,rise=.16
export const bay=2.86,throat=1.62,nose=.755,reach=.94
const [a,b,e,s]=plot,w=Math.hypot(e-a,s-b),c=(e-a)/w,t=(s-b)/w
export const origin=[(a+e)/2,(b+s)/2]
const point=(x,z)=>[origin[0]+c*x-t*z,origin[1]+t*x+c*z]
export const bounds=[point(width/2,0)[0],point(-bay-nose,reach)[1],
  point(-width/2,-depth)[0],point(width/2,-depth)[1]]

export function inside(east,south){
  const u=east-origin[0],v=south-origin[1],x=Math.abs(u*c+v*t),z=v*c-u*t
  if(z<=0)return x<=width/2&&z>=-depth
  return x<=.857&&z<=.36||z<=reach&&Math.abs(x-bay)<=throat-(throat-nose)*z/reach
}

function view(name,x,z,heading,pitch){
  return ['Castle Hotel, '+name,...point(x,z),heading,1.65,pitch,3]
}
export const views=[
  view('refreshment bar',1.06,-4.063,154,-8),
  view('window tables',.08,-3.119,313,-11),
  view('fireside',-1.31,-4.66,96,-12)
]
