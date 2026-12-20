import {crest,lancet} from '../../colleges/collegeGothic.js'
import {masonry} from '../../architecture/materials.js'
import {parcel,path,lawn,gravel} from '../../landscape/cover.js'
import {run,face,arch,stack,door,sides,opening,pi,trim,slate,iron,oak} from '../../architecture/range.js'
import {house,belt,boundary,sash,shell,gable,stone,buff,brick,red,lime,outbuilding} from './oldHeadingtonFabric.js'

// Oxford Archaeology, The Former Site of the Nuffield Press (2005)
// fig 2, OS 1900 against 1921, appendix III photos 1–4. Jackson's
// unfinished military college forms an L behind the old schoolhouse
// and chapel. Keep the field to the east of Hollow Way clear, and the
// central court open. Morris's first factory belongs to 1913.
function jackson(f,n){
  const rear=shell(f,9.6,10.18,4.13,lime,slate,true)
  for(const side of [f,rear]){
    for(const y of [.33,3.71,7.24,9.97])side.box(0,y,.08,f.w,.36,.29,red)
    for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5)
      for(const y of [2,5.53,8.59])sash(side,x,y,1.63,y>7?1.28:1.87,3)
      if(i===n-1)continue
      const u=x+f.w/(2*n)
      side.box(u,3.71,.12,.36,7.01,.34,red)
      for(const y of [.58,3.39,4.04,7.02])side.box(u,y,.14,.54,.21,.41,trim)
      side.cyl(u,8.63,.125,.58,.58,.25,red,16,0,pi/2)
      side.cyl(u,8.63,.28,.41,.41,.11,buff,16,0,pi/2)
    }
  }
  for(const k of sides)stack(f,k*(f.w/2-6.3),13.32,-4.79,4,red)
}

export function militaryCollege(s){
  jackson(run(3532,2230,3566,2244),9)
  jackson(run(3625,2247,3643,2206),10)
  const old=run(3595,2247,3623,2259)
  shell(old,10,7.47,4.48,stone,slate)
  for(const k of sides){
    gable(old,k*10.42,6.9,7.45,4.54,stone,7.5)
    stack(old,k*10.41,11.53,-4,2,brick)
  }
  for(const x of [-10.42,-4.65,0,4.65,10.42]){
    const side=face(old,x,Math.abs(x)>8?.17:0)
    for(const y of [2.03,5.64])opening(side,0,y,2.53,2.05,3,1)
    if(Math.abs(x)>8)opening(side,0,9.04,1.02,1.24,2,0)
  }
  const chapel=run(3570,2252,3592,2255)
  shell(chapel,8.44,4.69,4.15,stone,slate)
  for(let i=-3;i<=3;i++){
    lancet(chapel,i*3,1.82,.82,2.17,1,.61)
    for(const k of sides)if(k>0||i===-3)chapel.box(i*3+k*1.5,1.81,.17,.34,5.35,.56,brick)
  }
  // Drinkwater laboratory, detached and hip-roofed at the rear.
  const lab=run(3487,2187,3509,2197)
  shell(lab,12,7.18,3.81,red,slate,true)
  for(const h of [3.56,7.01])lab.box(0,h,.14,lab.w,.25,.31,buff)
  for(const x of [-9,-4.5,0,4.5,9])for(const h of [1.94,5.32])opening(lab,x,h,2.39,2.05,3,2)
  parcel([[3522,2225],[3613,2263],[3598,2270],[3521,2254]],lawn)
  path([[3561,2267],[3566,2245],[3584,2221],[3624,2207]],3.15)
  boundary([[3514,2252],[3557,2261]],1.05)
  boundary([[3564,2265],[3598,2271],[3619,2277],[3626,2260]],1.05)
  belt(s,[[3534,2197],[3578,2217],[3609,2231]],7.2,14)
  belt(s,[[3653,2191],[3673,2145],[3701,2081]],6.4,16)
  belt(s,[[3711,2061],[3741,1994]],6.4,16)
  belt(s,[[3630,2299],[3692,2337],[3832,2444]],7.6,23)
}

// OS 25-inch SP 5505. Soldiers of Oxfordshire Museum, A Brief History
// of Cowley Barracks (SOFO 3639), and the NW view in Tales from the
// Supply Depot, Cowley Barracks Postcard (19 July 2020). Four-storey
// Charlbury stone keep, narrow rising stair lights, stepped gateway
// and cross gables flanking the entrance. Earth 4155,1380 shows the
// replacement campus. Heights, parade markings and rear bays inferred.
function keep(){
  const f=run(4091,1385,4082.5,1400)
  masonry(f,0,7.43,-7.2,f.w,16.86,14.4,stone)
  f.block(0,-7.2,f.w,14.4)
  const centre=face(f,0,-7.2)
  for(let i=0;i<4;i++){
    const side=face(face(centre,0,0,i*pi/2),0,i%2?f.w/2-.11:7.1)
    const w=i%2?14.4:f.w
    crest(side,w,15.29,i%2?8:9)
    for(const y of [2.4,6.51,10.4])side.box(0,y,.11,w,.21,.33,buff)
    for(let j=0;j<15;j++)side.box(w*((j+.5)/15-.5),14.92,.22,.28,.49,.41,trim)
    for(let j=0;j<4;j++){
      const x=w*((j+.5)/4-.5)
      if((i===0&&j===0)||(i===3&&j===3))continue
      for(const h of [1.47,4.4,8.44,12.54])opening(face(side,0,.15),x,h,1.07,h<2?1.03:2.19,2,0)
    }
  }
  const stair=face(f,-6.38,-2)
  masonry(stair,0,8.94,0,5.48,19.62,5.74,buff)
  stair.obstacle(0,0,5.48,5.74)
  for(let i=0;i<4;i++){
    const front=face(face(stair,0,0,i*pi/2),0,2.86)
    crest(front,5.69,18.17,4)
    for(let j=0;j<4;j++)for(const y of [6.22,10.23,15.93]){
      front.box(-1.86+j*1.24,y+(y<14?j*.51:0),.04,.22,1.4,.37,iron)
    }
  }
  stair.cyl(0,21.52,0,.055,.077,5.82,oak,8)
}

