// 17 Victor Street, 1911. Keep the slight turn between the frontage
// and the terrace. Positive x runs to the corner, depth towards Cardigan.
import {jerichoPoint} from './westStreetSurvey.js'

export const victor=[14.11,-47.13,4.28,-47.12],depth=8.08,rise=.16
export const door=1.18,step=.245,stoneWidth=1.354
const [u,v,U,V]=victor,[a,b]=jerichoPoint(u,v),[e,s]=jerichoPoint(U,V)
const width=Math.hypot(e-a,s-b),c=(e-a)/width,t=(s-b)/width
export const origin=[(a+e)/2,(b+s)/2]
// First Canal Street house, from the jamb along its 7.92 m end
// wall. The taper is solid party brickwork beyond the boarded room.
export const party=[[4.87346,-8.31005],[-3.04620,-8.23621]]
export const bounds=[e,b,a+t*depth,origin[1]+t*party[0][0]+c*party[0][1]]

export function inside(east,south){
  const dx=east-origin[0],dz=south-origin[1],x=dx*c+dz*t,d=dx*t-dz*c
  return d>=0&&d<=depth&&x>=-width/2&&
    (x<=width/2||x<=width/2+step&&Math.abs(d-door)<=stoneWidth/2)
}

function view(name,x,z,heading,pitch){
  return ['Bookbinders Arms, '+name,origin[0]+c*x-t*z,origin[1]+t*x+c*z,heading,1.65,pitch,3]
}
export const views=[
  view('public bar',1.15,-2.86,112,-10),
  view('fireside',-1.39,-4.37,37,-12),
  view('Canal Street window',1.1,-3.1,194,-11)
]
