import {placed} from '../../core/placement.js'
import {framedSash} from '../../core/sash.js'
import {entrance} from '../../architecture/door.js'
import {masonry} from '../../architecture/materials.js'

const stock='#b59a70',red='#934b35',stone='#cfbc98',paint='#e9dfc9',slate='#54545a'
const glass='#38454a',iron='#323334',both=[-1,1],right=Math.PI/2

// OS Osney plate SP 502 059, c.1911 scene. The sheet join cuts through
// the schools and inn. Take street corners from the southern sheet and
// back wings from the northern. Earth plan and N/S obliques (-750,530),
// EA 1 m DSM–DTM give 8–9 m over the gables and ~8 m in the side street.
function front(s,a,b,A,B){
  const x=(a+A)/2,z=(b+B)/2
  return placed(s.level(x,z),x,z,Math.atan2(b-B,A-a),0)
}

function roof(g,w,d,h,r,c){
  g.gable(0,h,-d/2,w,r,d,c)
  for(const k of both)g.box(0,h+r/2,-d/2+k*d/4,w+.15,.13,Math.hypot(r,d/2)+.19,slate,0,0,k*Math.atan2(2*r,d))
  g.box(0,h+r,-d/2,w+.16,.15,.2,red)
}

function light(g,x,y,w,h,z=0){
  framedSash(g.box,x,y,z,w,h,glass,paint,stone,2)
  g.box(x,y+h/2+.11,z+.045,w+.38,.18,.145,paint)
}

function chimney(g,x,y,z){
  g.box(x,y+.12,z,.66,1.8,.99,red)
  g.box(x,y+.98,z,.8,.2,1.12,stock)
  for(const k of both)g.cyl(x,y+1.35,z+k*.23,.113,.145,.59,'#b37050',8)
}

// 7 South St. Pubwiki, Oxford 1911 census, St Thomas district 11,
// The Waterman (Clanfield). The name also occurs in Osney Island’s
// History of the Hollybush Inn. No licensee assumed for the fascia.
// Oxford City Council, Osney Town appraisal pp 13–14 fig 23. Four bays
// of pale brick with red dressings, a cut corner and lower brick return.
// The sign treatment, yard elevations and extent of the early bar are inferred.
function waterman(s){
  const g=front(s,-709.5,517.53,-696.8,516.28)
  const w=12.76,d=6.35,x=w/2
  function wall(u,v,W,D,H,c){
    g.block(u,v,W,D)
    masonry(g,u,H/2-.35,v,W,H+.7,D,c,0,'brick')
  }
  // Cut the ground-floor corner back to a diagonal entrance.
  wall(0,-(d+1.23)/2,w,d-1.23,3.15,stock)
  wall(-.615,-.615,w-1.23,1.23,3.15,stock)
  const door=placed(g,x-.615,-.615,right/2,0)
  masonry(door,0,1.27,-.43,1.74,3.76,.86,stock,0,'brick')
  door.block(0,-.43,1.74,.86)
  entrance(door.box,0,.082,1.12,2.35,'#3e3129',iron,.19)
  door.box(0,2.74,.08,1.23,.3,.17,glass)
  door.box(0,.06,.15,1.52,.27,.49,stone)
  for(const k of both)door.box(k*.36,3.08,.087,.87,.14,.19,iron,0,k*-.39)
  masonry(g,0,4.46,-d/2,w,2.62,d,stock,0,'brick')
  roof(g,w,d,5.77,1.77,stock)
  for(const u of [-5.08,-2.14,.58,3.59]){
    light(g,u,1.61,1.04,1.36)
    light(g,u,4.54,1.14,1.74)
  }
  const side=placed(g,x,-d/2,right,0)
  light(side,1.04,1.61,1.04,1.36)
  light(side,.28,4.54,1.12,1.74)
  for(const y of [3.21,3.57,5.67]){
    g.box(0,y,.017,w,.114,.1,red)
    side.box(0,y,.017,d,.114,.1,red)
  }
  for(const k of both){
    g.box(k*(x-.15),4.45,.01,.3,2.64,.1,red)
    chimney(g,k*5.14,7.54,-d*.5)
  }
  g.sign('THE WATERMAN',-.63,3.39,.082,6.07,.39,stock,'#392f25')
  wall(3.97,-10.79,4.56,8.88,3.26,red)
  const wing=placed(g,6.25,-10.79,right,0)
  roof(wing,8.88,4.56,3.26,1.27,red)
  for(const u of [-3,-1,1,3])light(wing,u,1.65,.85,1.29)
}

