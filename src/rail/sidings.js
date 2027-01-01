import * as T from 'three'
import {centre,formation,railLevel} from './line.js'

// OS 25-inch Jericho and Osney. Survey metres, top of formation. Keep
// Oxford's four through roads and the doors of the five-road shed fixed.
// Reconstruct the switch leads and loose wagon positions between them.
export const yardRoads=[]
export const oxfordAxis=Math.atan(.196)
export function yardPoint(x,z){
  return [centre(0)+x*Math.cos(oxfordAxis)+z*Math.sin(oxfordAxis),
    z*Math.cos(oxfordAxis)-x*Math.sin(oxfordAxis)]
}
export const shedYaw=Math.atan2(11,48),spacing=4*Math.cos(shedYaw)
export const shedRoads=[
  {id:'west',lanes:[4,3],width:2*spacing+.74,end:69.6,n:15},
  {id:'middle',lanes:[2],width:spacing,end:60.7,n:13},
  {id:'east',lanes:[1,0],width:2*spacing+.74,end:51.4,n:11}
]
function engineRoad(i){
  const z=shedRoads.find(r=>r.lanes.includes(i)).end-3.1-(8-4*i)*Math.sin(shedYaw)
  return [-619-4*i+Math.sin(shedYaw)*z,-156+Math.cos(shedYaw)*z]
}

// Across the two goods roads, north of the loading platforms. The
// diagonal, its two toes and the wheels all sample this same alignment.
export const shuntLead=[-48,0]
export function reliefX(z){
  const t=Math.max(0,Math.min(1,(z-shuntLead[0])/(shuntLead[1]-shuntLead[0])))
  return 1.85-3.7*t*t*(3-2*t)
}
export const reliefLink=Array.from({length:49},(_,i)=>{
  const z=i+shuntLead[0]
  return [...yardPoint(reliefX(z),z),railLevel]
})
yardRoads.push({line:reliefLink})

function lead(b,k){
  const {x,slope}=formation(b)
  return [x+k*5.55*Math.hypot(1,slope),b]
}
export function yardLevel(a,b){
  if(a< -702&&b> -291&&b< -234)return formation(-262).y
  if(b< -100){
    const road=formation(Math.min(-156,b))
    const near=Math.max(0,1-Math.abs(a-road.x)/35)
    const pad=formation(Math.max(-300,Math.min(-156,b))).y
    return b< -300?road.y:pad+(formation(b).y-pad)*near
  }
  if(b<258)return railLevel
  const {x,y}=formation(b)
  // Carry the loading bank at one level between the dock cranes.
  const t=T.MathUtils.smoothstep(a-x,11,25)*T.MathUtils.smoothstep(b,262,282)*
    (1-T.MathUtils.smoothstep(b,357,415))
  return y+(-4.89-y)*t
}
function yard(points,stop=true,stock,offset=4){
  const path=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)))
  const line=path.getSpacedPoints(Math.ceil(path.getLength()/1.75)).map(({x,z})=>[x,z,yardLevel(x,z)])
  yardRoads.push({line,stop,stock,offset})
  // Start each successive turnout on the chord actually laid above.
  return b=>{
    const i=line.findIndex((p,j)=>j&&(b-p[1])*(b-line[j-1][1])<=0)
    const [x,z]=line[i-1],[u,v]=line[i]
    return [x+(u-x)*(b-z)/(v-z),b]
  }
}

for(const k of [-1,1]){
  const t=(x,z)=>yardPoint(k*x,z)
  const bay=yard([t(5.55,-69),t(6.89,-54),t(10.49,-36),t(16.49,-14),
    t(19,1),t(19,81)])
  yard([bay(t(10.49,-36)[1]),t(15.91,-21),t(21.83,-5),t(23.2,11),t(23.2,78)])
}

