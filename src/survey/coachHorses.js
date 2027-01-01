import {broadShopFronts} from './castleSurvey.js'

// 35 Broad Street. Keep the shell, deck and No. 2 Parks Road on the
// same two joints of the walk. Positive z faces the Broad Street kerb.
const [[a,b],[e,s]]=broadShopFronts.slice(11,13)
const width=Math.hypot(e-a,s-b),c=(e-a)/width,t=(s-b)/width
export const depth=7.18,origin=[(a+e)/2,(b+s)/2],rise=.16
export const bounds=[a+t*depth,s-c*depth,e,b]

export function inside(east,south){
  const u=east-origin[0],v=south-origin[1],x=u*c+v*t,z=v*c-u*t
  return z>=-depth&&Math.abs(x)<=width/2&&(z<=0||z<=.34&&Math.abs(x)<=.654)
}

function view(name,x,z,heading,pitch){
  return ['Coach and Horses, '+name,origin[0]+c*x-t*z,origin[1]+t*x+c*z,heading,1.65,pitch,3]
}
export const views=[
  view('public bar',.19,-1.94,307,-9),
  view('window settles',-.44,-3.87,134,-13)
]
