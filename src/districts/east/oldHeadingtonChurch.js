import {site} from '../../core/site.js'
import {masonry} from '../../architecture/materials.js'
import {crest,lancet} from '../../colleges/collegeGothic.js'
import {face,run,pitch,opening,stack,door,trim,iron,oak,slate,pi,sides} from '../../architecture/range.js'
import {tree} from '../../landscape/trees.js'
import {parcel,lawn,path} from '../../landscape/cover.js'
import {stone,buff,brick,red,lime,green,gold,tile,shell,house,sign,boundary,gable,sash,outbuilding} from './oldHeadingtonFabric.js'

// St Andrew, NHLE 1348376, Wilkinson's 1881 porch. OS 25-inch SP544076
// splits across two plates. EA 1 m DSM – DTM, E454420–520 N207615–660
// and Earth L21 plan, SW and SE obliques locate the low south tower,
// stair and paired ridges. Omit the modern hall on the north side.
// The dial follows the surviving face. Its date and the graves are uncertain.
function church(){
  const f=site(0,0,3460,-1137,-.091)
  function body(x,z,w,d,h,r){
    masonry(f,x,h/2-.54,z,w,h+1.08,d,stone)
    f.block(x,z,w,d)
    f.box(x,.37,z,w+.21,.26,d+.21,buff)
    if(r){
      pitch(f,x,h,z,w,d,r,tile,stone)
      f.box(x,h-.05,z,w+.18,.16,d+.22,trim)
      for(const k of sides){
        const end=face(f,x+k*w/2,z,k*pi/2)
        for(const j of sides)end.beam(j*d*.51,h,.08,0,h+r+.16,.08,.23,buff)
        end.box(0,h+r+.42,.08,.12,.79,.15,buff)
        end.box(0,h+r+.56,.08,.52,.13,.15,buff)
      }
    }
  }
  body(0,0,23.5,7.97,6.46,4.84)
  body(-.38,-7.02,22.62,6.19,5.46,3.74)
  body(16.42,.31,9.34,7.18,5.31,3.58)
  body(15.39,-5.62,7.28,4.71,3.95,2.31)
  body(8.34,5.94,6.92,4.16,4.82)
  f.box(8.34,6.29,5.94,7.07,.18,5.29,tile,0,0,.617)
  for(const k of sides)f.gable(8.34+3.37*k,4.78,3.89,.24,2.94,8.36,stone)
  const west=face(f,-11.75,0,-pi/2),side=face(f,0,3.985),north=face(f,0,-10.115,pi)
  lancet(west,0,1.66,3.29,6.44,3,2.17)
  lancet(face(f,-11.69,-7.02,-pi/2),0,1.6,2.31,4.46,2,1.52)
  lancet(face(f,21.09,.31,pi/2),0,1.46,3.61,5.12,3,1.57)
  for(const x of [-8.49,-2.63])lancet(side,x,1.48,1.86,3.53,2,1.16)
  for(const x of [8.65,3.36,-2,-7.42])lancet(north,x,1.57,1.52,2.88,2,.84)
  for(const x of [-11.41,-5.49,-.31]){
    masonry(side,x,2.55,.29,.68,6.09,.73,stone)
    side.box(x,5.62,.35,.81,.23,.83,trim,0,0,.41)
    side.obstacle(x,.31,.74,.74)
  }
  for(const x of [7.35,9.68])lancet(face(f,0,8.02),x,1.65,.61,2.47,1,.42)
  for(const x of [14.1,18.4])lancet(face(f,0,3.9),x,1.37,1.27,2.96,2,.87)

  body(2.24,6.55,5.25,5.43,13.87)
  for(const h of [3.48,7.64,12.81])f.box(2.24,h,6.55,5.5,.18,5.62,buff)
  for(let i=0;i<4;i++){
    const a=face(face(f,2.24,6.55,i*pi/2),0,i%2?2.625:2.715)
    crest(a,5.41,13.57,4)
    lancet(a,i===0?-1.07:0,10.08,1.32,2.34,2,.68,true)
    if(i===0||i===3){
      lancet(a,-.72,1.33,.39,1.19,1,.29)
      a.box(-.83,6.61,.029,.115,.86,.13,iron)
    }
    for(const k of sides)a.box(k*1.82,13.32,.33,.27,.31,.74,trim,0,0,.26)
    if(i!==0)continue
    a.cyl(1.09,11.51,.12,.904,.904,.21,buff,28,0,pi/2)
    a.cyl(1.09,11.51,.25,.773,.773,.13,iron,28,0,pi/2)
    for(let j=0;j<12;j++){
      const t=j*pi/6
      a.box(1.09+.648*Math.sin(t),11.51+.648*Math.cos(t),.33,.052,.15,.032,gold,0,-t)
    }
    a.beam(1.09,11.51,.35,.65,11.8,.35,.072,gold)
    a.beam(1.09,11.51,.35,1.61,11.76,.35,.06,gold)
  }
  f.cyl(-.22,7.59,9.04,.98,1.34,16.05,stone,8,0,0,pi/8)
  f.obstacle(-.22,9.04,1.88,1.88)
  for(const h of [3.69,7.8,13.64,15.49])f.cyl(-.22,h,9.04,1.41-.017*h,1.41-.017*h,.25,buff,8,0,0,pi/8)
  for(const h of [4.84,10.76,14.38])f.box(-.22,h,10.27-h*.015,.17,.84,.12,iron)
  const porch=face(f,6.36,10.96)
  porch.w=3.31
  shell(porch,2.98,2.77,.28,buff,tile)
  gable(porch,0,3.65,2.67,2.42,stone,3.21)
  lancet(face(porch,0,.15),0,-.05,2.04,3.61,1,1.27)
  porch.box(0,.93,.38,1.82,2.46,.15,oak)
  for(const h of [.55,1.73])porch.box(0,h,.49,1.77,.094,.07,iron)
  porch.box(0,4.99,.24,.14,.88,.16,trim)
  porch.box(0,5.14,.24,.62,.13,.19,trim)
}