// The bridge aligns with the eastern approach. Short roads run out
// beyond the far rim. Their precise angles and lengths are inferred.
export const tableAxis=-Math.asin(.3)
for(const a of [tableAxis,.035,.38])yard([10,16.4].map(r=>[-725+r*Math.sin(a),-262+r*Math.cos(a)]))

// A succession of ladders instead of throwing five roads off one toe.
// Each shed road straightens 48 m before the jambs.
let reception=yard([lead(-810,-1),[-718,-792],[-720,-762],[-717,-690],[-712,-634],
  [-699,-515],[-685,-435],[-673,-380],[-663,-323],[-647,-269],[-630,-204],
  [-619,-156],engineRoad(0)],false)
const fan=reception
export const shedLead=yardRoads.at(-1).line
export let secondRoad
for(let i=1;i<=4;i++){
  const z=-452+36*(i-1),x=reception(z+16)[0]-1.62
  const d=i*4
  reception=yard([reception(z),[x,z+16],[reception(z+35)[0]-4,z+35],
    ...(z+35< -330?[[-663-d,-323]]:[]),[-647-d,-269],[-630-d,-204],[-619-d,-156],engineRoad(i)],false)
  if(i===1)secondRoad=yardRoads.at(-1).line
}

// Staggered stop blocks in the North Yard, opposite the allotments.
// Work outwards one road at a time. The table has a pair of approaches,
// three short overrun tracks on the far rim and a straight engine spur.
let sorting=fan,first
for(let i=0;i<6;i++){
  const b=-748+37*i,X=-695.2-4.05*i,Z=-414+10*i
  sorting=yard([sorting(b),[sorting(b+16)[0]-1.56,b+16],[sorting(b+35)[0]-4.05,b+35],
    [X-8,-486+i*4],[X,Z]],true,i===1||i===3?[2,3,0,2,4,0]:null,14)
  if(!i)first=sorting
}
const depot=yard([reception(-267),[-660.21,-252],[-658,-232],[-657,-198]])
yard([depot(-233),[-659.63,-217],[-661.4,-196]],true,[0,0,3,2],3)
const transfer=yard([first(-467),[-697.2,-451],[-693,-432],[-690.4,-400],
  [-686.92,-358],[-681.21,-310],[-675,-208]],true,[4,3,2,0],9)
const carriage=yard([transfer(-365),[-687.4,-349],[-687.8,-323],[-685.4,-207]],true,[2,5,3],8)
yard([carriage(-327),[-689.4,-310],[-692.3,-283],[-694.1,-210]])
const neck=yard([transfer(-410),[-691.35,-393],[-702,-355],[-716,-302],[-722,-271.54]],false)
yard([neck(-374),[-702.56,-358],[-714.8,-333],[-722,-310],[-724.87,-285],[-725,-272]],false)

// The diagonal into Becket Street divides before the cattle dock.
// A second pair, stopping short of Botley Road, runs beside the main.
const osney=yard([lead(461,-1),[-485.65,443],[-494,422],[-502,397],[-512,355],[-530,286]])
yard([osney(399),[-503.93,381],[-512.3,338],[-525,286]])
const goods=yard([lead(499,1),[-460,482],[-461.4,456],[-469,421],[-477,388],
  [-483,343],[-493,286]],true,[3,0,4,4],26)
const next=yard([goods(417),[-471.5,401],[-474,373],[-478.6,343],[-488.63,286]],true,[1,1,2,3],15)
const outer=yard([next(374),[-474.7,357],[-475.52,331],[-484,274]],true,[2,5,2,3],29)
yard([outer(335),[-474.8,317],[-475.9,297],[-479.6,274]])
const loading=yard([goods(459),[-462.53,443],[-460.78,427],[-460.3,405],[-461.18,350],[-461.15,282]])
const bank=yard([loading(411),[-458.4,393],[-454.3,365],[-453.63,322],[-454.15,286]],true,[3,4,0,0],42)
export const becketSiding=yard([bank(372),[-451,354],[-448.2,331],[-448.67,287]])
