import {site} from '../../core/site.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {parcel,gravel} from '../../landscape/cover.js'
import {abTerminus} from '../../survey/abTerminus.js'
import {grid} from '../../survey/southRoads.js'
import {railwayTrack} from '../north/thruppRail.js'
import {run,shell,face,pitch,opening,door,brick,sides,slate,iron,trim} from '../central/highSouthStone.js'

// Abingdon terminus c.1910. OS Berkshire X.6 plots 122, 123. The
// Station, Abingdon (J Davis, Edwardian Abingdon, TheStationAbingdon)
// looks back over the gas lamps to the open train shed and its thin
// roof trusses. Culham Ticket Office, The Abingdon branch, goods yard.
// Platform length, livery and goods doors interpreted.
const [a,b,rail]=abTerminus[0],yaw=Math.atan2(-.39,1)
const c=Math.cos(yaw),s=Math.sin(yaw),deck=rail+.83
const cream='#e9daba',green='#2e463f',roof='#4f535a',timber='#614432'
const limit=t=>Math.max(0,Math.min(1,t))
export function gradeAbingdonStation(){
  // Take out the later retail car park and retain the raised sidings
  // between Abbey Stream and the lower frontage of Stert Street.
  gradeTerrain(-1204,9136,-790,9279,(x,z,h)=>{
    const [u,v]=grid(x,z)
    if(u< -1204||u> -800)return h
    const i=abTerminus.findIndex(([p],j)=>j>0&&p>=u)
    const [U,V,Y]=abTerminus[i-1],[A,B,H]=abTerminus[i]
    const t=limit((u-U)/(A-U)),d=v-V-(B-V)*t
    const fringe=limit((u+1204)/18)*limit((-800-u)/10)
    const weight=limit((d+19)/10)*limit(((u< -968?46:24)-d)/12)*fringe
    return h+(Y+(H-Y)*t-.34-h)*weight
  })
}
export function abPlatform(u,v){
  if(u< -1197||u> -1070||v>9255||v<9183)return null
  const x=(u-a)*c+(v-b)*s,z=(v-b)*c-(u-a)*s
  if(x>=-13&&x<-.75&&Math.abs(z)<7.1)return deck
  if(x>=-1&&x<=112&&z<=-1.61&&z>=-7.3)return deck-Math.max(0,x-104)*.136
  return null
}
function passengerShed(){
  const f=site(0,0,a,b,yaw),y=deck-f.height
  f.box(51.5,y-.67,-4.45,105,1.3,5.7,brick)
  f.box(51.5,y-.08,-4.45,105,.16,5.7,'#ab997e')
  f.box(108,y-.65,-4.45,8.1,.22,5.7,'#ab997e',0,-.135)
  f.box(-7,y-.76,0,13,1.52,14.2,'#b7a789')
  for(let x=0;x<=103;x+=1.25)f.box(x,y-.064,-1.83,1.23,.16,.5,trim)
  for(const x of [43,68,93]){
    f.cyl(x,y+1.89,-3,.063,.095,3.81,green,10)
    f.cyl(x,y+.41,-3,.145,.174,.85,iron,9)
    f.cyl(x,y+4.08,-3,.27,.166,.56,'#efdeb4',4)
    f.cyl(x,y+4.47,-3,.065,.36,.24,iron,4)
    f.ball(x,y+4.66,-3,.071,.14,.071,iron)
  }
  const name=face(f,75,-7.16)
  for(const k of sides)name.box(k*2.52,y+1.38,0,.135,2.8,.143,green)
  name.sign('A B I N G D O N',0,y+2.5,.09,5.32,.91,green,cream)
  // Trusses span the carriage road, with a continuous low screen
  // on the goods side. No filled gable across the approach.
  const rise=1.89
  for(const k of sides)f.box(12,y+3.94+rise/2,-1.5+3.01*k,50,.139,6.54,roof,0,0,k*Math.atan2(rise,6.02))
  f.box(12,y+5.86,-1.5,50,.18,.32,iron)
  for(let x=-12;x<=36;x+=6){
    f.box(x,y+3.88,-1.5,.168,.18,11.9,iron)
    for(const k of sides){
      const z=-1.5+k*5.88
      f.cyl(x,y+1.48,z,.116,.174,4.92,green,8)
      f.beam(x,y+2.82,z,x,y+3.88,z-k*1.5,.116,green)
      f.beam(x,y+3.92,z,x,y+5.79,-1.5,.13,iron)
      f.beam(x,y+3.91,-1.5,x,y+4.81,z-k*2.94,.086,iron)
      f.box(x,y+4.3,z-k*2.94,.088,.85,.092,iron)
    }
    f.box(x,y+4.82,-1.5,.113,1.86,.113,iron)
  }
  f.box(12,y+.33,4.38,48,3.08,.34,brick)
  f.obstacle(12,4.38,48,.34)
  for(const k of sides)f.box(12,y+3.9,-1.5+k*6,49.5,.26,.187,cream)
  const office=run(-1191.4,9252.1,-1198.3,9234.7)
  shell(office,7.2,4.04,2.35,brick,slate)
  for(let k=-2;k<=2;k++){
    if(k===0)door(office,0,1.94,2.91,green)
    else opening(office,k*3.58,1.84,1.65,1.8,3,2,cream)
  }
  office.sign('GREAT WESTERN RAILWAY',0,3.53,.19,8.79,.53,green,cream)
  for(const k of sides)f.box(.16,y-.51,k*.78,.41,2.03,.27,iron)
  f.box(.28,y+.25,0,.45,.32,2.72,'#843b2d')
}
function goods(){
  const shed=run(-1119,9249,-1096,9240)
  shell(shed,10,5.44,2.75,'#955843',roof)
  for(const x of [-6,5]){
    shed.box(x,2.27,.13,4.41,4.41,.22,timber)
    for(const k of sides){
      shed.box(x+k*2.15,2.22,.27,.144,4.7,.17,cream)
      shed.beam(x+k*2.03,.18,.32,x,4.29,.32,.117,'#a7855e')
    }
    shed.box(x,4.63,.19,4.94,.29,.38,trim)
  }
  for(const [x,z,h] of [[-944,9174,5.4],[-1135,9210,3.1]]){
    const f=site(0,0,x,z,x===-944?-.042:yaw)
    f.w=x===-944?16:5.8
    shell(f,5.54,h,1.82,brick,roof)
    for(let i=0;i<3;i++)opening(f,(i-1)*f.w*.29,h-1.41,f.w*.21,1.57,3,1,cream)
  }
  const cabin=site(0,0,-1042.5,9183,yaw)
  cabin.box(0,1.54,0,4.27,3.45,2.98,brick)
  cabin.box(0,3.96,0,4.46,1.69,3.21,'#485052')
  cabin.block(0,0,4.46,3.21)
  for(const k of sides){
    for(let x=-2.18;x<2.24;x+=.49)cabin.box(x,4,k*1.62,.073,1.71,.067,cream)
    for(const h of [3.17,4.47,4.75])cabin.box(0,h,k*1.62,4.64,.13,.112,cream)
  }
  pitch(cabin,0,4.81,0,5.21,4.19,1.35,roof,green)
}
export function abStation(){
  parcel([[-1199,9233],[-960,9147],[-810,9148],[-810,9167],[-941,9180],
    [-1014,9202],[-1086,9251],[-1143,9262],[-1195,9254]],gravel)
  railwayTrack(abTerminus.map(([u,v,h])=>[u,v,h-.224]),false)
  // Cattle pens and goods sidings lie to the south. A separate spur
  // curves north between the malthouses and the gas holders.
  for(const route of [
    [[-1162,9238],[-1090,9210],[-1056,9192]], [[-1151,9247],[-1068,9214],[-1011,9175]],
    [[-1137,9252],[-1071,9226],[-1022,9190],[-979,9166]],
    [[-1048,9195],[-1008,9178],[-975,9173],[-949,9171]],
    [[-1129,9194],[-1076,9174],[-1048,9170],[-1005,9171]]
  ])railwayTrack(route.map(([u,v])=>[u,v,-9.608-Math.max(0,u+1070)*.00083]),false)
  for(const z of [0,6.6])for(const k of [0,1,2]){
    const f=site(0,0,-1069,9211,yaw)
    for(const h of [.72,1.25])f.box(4*k,h,z,4.11,.12,.14,timber)
    f.box(4*k-2,.69,z,.19,1.49,.23,timber)
  }
  passengerShed()
  goods()
}
