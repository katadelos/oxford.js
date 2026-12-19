import {site} from '../../core/site.js'
import {face,shell,arch,opening,sash,pitch,stack,pediment,sides,pi,trim,oak,iron,pane,slate} from '../central/highSouthStone.js'
import {gabled,oriel,ashlar,wash,honey,rubble,stoneRoof,parapet,archway,green,shop,pentice,threshold} from './burfordStone.js'
import {path,parcel,gravel} from '../../landscape/cover.js'

const lead='#585652',brass='#bc9957',chalk='#e9dfbf',brick='#975d47',bluePaint='#2e3847'

function clock(f,x,y){
  const z=2.43
  for(const k of sides){
    f.box(x+k*.18,y-.59,1.26,.185,.29,2.68,oak)
    f.beam(x+k*.24,y-.41,.075,x+k*.24,y-.42,z,.055,iron)
    const d=face(f,x+k*.213,z,k*pi/2)
    d.cyl(0,y,0,.644,.644,.12,lead,24,0,pi/2)
    d.cyl(0,y,.077,.568,.568,.036,chalk,24,0,pi/2)
    for(let i=0;i<12;i++)d.box(.469*Math.sin(i*pi/6),y+.469*Math.cos(i*pi/6),.12,.037,.131,.047,iron,0,-i*pi/6)
    d.beam(0,y,.14,.162,y+.371,.14,.047,iron)
    d.beam(0,y,.14,-.259,y+.129,.14,.06,iron)
    d.ball(0,y,.177,.055,.055,.055,brass)
  }
  f.cyl(x,y,z,.624,.624,.414,lead,24,pi/2)
  f.cyl(x,y-.835,z,.089,.192,.315,brass,10)
  f.ball(x,y-1.02,z,.068,.094,.068,iron)
}

// 126 High Street. Liddell, Oxfordshire (1909) p.103 and Architectural
// Review LI (1922) p.89. Both show the enclosed lock-up and engine bay,
// barred side openings, stair, projecting clock and plain rendered front.
// NHLE 1224632 describes the open arcade after the removal of the infill.
export function tolsey(f){
  const w=f.w,h=6.14,d=7.12
  f.box(0,4.51,-d/2,w,3.26,d,wash)
  f.box(0,2.87,-d/2,w+.25,.29,d+.21,oak)
  f.box(0,2.89,.085,w+.31,.178,.282,trim)
  f.box(0,1.01,-d/2-.51,w-.32,3.96,d-1.07,rubble)
  f.block(0,-d/2-.51,w-.32,d-1.07)
  for(const k of sides){
    const x=k*w/4
    gabled(f,x,w/2,6.14,d+.22,2.97,wash)
    oriel(f,x,5.18,3.06,1.54,'#887966',.416,4)
    f.box(x,h,.16,w/2+.025,.19,.37,trim)
  }
  for(let j=0;j<5;j++){
    const x=(j-2)*(w-.54)/4
    f.cyl(x,.98,-.249,.242,.274,3.91,ashlar,8)
    f.cyl(x,2.52,-.249,.378,.267,.28,trim,8)
    f.box(x,2.673,-.25,.72,.152,.75,trim)
    f.obstacle(x,-.249,.54,.54)
  }
  for(const z of [-1.93,-5.19]){
    const p=face(f,w/2-.15,z,pi/2)
    p.box(0,1.97,.031,1.88,.56,.12,pane)
    for(let i=-5;i<=5;i++){
      const x=i*.165,y=.31*Math.sqrt(1-(i/6)**2)
      p.box(x,2.23+y/2,.028,.165,y,.128,pane)
      p.box(x,1.962+y/2,.095,.051,.566+y,.08,iron)
    }
    arch(p,0,2.22,.971,.32,.143,.139,ashlar)
    p.box(0,1.65,.078,2.09,.156,.281,trim)
  }
  const spacing=(w-.54)/4
  for(const x of [-spacing*1.5,-spacing*.5,spacing*.5,spacing*1.5]){
    const bay=face(f,x,-.83)
    if(x>2){
      bay.box(0,1.278,-.05,spacing-.21,3.12,.38,ashlar)
      opening(bay,0,2.16,spacing-.61,.62,6,0,iron)
    }else if(x>0){
      bay.box(0,1.72,-.07,spacing-.42,1.88,.28,oak)
      for(let i=0;i<4;i++)bay.box(0,.11+.185*i,.71-.219*i,spacing-.56,.22,.39,rubble)
    }else{
      bay.box(0,1.22,-.059,spacing-.16,2.94,.354,'#73624a')
      for(let i=-3;i<=3;i++)bay.box(i*.237,1.24,.137,.023,2.48,.053,oak)
      for(const y of [.66,1.95])bay.box(0,y,.145,spacing-.245,.097,.1,iron)
    }
  }
  f.box(w/4,7.43,.084,.65,.93,.159,oak)
  clock(f,w/4,7.66)
  f.box(0,4.77,.144,.1,2.59,.098,iron)
  f.box(0,6.074,.131,w,.131,.145,iron)
}

