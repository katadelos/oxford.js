// Hall's Oxford Brewery 67/C/6/2, 52/02279/A_H, sheet 3. The long
// axis is fitted between 132 and the lane against the Town Hall. In the
// south-up scan x=(v-1250)/40, z=(1105-u)/31. Origin at the north
// jamb of the original bar range, x towards the High, z into the court.
import {stairFlight,headroom} from './stairFlight.js'
import {yardPoint as point,kitchenPoint,upperBlocks,kitchenStairs,kitchenLoft} from './chequersKitchen.js'
export {point}
const c=-1/Math.sqrt(37),s=6*c
export function local(e,n){
  const a=e-407.55,b=n-323.67
  return [a*c+b*s,b*c-a*s]
}
export const way=[[8.5,.99],[2.4,.99],[-3.82,.99],[-7.7,.99],[-8.92,.02],
  [-11,-.25],[-14.85,-.11],[-16.68,-.31],[-19.85,-.54],[-22.51,.42],[-24.68,3.8]].map(a=>point(...a))
export const yard=[[8.49,0],[8.49,1.983],[-7.72,1.983],[-10.34,3.29],[-10.93,1.615],
  [-19.513,.999],[-19.61,2.35],[-20.985,2.35],[-20.985,6.65],[-26.12,6.65],
  [-26.12,-2.84],[-15.8,-2.84],[-15.8,-2.54],[-7.7,-2.54],[-7.7,0]].map(a=>point(...a))
export const origin=point(-3.82,0),rise=.17,bounds=[399,322,413,347]
export const doors=[['tap',-3.82,0,1.03],['lounge',-8.91,-2.54,1.04],
  ['hall',-15.215,-2.54,.977],['club',-16.675,-2.84,1.09]]
export const thresholds=doors.map(([id,x,z,width])=>({
  kind:'high-street/131a/'+id,at:point(x,z),width,height:2.113,normal:[-s,c]
}))
export function front(x){return x< -15.8?-2.84:x< -7.7?-2.54:0}
export function back(x){return x< -15.8?-7.4:x< -7.7?-6.81:x< -1.18?-6.45:-4.65}
export function inside(e,n){
  const [x,z]=local(e,n)
  return x>=-22.15&&x<=0&&z>=back(x)&&(z<=front(x)||doors.some(([,a,b,w])=>Math.abs(a-x)<=w/2+.09&&z<=b+.263))
}
export function stepHeight(e,n){
  const [x,z]=local(e,n)
  for(const [id,a,b,w] of doors){
    if((id==='hall'||id==='club')&&Math.abs(a-x)<w/2+.122&&z>b+.263&&z<=b+.588)return rise-.136
  }
}
export const views=[
  ['Chequers passage',6.7,1,170.54,5],['Chequers bar',-3.25,-1.326,212,-7],
  ['Chequers lounge',-8.51,-3.31,209,-8],['Chequers club room',-16.65,-3.59,211,-7],
  ['Chequers Yard',-22.81,1.04,339,12]
].map(([title,x,z,h,p])=>[title,...point(x,z),h,1.65,p,3])

export const first=3.04,second=5.984
function houseFlight(top,count,low,high){
  const front=-5.13,back=-6.22,foot=-3.88,z=(front+back)/2
  // The upper flight emerges past the end of the screen. Its
  // wall-mounted grip stays on the continuous rear wall.
  const flight=stairFlight({from:[foot,z],to:[top,z],width:front-back,count,low,high,
    rails:high===second?[1]:[-1,1]})
  return {...flight,foot,top,front,back}
}
export const stair=houseFlight(-7.63,16,0,first),attic=houseFlight(-6.68,15,first,second)
export const clearances=[
  headroom(stair,(x,z)=>x>=attic.foot?first-.203:x<=attic.top?second-.203:attic.underside(attic.station(x,z))),
  headroom(attic,x=>x>=attic.foot?second-.203:8.563),
  ...kitchenStairs.map((s,i)=>headroom(s,(x,z)=>i===0&&z>=s.from[1]?kitchenLoft-.177:5.415))
]
export const beds=[[-1.422,-3.284,1.426],[-10.55,-5.482,1.234],[-14.923,-5.456,.942]]
export const chests=[[-.595,-1.018,.889],[-9.632,-3.243,.826],[-15.247,-3.236,.858]]
export const partitions=[
  // x station, front and back depths, clear opening centre and width
  [-4.31,.227,5.13,4.21,.97],[-7.7,2.54,5.13,4.21,.97],
  [-8.838,2.77,6.58,3.52,.954],[-12.42,2.77,6.58,3.52,.954],
  [-13.647,2.77,6.58,3.52,.954]
]
const blocks=[[-.419,-3,.379,1.662],[-8.95,-6.39,1.662,.379],...beds.map(([x,z,w])=>[x,z,w+.076,1.976]),...chests.map(([x,z,w])=>[x,z,.57,w]),
  [-2.95,-.867,1.6,.86],[-2.474,-4.023,.41,.41],[-11.47,-5.934,.41,.41],[-14.136,-5.924,.41,.41],[-5.895,-.894,2.32,1.03],[-11.946,-5.116,.663,1.177],
  [-13.09,-5.943,.91,.96]]
