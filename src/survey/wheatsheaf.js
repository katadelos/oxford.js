import {lodgeBlocks} from './wheatsheafLodge.js'

// Wheatsheaf Yard, 1913. Follow the crooked east side of the yard from
// the bookbinders towards Blue Boar Street. Depth is into the house.
export const sheafFront=[[436.39,350.87],[440.68,373.70]]
const [[a,b],[e,s]]=sheafFront,length=Math.hypot(e-a,s-b)
const c=(e-a)/length,t=(s-b)/length,u=(a+e)/2,v=(b+s)/2
export const barFloor=.15,lodgeFloor=3.75
export const flight={foot:10.6,d:3.24,width:1.34,going:.24,count:20,rise:(lodgeFloor-barFloor)/20}
export function sheafPoint(x,d){
  return [u+c*x+t*d,v+t*x-c*d]
}
function local(e,s){
  return [c*(e-u)+t*(s-v),t*(e-u)-c*(s-v)]
}
export function inSheaf(e,s){
  const [x,d]=local(e,s)
  return Math.abs(x)<length/2&&d<5.27&&(d>=0||d>=-.34&&(Math.abs(x+2)<.74||Math.abs(x-9.15)<.74))
}

export function doorstep(e,s){
  const [x,d]=local(e,s)
  return Math.abs(x-9.15)<.82&&d<-.34&&d>=-.714
}

// The main floor uses the walls, benches and bar in streetClear. Don't
// project them through the lodge. Leave the well open only at its head.
export function sheafLevel(e,s,y,base){
  const [x,d]=local(e,s),offset=Math.abs(d-flight.d)
  const {foot,count,rise,going,width}=flight
  if(x>foot-count*going&&x<=foot&&offset<width/2){
    if(offset>width/2-.24)return null
    const step=Math.min(count,Math.floor((foot-x)/going)+1)
    const h=base+barFloor+step*rise
    return Math.abs(y-h)<.29?h:null
  }
  const upstairs=base+lodgeFloor
  if(y<upstairs-.29)return
  if(Math.abs(x)>11.05||d<.63||d>4.65||x>5.56&&offset<width/2+.27&&
    !(x<5.81&&offset<width/2-.24))return null
  for(const [a,b,w,l] of lodgeBlocks)if(Math.abs(x-a)<w/2+.24&&Math.abs(d-b)<l/2+.24)return null
  return upstairs
}
