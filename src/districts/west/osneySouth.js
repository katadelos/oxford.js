import {southGables,bridgeExtension,southStreetRows} from './osneySouthGables.js'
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

export function osneySouth(s,row){
  school(s)
  waterman(s)
  southGables()
  bridgeExtension()
  southStreetRows()
}