// D. Walker, The Old School, Osney Newsletter Nov 2022 p 2, and City
// appraisal p 6. The accounts differ on closure. Show the 1872 school
// before either date. Hall section, tall divided lights and brick piers
// are inferred. Retain the open yard between the two ranges on the OS.
function school(s){
  const g=front(s,-786.2,525.6,-755,522)
  const w=31.41,d=7.28
  g.block(0,-d/2,w,d)
  masonry(g,0,2.04,-d/2,w,5.54,d,red,0,'brick')
  roof(g,w,d,4.81,3.12,red)
  for(const k of both){
    const face=placed(g,0,k>0?0:-d,k>0?0:Math.PI,0)
    for(let i=-4;i<=4;i++){
      const u=i*w/9
      framedSash(face.box,u,2.86,0,1.79,2.74,glass,paint,stone,3,4)
      face.box(u,4.4,.04,2.24,.23,.21,stock)
      face.box(u+w/18,2.1,.055,.34,4.4,.24,stock)
    }
    const end=placed(g,k*w/2,-d/2,k*right,0)
    entrance(end.box,0,.123,1.48,2.53,'#48392d',stone)
    for(const j of [-1,0,1])light(end,j*1.14,4.27,.82,j?1.84:2.68)
  }
  const annex=front(s,-815.3,530,-804,528.7)
  annex.block(0,-2,11.38,4)
  masonry(annex,0,1.16,-2,11.38,3.64,4,red,0,'brick')
  roof(annex,11.38,4,2.98,1.04,red)
  for(const u of [-4,-2,0,2,4])light(annex,u,1.87,.82,.74)
  g.box(-25.54,.57,-.19,15.35,1.47,.28,red)
  g.obstacle(-25.54,-.19,15.35,.28)
}

