import {placed} from '../../core/placement.js'
import {masonry} from '../west/castle.js'
import {tree} from '../../landscape/trees.js'

// Churchyard island on Magdalen Street. OS 25-inch plan and EA roof profile,
// Historic England 1047218, Oxford Illustrated p.48. Carving, tracery and
// the earlier south buttress profiles are interpretations.
const stone='#c9b794',trim='#e0cca6',shade='#927f64',slate='#595750',pane='#354046',oak='#523929'
const pi=Math.PI,both=[-1,1]
function pinnacle(p,x,y,z,r,h){
  p.cyl(x,y+h*.16,z,r,r,h*.32,stone,4,0,0,pi/4)
  p.cyl(x,y+h*.34,z,r*1.13,r*1.13,h*.08,trim,4,0,0,pi/4)
  p.cyl(x,y+h*.67,z,.02,r,h*.63,trim,4,0,0,pi/4)
  p.ball(x,y+h,z,r*.24,r*.38,r*.24,stone)
}
export function light(p,x,y,w,h,n,louvres=false){
  const {box,beam}=p,r=w*.62
  box(x,y+h/2,.04,w+.28,h+.35,.23,trim)
  box(x,y+h/2,.18,w,h,.11,louvres?oak:pane)
  for(let i=0;i<=n;i++)box(x-w/2+i*w/n,y+h/2,.27,.095,h+.14,.15,trim)
  if(louvres){
    for(let i=0;i<11;i++)box(x,y+.12+i*h/11,.23,w,.085,.14,slate,0,0,.42)
  }else{
    for(let i=1;i<h/.44;i++)box(x,y+i*.44,.25,w,.027,.04,shade)
    box(x,y+h*.42,.26,w,.074,.11,stone)
  }
  for(let i=0;i<16;i++){
    const t=(i+.5)/16
    box(x,y+h+r*t,.16,w*(1-t*t),r/16+.009,.12,pane)
  }
  for(const k of both){
    const X=t=>x+k*w*.5*(1-t*t)
    for(let j=0;j<8;j++)beam(X(j/8),y+h+r*j/8,.26,X((j+1)/8),y+h+r*(j+1)/8,.26,.17,trim)
    beam(x+k*w*.23,y+h,.26,x,y+h+r*.58,.26,.079,trim)
  }
  for(let j=0;j<n;j++){
    const a=x+w*((j+.5)/n-.5)
    for(const k of both)beam(a+k*w/n*.5,y+h-.32,.28,a,y+h+.28,.28,.082,trim)
  }
  box(x,y-.13,.18,w+.53,.19,.47,trim)
}
function church(s){
  const p=placed(s.level(255,28),255,28,.101,0)
  const {box}=p
  function range(x,z,w,d,h,r){
    p.block(x,z,w,d)
    masonry(p,x,(h-.8)/2,z,w,h+.8,d,stone)
    p.gable(x,h,z,w,r,d,stone)
    for(const k of both){
      box(x,h+r/2,z+k*d/4,w+.24,.18,Math.hypot(d/2,r)+.22,slate,0,0,k*Math.atan2(2*r,d))
      box(x,h,z+k*d/2,w+.49,.33,.4,trim)
      box(x,.64,z+k*d/2,w+.24,.39,.3,shade)
    }
    box(x,h+r,z,w+.52,.19,.26,trim)
  }
  range(3.1,0,16.1,7.85,8.04,3.56)
  range(.25,-7.14,22.36,6.42,7.38,2.55)
  range(.53,7.21,21.12,6.6,7.18,2.14)
  range(4.57,11.55,13.07,2.08,5.17,1.12)
  for(const k of both){
    const f=placed(p,k<0?.25:.53,k<0?-10.35:10.51,k<0?pi:0,0)
    for(const x of [-8.36,-2.83,2.64,8.09]){
      if(k===1&&x>0)continue
      light(f,x,1.82,3.06,3.35,3)
    }
    for(let j=-2;j<=2;j++){
      f.box(j*5.4,2.51,.46,.64,5.64,1.08,stone)
      for(const h of [1.09,3.19,5.43])f.box(j*5.4,h,.5,.76,.18,1.2,trim,0,0,.22)
    }
    const end=placed(p,k>0?11.43:-10.93,-7.14,k*pi/2,0)
    light(end,0,1.83,3.52,3.91,4)
  }
  light(placed(p,-10.03,7.21,-pi/2,0),0,1.89,3.16,3.21,3)
  light(placed(p,11.15,0,pi/2,0),0,1.89,4.49,4.35,5)
  light(placed(p,11.09,7.21,pi/2,0),0,1.76,3.13,3.48,3)
  const chapel=placed(p,4.57,12.59,0,0)
  for(const u of [-4,0,4])light(chapel,u,1.08,2.29,2.25,3)
  // The west tower rises independently above the three parallel roofs.
  const tower=placed(p,-7.24,0,0,0)
  tower.block(0,0,6.37,7.25)
  masonry(tower,0,8.97,0,6.37,19.34,7.25,stone)
  for(const y of [.68,6.44,12.13,17.49,18.55])tower.box(0,y,0,6.82,.27,7.63,trim)
  for(let i=0;i<4;i++){
    const yaw=i*pi/2,d=i%2?3.185:3.625,w=i%2?7.25:6.37
    const f=placed(tower,d*Math.sin(yaw),d*Math.cos(yaw),yaw,0)
    light(f,0,12.92,2.57,2.61,2,true)
    if(i===3){
      light(f,0,4.46,3.18,4.06,3)
      f.box(0,1.63,.13,2.21,3.4,.36,trim)
      f.box(0,1.55,.37,1.84,3.12,.16,oak)
      for(const k of both)f.beam(k*1.13,3.17,.27,0,4.25,.27,.25,trim)
      for(const y of [.43,2.4])f.box(0,y,.48,1.87,.09,.08,slate)
    }
    for(let j=-2;j<=2;j++)f.box(w*j/5,18.91,-.12,w/9,.74,.49,stone)
    for(const k of both){
      const u=k*(w/2-.47)
      f.box(u,8.57,.26,.59,17.56,.62,stone)
      for(const y of [3.94,8.37,12.14,17.41])f.box(u,y,.27,.73,.19,.86,trim)
    }
    pinnacle(f,w/2-.27,18.64,-.26,.49,2.37)
  }
}
function memorial(s){
  const p=placed(s.level(243.62,-23.45),243.62,-23.45,-.11,0)
  const {cyl}=p
  p.block(0,0,8.33,8.33)
  for(let j=0;j<9;j++)cyl(0,.093+j*.186,0,6.35-j*.39,6.35-j*.39,.192,stone,8,0,0,pi/8)
  for(const [y,r,R,h] of [[1.67,2.72,2.62,4.12],[5.79,2.21,2.18,5.08],[10.87,1.62,1.54,4.42],[15.29,1.09,.19,5.52]]){
    cyl(0,y+h/2,0,R,r,h,stone,6,0,0,pi/6)
    for(const v of [0,.22])cyl(0,y+v,0,r+.22,r+.28,.19,trim,6,0,0,pi/6)
    for(let i=0;i<6;i++){
      const a=i*pi/3,f=placed(p,0,0,a,0)
      const z=r*.868
      if(y>15){
        for(let k=0;k<8;k++)f.ball(0,y+.59*k,z*(1-.096*k),.123,.163,.13,trim)
        continue
      }
      const w=r*.73
      f.box(0,y+h*.44,z,w,h*.57,.17,shade)
      for(const k of both){
        f.box(k*w/2,y+h*.42,z+.1,.137,h*.67,.23,trim)
        f.beam(k*w*.58,y+h*.73,z+.12,0,y+h*1.02,z+.12,.152,trim)
      }
      pinnacle(f,r*.5,y+h*.57,z,.29,h*.61)
      if(y===5.79&&i%2===1){
        f.cyl(0,y+1.89,z+.26,.3,.59,2.52,trim,9)
        f.ball(0,y+3.39,z+.26,.278,.354,.28,trim)
        f.box(0,y+.59,z+.27,1.27,.24,.9,trim)
        for(const k of both)f.beam(k*.39,y+2.96,z+.32,k*.18,y+2.29,z+.74,.28,trim)
      }
    }
  }
  p.box(0,21.19,0,.23,1.51,.22,trim)
  p.box(0,21.47,0,1.08,.21,.22,trim)
}
export function magdalen(s){
  church(s)
  memorial(s)
  railings(s)
  for(const [x,z,h] of [[246,10,12],[258,9,10],[263,12,13],[251,48,9],[266,61,11]])tree(s,x,z,h)
}

