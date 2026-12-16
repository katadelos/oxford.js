import {placed} from '../core/placement.js'
import {masonry} from '../districts/west/castle.js'
import {tree} from '../landscape/trees.js'

// Pembroke PMB/N/1/1 (2–4), Wheeler & Day c.1875. OS centre lines in
// SP metres, with ridge and eaves heights from the EA surface profile.
export function pembroke(s){
  const stone='#c4ae8b',pale='#e0cda9',buff='#b49c78',lead='#565458',ash='#d3bd99'
  const oak='#4b3023',iron='#302f28',D=[-1,1],pi=Math.PI
  function light(f,x,y,w,h,n=2){
    const b=f.box
    b(x,y,0,w+.27,h+.28,.22,ash)
    b(x,y,-.131,w,h,.074,'#334044')
    for(let j=1;j<n;j++)b(x+w*(j/n-.5),y,-.178,.096,h,.13,pale)
    b(x,y+h*.19,-.185,w,.084,.091,ash)
    b(x,y-h/2-.12,-.13,w+.44,.145,.37,buff)
    b(x,y+h/2+.18,-.15,w+.53,.135,.37,pale)
    for(const k of D)b(x+k*(w/2+.19),y+h/2+.05,-.19,.128,.3,.21,pale)
  }
  function arch(f,x,r,y,dy,passage=false){
    const b=f.box
    if(!passage){
      b(x,y/2,0,r*2,y,.25,oak)
      b(x,y+.17,-.01,r*1.61,.37,.19,oak)
      for(let j=-3;j<=3;j++)b(x+j*r/4,y/2,-.14,.023,y,.035,iron)
      for(const v of [.45,1.72])b(x,v,-.164,r*1.74,.082,.048,iron)
      b(x+r*.48,1.05,-.195,.103,.11,.081,'#c19c52')
    }
    for(const k of D){
      b(x+k*(r+.09),y/2,-.1,.28,y+.08,.42,pale)
      b(x+k*(r+.09),.24,-.13,.42,.48,.5,buff)
      for(let j=0;j<12;j++){
        const a=pi*j/24,A=a+pi/24
        const u=r*Math.cos(a),v=r*Math.cos(A)
        const h=dy*(.65*Math.sin(a)+.35*(1-Math.cos(a))),H=dy*(.65*Math.sin(A)+.35*(1-Math.cos(A)))
        f.beam(x+k*u,y+h,-.22,x+k*v,y+H,-.22,.241,pale)
        if(passage)b(x+k*(u+v)/2,y+(dy+(h+H)/2)/2,.01,u-v+.015,dy-(h+H)/2+.07,.43,stone)
      }
    }
    b(x,y+dy+.22,-.16,2*r+.9,.17,.51,ash)
  }
  function battlement(f,w,y){
    const n=Math.round(w/1.36)
    f.box(0,y,0,w,.29,.66,pale)
    for(let i=0;i<n;i++){
      const u=w*((i+.5)/n-.5)
      f.box(u,y+.42,0,.71,.73,.47,stone)
      f.box(u,y+.8,0,.8,.105,.56,pale)
    }
  }
  function roof(f,w,d,h,r){
    for(const k of D){
      f.box(0,h+r/2,k*d/4,w+.11,.148,Math.hypot(d/2,r)+.2,lead,0,0,k*Math.atan2(r,d/2))
      f.gable(k*(w/2-.12),h,0,.26,r,d,stone)
    }
    f.box(0,h+r,0,w+.18,.18,.21,ash)
  }
  function range(x,z,X,Z,d,h,r,n,type='',opening=null){
    const w=Math.hypot(X-x,Z-z),a=(x+X)/2,b=(z+Z)/2
    const p=placed(s.level(a,b),a,b,Math.atan2(z-Z,X-x),0)
    const gate=opening===null?null:opening-w/2
    function mass(l,u){
      const m=(l+u)/2
      masonry(p,m,h/2-.41,0,u-l,h+.82,d,stone,0,'ashlar')
      p.block(m,0,u-l,d)
    }
    if(gate===null)mass(-w/2,w/2)
    else{
      mass(-w/2,gate-1.65);mass(gate+1.65,w/2)
      p.box(gate,(h+3.92)/2,0,3.31,h-3.92,d,stone)
      for(const k of D)p.box(gate+k*1.61,1.4,0,.187,3.02,d,oak)
      for(let i=-2;i<=2;i++)p.box(gate,3.87,i*d/5,3.37,.2,.24,oak)
    }
    roof(p,w,d,h,r)
    for(const k of D){
      const f=placed(p,0,-k*d/2,k<0?pi:0,0)
      if(gate!==null&&w<35)arch(f,k*gate,1.6,2.67,1.25,true)
      if(type==='old')battlement(f,w,h)
      else f.box(0,h-.1,0,w,.32,.49,pale)
      for(let i=0;i<n;i++){
        const u=w*((i+.5)/n-.5)
        if(gate!==null&&Math.abs(k*gate-u)<(type==='old'?3.78:2.19))continue
        if(type==='hall'||type==='chapel'){
          const y=type==='hall'?6.88:5.03
          light(f,u,y,2.53,5.09,3)
          if(type==='hall'){
            f.box(u-w/n/2,5.88,-.21,.57,12.14,.81,buff)
            for(const v of [1.2,5.2,9.2,11.94])f.box(u-w/n/2,v,-.31,.76,.21,.97,pale)
            f.beam(u-1.46,y+2.64,-.2,u,y+4.52,-.2,.19,pale)
            f.beam(u+1.46,y+2.64,-.2,u,y+4.52,-.2,.19,pale)
            light(f,u,1.83,1.75,1.47)
          }else{
            f.box(u-w/n/2,4.92,-.1,.67,10,.47,ash)
            for(let j=0;j<16;j++){
              const t=(j+.5)*pi/16
              f.box(u+1.35*Math.cos(t),y+2.49+1.35*Math.sin(t),-.14,.29,.24,.3,pale,0,0,t)
            }
          }
          continue
        }
        if(i%5===2)arch(f,u,.77,2.19,.52)
        else light(f,u,2.01,1.85,1.68)
        light(f,u,5.53,1.87,2.21)
        if(h>10.5)light(f,u,9.08,1.73,1.78)
        if(type==='old'&&i%2===0){
          f.box(u,h+.91,1.17,2.73,2.42,1.75,ash)
          light(placed(f,u,.28,0,0),0,h+1.23,2.27,1.36,3)
          f.box(u,h+2.18,1.08,2.99,.2,2.06,pale)
        }
      }
      if(type==='old')f.box(0,3.83,-.06,w,.162,.32,pale)
    }
    if(type!=='hall'&&type!=='chapel')for(let j=0;j<w-3;j+=12){
      const u=j-w/2+2
      if(gate!==null&&Math.abs(u-gate)<4)continue
      p.box(u,h+r+.51,0,1.68,3.8,.73,buff)
      for(let i=-1;i<=1;i++)p.box(u+i*.58,h+r+2.36,0,.45,1.64,.63,stone)
      p.box(u,h+r+3.16,0,2.08,.23,.96,pale)
    }
    return p
  }
  // Old Quad. The main passage and the crossing into Chapel Quad are open.
  const front=range(314,523.12,352,528.65,7.25,8.03,3.04,10,'old',13.06)
  range(348.72,531.86,346.63,551.93,6.64,8.12,3.09,5,'old')
  range(311.02,550.09,349.41,554.49,7.01,8.1,3.1,10,'old')
  range(311,527,309.47,547.08,5.54,8,2.98,5,'old',5.56)
  const tower=placed(front,13.06-Math.hypot(38,5.53)/2,0,0,0)
  tower.box(0,12.72,0,7.33,9.6,7.88,stone)
  for(const k of D)tower.box(k*2.64,3.94,0,2.07,8.14,7.88,stone)
  tower.box(0,5.98,0,3.25,4.12,7.88,stone)
  for(let i=0;i<4;i++){
    const t=i*pi/2,d=i%2?3.665:3.94,w=i%2?7.88:7.33
    const f=placed(tower,-d*Math.sin(t),-d*Math.cos(t),t,0)
    if(i%2===0){
      arch(f,0,1.6,2.67,1.25,true)
      light(f,0,6.19,3.37,2.98,4)
    }
    for(const y of [10.31,14.41])light(f,0,y,1.6,2.24)
    for(const y of [8.32,12.31,16.87])f.box(0,y,0,w+.42,.23,.56,pale)
    for(let j=-5;j<=5;j++)f.box(j*.66,16.54,-.16,.24,.45,.33,buff)
    battlement(f,w,17.46)
  }
  // Hall along Beef Lane, Broadgates, and the independent chapel range.
  range(250,506.3,282.6,505.85,9.8,11.89,4.7,7,'hall')
  range(282.6,505.85,309.98,505.41,9.03,11.57,3.94,7)
  range(315.15,501.98,314.37,519.81,10.46,11.83,4.01,4)
  range(252.13,511.1,252.4,540.42,9.32,10.52,4.46,7)
  range(289.3,546.47,307.46,549.05,8.87,10.38,3.03,4,'chapel')
  range(360.7,534.95,380.9,534.02,11.6,8.86,2.9,5)
  for(const [x,z,X,Z] of [[246,539.9,290,543.1],[354,527,361,528],[350,554,380,556]]){
    const f=placed(s.level(x,z),x,z,Math.atan2(z-Z,X-x),0),w=Math.hypot(X-x,Z-z)
    f.box(w/2,1.1,0,w,3.57,.44,buff);f.block(w/2,0,w,.44)
    f.box(w/2,2.88,0,w,.16,.56,pale)
  }
  function lawn(x,z,w,d,a){
    const f=placed(s,x,z,a,0)
    f.box(0,.055,0,w,.087,d,'#727f42')
    for(const k of D){
      f.box(k*w/2,.083,0,.19,.089,d+.13,ash)
      f.box(0,.083,k*d/2,w,.089,.19,ash)
    }
  }
  lawn(328.59,539.56,23.47,12.78,-.13)
  lawn(281.81,526.67,43.79,24.73,-.027)
  for(const [x,z,h] of [[262,540,6.7],[284,540.5,5.4],[243,520,9.12]])tree(s,x,z,h)
}
