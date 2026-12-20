import {placed} from '../core/placement.js'
import {masonry} from '../architecture/materials.js'

const ash='#bba68a',trim='#e0cda7',buff='#c5ae85',iron='#453e34',glass='#34444a',shade='#927a5c'
const R=Math.PI/2,D=[-1,1],face=(b,x,z,a=0)=>placed(b,x,z,a,0)

function light(b,x,y,n,h,w,point=false){
  b.box(x,y,.048,w+.22,h+.22,.14,trim)
  b.box(x,y,.111,w+.091,h+.093,.087,iron)
  b.box(x,y,.157,w,h,.04,glass)
  for(let j=1;j<n;j++)b.box(x+w*(j/n-.5),y,.2,.098,h+.09,.128,buff)
  if(point){
    for(let j=0;j<n;j++){
      const u=x+w*((j+.5)/n-.5)
      for(const k of D)b.beam(u,y+h/2,.203,u+k*w/n*.5,y+h/2-.24,.203,.083,trim)
    }
  }
  if(h>1.32)b.box(x,y+.144*h,.193,w,.081,.11,buff)
  for(const k of D)b.box(x,y+k*h*.266,.181,w,.027,.025,iron)
  b.box(x,y-h/2-.082,.147,w+.38,.156,.318,trim)
  b.box(x,y+h/2+.13,.129,w+.47,.144,.281,buff)
  for(const k of D)b.box(x+k*(w/2+.158),y+h/2,.128,.114,.345,.243,buff)
}
function doorway(b,x,w,h){
  b.box(x,h/2-.151,.082,w,h+.35,.192,'#513529')
  for(const k of D){
    b.box(x+k*(w/2+.071),h/2,.14,.17,h+.18,.334,trim)
    b.beam(x+k*w/2,h-.32,.224,x+k*w*.23,h,.224,.141,trim)
  }
  for(let i=-3;i<=3;i++)b.box(x+i*w/8,h*.48,.192,.026,h*.91,.035,iron)
  for(const y of [.43,h-.63])b.box(x,y,.221,w*.88,.069,.044,iron)
  b.box(x,h+.11,.126,w+.47,.22,.354,trim)
  b.box(x,.044,.296,w+.49,.167,.71,buff)
  b.ball(x+w*.32,.95,.242,.072,.08,.08,buff)
}
function downpipe(b,x,h){
  b.cyl(x,h/2,.293,.068,.068,h,iron,7)
  for(let y=.7;y<h;y+=2.3)b.cyl(x,y,.293,.089,.089,.11,shade,7)
  b.cyl(x,h-.25,.24,.17,.083,.27,iron,6)
}
function stack(f,x,y,n){
  const w=.48*n+.2
  masonry(f,x,y-.33,0,w,3.51,.821,ash,0,'ashlar')
  for(let i=0;i<n;i++){
    const u=x+(i+.5-n/2)*.48
    f.box(u,y+1.61,0,.393,1.21,.618,buff)
    f.box(u,y+2.19,0,.46,.211,.694,trim)
  }
  f.box(x,y+1.07,0,w+.19,.181,.988,shade)
}
function gable(b,x,y,w,h,d,roof){
  b.gable(x,y,-d/2,d,h,w,ash,R)
  for(const k of D){
    b.box(x+k*w/4,y+h/2,-d/2,Math.hypot(w/2,h)+.13,.16,d+.08,roof,0,-k*Math.atan2(2*h,w))
    b.beam(x,y+h+.084,.106,x+k*(w/2+.063),y,.106,.194,trim)
  }
  b.box(x,y+h+.249,.012,.104,.613,.134,buff)
}
function dormer(b,x,y){
  const f=face(b,x,-.67)
  f.box(0,y+1.23,-.713,1.46,1.49,1.51,shade)
  gable(f,0,y+1.95,1.66,.86,2.8,'#6d6761')
  light(f,0,y+1.24,2,1.12,1.08)
}