function churchyard(s){
  parcel([[3446,-1147],[3488,-1148],[3491,-1106],[3446,-1105]],lawn)
  path([[3468,-1127],[3468,-1121],[3466,-1118],[3452,-1105]],1.67)
  path([[3468,-1121],[3478,-1116],[3496,-1112]],1.48)
  boundary([[3446,-1145],[3446,-1106],[3450,-1106]],.93)
  boundary([[3454,-1106],[3488,-1106.7],[3491,-1108],[3491,-1110]],.93)
  boundary([[3491,-1114],[3490,-1146],[3481,-1146]],1.08)
  // Cross recorded on the OS plate, east of the path.
  const f=site(0,0,3471,-1116.8)
  for(let i=0;i<4;i++)f.box(0,.09+i*.2,0,2.1-i*.36,.22,2.1-i*.36,stone)
  f.cyl(0,2.31,0,.128,.234,3.36,buff,8)
  f.box(0,4.23,0,.22,1.37,.19,buff)
  f.box(0,4.41,0,1.08,.22,.22,buff)
  f.obstacle(0,0,1.8,1.8)
  for(let i=0;i<11;i++)for(let j=0;j<5;j++){
    const x=3448.5+i*3.88,z=-1123.3+j*3.69+.41*Math.sin(i)
    if(Math.abs(x+z-2347)<3||Math.abs(2*(z+1121)-(x-3468))<4&&x>3466||Math.hypot(x-3471,z+1117)<2.4)continue
    const g=site(0,0,x,z,-.1),h=.59+((i+2*j)%7)*.081
    g.box(0,h/2-.19,0,.18,h+.38,.69,buff)
    g.cyl(0,h,0,.34,.34,.18,buff,12,pi/2)
    g.obstacle(0,0,.19,.7)
  }
  for(const p of [[3449,-1121,8.7],[3487,-1128,13],[3483,-1120,7],[3492,-1145,10]])tree(s,...p)
}

