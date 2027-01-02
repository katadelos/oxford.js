import {atticBlocks} from './sheafAttic.js'
import {lodgeBlocks} from './wheatsheafLodge.js'

// Wheatsheaf Yard, 1913. The 1900 OS revision and 1910 valuation
// (Worlledge, 11 Blue Boar Street, pp 7–8) put the inn WEST of the
// through way. Look towards the High along x. Depth runs west.
export const westBank=[[425.14,311.43],[428.4,326.1],[434.21,352.48],[438.4,372.5]]
export const eastBank=[[427.3,310.95],[430.56,325.62],[435.56,348.32],[440.56,372.02]]
export const sheafFront=[westBank[2],westBank[1]]
// Turn behind the three houses lost between the 1937 and 1950 aerials.
export const sheafWay=[...eastBank.map(([a,b])=>[a-1.08,b+.24]),
  [439.96,373.72],[445.33,371.73],[450.68,369.93],[451.14,371.59],[453.52,378.69]]
export const sheafYard=[...eastBank,[444.77,371.13],[446.85,369.445],[451.12,368.11],
  [452.09,372.66],[454.53,378.18],[452.43,379.13],[449.88,371.8],[438.86,375.4],
  [433.1,375.86],[433.89,373.45],...westBank.toReversed()]
const [[a,b],[e,s]]=sheafFront,length=Math.hypot(e-a,s-b)
// Stations measured from the north lobby end. Riach, 1864_002 A
// and 1864_003 (2021), 27 m from 129 to the change in the ridge.
export const offset=length/2-11.622
const c=(e-a)/length,t=(s-b)/length,u=e-c*11.622,v=s-t*11.622
export const houseRise=.255,barFloor=.15,lodgeFloor=3.75,atticFloor=7.91
export const houseCentre=-offset
export const drains=[-11.92,-8.91,-5.68,-1.76,1.94,7.373,11.334]
export const southEnd=-11.3-2*offset
// F.H. Benbow's existing plan, 1956. The 1992 alterations replaced
// doors with windows and vice versa. Measure from the south gable.
export const yardDoor=-.90,stairDoor=4.04,kitchenDoor=-9.51
export const stair={foot:3.744,spine:4.984,end:6.224,front:1.55,turn:3.8,back:4.9,
  count:10,going:.25,rise:(lodgeFloor-barFloor)/20}
export const upper={foot:6.224,end:7.404,front:1.55,turn:2.85,back:4.03,head:1.176,
  count:6,going:.26,returnGoing:(6.224-1.176)/17,rise:(atticFloor-lodgeFloor)/24}
export function sheafPoint(x,d){
  return [u+c*x+t*d,v+t*x-c*d]
}
function local(e,s){
  return [c*(e-u)+t*(s-v),t*(e-u)-c*(s-v)]
}
export function inSheaf(e,s){
  const [x,d]=local(e,s)
  return Math.abs(x+offset)<length/2&&d<5.27&&(d>=0||d>=-.34&&atDoor(x))
}

export function doorstep(e,s){
  const [x,d]=local(e,s)
  return (Math.abs(x-yardDoor)<.61||Math.abs(x-kitchenDoor)<.61)&&d<-.34&&d>=-.714
}

function atDoor(x){
  return Math.abs(x-yardDoor)<.49||Math.abs(x-kitchenDoor)<.48||Math.abs(x-stairDoor)<.725
}

const fittings=[
  [1.66,.77,.126,.78],[1.66,3.73,.126,2.35],
  [2.16,2.47,1,.114],[3.467,2.47,.55,.114],[3.137,2.914,.074,.876],
  [2.73,.636,.71,.512],[3.03,4.6,.57,.643],[1.986,3.282,.48,.66],
  [3.744,3.212,.133,3.33],[4.364,1.55,1.24,.127],
  [7.404,3.255,.135,3.29],[7.404,.412,.135,.068],
  [8.91,3.414,1.58,.81],[8.83,4.396,.56,.541],
  [10.965,2.712,.536,3.707],[9.316,.732,1.83,.567]
]
export function sheafLevel(e,s,y,base){
  const [x,d]=local(e,s),upstairs=base+lodgeFloor,attic=base+atticFloor
  const {foot,turn,front,back,spine,count,going,rise,end}=stair
  const at=h=>Math.abs(y-h)<.29?h:null
  if(y>upstairs+.29||x>=upper.foot&&x<=upper.end&&d>=upper.front&&d<=upper.back&&y>=upstairs-.29){
    const u=upper
    if(x>=u.head&&x<=u.end&&d>=u.front&&d<=u.back&&(x>=u.foot||d>=u.turn)&&!(x>u.foot&&y>=attic-.29)){
      if(d>u.back-.27||x>u.end-.27)return null
      let n=u.count
      if(d<u.turn){
        if(x<u.foot+.27)return null
        n=Math.floor((d-u.front)/u.going)+1
      }else if(x<u.foot){
        if(d<u.turn+.27)return null
        n+=Math.floor((u.foot-x)/u.returnGoing)+1
      }
      return at(upstairs+u.rise*n)
    }
    if(x<-5.41||x>11||d<.64||d>3.94)return null
    if(x>u.head&&x<u.foot+.22&&d>u.turn-.22)return null
    for(const [a,b,w,l] of atticBlocks)if(Math.abs(x-a)<w/2+.21&&Math.abs(d-b)<l/2+.21)return null
    return at(attic)
  }
  if(x>=foot&&x<=end&&d>=front){
    if(x>end-.27||x<foot+.27||d>back-.27)return null
    let n=count
    if(d<turn){
      if(Math.abs(x-spine)<.27)return null
      const tread=Math.floor((d-front)/going)+1
      n=x<spine?tread:2*count-tread
    }else if(d<turn+.27&&Math.abs(x-spine)<.27)return null
    return at(base+barFloor+n*rise)
  }
  if(y<upstairs-.29)return
  if(d<.63||d>4.65||x<southEnd+.28||x>11.02)return null
  for(const [a,b,w,l] of fittings)if(Math.abs(x-a)<w/2+.24&&Math.abs(d-b)<l/2+.24)return null
  for(const [a,b,w,l] of lodgeBlocks)if(Math.abs(x+3.96-a)<w/2+.24&&Math.abs(d-b)<l/2+.24)return null
  return upstairs
}