// New, 1906, NW corner of Mob Quad. Low rooms and roof dormers face the
// library, whose reading level has close groups of narrow pointed lights.
// Earth 729,429 at 344:26 gives the exterior spacing and the break at
// the southern passage. Ground-floor divisions and doors are estimated.
function mob(b,w,h,n,type,k){
  if(type==='library'){
    const count=Math.max(3,Math.round(w/2.88))
    for(let i=0;i<count;i++){
      const x=(i+.5-count/2)*w/count
      light(b,x,h-1.33,2,1.68,1.01,true)
      if(i%2===0)light(b,x,1.91,2,1.59,1.27)
      else if(k===-1&&i===1)doorway(b,x,1.16,2.14)
    }
    if(k<0&&w>12)for(const x of [-w*.233,w*.23])dormer(b,x,h)
    return
  }
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*w/n
    if(i===Math.floor(n*.68)&&w>10&&k>0)doorway(b,x,1.28,2.37)
    else light(b,x,1.83,i%3===2?3:2,1.47,i%3===2?1.54:1.14)
    if(type!=='north'||i%2===0)light(b,x,h-1.44,i%2?2:3,1.34,i%2?1.14:1.57,true)
  }
  if(type==='north'||type==='east'){
    const count=type==='north'?4:3
    for(let i=0;i<count;i++)dormer(b,(i+.5-count/2)*w/count,h)
  }
}

// John Cairns 2018-11-07/153 for the garden gables and long chimney
// shafts. The court side has a shallow crenellated parapet and alternating
// hood moulds. Compare Wikimedia Commons "Fellows Quad, Merton College.jpg".
function fellows(b,w,h,n,inside){
  for(const y of [3.35,6.37])b.box(0,y,.081,w,.179,.37,buff)
  if(inside){
    b.box(0,h+.128,.014,w,.65,.55,ash)
    b.box(0,h+.396,.047,w,.173,.68,trim)
    const count=Math.round(w/1.44)
    for(let j=0;j<count;j++)b.box((j+.5-count/2)*w/count,h+.72,.092,.749,.624,.494,ash)
  }
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*w/n
    if(i%4===2&&inside)doorway(b,x,1.26,2.29)
    else light(b,x,1.79,i%3?3:2,1.61,i%3?1.73:1.19)
    light(b,x,4.91,i%3===2?2:3,1.77,i%3===2?1.24:1.74)
    light(b,x,8.03,i%3?3:2,1.72,i%3?1.74:1.21)
    if(!inside){
      gable(b,x,h,w/n-.09,2.94,4.62,'#66615b')
      light(b,x,h+.72,2,1.14,1.29)
    }
    if(i%4===1)downpipe(b,x+w/n*.46,h)
  }
}

