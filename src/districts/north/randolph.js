import {districtPlan} from '../../architecture/districtPlan.js'
import {framedSash} from '../../core/sash.js'
import {placed} from '../../core/placement.js'
import {masonry} from '../../architecture/materials.js'

// Wilkinson's original hotel. Historic England 1369325, Illustrated London
// News, 13 July 1868, and the Lucy ironwork described on 23 October 1889.
// The later west extension and the cinema on Friars Entry are excluded.
const pi=Math.PI,K=[-1,1],buff='#b99b6d',stone='#d7c5a3',pale='#e5d6b6'
const red='#925039',tile='#754637',lead='#635e57',glass='#35444b',iron='#293632',oak='#503b2d'
function body(p,x,z,w,d,h,col=buff){
  masonry(p,x,(h-.92)/2,z,w,h+.92,d,col,0,'brick')
  p.block(x,z,w,d)
}
function roof(p,w,d,h,r,col=tile){
  p.gable(0,h,0,w,r,d,buff)
  for(const k of K)p.box(0,h+r/2,k*d/4,w+.23,.18,Math.hypot(r,d/2)+.43,col,0,0,k*Math.atan2(r,d/2))
  p.box(0,h+r,0,w+.28,.19,.26,lead)
}
function stack(p,x,z,y,n=3){
  p.box(x,y,z,.92,4.65,n*.49+.29,buff)
  for(const h of [1.74,2.18,2.41])p.box(x,y+h,z,1.25,.16,n*.49+.54,stone)
  for(let j=0;j<n;j++)p.cyl(x,y+2.78,z+(j-(n-1)/2)*.49,.155,.19,.63,red,9)
}
function pointed(p,x,y,w,h,col){
  // Two shallow sweeps meeting at the apex.
  for(const k of K){
    let u=x+k*w/2,v=y
    for(let j=1;j<=5;j++){
      const t=j/5,a=x+k*w*.5*(1-t*t),b=y+h*(1.39*t-.39*t*t)
      p.beam(u,v,.25,a,b,.25,.137,col)
      u=a;v=b
    }
  }
}
function sash(p,x,y,w,h,lights=2){
  framedSash(p.box,x,y,0,w,h,glass,pale,stone,lights,4)
}
function pair(p,x,y,h,w=1.91){
  sash(p,x,y,w,h)
  const R=w/2,Y=y+h/2
  for(const k of K){
    const u=x+k*R/2
    for(let i=0;i<7;i++){
      const t=(i+.5)/7
      p.box(u,Y+t*.71,.157,R*(1-t*t),.108,.078,glass)
    }
    pointed(p,u,Y,R,.73,stone)
    p.box(x+k*R,Y,.23,.39,.19,.39,pale)
  }
  p.cyl(x,y,.28,.086,.11,h,pale,9)
  for(const k of K)p.box(x,y+k*(h/2-.03),.24,.35,.19,.43,stone)
  pointed(p,x,Y,w+.27,1.04,pale)
}
function dormer(p,x,y,z,w,r){
  const f=placed(p,x,z,0,y)
  f.box(0,.51,-.97,w,1.04,2.12,buff)
  f.gable(0,1.03,-.98,2.15,r,w,stone,pi/2)
  for(const k of K){
    f.box(k*w/4,1.03+r/2,-.98,Math.hypot(w/2,r)+.2,.16,2.46,tile,0,-k*Math.atan2(r,w/2))
    f.beam(k*(w/2+.11),.98,.22,0,1.1+r,.22,.16,pale)
  }
  sash(f,0,.79,w*.64,1.27)
}
function oriel(p,x){
  p.box(x,6.68,.59,2.49,3.68,1.22,buff)
  for(const y of [4.87,5.13,8.32,8.63])p.box(x,y,.58,2.89,.17,1.53,stone)
  const front=placed(p,x,1.19,0,0)
  sash(front,0,6.74,2.11,2.77,3)
  for(const k of K){
    const f=placed(p,x+k*1.25,.61,k*pi/2,0)
    sash(f,0,6.74,.79,2.77,1)
    p.beam(x+k*.93,3.77,.12,x+k*.93,4.79,1.23,.22,stone)
    p.box(x+k*1.22,6.74,1.21,.17,3.26,.29,pale)
  }
}
function elevation(p,w,n,wing,entry=false){
  const step=w/n,h=wing?18.44:15.47
  for(const y of [.59,4.66,8.69,12.59,15.48,h-.31,h])
    p.box(0,y,.064,w+.07,.18,y>h-.36?.72:.36,stone)
  for(let i=0;i<w/.49;i++)p.box(i*.49-w/2+.21,h-.53,.23,.16,.46,.41,pale)
  for(let i=0;i<n;i++){
    const x=step*(i-(n-1)/2),centre=i===(n-1)/2
    if(!entry||!centre)pair(p,x,2.03,2.55,2.24)
    if(wing&&centre)oriel(p,x)
    else pair(p,x,6.37,2.2)
    pair(p,x,10.37,2.04)
    sash(p,x,14.03,1.68,1.69)
    if(wing)sash(p,x,16.89,1.51,1.63)
    if(centre&&wing){
      p.gable(0,h,.04,.52,4.17,5.33,buff,pi/2)
      for(const k of K)p.beam(k*2.82,h-.11,.35,0,h+4.31,.35,.19,stone)
      const f=placed(p,0,.32,0,0)
      sash(f,0,h+1.03,1.88,1.65,3)
      f.cyl(0,h+2.56,.09,.34,.34,.21,stone,12,0,pi/2)
      f.cyl(0,h+2.56,.22,.23,.23,.12,glass,12,0,pi/2)
      f.cyl(0,h+4.56,0,.033,.11,.74,iron,7)
    }else dormer(p,x,h+.29,-.99,1.77,1.39)
  }
  for(const k of K){
    p.cyl(k*(w/2-.17),h/2,.13,.086,.1,h,iron,7)
    for(let j=0;j<h/.76;j++)p.box(k*(w/2-.26),.34+j*.76,.04,.52,.32,.24,stone)
  }
}
function entrance(p){
  p.box(0,2.07,.04,3.18,4.14,.28,stone)
  p.box(0,1.88,.21,2.72,3.76,.28,oak)
  for(const k of K){
    p.box(k*.67,2.22,.38,1.03,1.97,.11,glass)
    p.box(k*.67,.61,.36,1.02,.81,.14,'#735239')
    p.box(k*.19,1.39,.47,.075,.53,.085,'#c4984f')
    p.cyl(k*1.55,2.13,.31,.14,.2,4.26,stone,12)
  }
  pointed(p,0,3.43,3.46,1.54,pale)
  // Glazed carriage shelter, on iron columns at the kerb.
  for(const k of K){
    const x=k*2.19
    p.cyl(x,1.95,3.81,.068,.098,4.04,iron,9)
    for(const y of [.19,.61,3.73,3.94])p.cyl(x,y,3.81,.16,.16,.14,iron,10)
    for(const j of K)p.beam(x,2.91,3.81,x-k*(j>0?.92:0),3.92,3.81-(j<0?.92:0),.088,iron)
    p.box(x,4.02,2.11,.14,.29,4.23,iron)
    p.box(k*1.11,4.42,2.07,2.36,.072,4.24,'#84908d',0,-k*.29)
    for(let j=0;j<=8;j++)p.beam(0,4.79,.52*j,x,4.13,.52*j,.068,iron)
    p.ball(k*1.93,3.05,.79,.26,.42,.26,'#f3dca4')
    p.beam(k*1.93,3.66,.13,k*1.93,3.54,.79,.102,iron)
    p.cyl(k*1.93,3.48,.79,.04,.24,.24,iron,8)
  }
  p.box(0,4.01,4.06,4.53,.26,.21,iron)
  p.sign('RANDOLPH HOTEL',0,4.19,4.19,4.26,.52,iron,'#e6ce95',0)
}

