import {placed} from '../../core/placement.js'
import {masonry} from '../west/castle.js'

// New Inn Hall Street. Plan edges from the city sheet. The school used
// the former Wesleyan chapel. The lost elevations and sash divisions are
// inferred; the later college roof on the surface model is not reproduced.
export function innNorth(s){
  const stone='#c9b697',cream='#e0d2b5',red='#995943',buff='#af8262',oak='#534032',iron='#353630',glass='#39484b'
  function frame(x,z,X,Z){
    return placed(s.level((x+X)/2,(z+Z)/2),(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x),0)
  }
  function sash(p,x,y,z,w,h,side){
    p.box(x,y,z,w+.19,h+.23,.23,stone)
    const f=z+side*.159
    p.box(x,y,f,w,h,.104,glass)
    for(let j of [-1,1])p.box(x+j*w/6,y,f+side*.066,.043,h,.055,cream)
    for(let j of [-1,0,1])p.box(x,y+j*h/4,f+side*.069,w,j?.036:.087,.066,cream)
    p.box(x,y-h/2-.1,f,w+.36,.14,.35,cream)
  }
  function door(p,x,z,side){
    p.box(x,1.43,z,1.86,2.93,.36,stone)
    p.box(x,1.26,z+side*.21,1.43,2.52,.15,oak)
    for(const k of [-1,1]){
      for(let y of [.75,1.82])p.box(x+k*.332,y,z+side*.305,.52,.92,.08,'#392e29')
      p.ball(x+k*.122,1.21,z+side*.38,.043,.046,.066,'#b1854c')
    }
    p.box(x,2.66,z+side*.21,1.41,.23,.12,glass)
    p.box(x,2.98,z+side*.21,2.19,.18,.63,cream)
    p.box(x,.114,z+side*.31,2.07,.22,.74,stone)
  }
  // Baseline faces the observer. Depth extends away from its exposed face.
  function range(x,z,X,Z,d,h,r,col,bays,entrance,school=false){
    const p=frame(x,z,X,Z),w=Math.hypot(X-x,Z-z)
    masonry(p,0,h/2-.51,-d/2,w,h+1.02,d,col,0,'brick')
    p.block(0,-d/2,w,d)
    p.gable(0,h,-d/2,w,r,d,col)
    for(const side of [-1,1]){
      const v=(side-1)*d/2
      p.box(0,h+r/2,-d/2+side*d/4,w+.22,.158,Math.hypot(d/2,r)+.39,'#595859',0,0,side*Math.atan2(2*r,d))
      p.box(0,h-.18,v,w,.23,.42,cream)
      p.box(0,.39,v,w,.67,.28,stone)
      if(h>6)p.box(0,3.33,v,w,.16,.29,stone)
      for(let i=0;i<bays;i++){
        const u=((i+.5)/bays-.5)*w
        if(i===entrance&&side>0)door(p,u,v,side)
        else sash(p,u,1.83,v,Math.min(w/bays*.53,1.24),1.76,side)
        if(h>6){
          sash(p,u,5.21,v,school?1.57:1.23,school?2.47:1.73,side)
          if(school){
            for(let j=-5;j<=5;j++)p.box(u+j*.164,6.74-j*j*.011,v+side*.137,.148,.26,.23,stone,0,-j*.119)
          }
        }
      }
      if(school){
        for(let i=0;i<=bays;i++){
          const u=(i/bays-.5)*(w-.42)
          p.box(u,h/2,v,.41,h,.43,buff)
          p.box(u,h-.47,v,.59,.29,.57,stone)
        }
        for(const k of [-1,1]){
          const x=k*(w/2-.59)
          p.cyl(x,h*.48,v+side*.22,.077,.077,h*.96,iron,8)
          for(const y of [1,3.36,6.28])p.cyl(x,y,v+side*.22,.098,.098,.093,iron)
        }
      }
    }
    p.box(0,h+r,-d/2,w+.26,.17,.22,stone)
    if(h>5)for(const k of school?[-1,1]:[1]){
      const x=k*(w/2-.88)
      p.box(x,h+r-.31,-d/2,1.19,3.11,.71,red)
      p.box(x,h+r+1.19,-d/2,1.33,.21,.91,stone)
      for(const j of [-1,1])p.cyl(x+j*.271,h+r+1.58,-d/2,.155,.199,.61,'#986244',9)
    }
    return p
  }
  // Long schoolroom and its shorter entrance range. The stepped return
  // leaves the path to the high school and the Royal Champion yard clear.
  range(89.47,199.03,116.86,187.51,8.17,7.43,2.91,red,9,4,true)
  const entry=range(122.91,185.08,120.64,179.79,6.32,5.91,2.19,buff,1,0)
  entry.sign('SCHOOL',0,3.59,.17,2.69,.47,oak,cream)
  entry.cyl(0,4.84,.06,.67,.67,.18,cream,24,0,Math.PI/2)
  entry.cyl(0,4.84,.17,.49,.49,.15,glass,24,0,Math.PI/2)
  for(let k=0;k<4;k++)entry.box(0,4.84,.264,.964,.047,.054,cream,0,k*Math.PI/4)
  // Detached narrow shed in the boys' schoolyard and the service range
  // on the west side of the Champion mews.
  range(90.89,173.16,94.95,172.21,7.89,3.39,1.66,buff,2,1)
  range(101.91,175.51,96.24,157.54,1.57,3.22,.69,red,5,2)
  range(105.15,157.94,110.24,155.86,1.71,4.58,1.31,buff,2,0)

  // Small rear court between the George Street workshops and the club.
  range(140.39,163.18,146.83,160.92,2.44,4.27,.87,red,3,0)
  function wall(x,z,X,Z,h){
    const p=frame(x,z,X,Z),w=Math.hypot(X-x,Z-z)
    p.box(0,h/2-.26,0,w,h+.52,.31,red)
    p.box(0,h+.03,0,w+.11,.141,.45,stone)
    p.obstacle(0,0,w,.31,0)
  }
  wall(95.89,157.68,90.48,159.72,1.96)
  wall(98.21,158.61,103.41,157.22,1.87)
  wall(110.48,155.7,111.65,158.15,1.71)
}