// Hall from Fellows' Quad, Merton College, Fellows-Quad-02.
// Twin lancets and a cross bar distinguish this range from the chapel.
function hall(b,w,h,k){
  b.box(0,h-.36,.081,w,.44,.57,trim)
  b.box(0,h-1.04,.011,w,.17,.36,buff)
  for(let i=-10;i<=10;i++)b.box(i*w/21,h-.66,.209,.31,.61,.43,ash)
  for(let i=-2;i<=2;i++){
    const x=i*w/5
    if(i===-2&&k<0)continue
    for(const t of D){
      const u=x+t*.635
      b.box(u,5.31,.096,1.14,3.58,.168,glass)
      b.gable(u,7.10,.098,.169,.99,1.14,glass,R)
      for(const j of D){
        b.box(u+j*.597,5.32,.181,.139,3.71,.186,trim)
        b.beam(u+j*.597,7.1,.183,u,8.13,.183,.163,trim)
      }
      for(let y=4.04;y<7.1;y+=.57)b.box(u,y,.193,1.17,.036,.043,iron)
    }
    b.box(x,5.43,.19,2.46,.17,.212,buff)
    b.box(x,3.47,.18,2.94,.241,.48,trim)
    if(i===1||i===-1)doorway(b,x,1.09,2.12)
    const u=x+w/10
    masonry(b,u,4.39,.19,.65,9.64,.73,ash,0,'ashlar')
    for(const y of [1.1,3.33,7.71])b.box(u,y,.26,.81,.195,.812,trim)
    b.gable(u,9.21,.27,.693,.76,.706,buff,R)
  }
}
export function courtRange(s,x,z,a,w,d,h,rise,n,type){
  const f=face(s,x,z,a),library=type==='library',late=type==='fellows'||type==='fellowsEast',street=type==='street'
  const roof=library?'#827b73':type==='hall'?'#535860':'#6d6b68'
  const rubble=['library','north','east','mob','fellows'].includes(type)
  masonry(f,0,h/2-.77,0,w,h+1.54,d,rubble?'#b9a385':ash,0,rubble?'rubble':'ashlar')
  f.block(0,0,w,d)
  for(const k of D){
    const b=face(f,0,d*k/2,k<0?Math.PI:0),end=face(f,w*k/2,0,k*R)
    f.box(0,h+rise/2,k*d/4,w+.18,.22,Math.hypot(d/2,rise)+.25,roof,0,0,k*Math.atan2(rise,d/2))
    f.gable(k*(w/2-.11),h,0,.23,rise,d,ash)
    for(const t of D)end.beam(t*d/2,h,.06,0,h+rise,.06,.187,trim)
    b.box(0,.51,.027,w,.3,.42,buff)
    b.box(0,h-.11,.036,w,.214,.45,shade)
    if(type==='stairs'&&k<0){
      const y=9.16
      battlements(end,d,y)
      light(end,0,6.58,3,2.19,1.93,true)
      for(const t of D){
        end.box(t*1.32,1.73,.218,.33,3.96,.68,trim)
        end.beam(t*1.33,3.57,.37,0,5.12,.37,.23,trim)
      }
      end.box(0,2.13,.178,2.44,3.03,.329,'#523421')
      end.gable(0,3.63,.181,.341,1.36,2.44,'#523421',R)
      for(let j=-5;j<=5;j++)end.box(j*.211,2.14,.351,.038,2.91,.051,iron)
      for(let j=0;j<5;j++)end.box(0,.158*j-.071,1.81-j*.362,3.51,.227+.194*j,.376,buff)
      end.cyl(2.91,5.37,.027,.93,.99,11.67,ash,10)
      end.cyl(2.91,10.98,.027,1.08,1.08,.26,trim,10)
      for(let j=0;j<8;j++)end.box(2.91+.77*Math.cos(j*R/2),11.36,.77*Math.sin(j*R/2),.44,.53,.42,ash,-j*R/2)
    }
    if(late)fellows(b,w,h,n,k===(type==='fellowsEast'?1:-1))
    else if(type==='hall')hall(b,w,h,k)
    else if(street){
      for(let j=0;j<n;j++){
        const u=w*((j+.5)/n-.5)
        if(k>0&&j===1)doorway(b,u,1.31,2.35)
        else light(b,u,1.88,j%2?2:3,1.88,j%2?1.44:2.18,true)
        light(b,u,5.35,3,2.09,1.96,true)
        if(j%2===0)dormer(b,u,h)
      }
      downpipe(b,-w*.44,h)
    }else mob(b,w,h,n,type,k)
    if(rubble&&!late&&w>8)downpipe(b,w*.42,h)
  }
  f.box(0,h+rise,0,w+.06,.181,.199,buff)
  if(late||street||type==='north'){
    for(let i=1;i<n;i+=3)stack(f,w*((i+.5)/n-.5),h+rise,late?2:3)
  }
  if(library&&a<-.8){
    light(face(f,w/2,0,R),0,h+1.04,2,1.83,1.28,true)
  }
}

function battlements(b,w,h){
  b.box(0,h-.31,.081,w,.23,.423,buff)
  b.box(0,h+.07,.016,w,.57,.417,ash)
  const n=Math.round(w/1.27)
  for(let j=0;j<n;j++)b.box((j+.5-n/2)*w/n,h+.582,.048,.61,.47,.58,ash)
}

