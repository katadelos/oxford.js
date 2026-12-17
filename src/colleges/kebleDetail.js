import {placed} from '../core/placement.js'
import {masonry} from '../districts/west/castle.js'

const P=Math.PI,R=P/2,D=[-1,1]
export const red='#a14b38',blue='#493d3c',stone='#dfcca7',buff='#b89770',slate='#62616a'
const glass='#324149',iron='#373334',oak='#563221'
export const face=(b,x,z,a=0)=>placed(b,x,z,a,0)

export function wall(b,x,y,z,w,h,d){
  masonry(b,x,y,z,w,h,d,red,0,'brick')
}

export function pitch(b,w,d,y,h){
  b.gable(0,y,0,w,h,d,red)
  for(const k of D){
    b.box(0,y+h/2,k*d/4,w+.18,.17,Math.hypot(d/2,h)+.24,slate,0,0,k*Math.atan2(h,d/2))
    b.box(0,y,k*d/2,w+.16,.19,.31,blue)
  }
  b.box(0,y+h,0,w+.23,.18,.23,red)
}

export function course(b,w,y){
  b.box(0,y,.015,w,.26,.08,blue)
  b.box(0,y,.037,w,.11,.092,stone)
}

export function zigzag(b,w,y){
  const n=2*Math.round(w/1.45),step=w/n
  for(let i=0;i<n;i++){
    const x=i*step-w/2,h=i%2?.31:-.31
    b.beam(x,y+h,.066,x+step,y-h,.066,.125,stone)
  }
}

export function coping(b,w,y,h){
  const n=Math.floor(w/.35),step=w/n
  for(let i=0;i<n;i++){
    const x=(i+.5)*step-w/2
    for(let j=0;j<Math.floor((1-2*Math.abs(x)/w)*h/.23);j++){
      if((i+j)%2===0)b.box(x,y+.115+j*.23,.013,step,.23,.062,(i+j)%4?stone:blue)
    }
  }
  for(const k of D){
    b.beam(0,y+h,.058,k*(w/2+.1),y-.07,.058,.24,stone)
    b.box(k*w/2,y,.074,.39,.29,.42,buff)
  }
  b.box(0,y+h+.18,0,.13,.74,.13,iron)
  b.box(0,y+h+.33,0,.51,.095,.095,iron)
}

// Each half is tangent to the jamb and meets its opposite at a point.
function arc(r,h,i){
  if(h<=r)return [r*Math.cos(i*R),h*Math.sin(i*R)]
  const radius=(r*r+h*h)/(2*r),a=Math.acos(1-r/radius)*i
  return [r-radius*(1-Math.cos(a)),radius*Math.sin(a)]
}
export function arch(b,x,y,z,w,h,t,c,n=6){
  const colours=Array.isArray(c)?c:[c,c]
  for(const k of D){
    const pt=j=>{
      const [u,v]=arc(w/2,h,j/n)
      return [x+k*u,y+v,z]
    }
    for(let i=0;i<n;i++)b.beam(...pt(i),...pt(i+1),t,colours[i%2])
  }
}

export function window(b,x,y,w,h,n=2,transom=false){
  b.box(x,y,.087,w+.27,h+.25,.115,buff)
  b.box(x,y,.134,w+.12,h+.09,.061,blue)
  b.box(x,y,.171,w,h,.047,glass)
  const step=w/n
  for(let j=0;j<=n;j++){
    const u=x-w/2+j*step
    b.box(u,y,.188,.095,h+.13,.125,stone)
    if(j===n)continue
    const t=y+h/2
    for(const k of D)b.beam(u+step/2,t,.219,u+step*(1+k)/2,t-.24,.219,.073,stone)
  }
  for(let i=1;i<4;i++)b.box(x,y+h*(i/4-.5),.203,w,.034,.028,iron)
  if(transom)b.box(x,y,.23,w,.11,.13,stone)
  b.box(x,y-h/2-.083,.161,w+.47,.151,.35,stone)
  b.box(x,y+h/2+.089,.146,w+.28,.16,.218,n===1?stone:buff)
}

