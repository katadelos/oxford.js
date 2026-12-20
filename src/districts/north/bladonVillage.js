import {placed} from '../../core/placement.js'
import {facade} from '../../core/facade.js'
import {face,pitch,run,sides,pi} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'

// Blenheim estate, 2–8 Park Street, c.1900. NHLE 1053034 (1988,
// SP4482614912) dates the four cottages to c.1860 and describes the six
// bays, openings, stone stacks, pendants and slate. OS 25-inch, west of
// the P.W. at plot 232: two cross wings, a recessed spine and yard stores.
// EA 1 m DSM/DTM at E444786–866 N214872–952 gives ridges about 7 m
// above ground. Dormer spacing, back doors, colours and yard roofs inferred.
const limestone='#c4b292',dress='#dfcdaa',paint='#e4ddc6',slate='#565961'
const timber='#435044',iron='#342f28'

function opening(f,x,y,door=false){
  const w=door ? .94 : 1.24,h=door?2.04:1.33
  const head=y+h/2,base=y-h/2
  const z=f.cut?.(x,y,w,h)??.035
  for(const k of sides){
    f.box(x+k*(w/2+.085),y,.016,.17,h,.18,dress)
    f.beam(x+k*(w/2+.17),head+.065,.045,x,head+.295,.045,.163,dress)
  }
  f.gable(x,head-.01,.016,.094,.24,w,dress,pi/2)
  f.box(x,base-.075,door ? .22 : .064,w+.41,.15,door ? .56 : .31,dress)
  if(door){
    for(let i=-3;i<=3;i++)f.box(x+i*w/7,y,z,w/7-.005,h,.071,timber)
    for(const dy of [-.68,.68])f.box(x-.22,y+dy,z+.045,.45,.046,.024,iron)
    f.box(x+.34,y,z+.055,.069,.21,.037,iron)
    f.ball(x+.34,y,z+.1,.047,.047,.047,'#b59959')
    return
  }
  f.box(x,y,z-.018,w,h,.033,{inset:'#374448'})
  for(const k of sides){
    f.box(x+k*(w/2-.032),y,z+.04,.064,h,.07,paint)
    f.box(x,y+k*(h/2-.033),z+.04,w,.066,.07,paint)
    f.box(x+k*w/4,y,z+.023,.024,h,.035,paint)
    f.box(x,y+k*h/6,z+.023,w,.025,.035,paint)
  }
  f.box(x,y,z+.057,.094,h,.095,paint)
}

function range(f,w,d,h){
  masonry(f,0,h/2-.7,-d/2,w,h+1.4,d-.32,limestone)
  const back=face(f,0,-d,pi)
  for(const side of [f,back]){
    side.cut=facade(side,w,h,-1.4,(...args)=>masonry(side,...args,limestone))
    for(const k of sides){
      for(let i=-1;i<Math.floor(h/.335);i++){
        const length=i%2?.36:.55
        side.box(k*(w-length)/2,(i+.5)*.335,.008,length,.326,.077,dress)
      }
    }
  }
  f.block(0,-d/2,w,d)
  return back
}

function crossRoof(f,w,d,eaves,rise){
  pitch(face(f,0,-d/2,pi/2),0,eaves,0,d,w,rise,slate,limestone)
  const top=eaves+rise
  for(const k of sides){
    f.beam(0,top,.14,k*(w/2+.1),eaves-.1,.14,.154,paint)
    f.beam(0,top-.16,.115,k*(w/2+.05),eaves-.22,.115,.075,paint)
  }
  f.cyl(0,top-.19,.15,.057,.081,.69,paint,10)
  f.ball(0,top-.55,.15,.092,.125,.092,paint)
  f.cyl(0,top-.69,.15,.05,.009,.19,paint,10)
}

function stack(s,x,z,h){
  masonry(s,x,h-1.36,z,1.29,2.72,.79,limestone,0,'ashlar')
  for(const [dy,w] of [[-.49,1.44],[-.25,1.51],[-.1,1.63]])
    s.box(x,h+dy,z,w,.15,w-.51,dress)
  for(const u of [-.4,0,.4]){
    s.cyl(x+u,h+.205,z,.132,.158,.44,'#95684c',10)
    s.cyl(x+u,h+.43,z,.151,.151,.084,'#ae7755',10)
  }
}

