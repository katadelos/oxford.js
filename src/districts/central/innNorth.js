import {districtPlan} from '../../architecture/districtPlan.js'
import {entrance as doorway} from '../../architecture/door.js'
import {framedSash} from '../../core/sash.js'
import {hallFront} from '../../union/hallFront.js'
import {placed} from '../../core/placement.js'
import {masonry} from '../../architecture/materials.js'

// New Inn Hall Street. Plan edges from the city sheet. The school used
// the former Wesleyan chapel. The lost elevations and sash divisions are
// inferred; the later college roof on the surface model is not reproduced.
export function innNorth(s){
  districtPlan(s,'central/innNorth',drawDistrict)
}

export function drawDistrict(s){
  const stone='#c9b697',cream='#e0d2b5',red='#995943',buff='#af8262',oak='#534032',iron='#353630',glass='#39484b'
  function frame(x,z,X,Z){
    return placed(s.level((x+X)/2,(z+Z)/2),(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x),0)
  }
  function sash(p,x,y,z,w,h,side){
    framedSash(p.box,x,y,z,w,h,glass,cream,stone,3,4,side)
  }
  function door(p,x,side,front){
    front.cut(-side*x,1.39,1.24,2.34)
    doorway(p.box,x,side*.13,1.24,2.34,oak,stone,.22,side<0?Math.PI:0)
    for(const k of [-1,1])p.box(x+k*.773,1.43,0,.306,2.93,.36,stone)
    p.box(x,2.72,0,1.41,.34,.36,stone)
    p.box(x,2.72,side*.21,1.35,.23,.12,glass)
    p.box(x,2.98,side*.21,2.19,.18,.63,cream)
    p.box(x,.114,side*.31,2.07,.22,.74,stone)
  }
  // Baseline faces the observer. Depth extends away from its exposed face.
  function range(x,z,X,Z,d,h,r,col,bays,entrance,school=false){
    const p=frame(x,z,X,Z),w=Math.hypot(X-x,Z-z)
    masonry(p,0,h/2-.51,-d/2-.08,w,h+1.02,d-.16,col,0,'brick')
    const front=hallFront(placed(p,0,0,Math.PI,0),w,h,col,'brick')
    p.block(0,-d/2,w,d)
    p.gable(0,h,-d/2,w,r,d,col)
    for(const side of [-1,1]){
      const v=(side-1)*d/2
      p.box(0,h+r/2,-d/2+side*d/4,w+.22,.158,Math.hypot(d/2,r)+.39,'#595859',0,0,side*Math.atan2(2*r,d))
      p.box(0,h-.18,v,w,.23,.42,cream)
      if(side<0)p.box(0,.39,v,w,.67,.28,stone)
      else{
        const centre=((entrance+.5)/bays-.5)*w
        for(const k of [-1,1]){
          const span=w/2-k*centre-.62
          p.box(k*(w-span)/2,.39,v,span,.67,.28,stone)
        }
      }
      if(h>6)p.box(0,3.33,v,w,.16,.29,stone)
      for(let i=0;i<bays;i++){
        const u=((i+.5)/bays-.5)*w
        if(i===entrance&&side>0)door(p,u,side,front)
        else if(side>0)front.light(-u,1.83,Math.min(w/bays*.53,1.24),1.76)
        else sash(p,u,1.83,v,Math.min(w/bays*.53,1.24),1.76,side)
        if(h>6){
          if(side>0)front.light(-u,5.21,school?1.57:1.23,school?2.47:1.73)
          else sash(p,u,5.21,v,school?1.57:1.23,school?2.47:1.73,side)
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
  entry.sign('HALL',0,3.59,.17,2.69,.47,oak,cream)
  entry.cyl(0,4.84,.06,.67,.67,.18,cream,24,0,Math.PI/2)
  entry.cyl(0,4.84,.17,.49,.49,.15,glass,24,0,Math.PI/2)
  for(let k=0;k<4;k++)entry.box(0,4.84,.264,.964,.047,.054,cream,0,k*Math.PI/4)
  // Detached narrow shed in the boys' schoolyard and the service range
  // on the west side of the Champion mews.
  range(92.88,172.69,96.94,171.74,7.89,3.39,1.66,buff,2,1)
  range(101.91,175.51,96.24,157.54,1.57,3.22,.69,red,5,2)
  range(105.15,157.94,110.24,155.86,1.71,4.58,1.31,buff,2,0)

  // Kelly's Oxfordshire 1895, Oxford, clubs, describes the 1877
  // stone Liberal Hall. Kelly's 1899 New Inn Hall Street East no.12
  // places the Reform Club at the corner premises. The 25-inch 'Club'
  // extends west from their yard to this frontage. The order of the
  // openings, pediment and lettering are conjectural.
  const hall=frame(129.17,177.86,124.91,167.05),w=11.62
  masonry(hall,0,3.69,7.31,w,8.98,14.30,stone,0,'ashlar')
  hall.block(0,7.23,w,14.46)
  const club=hallFront(hall,w,8.18,stone)
  for(const k of [-1,1]){
    hall.gable(k*5.69,8.18,7.23,.24,3.63,14.46,stone)
    hall.box(0,9.995,7.23+k*3.615,w+.08,.17,8.37,'#565154',0,0,k*.465)
    for(const x of [2.39,4.48]){
      club.light(k*x,1.85,1.23,2.09)
      club.light(k*x,5.67,1.33,2.84,2,3)
    }
    for(const x of [1.39,5.52]){
      hall.box(k*x,3.89,-.128,.44,8.12,.37,stone)
      for(const y of [.74,3.46,7.51])hall.box(k*x,y,-.193,.61,.26,.47,cream)
    }
  }
  club.light(0,5.67,1.81,2.84)
  door(hall,0,-1,club)
  for(const y of [3.46,7.91,8.52])hall.box(0,y,-.13,w+.15,.21,.57,cream)
  hall.box(0,8.23,0,w,.61,.42,stone)
  hall.gable(0,8.59,0,.47,1.02,4.06,cream,Math.PI/2)
  hall.sign('REFORM CLUB',0,3.47,-.441,2.93,.41,iron,cream,Math.PI)
  // Narrow return beside the club and the separately hatched yard
  // behind the grocer. Preserve access from the street at both ends.
  range(129.26,178.04,130.96,181.87,4.27,4.79,1.32,buff,2,1)
  wall(122.49,161.88,124.91,167.05,1.81)
  wall(122.91,185.08,126.79,193.49,1.18)
  wall(118.46,174.33,120.64,179.79,1.84)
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
