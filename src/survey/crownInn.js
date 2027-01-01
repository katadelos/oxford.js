// The old stable wall runs obliquely to the passage between 58 and 59.
// Work from the same two corners as the adjoining yard workshops.
import {crownGrid} from './marketSurvey.js'

export const front=[crownGrid(-16.45,3.53),crownGrid(-39.11,1.37)]
const [[a,b],[e,s]]=front,width=Math.hypot(e-a,s-b),c=(e-a)/width,t=(s-b)/width
// The bank corner stands 264 mm above the yard datum.
export const origin=[(a+e)/2,(b+s)/2],rise=.28,depth=5.73
export const entry=-2.35,westDoor=3.64,step=.37
export const bay=-6.87,span=6.66,projection=1.22
export const bounds=[272.95,290.36,296.43,302.37]

export function inside(east,south){
  const u=east-origin[0],v=south-origin[1],x=c*u+t*v,z=c*v-t*u
  return z>=-depth&&Math.abs(x)<=width/2&&(z<=0||
    z<=projection&&Math.abs(x-bay)<=span/2||
    z<=step&&Math.min(Math.abs(x-entry),Math.abs(x-westDoor))<=.78)
}

function view(name,x,z,heading,pitch){
  return [name,origin[0]+c*x-t*z,origin[1]+t*x+c*z,heading,1.65,pitch,3]
}
export const views=[
  view('Crown Inn, Cornmarket bar',-3.8,-1.74,113,-8),
  view('Crown Inn, fireside',3.68,-2.42,222,-8),
  view('Crown Inn, yard windows',-4.04,-2.13,38,-7)
]
