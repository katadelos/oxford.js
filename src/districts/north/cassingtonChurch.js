import {site} from '../../core/site.js'
import {face,pitch,arch,pi,sides,iron,oak,trim,gilt} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {stoneSlate,rubble} from './wolvercotHouses.js'

// St Peter, after Bodley's 1901 work. Parish history, NHLE 1367949,
// West Oxfordshire Cassington appraisal p.3 (NW view), 25-inch SP4510.
// EA 1 m DSM minus DTM, tower centre E445478 N210607. Nave ridge
// 11.3 m, belfry 17 m, highest spire return 31.7 m. The finial, heads
// and tracery are simplified. The striking clock has no external dial.
const ash='#c6b79d',shade='#786d5b',glass='#323d41'
function body(f,w,h,d){
  masonry(f,0,h/2-.9,0,w,h+1.8,d,ash)
  f.box(0,.58,0,w+.16,.16,d+.16,rubble)
  f.block(0,0,w,d)
}
function corbels(f,w,y){
  f.box(0,y,.09,w,.19,.24,trim)
  const count=Math.floor(w/.8)
  for(let i=0;i<count;i++){
    const x=w*((i+.5)/count-.5)
    f.box(x,y-.17,.1,.21,.26,.27,rubble)
    f.ball(x,y-.26,.242,.118,.134,.11,i%3===0?trim:rubble)
    f.box(x,y-.274,.351,.062,.069,.068,ash)
  }
}
function round(f,x,y,r,h,c=glass){
  f.cyl(x,y+h,.079,r,r,.145,c,18,0,pi/2)
  f.box(x,y+h/2,.072,2*r,h,.146,c)
  arch(f,x,y+h,r+.045,r+.045,.16,.13)
  for(const k of sides)f.box(x+k*(r+.05),y+h/2,.15,.14,h,.2,trim)
  f.box(x,y-.09,.13,2*r+.4,.19,.25,trim)
}
function gabled(f,w,d,h,r){
  body(f,w,h,d)
  pitch(f,0,h,0,w,d,r,stoneSlate,ash)
  for(const k of sides){
    corbels(face(f,0,k*d/2,k<0?pi:0),w,h-.26)
    for(const j of sides)f.beam(k*w/2,h+.07,j*(d/2+.13),k*w/2,h+r+.15,0,.23,trim)
  }
}
function porch(f){
  // Open up to the strapped door. Two cheek walls carry the outer arch.
  for(const k of sides){
    masonry(f,k*1.57,1.04,1.75,.46,4.1,3.55,rubble)
    f.obstacle(k*1.57,1.75,.46,3.55)
    f.box(k*1.14,1.14,3.3,.48,2.49,.44,ash)
    f.obstacle(k*1.14,3.3,.48,.44)
    f.box(k*.37,.99,.14,.73,2.16,.14,oak)
    for(const y of [.37,1.67])f.box(k*.38,y,.24,.63,.067,.09,iron)
  }
  round(f,0,.03,.74,1.98,oak)
  arch(f,0,2.01,.94,.94,.18,.145,rubble)
  arch(f,0,2.13,.95,.96,3.56,.21)
  for(let i=-9;i<=9;i++){
    const x=i*.1,y=2.13+.94*Math.sqrt(1-x*x)
    f.box(x,(3.19+y)/2,3.3,.105,3.19-y,.47,rubble)
  }
  f.box(0,3.16,3.32,3.49,.16,.44,trim)
  pitch(face(f,0,1.79,pi/2),0,3.18,0,3.83,3.81,1.79,stoneSlate,rubble)
  for(const k of sides)f.beam(k*1.94,3.22,3.76,0,5.08,3.76,.19,trim)
}
function tower(s){
  body(s,6.55,17.04,6.55)
  for(const y of [10.95,16.12,17.05])s.box(0,y,0,6.89,.18,6.89,trim)
  for(let i=0;i<4;i++){
    const f=face(face(s,0,0,i*pi/2),0,3.275)
    lancet(f,0,11.88,1.53,3.18,2,.96,true)
    if(i%2===0)lancet(f,0,8.44,.49,1.39,1,.41)
    if(i===0)lancet(f,0,2.04,2.39,4.15,3,1.12)
    if(i===2)round(f,0,.08,.57,1.76,oak)
    corbels(f,6.55,16.01)
    for(let j=-4;j<=4;j++){
      const x=j*.71
      f.box(x,16.58,.08,.671,.63,.154,rubble)
      for(const k of sides){
        f.cyl(x+k*.12,16.58,.167,.135,.135,.035,shade,9,0,pi/2)
        f.cyl(x,16.58+k*.12,.167,.135,.135,.035,shade,9,0,pi/2)
      }
    }
    const dormer=face(f,0,-.7)
    dormer.box(0,18.07,-.32,1.03,2.14,.76,ash)
    lancet(dormer,0,17.32,.59,1.58,1,.46,true)
    pitch(face(dormer,0,-.38,pi/2),0,19.1,0,1.21,1.16,.62,stoneSlate,rubble)
  }
  s.cyl(0,24.89,0,.055,3.23,15.87,stoneSlate,8,0,0,pi/8)
  for(let i=0;i<8;i++){
    const a=(i+.5)*pi/4
    s.beam(3.26*Math.sin(a),16.95,3.26*Math.cos(a),0,32.94,0,.096,ash)
  }
  s.cyl(0,33.21,0,.038,.066,1.06,iron,8)
  s.ball(0,32.92,0,.135,.16,.135,gilt)
  s.box(0,33.53,0,.63,.057,.051,iron)
  // North-east turret below the bell chamber.
  s.cyl(2.18,4.83,-3.33,1.07,1.1,11.28,ash,12)
  s.cyl(2.18,10.72,-3.33,.25,1.14,.58,stoneSlate,12)
  s.obstacle(2.18,-3.33,2.19,2.17)
}
export function cassingtonChurch(){
  const s=site(0,0,-5522.6,-4106.94,-.279)
  tower(s)
  const nave=face(s,-11.68,0)
  gabled(nave,16.8,8.75,7.43,3.91)
  const west=face(nave,-8.4,0,-pi/2)
  lancet(west,0,1.84,2.68,4.94,3,1.83)
  round(west,0,8.84,.14,.41)
  for(const k of sides){
    const wall=face(nave,0,k*4.375,k<0?pi:0)
    if(k<0){
      round(wall,6.39,3.06,.36,1.62)
      lancet(wall,-4.21,1.94,2.06,3.85,2,1.07)
      porch(face(wall,2.75,0))
    }else{
      lancet(wall,-5.6,1.98,1.37,3.17,2,.87)
      lancet(wall,.08,1.84,1.72,3.5,2,1.11)
      lancet(wall,5.62,2.1,1.28,3.3,2,.95)
      porch(face(wall,-2.79,0))
    }
  }
  const choir=face(s,6.78,0)
  gabled(choir,7,6.51,6.83,3.35)
  lancet(face(choir,3.5,0,pi/2),0,1.94,2.07,3.86,2,1.31)
  round(face(choir,0,-3.255,pi),-.65,3.47,.34,1.36)
  lancet(face(choir,0,3.255),2,2.5,1.82,3.06,3,.95)
  const vestry=face(s,5.37,5.09)
  gabled(vestry,4.16,3.64,2.87,1.67)
  round(face(vestry,0,1.82),0,1,.45,.79)
  round(face(vestry,2.08,0,pi/2),0,0,.47,1.76,oak)
  // Listed chest tomb and the group of stones north of the chancel,
  // WODC designations 25/31–35. Lettering and individual profiles lost.
  const tomb=face(s,8.7,-7.77)
  masonry(tomb,0,.29,0,1.87,1.03,.88,rubble)
  tomb.box(0,.87,0,2.12,.19,1.09,trim)
  tomb.obstacle(0,0,2.09,1.08)
  for(const [x,z,n] of [[5,-11.97,5],[12.85,-6,8],[-23,-6,11],[-17,6.85,3],[.73,8.44,3]]){
    for(let i=0;i<n;i++){
      const [a,b]=s.point(x+.36*Math.sin(i*6.8),z+i*1.45)
      const f=site(0,0,a,b,1.277+.12*Math.sin(i*3.3)),h=.62+.29*(i%3)
      masonry(f,0,h/2-.21,0,.56,h+.42,.135,rubble)
      f.cyl(0,h,0,.28,.28,.134,rubble,12,0,pi/2)
      f.obstacle(0,0,.56,.13)
    }
  }
  // The second graveyard is across the lane. The OS marks the path
  // and its enclosure, but does not give individual burial positions.
  const south=site(0,0,-5580,-4067,.656)
  for(let j=0;j<2;j++)for(let i=0;i<9;i++){
    if((i+j*2)%7===0)continue
    const [a,b]=south.point(i*2.16,j*3.28)
    const f=site(0,0,a,b,-.91),h=.73+.11*((j+i)%4)
    masonry(f,0,h/2-.17,0,.48,h+.34,.14,rubble)
    f.cyl(0,h,0,.246,.246,.14,rubble,12,0,pi/2)
    f.obstacle(0,0,.48,.14)
  }
}