// The former George: NHLE 1224560 and Gretton, The Burford Records
// (1920), plate IV. A yard entered through the tall centre gable.
// This was no longer a coaching inn in the Edwardian period.
export function george(f){
  archway(f,8.27,6.12,3.07,honey,2.95,false)
  gabled(f,0,f.w,6.12,8.3,3.34,honey)
  for(const k of sides)sash(f,k*.673,4.78,1.033,1.606)
  opening(f,0,7.08,1.53,.95,3,1)
  f.ball(0,9.58,.115,.122,.216,.122,rubble)
  stack(f,-1.68,9.12,-1.91,2,rubble)
  arch(f,0,2.53,1.71,.91,.109,.119,trim)
}

// NHLE 1223880. Gretton plate XIII for the brick storeys, pilasters,
// stone keys, parapet panels, projecting hood and square coach entry.
// The undercroft is deliberately open through to the stable court.
export function bull(f){
  const h=9.16,d=8.42,w=f.w,u=w/4,x=-w/2+2.02
  f.box(0,6.13,-d/2,w,h-3.1,d,brick)
  f.box(0,9.52,-d/2,w,.835,d,brick)
  pitch(f,0,h,-d/2,w,d,2.22,stoneRoof,ashlar)
  const spans=[[-w/2+.263,.526],[1.74,w-3.48]]
  for(const [a,b] of spans){
    f.box(a,.98,-d/2,b,4.21,d,honey)
    f.block(a,-d/2,b,d)
  }
  f.box(0,3.19,.074,w+.28,.187,.718,trim)
  f.box(x,3.17,.572,3.93,.142,1.38,lead)
  for(const k of sides){
    f.box(k*(w/2-.369),6.08,.13,.533,5.87,.378,ashlar)
    f.box(k*(w/2-.369),8.81,.166,.739,.319,.51,trim)
    f.box(k*(w/2-.369),3.59,.19,.774,.582,.52,trim)
    f.beam(x+k*1.58,2.54,.013,x+k*1.58,3.14,1.08,.134,oak)
  }
  for(let i=0;i<4;i++){
    const a=(i-1.5)*u
    for(const y of [4.81,7.57]){
      sash(f,a,y,1.214,1.845)
      for(let k=-1;k<=1;k++)f.box(a+k*.657,y+1.135,.123,.213,.492,.185,trim,0,-k*.34)
      f.box(a,y-.973,.154,1.41,.163,.35,trim)
      f.box(a,y-1.161,.04,1.28,.286,.14,ashlar)
    }
    f.box(a,9.505,.043,1.46,.42,.126,trim)
    if(i)sash(f,1.029+(i-2)*2.017,1.72,1.08,1.44)
  }
  threshold(f,w/2-.888)
  f.box(0,9.033,.122,w+.36,.296,.659,trim)
  f.box(0,9.964,.04,w+.216,.176,.339,trim)
  f.sign('BULL HOTEL',.928,3.121,.466,2.68,.398,green,chalk)
  stack(f,w/2-.59,h+1.96,-3.28,3,rubble)
}

// Gretton IX, London House to the north and the three projecting
// oriels of 111–113. The plate shows a shop and a butcher's stall
// under the pentice. NHLE 1224037. Occupier lettering omitted.
export function oriels(f){
  const h=5.68,d=7.29,u=f.w/3
  shell(f,d,h,3.21,wash,stoneRoof)
  for(let i=-1;i<=1;i++){
    const x=i*u
    gabled(f,x,u,h,d*.66,2.36,wash)
    for(const k of sides)f.beam(x+k*u/2,h,.236,x,8.06,.236,.144,oak)
    oriel(f,x,4.71,2.82,1.496,oak,.528,4)
    f.box(x,5.585,.295,2.66,.128,.77,stoneRoof,0,0,.21)
    shop(f,x+(i===1?0:.239),u-(i===1?.063:1.02),i===0?green:oak,.511)
    if(i<1)threshold(f,x-u/2+.465,green)
  }
  pentice(f,f.w+.13,3.12,1.13)
  stack(f,-f.w/2+.62,8.24,-d/2,3,brick)
}