// Fig 27, p 14. Ten transverse ridges, a pair of upper lights on each
// floor, red string courses and alternating paired doors. The western
// three roofs turn parallel with the road in the Earth plan.
function gables(s){
  const g=front(s,-753.7,534.9,-798.9,539.7)
  const w=Math.hypot(45.2,4.8)/10,d=8.5,h=6.19,r=2.65
  g.block(0,-d/2,10*w,d)
  masonry(g,0,h/2-.45,-d/2,10*w,h+.9,d,stock,0,'brick')
  for(const y of [2.59,3.43,5.16,6.14])g.box(0,y,.017,10*w,.095,.089,red)
  for(let i=0;i<10;i++){
    const u=(i-4.5)*w,k=i%2?-1:1
    const f=placed(g,u,0,0,0)
    roof(placed(f,w/2,-d/2,right,0),d,w,h,r,stock)
    for(const side of both){
      f.box(side*w/4,h+r/2,.075,Math.hypot(w/2,r)+.16,.176,.178,paint,0,-side*Math.atan2(r,w/2))
      for(const y of [4.29,6.96]){
        framedSash(f.box,side*.395,y,0,.65,1.44,glass,paint,stone)
        f.box(side*.85,y,.014,.12,1.65,.083,red)
      }
      for(const y of [1.56,4.09])light(placed(f,0,-d,Math.PI,0),side*1.05,y,.94,1.29)
    }
    for(const y of [5.12,7.79])f.box(0,y,.065,1.86,.185,.16,paint)
    const entry=k*(w/2-.78)
    entrance(f.box,entry,.087,.91,2.02,['#394439','#513528','#334451'][i%3],paint,.16)
    framedSash(f.box,entry,2.39,0,.91,.27,glass,paint,paint,3,1)
    light(f,-k*.64,1.58,1.12,1.65)
    f.cyl(-w/2,h/2,.096,.056,.056,h,iron,7)
    if(i%2===0)chimney(f,w/2,7.49,-d*.56)
    // Paired rear projections and the narrow front plots on the 25-inch.
    const x=-k*(w/2-1.08)
    f.block(x,-d-1.89,2.16,3.78)
    masonry(f,x,2.27,-d-1.89,2.16,5.73,3.78,red,0,'brick')
    f.box(x,5.14,-d-1.89,2.24,.15,3.94,slate,0,0,-.148)
    f.box(0,-.014,1.08,w,.15,2.16,'#707443')
    f.box(entry,.02,1.08,1.02,.16,2.16,'#a58d76')
    const wallX=-k*.76,L=w-1.52
    f.box(wallX,.28,2.04,L,.86,.23,stone)
    f.box(wallX,.76,2.04,L+.07,.13,.32,'#827867')
    f.obstacle(wallX,2.04,L,.23)
    f.box(k*(w/2-1.52),.46,2.04,.31,1.18,.32,stone)
    f.box(k*(w/2-1.52),1.07,2.04,.41,.14,.4,'#827867')
    f.box(0,-.015,-12.11,w,.105,7.22,'#767646')
    f.box(k*1.29,.017,-12.11,.78,.097,7.22,'#a59277')
    f.box(-w/2,.42,-12.11,.135,1.29,7.22,'#795e49')
    f.obstacle(-w/2,-12.11,.135,7.22)
    f.box(0,.42,-15.72,w,1.29,.135,'#795e49')
    f.obstacle(0,-15.72,w,.135)
  }
}

export function osneySouth(s,row){
  school(s)
  waterman(s)
  gables(s)
  row(-798.9,539.7,-813.75,541.25,3,'#a66b4d',5.65,8.35,'',[-797.3,560,-809.3,563])
  // Leave the yard open to the west of the pub. The former end house
  // has a deeper, transverse roof and does not share the cottages' ridge.
  row(-744.4,521.4,-718,518.3,6,'#9f6249',5.48,8.04,'',[-744.65,505.6,-720,502.3])
  row(-713.6,517.84,-715.1,502.75,2,'#ac784e',5.34,4.48)
  row(-696.8,528.6,-743.6,533.7,10,'#a15b42',5.66,9.39,'band',[-700,548,-741.1,556.2])
  // Bridge Street extension. City appraisal pp 17–18, fig 36. Bay
  // windows rise through the eaves on the four end houses.
  for(const [a,b,A,B,c,rear] of [
    [-742.9,594.2,-752,564.25,'#a35e40',[-759.5,598.7,-767.3,568.3]],
    [-738.4,560.6,-728.4,593.5,'#ac6d4e',[-723.6,556.7,-714.5,589.4]]
  ]){
    const pitch=Math.hypot(A-a,B-b)/8
    row(a,b,A,B,8,c,5.58,7.23,'bay',rear)
    const g=front(s,a,b,A,B)
    for(let i=0;i<8;i++){
      const u=(i-3.5-(i%2?-1:1)*.19)*pitch
      g.obstacle(u,.42,1.89,.84)
      g.obstacle(u,2.31,pitch*.55,.18)
      if(i!==0&&i!==7)continue
      g.box(u,4.34,.469,1.89,2.58,.82,stone)
      light(g,u,4.22,1.29,1.42,.88)
      for(const k of both)light(placed(g,u+k*.945,.45,k*right,0),0,4.22,.4,1.42)
      roof(placed(g,u+.945,.43,right,0),1.24,1.89,5.63,.68,c)
    }
  }
}
