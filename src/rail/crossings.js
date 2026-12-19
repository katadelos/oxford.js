import {world,angle as rotation} from '../survey/southRoads.js'
import {branchStep,minnisCrossing} from '../survey/yarntonLinks.js'
import {leigh} from './west.js'

// OS 25-inch SP 48 11–14, 45–46 10, 43 08 and 39 08, c.1912.
// The approach follows the road in survey coordinates. x measures along
// the road, z across it. Gates swing into the crossing on both sides.
// Post spacings, gate widths and the limits of the planking are inferred.
function crossing(id,road,centre,angle,width,reach,head,deck){
  const [a,b]=road[centre],[x,z]=world(a,b)
  return {id,road,a,b,x,z,angle,width,reach,head,deck,
    c:Math.cos(angle+rotation),s:Math.sin(angle+rotation),
    foot:id==='mead'||id==='minnis',station:id==='eynsham'||id==='leigh',
    stopping:false,closed:false,amount:0,jump:0,walkBusy:false,cartBusy:false}
}
export function crossingLocal(p,x,z){
  const u=x-p.x,v=z-p.z
  return [u*p.c+v*p.s,v*p.c-u*p.s]
}

function leighRoad(z){
  const c=Math.cos(leigh.angle),s=Math.sin(leigh.angle)
  return [leigh.a+59*c-z*s,leigh.b+59*s+z*c]
}
export const crossings=[
  crossing('minnis',[[-2605,-5231],[-2531,-5274],[-2520,-5283],minnisCrossing,
    [-2484,-5284],[-2399,-5276]],3,.016,1.55,5,-3.382,3.29),
  // Woodstock Road passes over the cutting on the bridge in northStations.
  crossing('kidlington',[[-2655,-5706],[-2652,-5716],[-2626,-5741],[-2570,-5790],
    [-2519,-5835],[-2499,-5855],[-2474,-5874],[-2435,-5914],[-2410,-5951],[-2375,-6012]],
    5,-.708,6.4,11.1,-2.68,7.2),
  crossing('sandy',[[-2515,-6747],[-2507,-6664],[-2505,-6637],[-2503,-6625],
    [-2499,-6622],[-2484,-6627],[-2468,-6633],[-2370,-6674],[-2258,-6723]],
    5,-.35,6.35,8.8,-1.138,5.2),
  // Roundham Crossing on the road from Roundham Lock to Lyne Road.
  crossing('lyne',[[-2654,-7484],[-2580,-7518],[-2500,-7563],[-2476,-7574],
    [-2469,-7574],[-2461,-7568],[-2441,-7537],[-2431,-7533]],1,-.473,6.4,9,2.038,5.3),
  crossing('mead',[[-4901,-4230],[-4791,-4204],[-4764,-4197.5],branchStep,
    [-4750,-4179.6],[-4668,-4162]],3,.907,1.55,3.3,-3.395,1.46),
  crossing('horsemere',[[-5265,-4065],[-5187,-3992],[-5126,-3899],[-5072,-3858],
    [-5011,-3786]],2,.84,4.25,6.9,-3.215,2.4),
  crossing('eynsham',[[-7984,-2447],[-7970,-2399],[-7963,-2376],[-7956,-2341.36],
    [-7946,-2323],[-7940,-2313],[-7934,-2298],[-7923,-2259],[-7919,-2224]],
    3,1.25,7.4,6.9,-.247,2.91),
  crossing('leigh',[[-11456,-1780],[-11400,-1754],[-11361,-1734],[-11319,-1723],
    leighRoad(-17),leighRoad(0),leighRoad(7),[-11245,-1687],[-11177,-1672]],
    5,leigh.angle+Math.PI/2,5.7,5.1,leigh.h,2.1),
  // OS SP55 03, break in the hachures east of Garsington Bridge.
  // Interpret the cart track at the crest as a gated farm crossing.
  crossing('cowley',[[4892,2510],[4911,2567],[4931,2612],[4940,2634.5],
    [4951,2650],[4964,2781]],3,1.07,4.25,6.2,12.982,2.5)
]

const names={
  kidlington:'Kidlington Crossing',
  sandy:'Sandy Lane Crossing',lyne:'Roundham Crossing',horsemere:'Horsemere Lane Crossing',
  eynsham:'Eynsham Crossing',leigh:'South Leigh Crossing',cowley:'Farm Crossing near Cowley'
}
// Stand on the verge looking along the lane, outside the sweep and
// clear of the two lines of traffic. Bearings below are in world space.
export const crossingViews=crossings.filter(p=>!p.foot).map(p=>{
  const k=p.id==='sandy'||p.id==='eynsham'?1:-1,d=k*(p.reach+6),w=k*(p.width/2+.25)
  const x=p.x+p.c*d-p.s*w,z=p.z+p.s*d+p.c*w
  return [names[p.id],x,z,Math.atan2(p.x-x,z-p.z)*180/Math.PI,1.65,0]
})

export function nearCrossing(x,z){
  for(const p of crossings){
    if(Math.abs(x-p.x)>35||Math.abs(z-p.z)>35)continue
    const [u,v]=crossingLocal(p,x,z)
    if(Math.abs(u)<p.reach+19&&Math.abs(v)<p.width/2+2.5)return p
  }
}

export function onCrossing(p,x,z){
  const [u,v]=crossingLocal(p,x,z)
  return Math.abs(u)<p.reach+.56&&Math.abs(v)<p.width/2+.68
}

// Keep a pedestrian who was already between the gates free to leave.
// A new arrival waits outside the swept area until both sides are open.
export function crossingClear(x,z,from){
  const p=nearCrossing(x,z)
  if(!p)return true
  if(p.stopping&&onCrossing(p,x,z)&&
     (p.closed||!from||!onCrossing(p,from.x,from.z)))return false
  if(p.foot)return true
  const [u,v]=crossingLocal(p,x,z)
  // Open leaves stand along the verges, between each post and the line.
  const along=p.reach-Math.abs(u),across=p.width/2-Math.abs(v)
  return Math.hypot(along,across)>.38&&
    !(along>0&&along<p.width/2+.22&&Math.abs(across)<.33)
}
