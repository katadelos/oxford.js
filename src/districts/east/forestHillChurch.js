import {lancet} from '../../colleges/collegeGothic.js'
import {masonry} from '../../architecture/materials.js'
import {run,face,arch,pitch,door,trim,iron,pi,sides} from '../../architecture/range.js'
import {shell,stone,buff,boundary,belt} from './oldHeadingtonFabric.js'
import {parcel,lawn} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'

// St Nicholas, NHLE 1047621 and Kelly's 1891, Forest Hill. Taunt
// HT09936 (1907 catalogue description) identifies the east triplet and
// double bellcote. The 1 m EA DSM less DTM at SP 5823 0750 resolves
// the single 8.6 m ridge and ~12 m bell gable. Use the OS 25-inch
// churchyard registration throughout (a few metres north of the DTM).
const tiles='#875648'
function bellGable(west){
  lancet(west,0,1.68,1.81,3.72,3,.93)
  // The two west buttresses project 11 and 14 feet (Kelly's). The
  // northern one is taken as the longer. Step heights are inferred.
  for(const k of sides){
    const reach=k<0?4.27:3.35
    for(const [y,top,t,w] of [[-1,2.04,1,1.02],[2.04,4.79,.72,.93],[4.79,7.12,.4,.79],[7.12,8.42,.19,.66]]){
      const d=reach*t
      masonry(west,k*1.58,(y+top)/2,d/2,w,top-y,d,stone)
      west.box(k*1.58,top,d/2,w+.11,.17,d+.19,buff,0,0,.21)
    }
    west.block(k*1.58,reach/2,1.03,reach)
  }
  west.box(0,8.32,0,3.83,1.59,.89,stone)
  west.box(0,9.02,0,4.01,.21,1.13,trim)
  for(const x of [-1.63,0,1.63])west.box(x,9.87,0,.46,1.64,.83,buff)
  for(const k of sides){
    const x=.815*k
    west.cyl(x,9.72,0,.17,.32,.47,'#5d503b',12)
    west.cyl(x,9.48,0,.32,.37,.11,iron,12)
    west.ball(x,9.36,0,.066,.13,.066,iron)
    west.box(x,10.08,0,1.27,.15,.18,iron)
    for(const j of sides)west.beam(x+j*.62,10.3,0,x,11.07,0,.31,buff)
    west.beam(k*1.98,10.74,0,0,12.41,0,.31,trim)
  }
  west.gable(0,10.82,0,.87,1.55,3.71,stone,pi/2)
  west.box(0,12.73,0,.14,.89,.15,buff)
  west.box(0,12.83,0,.61,.14,.15,buff)
}

function porch(f){
  const p=face(f,-3.92,3.03)
  masonry(p,0,1.23,-1.53,3.63,4.28,3.07,stone)
  p.block(0,-1.52,3.63,3.04)
  pitch(face(p,0,-1.52,pi/2),0,3.36,0,3.22,3.72,1.81,tiles,stone)
  door(p,0,1.45,2,'#483524')
  // Stepped orders and shafts around the Norman entrance.
  for(const k of sides){
    for(const r of [.88,1.13]){
      p.cyl(k*r,.97,r-.72,.108,.108,2.02,buff,9)
      for(const y of [.11,1.98])p.box(k*r,y,r-.72,.31,.22,.32,trim)
    }
    p.beam(k*1.93,3.37,.11,0,5.25,.11,.19,buff)
  }
  p.box(0,2.29,.18,1.48,.6,.14,'#47372b')
  for(const r of [.84,1.07,1.29])arch(p,0,2.11,r,r*.88,r-.6,.21,trim)
}

function graves(a,b,count,rows){
  for(let i=0;i<count;i++)for(let j=0;j<rows;j++){
    if((i+3*j)%7===4)continue
    const x=a+3.31*i,z=b+2.23*j
    const f=run(x,z,x,z-.63),h=.69+.097*((i+2*j)%5)
    f.box(0,h/2-.18,0,.63,h+.36,.155,stone)
    if((i+j)%3)f.ball(0,h,0,.31,.19,.077,stone)
    else f.box(0,h,0,.69,.13,.21,trim)
    f.box(0,.005,.94,.7,.21,1.87,buff)
    f.obstacle(0,0,.63,.16)
  }
}

export function forestHillChurch(s){
  const f=run(7225.2,-999.6,7242.1,-999.2)
  const rear=shell(f,6.93,4.34,4.22,stone,tiles)
  const east=face(f,f.w/2,-3.46,pi/2)
  for(const k of [-1,0,1])lancet(east,k*1.21,1.58,.71,k?3.15:4,1,.92)
  for(const x of [-7.2,-.32,3.38,6.97])lancet(f,x,1.54,x===-.32?1.41:.62,2.13,x===-.32?2:1,.65)
  for(const x of [-5.82,-1.34,6.61])lancet(rear,x,1.69,.66,1.96,1,.77)
  const vestry=face(rear,1.69,2.78)
  vestry.w=5.17
  shell(vestry,2.85,3.08,1.3,stone,tiles)
  lancet(vestry,0,1.2,1.37,1.54,2,.53)
  bellGable(face(f,-f.w/2,-3.46,-pi/2))
  porch(f)
  parcel([[7216,-980],[7220,-1018],[7255,-1012],[7250,-1000],[7235,-986]],lawn)
  boundary([[7216,-980],[7220,-1018],[7255,-1012],[7252,-1006]],1.12)
  boundary([[7250,-1000],[7240,-990],[7232,-986],[7216,-980]],1.02)
  graves(7224,-1014,5,2)
  graves(7220,-992,2,3)
  for(const [x,z,h] of [[7220,-987,11],[7212,-989,14],[7221,-1010,10],[7248,-1008,9]])broadleaf(s,x,z,h)
  // The detached cemetery, parcel 206. Keep the track between the
  // two groups of stones open. The marker on the verge is Milton's stone
  // (South Oxfordshire, Forest Hill character study, 1998, p.4, plan 5).
  const yard=[[7276,-1076],[7281,-1106],[7296,-1135],[7320,-1156],[7310,-1121],[7299,-1096],[7289,-1082]]
  parcel(yard,lawn)
  boundary([yard[0],[7278.3,-1090]],.88)
  boundary([[7279.1,-1094.8],yard[1],[7294.6,-1132.4]],.88)
  boundary([[7297.9,-1136.7],...yard.slice(3),yard[0]],.88)
  belt(s,[[7290,-1088],[7303,-1110],[7315,-1140]],11,8)
  graves(7284,-1106,2,4)
  graves(7293,-1123,2,4)
  const marker=run(7275.6,-1070,7275.8,-1071)
  marker.box(0,.42,0,1.01,1.42,.61,buff)
  marker.obstacle(0,0,1,.61)
}