export function tracery(b,x,y,w,h,n){
  const t=y+h
  window(b,x,y+h/2,w,h,n,true)
  b.gable(x,t,.235,.094,w*.59,w,glass,R)
  for(const [d,c] of [[.26,blue],[0,stone]])arch(b,x,t,.268,w+d,w*.66+d*.59,.19,c)
  for(let i=1;i<n;i++){
    const u=x+w*(i/n-.5)
    b.box(u,t+w*.094,.305,.11,w*.23,.12,stone)
    for(const k of D)b.beam(u,t+w*.19,.31,u+k*w/n*.48,t-.07,.31,.099,stone)
  }
  b.cyl(x,t+w*.37,.31,w*.144,w*.144,.097,stone,12,0,R)
  b.cyl(x,t+w*.37,.371,w*.102,w*.102,.06,blue,12,0,R)
}

export function door(b,x,w,y){
  b.box(x,y/2-.19,.118,w,y+.42,.18,oak)
  b.gable(x,y,.12,.2,w*.65,w,oak,R)
  for(const k of D){
    b.box(x+k*(w/2+.08),y/2,.16,.212,y,.34,stone)
    b.box(x+k*(w/2+.082),y,.18,.4,.21,.46,buff)
  }
  arch(b,x,y,.23,w+.16,w*.73,.22,stone)
  arch(b,x,y,.174,w+.54,w*.73+.19,.15,[blue,buff])
  for(let i=-3;i<4;i++)b.box(x+w*i/8,y/2,.215,.026,y,.036,blue)
  for(const v of [.32,y-.29])b.box(x,v,.232,w*.98,.091,.045,iron)
  b.ball(x+.21,1.04,.27,.08,.08,.08,buff)
}

// Parks Road and Liddon Quad, G P Landow, Victorian Web, Butterfield
// plates 2 and 4. Stair lights span two landings, with checkerwork in
// the cross gable and narrow flues rising together in a single stack.
export function stack(b,x,z,y,a=0){
  const f=face(b,x,z,a)
  wall(f,0,y-.57,0,3.28,4.37,.79)
  for(const k of D){
    for(let i=-5;i<=5;i++){
      const u=i*.286
      f.box(u,y+.68,k*.407,.157,1.76,.141,red)
      f.box(u,y+.79,k*.414,.157,.18,.162,stone)
      f.box(u,y+1.46,k*.429,.178,.28,.194,buff)
      if(k>0)f.cyl(u,y+1.99,0,.113,.124,.37,red,8)
    }
  }
  for(const v of [-.23,1.68])f.box(0,y+v,0,3.51,.23,1.11,buff)
  f.box(0,y+1.83,0,3.56,.12,1.16,blue)
}

export function rooms(b,w,bays,stairs=[],entries=[]){
  const step=w/bays.length
  wall(b,0,.18,.062,w,.58,.19)
  for(const y of [.53,3.1,3.62,6.37,7.45,9.7])course(b,w,y)
  for(const y of [1.23,2.56,4.26,5.83,8.31,9.22])b.box(0,y,.014,w,.076,.05,buff)
  zigzag(b,w,6.94)
  for(let i=0;i<bays.length;i++){
    const x=step*(i+.5)-w/2,n=Number(bays[i])
    if(stairs.includes(i)){
      const f=face(b,x,.44),span=Math.min(3.16,step-.05)
      wall(f,0,6.39,-.239,span,7.31,.54)
      for(const y of [3.1,6.37,7.45,9.7])course(f,span,y)
      pitch(face(f,0,-2.25,R),4.5,span,10,1.85)
      coping(f,span,10,1.85)
      tracery(f,0,7.66,1.64,2.14,2)
      window(f,0,5.04,1.54,3.23,2,true)
    }else{
      window(b,x,5.01,.675*n,1.92,n)
      window(b,x,8.59,.64*n,1.65,n)
    }
    if(entries.includes(i))door(b,x,1.54,2.02)
    else window(b,x,1.88,.68*n,1.79,n)
    if(i%5===1)b.cyl(x-step*.465,4.91,.259,.061,.061,9.96,iron,7)
  }
}

