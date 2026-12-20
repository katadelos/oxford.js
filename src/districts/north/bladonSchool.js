import {site} from '../../core/site.js'
import {face,pitch,pi,sides,trim,oak} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {tree} from '../../landscape/trees.js'
import {parcel,path,lawn,gravel} from '../../landscape/cover.js'

// Park Street, c.1900. NHLE 1198498 (1858, enlarged 1890), citing
// Kelly's 1883 p.530. OS 25-inch SP4488314900 shows the detached yard
// store and turning loop. EA DSM section along E444880 gives twin 8 m
// ridges. Rear openings, roof pattern, porch carpentry and gates inferred.
const lime='#bfae90',tile='#865545',blue='#514b50'
function range(s,w,d,h,r){
  masonry(s,0,h/2-.68,-d/2,w,h+1.36,d,lime,0,'ashlar')
  s.block(0,-d/2,w,d)
  pitch(face(s,0,-d/2,pi/2),0,h,0,d,w,r,tile,lime)
  for(const k of sides){
    s.beam(0,h+r+.1,.09,k*(w/2+.14),h-.04,.09,.2,trim)
    s.box(k*w/2,h-.08,-d/2,.19,.23,d+.14,trim)
  }
  for(let i=.2;i<d;i+=.39)s.box(0,h+r+.16,-i,.11,.21,.18,tile)
}
function porch(f,h){
  f.box(0,1.09,.05,1.34,2.18,.12,oak)
  for(const k of sides){
    f.box(k*.92,h/2,.91,.16,h,.17,oak)
    f.beam(k*.92,h-.61,.91,0,h+.23,.91,.13,oak)
    f.box(k*.31,1.62,.127,.52,.79,.06,'#475057')
    for(const y of [.32,.96])f.box(k*.31,y,.12,.49,.51,.045,'#654635')
  }
  pitch(face(f,0,.55,pi/2),0,h,0,1.34,2.18,.82,tile,oak)
  f.box(0,.02,.68,2.1,.22,1.62,trim)
}
function school(){
  const s=site(0,0,-6124.3,-8395.5,1.823)
  for(const i of [0,1]){
    const f=face(s,3.05+6.1*i,0)
    range(f,6.1,9.85,4.78,3.14)
    lancet(f,0,1.14,i?2.45:3.24,4.02,i?2:3,1.39)
    for(const k of sides)f.box(k*(i?1.32:1.72),3.71,.21,.28,.32,.33,trim)
    f.cyl(0,6.18,.08,.35,.35,.2,trim,12,0,pi/2)
    f.cyl(0,6.18,.2,.23,.23,.08,oak,12,0,pi/2)
  }
  const rear=face(s,15.1,-12.5,pi/2)
  range(rear,5.3,15.1,3.65,2.25)
  for(const x of [-1.48,1.48])lancet(rear,x,1,1.42,2.49,2,.65)
  const link=face(s,-1.3,-2.8)
  range(link,2.6,6.6,2.76,1.09)
  porch(link,2.35)
  const house=face(s,-7.35,-4.6)
  masonry(house,0,1.44,-4.58,9.5,5.58,9.16,lime,0,'ashlar')
  house.block(0,-4.58,9.5,9.16)
  pitch(house,0,4.23,-4.58,9.5,9.16,3.41,tile,lime)
  const slope=Math.atan2(3.41,4.58)
  for(let i=-3;i<=3;i++)for(const k of sides){
    const z=-2.29+k*.55
    house.box(i,4.34-z*Math.tan(slope),z,.41,.055,.41,blue,0,pi/4,slope)
  }
  for(const k of sides){
    masonry(house,k*4.33,7.05,-4.58,.71,2.94,1.29,lime)
    for(const y of [8.19,8.53])house.box(k*4.33,y,-4.58,.91,.17,1.52,trim)
  }
  porch(house,2.19)
  lancet(house,-2.18,.89,1.77,2.39,2,.72)
  const bay=face(house,2.19,.91)
  masonry(bay,0,1.22,-.47,1.93,3.99,.94,lime)
  lancet(bay,0,.8,1.51,2.18,3,.57)
  for(const k of sides){
    const cheek=face(bay,k*1.15,-.45,k*1.12)
    cheek.box(0,1.36,0,1.09,3.5,.15,lime)
    lancet(cheek,0,.8,.58,2.18,1,.5)
  }
  bay.box(0,3.26,-.44,2.84,.18,1.24,trim)
  bay.obstacle(0,-.45,2.51,.91)
  range(face(s,-12.1,-8.55,pi/2),4.93,3.8,3.47,2.09)
  range(face(s,-1.25,-24.3),6.5,2.1,2.12,1.04)
}

export function bladonSchool(g){
  school()
  parcel([[-6150,-8424],[-6093,-8407],[-6105,-8361],[-6154,-8385]],lawn)
  path([[-6153,-8404],[-6147,-8404],[-6141,-8409],[-6136,-8409],[-6127,-8401],
    [-6121,-8400],[-6127,-8401],[-6134,-8396],[-6141,-8396],[-6147,-8404]],2.15,gravel)
  parcel([[-6115,-8396],[-6098,-8391],[-6101,-8378],[-6118,-8383]],gravel)
  // OS mixed plantation west of Park Street, bounded by the curving
  // park drive and the backs of the cottage plots. Spacing is indicative.
  for(let i=0;i<23;i++){
    const b=-8450+i*9
    const edge=-6243+Math.sin(i*.13)*17
    const depth=Math.min(66,12+i*4,12+(23-i)*7)
    for(let j=0;j<depth;j+=9){
      const seed=37*i+19*j
      tree(g,edge+j+2*Math.sin(seed),b+3*Math.cos(seed),10+seed%9,seed,seed%4===1)
    }
  }
  for(const [x,z,h] of [[-6147,-8420,15],[-6137,-8417,16],[-6129,-8414,13],
    [-6148,-8389,10],[-6135,-8387,12],[-6230,-8457,13],[-6225,-8473,15]])tree(g,x,z,h)
}