export function bladonVillage(){
  whiteHouse()
  // The thin OS plot boundaries leave a break onto the inn forecourt.
  // Low local stone copings and the gate position are inferred.
  for(const [a,b,A,B] of [
    [-6154,-8472,-6163.7,-8451],[-6163.7,-8451,-6176.6,-8458.7],
    [-6176.6,-8458.7,-6187.7,-8465.3],[-6187.7,-8465.3,-6181.6,-8479],
    [-6181.6,-8479,-6172.6,-8495],[-6172.6,-8495,-6167.8,-8493],
    [-6163.6,-8429,-6164.4,-8410],[-6164.6,-8408,-6166.6,-8390]
  ]){
    const wall=run(a,b,A,B)
    masonry(wall,0,.09,0,wall.w,1.24,.38,limestone)
    wall.box(0,.76,0,wall.w+.06,.14,.45,dress)
    wall.obstacle(0,0,wall.w,.38)
  }
  // Street is east (+z), local +x runs north. The two end houses
  // have their own entrances on the outward-facing returns.
  const s=run(-6168.7,-8403.1,-6167.9,-8418.5)
  const rear=range(s,15.4,6.24,3.87)
  pitch(s,0,3.87,-3.12,20.3,6.24,2.86,slate,limestone)
  for(const k of sides){
    opening(s,k*3.9,1.12,true)
    opening(rear,k*3.9,1.12,true)
    for(const u of [1.92,5.87]){
      opening(s,k*u,1.55)
      opening(rear,k*u,1.55)
      const dormer=face(s,k*u,.04)
      masonry(dormer,0,4.42,-.97,1.93,1.38,2,limestone)
      crossRoof(dormer,1.93,2.44,5.11,.98)
      opening(face(dormer,0,.034),0,4.35)
    }
    const wing=face(s,k*10.23,1.99)
    const yard=range(wing,5.06,9.64,4.24)
    crossRoof(wing,5.06,9.64,4.24,2.86)
    for(const f of [wing,yard]){
      opening(f,0,1.55)
      opening(f,0,4.55)
    }
    const end=face(wing,k*2.53,-4.82,k*pi/2)
    opening(end,k*1.3,1.12,true)
    for(const u of [-1.4,3.36])opening(end,k*u,1.55)
    stack(s,k*7.93,-3.12,8.13)
    s.cyl(k*7.6,1.91,.09,.057,.057,4.12,iron,8)
  }
  stack(s,0,-3.12,8.3)

  const stores=run(-6192.8,-8404.5,-6192.5,-8418)
  range(stores,13.5,3,2.58)
  pitch(stores,0,2.58,-1.5,13.5,3,1.1,slate,limestone)
  for(const x of [-5.05,-1.65,1.65,5.05])opening(stores,x,1.1,true)
}

// OS 25-inch, Old White House (P.H.), parcel 3a, 1 Grove Road.
// Bladon Community Benefit Society share offer, 20 Aug 2020, p.1:
// the taller stone range and its brick stacks survive behind the low
// tiled bar. Restrict the latter to the short OS return, omitting the
// extended bar and glazed porch. EA DSM/DTM SP4485 1498, ridges 7/5 m.
// Earlier glazing, finish, door position and sign design conjectural.
function whiteHouse(){
  const s=run(-6156.1,-8474.3,-6150.85,-8471.9)
  const tile='#8a5039',brick='#944e35',lime='#e3d7bc'
  // The yard climbs nearly two metres from the bar to the west shed.
  const house=placed(s,-4.97,-8.32,0,.81)
  const back=range(house,15.72,5.72,4.62)
  pitch(house,0,4.62,-2.86,15.72,5.72,2.53,'#70695d',limestone)
  const end=face(house,7.86,-2.86,pi/2)
  for(const f of [house,back]){
    for(const x of [-5.91,-2.48,1.05,5.28]){
      if(x< -4)opening(f,x,3.02)
      else if(x<0)opening(f,x,1.74,true)
      else{
        opening(f,x,3.61)
        if(f===back)opening(f,x,1.55)
      }
    }
  }
  for(const k of sides){
    opening(end,k*1.3,3.61)
    opening(end,k*1.3,1.55)
  }
  for(const x of [-7.33,-2.24,7.28]){
    masonry(house,x,6.88,-2.86,1.01,2.5,.65,brick,0,'brick')
    for(const y of [7.82,8.12])house.box(x,y,-2.86,1.2,.14,.83,brick)
    for(const k of sides)house.cyl(x+k*.25,8.45,-2.86,.118,.154,.56,'#a56848',9)
  }
  const shed=placed(house,-10.43,0,0,1.06)
  range(shed,5.14,5.72,2.83)
  pitch(shed,0,2.83,-2.86,5.14,5.72,1.94,tile,limestone)
  opening(shed,-1.32,1.12,true)
  opening(shed,1.1,1.5)

  s.block(0,-4.16,s.w,8.32)
  masonry(s,0,.84,-4.16,s.w,4,8.32,lime,0,'brick')
  pitch(face(s,0,-4.16,pi/2),0,2.84,0,8.32,s.w,2.35,tile,lime)
  const street=face(s,s.w/2,-4.16,pi/2)
  opening(street,-3.03,1.12,true)
  opening(s,-1.82,1.53)
  function bar(f,x){
    f.box(x,1.52,.031,2.47,1.48,.063,{inset:'#394446'})
    for(let i=-2;i<=2;i++)f.box(x+i*.61,1.52,.09,.068,1.55,.14,paint)
    for(const y of [.78,1.87,2.26])f.box(x,y,.089,2.55,.075,.14,paint)
    f.box(x,.71,.117,2.73,.125,.37,dress)
  }
  bar(s,.73)
  bar(street,-.46)
  bar(street,2.58)
  for(const k of sides)s.beam(0,5.18,.12,k*2.98,2.76,.12,.165,paint)
  s.sign('OLD WHITE HOUSE',0,3.24,.09,3.7,.54,timber,'#ead694')
}
