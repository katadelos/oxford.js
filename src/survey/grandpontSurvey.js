import {rampFraction} from './bridgeGrade.js'
import {backboneAngle} from './southStreetSurvey.js'
import {heightAt} from '../landscape/terrain.js'
import {world} from './southRoads.js'

// GWR spur of 1886–87. Heights in the 64 m frame. Keep the last
// portion elevated over the towpath and into the north retort yard.
export const coalSpur=[
  [-242,959,-5.46],[-220,987,-5.65],[-201,1008,-5.75],[-184,1023,-5.79],
  [-161,1030,-5.81],[-137,1030,-5.79],[-114,1025,-5.73],[-93,1015,-5.63],
  [-82,1004,-5.51],[-53,968,-5.51],[-42,954,-5.46],[-29,945,-5.4],
  [-11,937,-5.39],[17,925,-5.39],[47,912,-5.39],[76,899,-5.39]
]
// At White House Road the OS double dotted path to field 13 continues
// across the drain. Assume a low timber crossing including both banks.
export const fieldBridge={a:197.36,b:1299.04,y:-7.26,angle:Math.atan2(27,61),length:18,width:2.16}
// The last four metres of boarding bear on different bank levels.
export function fieldBridgeHeight(x){
  const {a,b,y,angle,length}=fieldBridge
  const u=Math.abs(x)-length/2+4
  if(u<=0)return y
  const end=Math.sign(x)*length/2
  const h=heightAt(...world(a+end*Math.cos(angle),b-end*Math.sin(angle)))
  return y+rampFraction(u/4)*(h+.025-y)
}
// The western span at Longbridges shares the knee at (1158,1796)
// with the longer towpath bridge in iffley.js. Board down on dry land.
export const longAngle=Math.atan2(6,10),longHalf=Math.hypot(6,10)
export function longHeight(x){
  return -8.07-.55*rampFraction((-x-6)/(longHalf-6))
}
// Hinksey Halt. Divide each rise separately, with a level first board
// across each landing and a half riser to the first tread.
export function hinkseyFlight(k){
  const run=k>0?12.5:11.6,rise=k>0?6.03:5.62
  return {run,rise,n:Math.ceil(rise/.19)}
}
export function hinkseyHeight(x){
  const u=Math.abs(x)-9
  if(u<=0)return -2.08
  const {run,rise,n}=hinkseyFlight(Math.sign(x))
  return -2.08-rise*(u>=run?1:(Math.floor(n*u/run)+.5)/n)
}
export function southDeck(a,b){
  if(a>187&&a<208&&b>1293&&b<1305){
    const p=fieldBridge,x=a-p.a,z=b-p.b,c=Math.cos(p.angle),t=Math.sin(p.angle)
    if(Math.abs(x*c-z*t)<=p.length/2&&Math.abs(x*t+z*c)<=p.width/2)return fieldBridgeHeight(x*c-z*t)
  }
  if(b>1782&&b<1798){
    const c=Math.cos(longAngle),t=Math.sin(longAngle),x=(a-1148)*c+(b-1790)*t
    if(Math.abs(x)<=longHalf+.12&&Math.abs((b-1790)*c-(a-1148)*t)<1.37)return longHeight(x)
  }
  if(b>1847&&b<1929&&a>270&&a<411){
    const c=Math.cos(backboneAngle),t=Math.sin(backboneAngle)
    const x=(a-309)*c-(b-1907)*t,z=(a-309)*t+(b-1907)*c
    if(Math.abs(z)<1.14&&x>=-32&&x<=110.3)return hinkseyHeight(x)
  }
  if(b>961&&b<1012){
    const c=Math.cos(.893),t=Math.sin(.893),x=a+66,z=b-987.2
    if(Math.abs(x*t+z*c)<3.85&&Math.abs(x*c-z*t)<=28.5)return -5.48
  }
  return null
}