function yardFace(p,w,n,h){
  for(let j=0;j<n;j++){
    const x=((j+.5)/n-.5)*w
    for(let y=2.2;y<h-.75;y+=3.95)sash(p,x,y,1.44,1.91)
  }
  p.box(0,h,.09,w,.23,.29,lead)
}
function range(p,w,d,h,r,n){
  body(p,0,-d/2,w,d,h)
  roof(placed(p,0,-d/2,0,0),w,d,h,r)
  yardFace(placed(p,0,-d,pi,0),w,n,h)
}
function hotel(s){
  const p=placed(s.level(196,-23.1),196,-23.75,pi+.26,0)
  const middle=placed(p,0,-.57,0,0)
  range(middle,17.07,11.42,15.47,5.71,5)
  elevation(middle,17.07,5,false,true)
  entrance(middle)
  for(const k of K){
    const f=placed(p,k*13.68,0,0,0)
    const d=k===1?21.37:27.21
    body(f,0,-d/2,10.29,d,18.44)
    const long=placed(f,0,-d/2,pi/2,0)
    roof(long,d,10.29,18.44,4.32)
    elevation(f,10.29,3,true)
    yardFace(placed(f,0,-d,pi,0),10.29,3,18.44)
    const length=d-12
    for(const j of K){
      const side=placed(f,j*5.145,-d+length/2,j*pi/2,0)
      if(k===-1&&j===-1)continue
      yardFace(side,length,Math.round(length/3.35),18.44)
    }
    for(const i of [4.25,d-5.63])stack(long,i-d/2,0,22.48,4)
    stack(middle,k*7.84,-5.36,20.38)
  }
  const east=placed(p,-18.825,-13.605,-pi/2,0)
  elevation(east,27.21,7,true)
  east.box(0,4.87,1,15.67,.22,2,stone)
  for(const k of K){
    east.box(k*7.79,5.58,1,.063,.084,2,iron)
    east.box(k*4.62,5.58,1.94,6.39,.084,.085,iron)
    for(let i=0;i<33;i++)east.box(k*(1.43+i*.2),5.23,1.94,.043,.74,.046,iron)
    for(let j=0;j<5;j++)east.beam(k*(1.67+j*1.45),3.7,.21,k*(1.67+j*1.45),4.78,1.83,.14,iron)
  }
  // Low service rooms around the internal light court.
  const inner=placed(p,0,-12.05,0,0)
  body(inner,0,-5.12,17.01,10.23,6.24)
  inner.box(0,6.28,-5.12,17.08,.19,10.31,lead)
  for(const k of K){
    inner.box(k*1.77,7.21,-5.12,4.04,.14,7.92,'#738183',0,-k*.467)
    for(let j=0;j<11;j++)inner.beam(0,8.16,-1.18-j*.79,k*3.61,6.34,-1.18-j*.79,.082,iron)
  }
}

