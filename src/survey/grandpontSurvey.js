import {heightAt} from '../landscape/terrain.js'
import {world} from './southRoads.js'

// OS 25-inch Oxford south sheet. The field paths, unlike the road
// terraces, follow ditches and the limits of the winter floods.
export const southPaths=[
  // Follow parcel 183 on the dry side of the bend below the gasworks.
  [[[-494,803],[-432,825],[-375,854],[-315,903],[-250,879],[-207,869],[-177,867],[-158,874],[-152,889],[-154,913],[-145,944],[-117,970],[-82,987],[-48,1007],[-19,1017],[12,1005],[25,996],[34,989],[44,977],[63,953],[75,937],[85,926],[96,916],[107,908],[144,890],[165,884],[201,885]],2.4],
  [[[549,1082],[587,1107],[627,1140.3],[650,1156],[718,1207],[774,1248],[849,1315],[900,1370],[944,1423],[978,1474],[1005,1545],[1040,1607],[1086,1682],[1114,1736],[1138,1784],[1158,1796],[1181,1805]],2.7],
  [[[573,1500],[618,1479],[683,1450],[736,1456],[798,1437],[831,1410],[900,1370]],2.1],
  // Field 29. The lane to the sluice skirts the back of the pavilion,
  // on the south side of the field boundary.
  [[[529,1306],[538,1309.4],[545,1309.6],[551,1302],[577,1284],[655,1245],[718,1207]],1.8],
  // OS .651 cut west of Marlborough Road. Keep the link through the
  // two terrace ends and follow the north bank round the head of water.
  [[[228.7,996],[220.5,996],[210,997.72],[202,999],[197.5,999.6],[195,996],
    [192.5,994.5],[189,994.5],[186,997.5],[174,1013],[146,1025],[129,1033],[103,1034],[65,1045],[28,1074],[9,1100],[-53,1111],[-102,1124],[-160,1129],[-214,1181],[-234,1248],[-288,1289]],1.7],
  [[[211,1293],[150,1320],[77,1353],[43,1374],[52,1435],[121,1461],[197,1476],[190,1517],[245,1535],[309,1554]],1.8],
  [[[-31,1414],[-115,1474],[-184,1522],[-218,1540],[-291,1656],[-398,1822]],1.7]
]
// GWR spur of 1886–87. Heights in the 64 m frame. Keep the last
// portion elevated over the towpath and into the north retort yard.
export const coalSpur=[
  [-242,959,-5.46],[-220,987,-5.65],[-201,1008,-5.75],[-184,1023,-5.79],
  [-161,1030,-5.81],[-137,1030,-5.79],[-114,1025,-5.73],[-93,1015,-5.63],
  [-82,1004,-5.51],[-53,968,-5.51],[-42,954,-5.46],[-29,945,-5.4],
  [-11,937,-5.39],[17,925,-5.39],[47,912,-5.39],[76,899,-5.39]
]
// Positive local x points towards Lake Street. The low timber crossing
// over the reservoir is separate from the higher iron span over the GWR.
export const backboneAngle=Math.atan2(55,95.5)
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
  return y+u*(h+.025-y)/4
}
export function southDeck(a,b){
  if(a>187&&a<208&&b>1293&&b<1305){
    const p=fieldBridge,x=a-p.a,z=b-p.b,c=Math.cos(p.angle),t=Math.sin(p.angle)
    if(Math.abs(x*c-z*t)<=p.length/2&&Math.abs(x*t+z*c)<=p.width/2)return fieldBridgeHeight(x*c-z*t)
  }
  if(b>1782&&b<1798&&Math.abs((a-1148)*.866+(b-1790)*.5)<12&&
      Math.abs((b-1790)*.866-(a-1148)*.5)<1.37)return -8.07
  if(b>1847&&b<1929&&a>270&&a<411){
    const c=Math.cos(backboneAngle),t=Math.sin(backboneAngle)
    const x=(a-309)*c-(b-1907)*t,z=(a-309)*t+(b-1907)*c
    if(Math.abs(z)<1.16&&x>=-32&&x<=111){
      if(x>=22)return -8.11
      return Math.max(x<0?-7.7:-8.11,-2.08-Math.max(0,Math.abs(x)-9)*.48)
    }
  }
  if(b>961&&b<1011&&Math.abs((a+66)*.779+(b-987.2)*.627)<3.86)return -5.48
  return null
}
