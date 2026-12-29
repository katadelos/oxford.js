import {site} from '../../core/site.js'
import {face,pitch,pi,sides,trim,iron,pane,oak,arch} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {stoneRoof} from './burfordStone.js'

const ash='#c6b99f'

// NHLE 1367730, Scott's four bays, crossing and paired lights.
// Forest Edge Benefice, Churches and Project St Michael, dates the
// shortening to 1934. Use the taller spire for 1908. Heights, profiles
// and tracery estimated. The war memorial gate (1391726) is later.
function range(f,w,d,h,r){
  masonry(f,0,h/2-.75,0,w,h+1.5,d,ash)
  f.block(0,0,w,d)
  f.box(0,.42,0,w+.16,.22,d+.16,trim)
  pitch(f,0,h,0,w,d,r,stoneRoof,ash)
}
function rose(f,y,r,n){
  f.cyl(0,y,.05,r,r,.19,trim,32,0,pi/2)
  for(let i=0;i<n;i++){
    const a=i*2*pi/n,t=r*(n===4?.295:.194)
    f.cyl(.605*r*Math.sin(a),y+.605*r*Math.cos(a),.144,t,t,.034,pane,16,0,pi/2)
  }
  f.cyl(0,y,.14,.273*r,.273*r,.042,pane,18,0,pi/2)
}
function crossing(s){
  masonry(s,0,6.6,0,7.4,15.8,7.4,ash)
  s.block(0,0,7.4,7.4)
  s.box(0,14.42,0,7.7,.24,7.7,trim)
  s.cyl(0,14.92,0,3.84,5.38,.78,ash,8,0,0,pi/8)
  s.cyl(0,18.15,0,3.84,3.84,5.8,ash,8,0,0,pi/8)
  for(const h of [15.4,20.78,21.06])s.cyl(0,h,0,4,4,.17,trim,8,0,0,pi/8)
  s.cyl(0,30.3,0,.06,3.92,18.48,ash,8,0,0,pi/8)
  for(let i=0;i<8;i++){
    const f=face(face(s,0,0,i*pi/4),0,3.55)
    lancet(f,0,16.3,1.62,3.51,2,1.06,true)
    if(i%2)continue
    const hood=face(f,0,-.5)
    hood.box(0,23.55,-.66,1.04,2.27,1.36,ash)
    lancet(hood,0,22.68,.55,1.51,1,.5,true)
    hood.cyl(0,25.11,-.64,.06,.99,.95,ash,4,0,0,pi/4)
  }
  s.cyl(0,39.98,0,.04,.066,1.15,iron,8)
  s.box(0,40.24,0,.74,.072,.072,iron)
}
function entrance(f){
  f.box(0,1.05,.06,1.68,2.21,.16,oak)
  for(const k of sides){
    f.cyl(k*.956,1.01,.199,.112,.151,2.14,trim,12)
    for(const y of [.46,1.68])f.box(k*.458,y,.175,.676,.066,.062,iron)
  }
  for(let i=0;i<15;i++){
    const t=(i+.5)/15
    f.box(0,2.12+t,.06,1.69*Math.sqrt(1-t*t),.07,.16,oak)
  }
  arch(f,0,2.12,.936,1.08,.19,.186,trim)
}
export function leafieldChurch(){
  const s=site(0,0,-19134.5,-8834.3,-.145)
  crossing(s)
  range(face(s,-12.1,0),16.8,7.4,9.12,4.18)
  range(face(s,8.2,0),9,7.4,7.48,4.02)
  for(const k of sides){
    const side=face(s,0,0,k<0?pi:0)
    range(face(side,0,5.32),7.4,3.24,5.38,2.34)
    for(const x of sides)lancet(face(side,0,6.94),x*.91,1.67,.78,2.92,1,.71)
    for(let i=0;i<4;i++){
      const x=k*(-18.4+4.2*i),aisle=face(side,x,6.94)
      range(face(side,x,5.32,pi/2),3.24,4.2,4.32,2.04)
      lancet(face(side,x,3.7),0,6.86,2.16,1.77,3,.56)
      aisle.box(-2.04,1.95,.18,.44,4.47,.69,ash)
      if(k>0&&i===1){
        for(const j of sides){
          masonry(aisle,j*1.48,1.18,1.64,.46,3.87,3.28,ash)
          aisle.obstacle(j*1.48,1.64,.46,3.28)
        }
        pitch(face(aisle,0,1.64,pi/2),0,3.1,0,3.28,3.45,1.98,stoneRoof,ash)
        entrance(aisle)
        arch(aisle,0,2.07,1.27,1.03,3.28,.224,trim)
      }else{
        for(const j of sides)lancet(aisle,j*.66,1.25,.82,2.84,1,.8)
        rose(aisle,4.79,.59,4)
      }
    }
  }
  const west=face(s,-20.5,0,-pi/2),east=face(s,12.7,0,pi/2)
  entrance(west)
  for(const j of sides){
    lancet(west,j*5.29,1.28,.9,2.67,1,.79)
    lancet(west,j*.96,3.76,1.17,3.63,1,.94)
  }
  rose(west,9.28,1.46,8)
  for(const j of [-1,0,1])lancet(east,j*1.42,1.68,.99,j?4.19:4.88,1,.88)
  rose(east,8.25,1.39,8)
}

// NHLE 1300897, the three steps and tapered shaft survive the 1873 restoration.
export function villageCross(){
  const s=site(0,0,-19211,-8826)
  for(const [w,y,h] of [[2.82,-.195,.83],[2.36,.32,.2],[1.9,.52,.2],[1.06,1.02,.8],[1.17,1.47,.11]])
    masonry(s,0,y,0,w,h,w,ash)
  s.obstacle(0,0,2.82,2.82)
  s.cyl(0,2.93,0,.153,.268,2.85,ash,8,0,0,pi/8)
  s.cyl(0,4.37,0,.236,.19,.16,trim,8,0,0,pi/8)
  s.box(0,4.96,0,.18,1.11,.17,ash)
  s.box(0,5.14,0,.89,.18,.18,ash)
}