// The frontage continuing to Friars Entry and the yard ranges are
// reconstructed from plot divisions. The cinema postdates this view.
function returns(s){
  function plot(a,b,A,B,d,h,col){
    const w=Math.hypot(A-a,B-b),x=(a+A)/2,z=(b+B)/2
    const f=placed(s.level(x,z),x,z,Math.atan2(b-B,A-a),0)
    body(f,0,-d/2,w,d,h,col)
    roof(placed(f,0,-d/2,0,0),w,d,h,d*.29,lead)
    return {f,w}
  }
  for(const [x,z,X,Z,d,h,col,paint] of [
    [221.47,3.91,220.36,-1.46,12.17,10.01,red,'#3f4b44'],
    [221.89,9.71,221.47,3.91,10.11,9.24,'#af8665','#704536'],
    [222.42,17.12,221.89,9.71,10.97,11.31,buff,'#314648'],
    [222.91,21.27,222.42,17.12,11.03,9.54,red,'#5a4030']
  ]){
    const {f,w}=plot(x,z,X,Z,d,h,col)
    for(const k of K){
      for(const y of [5.07,h-1.53])sash(f,k*w*.235,y,Math.min(1.39,w*.32),1.78)
      f.box(k*w*.48,1.67,.08,.24,3.46,.46,stone)
      const W=w/2-1
      f.box(k*(W/2+.72),1.81,.13,W,2.12,.21,glass)
      f.box(k*(W/2+.72),1.81,.27,.068,2.12,.09,paint)
      f.box(k*(W/2+.72),.41,.15,W,.72,.29,paint)
    }
    f.box(0,1.47,.08,1.41,3,.31,paint)
    f.box(0,1.96,.27,1.09,1.56,.11,glass)
    for(const y of [.75,2.93,3.67,h-.29])f.box(0,y,.13,w,.17,.46,stone)
    f.box(0,3.29,.18,w,.56,.41,paint)
    stack(f,w/2-.52,-d/2,h+d*.28-.72,2)
    yardFace(placed(f,0,-d,pi,0),w,2,h)
    if(z>20)yardFace(placed(f,-w/2,-d/2,-pi/2,0),d,4,h)
  }
  const {f,w}=plot(161.11,21.74,185.78,9.17,10.34,9.16,red)
  for(let j=0;j<6;j++){
    const x=w*((j+.5)/6-.5)
    sash(f,x,6.74,1.62,2.03)
    f.box(x,1.77,.08,3.47,3.52,.16,oak)
    for(let i=-4;i<=4;i++)f.box(x+i*.37,1.76,.19,.048,3.43,.061,'#6c523b')
    for(const k of K){
      f.box(x+1.79*k,1.79,.13,.24,3.58,.42,buff)
      for(const y of [.71,2.92])f.box(x+.98*k,y,.24,1.47,.11,.067,iron)
    }
    f.box(x,3.71,.14,3.89,.27,.38,stone)
  }
  yardFace(placed(f,0,-10.34,pi,0),w,7,9.16)
  for(const k of K)stack(f,k*9.81,-5.13,11.77)
  const rear=plot(191.45,32.64,207.74,26.39,6.06,6.33,'#a97752')
  yardFace(rear.f,rear.w,5,6.33)
}

export function randolph(s){
  districtPlan(s,'north/randolph',drawDistrict)
}

export function drawDistrict(s){
  hotel(s)
  returns(s)
}