// Jenkins, Headington History, St Andrew's Road looking west (postmarked
// June 1905), Thatched cottages c.WWI and Vicarage c.1905. No. 1 & 3
// NHLE 1369425. Keep the thirteen cottages removed in 1937 right on
// the bend and the three perpendicular to it at the churchyard wall.
function churchStreet(s){
  const v=run(3369.2,-1097.15,3356.4,-1096.6)
  shell(v,7.8,8.92,2.88,stone,slate)
  gable(v,4,4.85,8.68,3.65,stone,9)
  door(v,.53,1.1,2.4,green)
  for(const x of [-.25,1.14])opening(v,x,5.05,.51,1.51,1,0)
  opening(v,.48,7.85,1.2,1.47,2,0)
  for(const y of [1.69,9.17])opening(v,3.86,y,1.37,1.64,2)
  const oriel=face(v,3.86,.46)
  v.box(3.86,5.11,.23,1.59,2.12,.5,buff)
  opening(oriel,0,5.19,1.19,1.73,2)
  masonry(v,-3.2,4.85,.35,1.54,10.78,.85,stone)
  stack(v,-3.2,10.01,.29,3,red)
  house(3356.3,-1094,3355.8,-1078.65,6.1,8.28,3.23,stone)
  outbuilding(3384.45,-1094.3,3378.7,-1094.2,7.71)
  outbuilding(3356,-1077.1,3355.6,-1066.3,5.01)
  house(3368,-1117.1,3377.8,-1111.6,7.3,5.7,2.22,red)
  house(3381.4,-1110.6,3391.6,-1108.7,6.23,5.57,2.48,brick)
  house(3392,-1108.2,3408.3,-1106.7,5.97,3.31,3.08,lime,3,'thatch')
  house(3408.4,-1106.7,3428.8,-1106.3,5.84,3.57,3.38,buff,4,'thatch')
  house(3429,-1106.3,3443.4,-1106.9,6.45,3.22,3.43,lime,3,'thatch')
  house(3442.6,-1111.7,3441.3,-1128.5,4.81,3.5,2.44,stone,3)
  tree(s,3391,-1107.5,8.1)
  house(3507.83,-1106.5,3518.7,-1104.61,8.82,5.88,3.54,red,2,'bay')
  house(3520.06,-1104.6,3529.28,-1103,7.28,5.07,2.37,brick)
  house(3532.73,-1102.6,3549.77,-1098.58,8.51,7.63,2.74,red,2)
  for(const p of [[[3507,-1104.54],[3517.6,-1102.7]],[[3519,-1102.42],[3524,-1101.55]],[[3526,-1101.2],[3530,-1100.5]]])boundary(p,.28,true)
  house(3548.39,-1115.02,3554.82,-1132.1,4.92,4.53,2.01,brick,4)
  house(3531.91,-1139,3526.88,-1118.68,5.59,4.6,2.06,red,5)

  // South side, from the White Hart's neighbours towards the Post Office.
  house(3426,-1094.92,3401.6,-1094.39,6.22,4.82,2.58,stone,4)
  house(3447.4,-1095.45,3433.41,-1095.16,6.2,5.11,2.62,buff,2)
  house(3458,-1095.69,3447.54,-1095.45,8.83,5.52,3.1,stone)
  const inn=house(3480,-1095.97,3458.06,-1095.69,8.6,5.31,3.58,lime,2)
  sign(inn,'WHITE HART',4.67)
  gable(inn,7,5.1,4.89,2.38,stone)
  opening(face(inn,0,.17),7,5.63,1.26,1.1)
  outbuilding(3477,-1087.49,3470,-1087.44,7.59)
  house(3489.98,-1095.39,3480.2,-1095.9,6.33,4.42,2.8,stone)
  house(3512.9,-1091.64,3490.3,-1095.37,5.96,5.09,2.32,stone,4)
  house(3522.3,-1089.57,3513.06,-1091.5,5.42,4.77,2.29,red)
  outbuilding(3502,-1087.66,3494,-1089.13,10.7)
  outbuilding(3518.7,-1075.4,3503.2,-1078.4,4.1)
  boundary([[3356.4,-1066],[3356.12,-1056.5],[3356,-1020]],1.77)
  boundary([[3370,-1097],[3385,-1097],[3390,-1095.4],[3398,-1095.03]],1.48)
  boundary([[3402,-1094.46],[3399,-1094.8]],1.28)
  boundary([[3426.55,-1094.8],[3431,-1094.8]],1.13)
}

export function stAndrew(s){
  church()
  churchyard(s)
  churchStreet(s)
}