function gates(){
  const f=run(4077.5,1403.7,4072,1412.7)
  for(const k of sides){
    for(const [x,w,h] of [[3.95,2.59,3.24],[2.43,.85,4.34],[4.94,.67,3.69]]){
      masonry(f,x*k,h/2-.46,0,w,h+.92,.92,stone)
      f.box(x*k,h,0,w+.18,.19,1.08,trim)
      f.obstacle(x*k,0,w,.97)
    }
    f.box(k*2.04,2.03,0,.57,4.84,1.07,buff)
    f.obstacle(k*2.04,0,.57,1.07)
    f.box(k*4.12,1.48,.49,.84,.56,.12,iron)
  }
  arch(f,0,2.63,1.88,1.09,0,.69,buff)
  f.box(0,4.07,0,4.91,.85,.97,stone)
  f.box(0,4.66,0,3.1,.52,.91,buff)
  f.box(0,5.01,0,1.1,.65,1,stone)
  f.box(0,5.53,0,.62,.45,.78,trim)
}

function quarters(f,d,h,n){
  const rear=shell(f,d,h,d*.357,stone,slate)
  for(const side of [f,rear]){
    side.box(0,h-.26,.04,f.w,.29,.26,buff)
    for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5)
      if(i%5===2)door(side,x,1.16,2.48)
      else sash(side,x,1.98,1.45,1.73)
      if(h>5)sash(side,x,5.34,1.29,1.68)
    }
  }
  for(let j=1;j<n;j+=4)stack(f,f.w*(j/n-.5),h+d*.31,-d/2,3,red)
}

export function barracks(s){
  keep()
  gates()
  boundary([[4072,1413],[4021,1494],[4150,1565],[4190,1499]],2.09)
  boundary([[4078,1403],[4128,1310],[4258,1418],[4198,1498]],2.09)
  // Flanking accommodation, central blocks and the hospital outside.
  const west=run(4065,1420,4041,1459)
  quarters(west,10.98,6.61,10)
  for(const x of [-18.31,-5.1,4.3,18.31]){
    gable(west,x,7.06,6.51,4.01,stone,6.68)
    opening(face(west,0,.22),x,8.02,1.07,1.63,2,0)
  }
  for(const [a,b,A,B,d,h,n] of [
    [4099,1384,4126,1341,6.7,5.98,12],[4135,1366,4196,1403,7.9,6.92,14],
    [4138,1394,4187,1423,8.53,6.94,12],[4133,1334,4206,1380,5.5,4.39,16],
    [4214,1419,4222,1401,10.7,6.76,5],[4215,1475,4252,1417,8.63,5.48,12],
    [4132,1508,4086,1481,9.21,6.12,12],[4104,1523,4084,1511,8.8,5.3,5],
    [4119,1541,4129,1525,5.33,5.33,4],[4164,1560,4184,1527,8.77,6.55,9]
  ])quarters(run(a,b,A,B),d,h,n)
  for(const r of [[4032,1472,4046,1481,5],[4030,1487,4049,1498,4],[4194,1565,4203,1550,4],
    [4261,1449,4285,1466,5],[4274,1439,4294,1454,6]])outbuilding(...r)
  parcel([[4104,1410],[4206,1473],[4192,1517],[4172,1522],[4068,1461]],gravel)
  path([[4066,1463],[4092,1410],[4106,1388]],3.3)
  path([[4026,1491],[4150,1556],[4176,1518]],3.3)
  belt(s,[[4005,1502],[3953,1585],[3916,1671]],7.5,17)
  belt(s,[[4150,1568],[4230,1605]],8.8,14)
  belt(s,[[4171,1238],[4247,1119]],8.4,16)
  // Wood Farm and the dense western edge of Magdalen Wood.
  house(4117,644,4147,628,7.5,5.45,3,stone,3)
  outbuilding(4153,621,4178,612,7.5,4.52)
  outbuilding(4160,651,4181,641,8)
  outbuilding(4115,613,4119,624,5)
  for(let j=0;j<11;j++){
    const x=4127+j*20
    belt(s,[[x,758-j*7],[x+85,960-j*8]],10.87+j%4,14)
  }
}
