// City Brewery, 1914. Three sill datums follow the fall to Pembroke
// Street. Don't use the ground under the middle of a vat for its floor.
import {heightAt} from '../landscape/terrain.js'
import {world} from './southRoads.js'
import {towerLevel,towerPoint,towerLocal,floors} from './hanleyTower.js'
import {squareDatum,squareLevel,squarePoint,floors as stores} from './hanleySquares.js'

export const coolerOrigin=[235.755,419.16],coolerBearing=Math.atan2(15.48,1.49)
export const coolerWidth=Math.hypot(1.49,15.48),coolerDepth=9.31,coolerDoor=5.65
const c=Math.cos(coolerBearing),s=Math.sin(coolerBearing)
export function coolerPoint(x,z){
  return [coolerOrigin[0]+x*c-z*s,coolerOrigin[1]+x*s+z*c]
}
export const coolerFloor=.20
// Two flights climb to the shallow cooler above the boiler. The first
// rises to the east, the second comes back towards the bank of louvres.
export const loft=7.42,flight=1.17,start=2.1,tread=.257,steps=20,turn=start+steps*tread
export const stairX=-5.6,rise=(loft-coolerFloor)/(steps*2)
function coolerLevel(a,b,y,snap){
  const dx=a-coolerOrigin[0],v=b-coolerOrigin[1],x=c*dx+s*v,d=s*dx-c*v
  if(d>=-.49&&d<0&&Math.abs(x-coolerDoor)<.947)return coolerFloor-.16
  if(Math.abs(x)>coolerWidth/2||d<0||d>coolerDepth)return
  if(Math.abs(x)>coolerWidth/2-.58||d>coolerDepth-.59)return null
  const u=x-stairX
  if(d>=start&&Math.abs(u)<flight+.22){
    if(Math.abs(u)>flight-.23||Math.abs(u)<.23&&d<turn+.23)return null
    const step=d>=turn?steps:u<0?Math.floor((d-start)/tread)+1:2*steps-Math.floor((d-start)/tread)
    const h=coolerFloor+rise*step
    return snap||Math.abs(y-h)<.31?h:null
  }
  if(Math.abs(u)<flight+.22&&d>start-.23&&(Math.abs(u)<.23||Math.abs(u)>flight-.23))return null
  if(y>(loft+coolerFloor)/2){
    if(d<.59||Math.abs(x)<1.11&&d<1.34)return null
    if(x> -3.42&&x<6.42&&d>2.08&&d<7.45)return null
    return snap||Math.abs(y-loft)<.31?loft:null
  }
  if(!snap&&Math.abs(y-coolerFloor)>.31)return null
  if(d<.6&&Math.abs(x-coolerDoor)>.93||Math.abs(x)<1.11&&d<1.34)return null
  if(d>3.46&&Math.abs(x)<1.92||d>5.11&&d<6.96&&Math.abs(x-4)<1.86)return null
  if(x< -2.5&&x> -4.33&&d>4.13)return null
  return coolerFloor
}

// Keep the clearances with the machines rather than projecting the
// ironwork up through every floor. Upper machinery stands on its own
// sole plates. Only the service riser and grain drop pierce the deck.
export const spindle=[2.3,-5.8],stroke=.28,rod=1.18
export const mashX=1.35,tunRadius=17*.3048/2,copperX=1.7,copperRadius=2.19
function plantLevel(a,b,y,snap){
  const level=towerLevel(a,b,y,snap)
  if(level==null)return level
  const [x,z]=towerLocal(a,b),u=x-spindle[0],d=z-spindle[1]
  const n=floors.indexOf(level)
  if(n===1&&Math.abs(x-1.371)<1.63&&Math.abs(z+1.987)<1.074)return null
  if(n>=3&&Math.abs(x-1.546)<1.93&&Math.abs(z+1.764)<.93)return null
  if(n===4&&Math.hypot(x-2.8,z+8.253)<.795)return null
  switch(n){
    case 0: if(Math.abs(u)<1.58&&d> -1.59&&d<3.72)return null
      break
    case 1: if(Math.hypot(x-copperX,d)<copperRadius+.23)return null
      break
    case 2: if(Math.hypot(x-mashX,d)<tunRadius+.23)return null
      break
    case 3: if(Math.abs(u)<1.46&&Math.abs(d)<1.07)return null
      break
    case 4: if(Math.abs(u)<1.16&&Math.abs(d)<1.08)return null
      break
  }
  if(x>3.09&&z< -7.93)return null
  return level
}
export const officeDoor=[230.3,427.42],officeRise=.16
function officeLevel(a,b){
  const x=a-officeDoor[0],z=Math.abs(b-officeDoor[1])
  if(x>.24||x< -2.89||z>2.06)return
  if(x>-.45&&z<.46)return officeRise
  if(x>0)return
  return x>-.45||z>1.59||x< -1.81?null:officeRise
}
const rooms=[
  [officeDoor,officeLevel,[officeRise],[227.9,427.42],2.8,2.2],
  [towerPoint(0,0),plantLevel,floors,towerPoint(0,-4.7),5.5,5.5],
  [squareDatum,squareLevel,stores,squarePoint(0,-12.5),6.4,13.6],
  [coolerOrigin,coolerLevel,[coolerFloor,loft],coolerPoint(0,-4.65),5.6,8.4]
]
const datum=p=>heightAt(...world(...p))
export function cityDeck(a,b){
  for(const [origin,query,levels] of rooms){
    const h=query(a,b,levels[0],true)
    if(h!=null)return datum(origin)+Math.min(h,levels[0])
  }
}
export function cityFloors(add){
  for(const [origin,query,levels,centre,w,d] of rooms){
    const base=datum(origin)
    add('aldates',centre,w,d,(x,z,a,b)=>query(a,b,0,true)!==undefined,
      (x,z,y,snap,a,b)=>{
        const h=query(a,b,y-base,snap)
        return h==null?h:base+h
      },base+levels[0],base+levels.at(-1)+.22,.29,310)
  }
}

// The final coordinate is absolute standing level for a raised view.
export const cityViews=[
  ['City Brewery gate',204.4,423.34,71,8],
  ['City Brewery yard',224.85,418.24,138,24],
  ['City Brewery time clock',226.56,422.91,194,-12],
  ['City Brewery loading stage',232.57,423.31,319,-6],
  ['City Brewery dispatch office',229.53,427.41,265,-4],
  ['City Brewery washing yard',232.48,446.29,208,-9],
  ['City Brewery boiler house',...coolerPoint(3,-2.45),42,-5],
  ['City Brewery cooling loft',...coolerPoint(-3.74,-1.32),129,-9,loft-1.05],
  ['City Brewery engine',...towerPoint(-.88,-3.23),132,-7],
  ...['copper','mash tun','malt mill','loft'].map((name,i)=>
    ['City Brewery '+name,...towerPoint(-1.43,-2.157),130,i===1?-10:-5,floors[i+1]-1.35]),
  ['City Brewery cask store',...squarePoint(0,-19.54),180,-5],
  ['City Brewery square room',...squarePoint(0,-19.54),180,-8,stores[1]-1.6]
]
