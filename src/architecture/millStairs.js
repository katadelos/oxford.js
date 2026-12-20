import {millStorey,millTop} from '../survey/millLayout.js'
import {millRooms} from '../survey/witneyMill.js'
import {sides} from './range.js'

// The site plans (OHC B1/8/1/2Y) are catalogued but not digitised.
// Infer timber dog-leg stairs against end walls. The flight, floor
// cut and walking surface all use metres from the same yard frontage.
const timber='#70583e',floorboards='#987e5e',edge='#b89a71',rail='#423b33'
const front=1.65,flight=1.34,half=millStorey/2
function flightPlan(steps,tread,landing){
  const length=steps*tread,turn=front+length
  return {steps,tread,length,turn,back:turn+landing}
}
// Keep the half landing short of the rear row of machines. The
// narrower workrooms take nine risers per flight instead of ten.
const full=flightPlan(10,.286,1.42),short=flightPlan(9,.238,1.12)
function plan(room){
  return room===millRooms.upper||room===millRooms.leat||room===millRooms.east?short:full
}
export function stairSide(room){
  return room===millRooms.main||room===millRooms.upper||room===millRooms['south-return']?-1:1
}
export function stairCentre(room){
  return stairSide(room)*(room.width/2-.58-flight)
}

export function millStairs(f,room){
  const {width:w,depth:d,levels}=room,sign=stairSide(room),centre=stairCentre(room)
  const {steps,tread,turn,back}=plan(room)
  const mid=centre-sign*flight/2,outer=centre+sign*flight/2
  const left=centre-flight,right=centre+flight
  function deck(a,b,z,Z,y){
    f.box((a+b)/2,y-.079,-(z+Z)/2,b-a,.158,Z-z,floorboards)
    for(let p=z+.35;p<Z-.08;p+=1.25)f.box((a+b)/2,y-.234,-p,b-a,.157,.103,timber)
  }
  function guard(x,z,X,Z,y,Y){
    for(const h of [.53,.98])f.beam(x,y+h,-z,X,Y+h,-Z,.077,rail)
    const n=Math.ceil(Math.hypot(X-x,Z-z)/.94)
    for(let i=0;i<=n;i++){
      const t=i/n
      f.box(x+t*(X-x),y+t*(Y-y)+.48,-z-t*(Z-z),.078,1.08,.078,rail)
    }
  }
  for(let n=0;n<levels-1;n++){
    const base=n*millStorey,top=base+millStorey
    deck(-w/2,left,0,d,top)
    deck(right,w/2,0,d,top)
    deck(left,right,0,front,top)
    deck(left,right,back,d,top)
    deck(left,right,turn,back,base+half)
    guard(left,back,right,back,top,top)
    for(const x of [left,right]){
      guard(x,front,x,back,top,top)
      f.box(x,base+millStorey/2,-turn,.126,millStorey,.126,timber)
    }
    for(const k of sides){
      const x=k<0?outer:mid
      for(let j=0;j<steps;j++){
        const z=-front-(j+.5)*tread
        const h=base+half+k*half*(1-(j+(k<0?1:0))/steps)
        f.box(x,h-.041,z,flight,.082,tread+.015,edge)
        f.box(x,h-.102,z-k*tread*.41,flight,.19,.041,timber)
      }
      const y=k<0?base:top
      for(const u of sides)f.beam(x+u*.572,y-.16,-front,x+u*.572,base+half-.16,-turn,.145,timber)
      guard(centre+k*sign*-.04,front,centre+k*sign*-.04,turn,y,base+half)
    }
    if(n===0)guard(mid-flight/2,front,mid+flight/2,front,base,base)
    if(n===levels-2)guard(outer-flight/2,front,outer+flight/2,front,top,top)
  }
  // Top ceiling immediately below the eaves.
  deck(-w/2,w/2,0,d,millTop(room))
}

// undefined is ordinary floor, null is a rail, a closed end or a
// blocked approach. Pick the flight underfoot rather than teleporting
// to the next flight occupying the same horizontal space.
export function stairLevel(room,x,z,feet){
  if(room.levels<2)return
  const {turn,back,length}=plan(room)
  const q=(x-stairCentre(room))*stairSide(room),u=-z
  if(Math.abs(q)>flight+.23||u<front-.08||u>back+.23)return
  if(Math.abs(q)>flight-.17||u>back-.17)return null
  const h=feet-room.floor
  let y
  if(u>=turn){
    const n=Math.floor(h/millStorey)
    if(n<0||n>=room.levels-1)return null
    y=n*millStorey+half
  }else{
    if(Math.abs(q)<.18)return null
    const rise=Math.max(0,u-front)/length*half
    const part=q>0?rise:millStorey-rise
    const n=Math.round((h-part)/millStorey)
    if(n<0||n>=room.levels-1)return null
    y=part+n*millStorey
  }
  return Math.abs(h-y)<.32?room.floor+y:null
}