// GIGAZINE, Keble dining hall visit, 21 March 2014, P001 (outer
// orders), and A J Paxton, Geograph 8084585 (passage). The arch depth,
// ribs and folded leaves are estimated. Keep a clear route under the vault.
export function gateway(p){
  const b=face(p,-.55,0,R),d=11.5,w=7.6
  for(const k of D){
    wall(b,k*2.85,1.84,0,1.9,5.48,d)
    b.block(k*2.85,0,1.9,d)
    for(let i=0;i<12;i++){
      const [x,y]=arc(1.9,2.14,i/12),[u,v]=arc(1.9,2.14,(i+1)/12)
      b.box(k*(1.9+x)/2,2.44+(y+v)/2,0,1.91-x,v-y+.013,d,red)
      b.box(k*(x+u)/2,2.44+(y+v)/2,0,Math.hypot(x-u,y-v)+.02,.13,d,i%3?red:buff,0,k*Math.atan2(v-y,u-x))
    }
    b.box(k*1.903,1.22,0,.116,2.46,d,blue)
    b.box(k*1.792,1.31,3.53,.127,2.68,1.84,oak)
    for(const y of [.38,2.13])b.box(k*1.717,y,3.53,.066,.105,1.83,iron)
  }
  for(const z of [-5.66,-2,2,5.66]){
    arch(b,0,2.44,z,3.74,2.11,.2,stone,10)
    for(const k of D)b.box(k*1.867,1.2,z,.22,2.49,.27,buff)
  }
  b.cyl(0,4.01,0,.034,.034,1.08,iron,6)
  b.cyl(0,3.19,0,.23,.141,.467,{gas:'#f5d6a1'},6)
  b.cyl(0,3.5,0,.061,.295,.18,iron,6)
  wall(b,0,9.18,0,w,9.2,d)
  pitch(face(p,-.55,0),d,w,13.78,3.06)
  for(const k of D){
    const f=face(b,0,k*d/2,k>0?0:P)
    for(const y of [.61,2.36,3.6,5.52,8.94,10.24,10.79,13.31,13.68]){
      if(y>4.2)course(f,w,y)
      else for(const j of D)course(face(f,j*2.89,0),1.81,y)
    }
    for(const j of D){
      const x=j*3.34
      wall(f,x,6.92,.268,.92,14.05,.72)
      for(const y of [.58,1.37,2.39,3.6,5.52,7.16,8.95,10.25,10.76,13.32,13.74])
        f.box(x,y,.364,1.01,.156,.763,y===5.52||y===10.76?stone:buff)
      f.cyl(x,14.48,.33,.037,.69,1.16,slate,4,0,0,P/4)
    }
    for(const [r,c] of [[0,stone],[.23,blue],[.42,buff]]){
      arch(f,0,2.44,.29,3.8+2*r,2.14+r,.233,c,9)
      for(const j of D)f.box(j*(1.9+r),1.15,.206,.235,2.65,.427,c)
    }
    if(k>0){
      for(const [r,c] of [[0,blue],[.16,stone],[.4,buff],[.57,stone]]){
        arch(f,0,7.31,.48+r*.5,4.81+r*2,2.93+r,.218,c,10)
        for(const j of D){
          f.box(j*(2.405+r),3.61,.308+r*.22,.223,7.48,.57+r*.53,c)
          f.box(j*(2.405+r),7.27,.396+r*.26,.31,.246,.69+r*.49,buff)
        }
      }
      zigzag(f,4.57,5.44)
      for(let i=-2;i<=2;i++){
        const x=i*.772
        f.gable(x,8.19,.175,.09,.56,.72,glass,R)
        arch(f,x,8.16,.252,.778,.61,.111,buff,4)
      }
      window(f,0,7.1,3.86,2.26,5)
    }else{
      window(f,0,7.09,3.69,2.52,5,true)
      zigzag(f,5.75,9.63)
    }
    const side=face(b,k*w/2,0,k*R)
    for(const y of [10.24,10.79,13.31,13.68])course(side,d,y)
    for(const x of [-3.77,0,3.77])window(side,x,11.94,1.23,1.53)
    for(let i=-3;i<=3;i++){
      const x=i*.753
      window(f,x,11.94,.54,1.5,1)
      arch(f,x,12.52,.28,.736,.55,.146,stone,4)
    }
    coping(f,w,13.78,3.06)
    f.cyl(0,14.87,.146,.87,.87,.216,stone,16,0,R)
    f.cyl(0,14.87,.27,.675,.675,.17,blue,16,0,R)
    for(const a of [0,R])f.box(0,14.87,.38,.167,1.5,.16,stone,0,a)
  }
}