const near=(x,z,list)=>list.some(([a,b,w,d])=>Math.abs(a-x)<w/2+.222&&Math.abs(b-z)<d/2+.222)
export function upper(x,z,h){
  const at=y=>Math.abs(h-y)<.276?y:null
  const {foot,top,front:side,back:wall}=stair
  if(x>top&&x<=foot&&z<side&&z>=wall){
    if(h>second-.28&&x<attic.top-.23){
      return x< -7.24||z<wall+.22?null:at(second)
    }
    if(z<wall+.22||z>side-.22)return null
    const lower=at(stair.level(x,z))
    if(lower!=null)return lower
    if(x>attic.top)return at(attic.level(x,z))
    return at(second)
  }
  if(h<first-.28)return
  if(x< -15.286||x>-.468||z>front(x)-.46||z<back(x)+.467)return null
  if(h>first+.28){
    if(x< -7.24||x>attic.top-.23&&x<foot+.23&&z<side+.246||
      near(x,z,[[-.419,-3,.379,1.662],[-1.45,-3.235,1.1,1.98],[-6.39,-2.852,1.98,1.04],
      [-.614,-1.319,.58,1.07],[-3.003,-.913,1.73,.8]]))return null
    return at(second)
  }
  if(x>=top-.22&&x<=foot+.22&&z>side&&z<side+.28)return null
  if(near(x,z,blocks)||partitions.some(([a,b,d,u,w])=>Math.abs(x-a)<.282&&-z>b-.21&&-z<d+.21&&Math.abs(z+u)>w/2-.22))return null
  return at(first)
}

// Hall’s kitchen has a half-landing above the back of the cross passage.
// Derive the inverse from the same slightly skewed baseline as the shell.
const base=kitchenPoint(0,0),along=kitchenPoint(1,0)
const du=along[0]-base[0],dv=along[1]-base[1]
function atKitchen(a,b){
  const x=a-base[0],z=b-base[1]
  return [x*du+z*dv,x*dv-z*du]
}
const sill=kitchenPoint(-.35,0)
export const kitchen={
  origin:sill,rise:.42,bounds:[406,332,420,345],views:[['Chequers kitchen',...kitchenPoint(-1.774,1.701),94,1.65,-9,3]],
  thresholds:[{kind:'high-street/131a/kitchen/service',at:sill,width:1.03,height:2.077,normal:[-dv,du]}],
  inside(a,b){
    const [u,v]=atKitchen(a,b)
    return Math.abs(u)<=4.274&&v<=5.67&&v>=(Math.abs(u+.35)<.59?-.07:0)
  },
  stepHeight(a,b){
    const [u,v]=atKitchen(a,b)
    if(Math.abs(u+.35)<.59&&v>=-.552&&v<-.07)return v<-.31?.14:.28
  },
  level(a,b,h){
    const [u,v]=atKitchen(a,b)
    const at=y=>Math.abs(h-y)<.253?y:null
    const [out,turn]=kitchenStairs
    if(u> -1.19&&u<.49&&v>=-out.from[1]){
      if(u<out.from[0]-.143||u>turn.from[0]+.143||v>5.017)return null
      if(v>=-out.to[1])return at(out.high)
      if(Math.abs(u+.35)<.237)return null
      return at((u<-.35?out:turn).level(u,-v))
    }
    if(h<.253)return
    if(Math.abs(u)>3.748||v<.536||v>5.017||near(u,v,upperBlocks)||u<-.15&&u> -1.37&&v>2.27)return null
    return at(kitchenLoft)
  }
}