// Oxford College Archives gatehouse photograph and Bott & Highfield,
// Oxoniensia 58 (1993), fig. 1. Sculptures indicated as shallow relief.
export function collegeGate(p){
  const b=face(p,0,-3.63,Math.PI)
  masonry(p,0,8.58,0,6.14,8.92,7.51,ash,0,'ashlar')
  for(const k of D){
    const x=k*2.34
    masonry(b,x,5.77,.066,1.56,13.66,.532,ash,0,'ashlar')
    b.box(k*2.83,6.02,.3,.512,13.35,.61,trim)
    b.box(k*2.83,.46,.31,.82,.97,.91,buff)
    for(const y of [1.13,4.09,8.23,12.62])b.box(k*2.83,y,.35,.743,.227,.78,shade)
    const u=k*1.68
    b.box(u,6.23,.358,.94,3.38,.17,shade)
    b.cyl(u,4.78,.635,.48,.32,.41,trim,8)
    b.cyl(u,5.93,.612,.195,.358,1.89,buff,8)
    b.ball(u,7.08,.609,.223,.295,.209,trim)
    b.gable(u,7.61,.536,.61,1.51,1.16,buff,R)
    for(const t of D){
      b.beam(u,9.16,.862,u+t*.63,7.55,.862,.133,trim)
      b.box(u+t*.45,6.12,.58,.11,3.31,.17,trim)
    }
    b.cyl(u,9.51,.668,.035,.149,.811,trim,6)
    b.box(k*1.445,1.33,.183,.231,2.94,.422,buff)
  }
  for(const y of [6.94,10.55])light(face(b,0,.126),0,y,2,2.38,1.82,true)
  b.box(0,4.98,.374,2.28,1.105,.341,shade)
  for(let i=-3;i<=3;i++)b.ball(i*.298,5.014,.546,.134,.319,.126,buff)
  for(const y of [4.34,5.55,8.61])b.box(0,y,.339,y===4.34?4.59:2.32,.161,.642,trim)
  for(const k of D){
    const front=face(p,0,k*3.77,k>0?0:Math.PI)
    battlements(front,6.14,13)
    battlements(face(p,k*3.07,0,k*R),7.54,13)
    if(k>0)for(const y of [6.39,10.52])light(front,0,y,2,2.19,1.64,true)
  }
  p.box(0,13.01,0,6.09,.22,7.53,'#64636a')
}

// Three orders of the south frontispiece and the stone-framed doorway.
export function southGate(p){
  const f=face(p,0,-4.835,Math.PI)
  for(let j=0;j<3;j++){
    const y=1.82+j*3.19
    for(const k of D){
      const x=k*1.679
      f.cyl(x,y,.424,.203,.254,3.05,buff,9)
      for(const v of [y-1.315,y+1.315])f.box(x,v,.43,.62,.304,.631,trim)
    }
    f.box(0,y+1.52,.323,4.41,.333,.974,buff)
    f.box(0,y+1.741,.358,4.56,.128,1.079,trim)
    if(j>0){
      f.box(0,y,.249,2.81,2.84,.412,ash)
      f.box(0,y,.501,1.49,2.13,.243,shade)
      f.box(0,y,.621,1.25,1.9,.151,buff)
      f.cyl(0,y,.721,.47,.47,.28,trim,8,0,R)
    }
  }
  f.box(0,10.33,.081,4.08,.71,.71,buff)
  f.gable(0,10.61,.22,1.07,.844,4.18,ash,R)
}

export function hallPorch(p){
  const f=face(p,0,-4.09,Math.PI)
  battlements(f,7.45,8.73)
  for(const k of D){
    f.box(k*3.06,4.31,.22,.78,9.12,.993,buff)
    f.cyl(k*3.06,8.87,.14,.692,.692,1.37,ash,8)
    f.cyl(k*3.06,9.58,.14,.743,.766,.163,trim,8)
  }
  const bay=face(p,2.91,4.18)
  bay.cyl(0,4.36,0,1.47,1.47,9.76,buff,8,0,0,Math.PI/8)
  for(const k of [-1,0,1]){
    const side=face(face(bay,0,0,k*Math.PI/4),0,1.358)
    for(const y of [2.19,6.49])light(side,0,y,2,3.37,.99,true)
  }
  for(const y of [.57,4.26,8.55])bay.cyl(0,y,0,1.64,1.64,.24,trim,8,0,0,Math.PI/8)
  bay.cyl(0,9.79,0,.046,1.79,1.23,'#656566',8,0,0,Math.PI/8)
  p.obstacle(2.91,4.18,2.65,2.65)
}