// OS north sheet, “Lav.” The footprint is the entrance to the 1895
// underground conveniences, not a house. Oxford History, Gentlemen's
// public conveniences: Jackson's Oxford Journal, 12 Oct 1895, the
// 1920s street view and Lucy's ironwork detail. The cab shelter was
// still at the north end in 1897. Model only the part above ground.
function railings(s){
  const f=placed(s.level(227.33,-67.83),227.33,-67.83,.195,0)
  const iron='#303632'
  f.block(0,0,3.79,7.62)
  f.box(0,-.19,0,4.27,.57,8.41,stone)
  f.box(0,.106,0,3.47,.057,7.44,'#383530')
  for(const k of both){
    const side=placed(f,k*1.86,0,k*pi/2,0)
    const end=placed(f,0,k*3.77,k>0?0:pi,0)
    for(const [g,w,n] of [[side,7.54,38],[end,3.72,19]]){
      g.box(0,.13,0,w,.26,.34,stone)
      for(const y of [.47,1.17])g.box(0,y,0,w,.054,.07,iron)
      for(let i=0;i<n;i++){
        const x=w*(i/n-.5),r=i===0||i===19?.084:.034
        g.box(x,.86,0,1.7*r,1.26,1.7*r,iron)
        for(const y of [.47,.78,1.17,1.39])g.box(x,y,0,2*r+.05,.087,2*r+.05,iron,pi/4)
        g.cyl(x,1.52,0,.006,r+.045,.19,iron,4)
      }
    }
  }
}