// The Wesleyan chapel occupies the converted Jordan mansion. NHLE
// 1223964 and 1223874: 1849 conversion, five bays, basement, fluted
// pilasters and balustrade, central steps over the basement approach.
export function chapel(f){
  const d=13.39,h=8.87,u=f.w/5
  shell(f,d,h,3.04,ashlar,slate)
  for(let j=0;j<6;j++){
    const x=(j-2.5)*(f.w-.46)/5
    f.box(x,5.248,.164,.347,6.82,.37,trim)
    for(const k of sides)f.box(x+k*.088,5.231,.367,.037,6.12,.053,honey)
    for(const y of [2.161,8.455])f.box(x,y,.131,.615,.347,.609,trim)
  }
  for(let j=-2;j<=2;j++){
    const x=j*u
    sash(f,x,6.868,1.283,2.06)
    f.box(x,5.539,.124,1.39,.413,.266,trim)
    if(j){
      sash(f,x,3.832,1.305,2.216)
      opening(f,x,1.174,1.027,.88,2,1)
      arch(f,x,1.603,.6,.284)
    }
    f.box(x,7.998,.235,.25,.415,.314,trim)
  }
  f.box(0,1.961,.138,f.w,.219,.474,trim)
  f.box(0,8.768,.22,f.w+.37,.446,.66,trim)
  f.box(0,9.026,.177,f.w+.55,.215,.846,ashlar)
  for(let i=0;i<38;i++)f.cyl(f.w*(i/37-.5),9.56,.057,.111,.147,.87,trim,6)
  f.box(0,9.986,.064,f.w+.33,.151,.38,trim)
  f.box(0,2.861,.079,1.6,3.541,.191,oak)
  opening(f,0,4.318,1.495,.559,3,0)
  for(const k of sides)for(let i=0;i<8;i++)f.box(k*.957,1.45+.412*i,.197,i%2?.4:.53,.37,.383,trim)
  pediment(f,0,4.922,2.53,.667)
  for(let i=0;i<5;i++)f.box(0,.074+.209*i,2.67-i*.431,2.743,.224,.495,honey)
  for(const k of sides){
    f.box(k*1.352,.553,1.724,.234,1.151,2.516,trim)
    const w=f.w/2-1.39,x=k*(w/2+1.39)
    f.box(x,.026,6.47,w,.732,.352,rubble)
    f.obstacle(x,6.47,w,.352)
    for(let i=0;i<24;i++)f.box(x+w*(i/23-.5),1.01,6.47,.039,1.34,.04,iron)
    f.box(x,1.487,6.47,w,.064,.077,iron)
    f.box(k*1.401,.807,6.47,.467,2.186,.471,ashlar)
    f.box(k*1.401,1.922,6.47,.59,.214,.595,trim)
  }
  parcel([f.point(-f.w/2,0),f.point(f.w/2,0),f.point(f.w/2,6.5),f.point(-f.w/2,6.5)],gravel)
  path([f.point(0,0),f.point(0,8.5)],2.58)
}

// Three storeys of round-headed windows immediately above the
// Tolsey (Architectural Review LI, p.89). Keep the short return
// separate from the taller block to follow the falling yard.
export function tallHouse(f){
  const d=6.42
  shell(f,d,9.14,2.67,ashlar,slate)
  parapet(f,9.14)
  for(let i=-1;i<=1;i++){
    const x=f.w*i/3
    for(const y of [1.7,4.9,7.71]){
      if(i===-1&&y<2){
        threshold(f,x,oak,2.51)
        arch(f,x,2.64,.817,.817)
      }else{
        f.cyl(x,y+.598,.043,.618,.618,.092,pane,14,0,pi/2)
        sash(f,x,y,1.24,1.62,2)
        arch(f,x,y+.599,.683,.682,.114,.119,trim)
        f.box(x,y+1.272,.103,.238,.323,.244,trim)
      }
    }
  }
  for(const k of sides)f.box(k*(f.w/2-.209),4.21,.13,.401,9.67,.357,honey)
  for(const y of [3.38,6.442])f.box(0,y,.093,f.w+.06,.177,.37,trim)
  stack(f,-f.w/2+.69,11.25,-d/2,3,rubble)
}

// 164 High Street, William Wilkinson's 1869 police station. NHLE
// 1224739, OS Police Station and letter box below the grass bank.
export function policeCourt(front){
  // Set the datum a little behind the threshold, between the levels
  // of the lower street and the higher court at the rear.
  const [a,b]=front.point(0,-3.72),[x,z]=front.point(1,-3.72)
  const f=site(0,-3.72,a,b,Math.atan2(z-b,x-a))
  f.w=front.w
  const d=7.41,h=6.39
  shell(f,d,h,3.56,rubble,'#855949')
  for(const k of sides){
    stack(f,k*(f.w/2-.632),9.49,-d/2,3,rubble)
    for(const y of [1.791,5.129])opening(f,k*4.34,y,2.458,1.847,y<3?3:2,1,trim)
    f.box(k*4.34,3.23,.125,5.58,.17,.279,trim)
    f.beam(k*1.57,3.23,.125,k*1.36,3.71,.125,.172,trim)
    const w=f.w/2-1.34,x=k*(w/2+1.34)
    f.box(x,.044,.821,w,.637,.36,honey)
    for(let i=0;i<25;i++)f.box(x+(i/24-.5)*w,.813,.822,.042,1.24,.043,iron)
    f.box(x,1.289,.825,w,.07,.073,iron)
    f.obstacle(x,.821,w,.36)
  }
  opening(f,0,5.178,1.829,1.557,2,1,trim)
  f.box(0,3.716,.118,2.81,.165,.379,trim)
  threshold(f,0,bluePaint,2.37)
  arch(f,0,2.438,.912,.502)
  f.sign('POLICE',0,3.287,.144,1.918,.405,bluePaint,trim)
}
