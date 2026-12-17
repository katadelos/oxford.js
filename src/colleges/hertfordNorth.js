import {site} from '../core/site.js'
import {face,pitch,door,pediment,arch,wall,surface,trim,ash,slate,stone,oak,pane,iron,brick,sides,pi} from '../districts/central/highSouthStone.js'

// New Buildings, January 1914. Hertford College, College History (1901
// south and east blocks), Oxford History, Broad Street east, Phase I photo,
// and the 1915 view in Donald Insall's Hertford assessment (2021, p.12).
// The later Holywell range and 1923 conversion of the Octagon are excluded.
// Fit the 25-inch Lane line to the abutment. EA 1 m DSM–DTM and Earth
// views at 597,29 and 609,24 give eaves, ridge and chimney groups.
// Yard-facing openings, gates and the surfaces within the court are inferred.
const freestone='#d1bd98',buff='#e5d3ad',lead='#67686a',red='#9d5244'
const levels=[1.87,5.29,8.65],eaves=10.34

function lights(f,x,y,n=2,h=1.84,p=.63){
  const w=n*p
  f.box(x,y,.025,w+.26,h+.25,.17,trim)
  f.box(x,y,.119,w,h,.055,pane)
  for(let i=0;i<=n;i++){
    const u=x+(i-n/2)*p
    f.box(u,y,.179,.114,h+.13,.181,buff)
    if(i<n)f.box(u+p*.5,y,.159,.027,h,.027,ash)
  }
  for(const d of sides)f.box(x,y+d*(h*.5+.11),.16,w+.46,.125,.355,buff)
  for(let i=1;i<6;i++){
    const main=i===4
    f.box(x,y+h*(i/6-.5),main?.173:.155,w,main?.112:.026,main?.156:.029,main?buff:ash)
  }
}
function bands(f,x,w){
  for(const [y,h,d] of [[.43,.32,.28],[.66,.099,.34],[3.43,.19,.34],[3.6,.073,.39],
    [6.94,.19,.33],[7.1,.063,.39],[10.13,.158,.31],[10.31,.19,.5]]){
    f.box(x,y,.028,w,h,d,y===.43?stone:buff)
  }
}
function doorway(f,x){
  door(f,x,1.19,2.18)
  f.cyl(x,2.2,.16,.59,.59,.113,oak,18,0,pi/2)
  arch(f,x,2.19,.71,.72,.234,.181)
  f.box(x,2.92,.234,.21,.37,.31,buff)
  for(const d of sides)f.box(x+.71*d,1.12,.212,.204,2.31,.26,trim)
}
function stack(f,x,z,n,h){
  const w=n*.49
  f.box(x,(h+10.31)/2,z,w,h-10.31,.69,red)
  for(let j=0;j<n;j++)f.box(x+(j-(n-1)/2)*.49,(h+12)/2,z,.418,h-12,.814,brick)
  for(let y=h-.94;y>11;y-=1.06)f.box(x,y,z,w+.044,.145,.838,trim)
  for(const y of [h-.43,h])f.box(x,y,z,w+.164,.183,.945,red)
  for(let j=0;j<n;j++)f.cyl(x+(j-(n-1)/2)*.49,h+.124,z,.156,.156,.109,iron,8)
}
// Canted attic lights beneath a shallow lead cap.
function dormer(f,x){
  f.box(x,11.26,-.85,2.28,1.91,1.94,freestone)
  const t=face(f,x,.38)
  t.box(0,11.34,-.25,1.46,1.7,.48,buff)
  lights(t,0,11.37,2,1.39,.61)
  for(const d of sides)lights(face(t,d*.924,-.21,d*.77),0,11.37,1,1.39,.46)
  t.cyl(0,12.29,-.956,1.31,1.38,.179,lead,8,0,0,pi/8)
  t.cyl(0,12.51,-.956,.46,1.34,.283,lead,8,0,0,pi/8)
}
// Tall coped gables with a narrow attic vent over the mullions.
function peak(f,x,w,depth,rise){
  f.gable(x,eaves,-depth/2,depth,rise,w,freestone,pi/2)
  for(const d of sides){
    f.box(x+d*w/4,eaves+rise/2,-depth/2,Math.hypot(w/2,rise)+.14,.157,depth+.23,slate,0,-d*Math.atan2(2*rise,w))
    f.beam(x+d*w*.52,eaves-.12,.095,x,eaves+rise+.15,.095,.231,buff)
    f.box(x+d*w*.505,eaves+.07,.082,.274,.56,.361,trim)
  }
  lights(f,x,11.57,3,1.68,.655)
  f.box(x,eaves+rise*.735,.087,.18,.48,.077,oak)
  f.cyl(x,eaves+rise+.15,.056,.105,.156,.326,trim,8)
  f.ball(x,eaves+rise+.387,.056,.124,.153,.124,buff)
}

function lane(f){
  // The south wall passes through the bridge axis at local zero.
  f.box(-7.51,4.74,-4.9,25.02,11.2,9.8,freestone)
  f.block(-7.51,-4.9,25.02,9.8)
  pitch(f,-9.73,eaves,-4.9,20.63,9.8,3.86,slate,freestone)
  for(const [x,w] of [[-10.94,18.16],[3.43,3.14]])bands(f,x,w)
  for(const y of levels){
    for(const x of [-18.53,-16.44,-14.32,-11.86,-9.65,-7.18,-4.82,-2.8,3.29]){
      if(y===levels[0]&&x===-14.32)doorway(f,x)
      else lights(f,x,y,x===-16.44?3:2,1.81)
    }
  }
  pediment(f,-16.44,9.77,2.08,.363)
  peak(f,-16.44,6.99,5.36,4.31)
  peak(f,.67,8.66,7.42,4.48)
  for(const x of [-10.74,-6.16])dormer(f,x)
  for(const x of [-13.05,-3.68,4.79]){
    f.cyl(x,5.03,.226,.068,.073,10.31,iron,8)
    f.cyl(x,10,.226,.154,.083,.26,iron,8)
    for(const y of [.46,3.48,6.96])f.cyl(x,y,.226,.11,.11,.098,iron,8)
  }
  stack(f,-14.73,-5.81,4,16.43)
  stack(f,-8.57,-5.47,3,16.17)
  stack(f,-3.72,-1.69,2,15.71)
  stack(f,4.65,-2.25,3,15.66)

  const inside=face(f,-11.5,-9.8,pi)
  bands(inside,0,17.33)
  for(let j=-3;j<=3;j++){
    if(j===-2)doorway(inside,j*2.41)
    else lights(inside,j*2.41,1.87)
    for(const y of levels.slice(1))lights(inside,j*2.41,y)
  }
  peak(inside,-5.58,5.74,5.31,4.07)
  for(const x of [-.83,3.62])dormer(inside,x)
}

// Phase I terminated at the south side of the old shops. The outer
// return follows Broad Street's angle, with a projecting two-storey oriel.
function broad(s){
  const f=face(s,-20.02,0,-1.139)
  f.box(-5.67,4.721,-2.82,11.34,11.18,5.64,freestone)
  f.block(-5.67,-2.82,11.34,5.64)
  bands(f,-5.67,11.34)
  peak(f,-5.98,10.67,7.89,4.46)
  const bay=face(f,-5.82,0)
  for(let j=-2;j<=2;j++)lights(bay,j*1.69,1.89,2,1.91)
  for(const d of sides){
    const wing=face(bay,d*2.27,.655,d*.45)
    wing.box(0,6.79,-.332,2.27,7.01,.76,freestone)
    for(const y of [5.29,8.65])lights(wing,0,y,3,1.99,.61)
    for(const y of [3.44,6.94,10.26])wing.box(0,y,.128,2.46,.187,.52,trim)
    for(const y of levels.slice(1))lights(bay,d*4.19,y,2)
    bay.beam(d*3.22,2.94,.081,d*3.22,3.49,.52,.28,stone)
  }
  bay.box(0,6.84,.55,2.86,6.92,1.175,freestone)
  const mid=face(bay,0,1.136)
  for(const y of [5.29,8.65])lights(mid,0,y,3,1.99,.68)
  for(const y of [3.44,6.94,10.26])mid.box(0,y,.065,2.88,.23,.46,trim)
  pediment(mid,0,9.93,2.68,.48)
  for(let i=-3;i<=3;i++)bay.box(i*.39,3.183,.59,.27,.42,1.06,trim,0,0,-.36)
  stack(f,-10.11,-3.94,3,15.94)
  // Little round corner light, with its pierced cresting.
  const t=face(s,-20,0,-.57)
  for(const [y,r,R,h] of [[3.01,1.02,.38,.79],[3.46,1.146,1.146,.24],[6.79,.99,.99,6.61],
    [6.94,1.13,1.13,.21],[10.11,1.16,1.12,.29],[10.38,1.17,1.17,.12],[11.07,1.13,1.13,.136]])
    t.cyl(0,y,0,r,R,h,trim,12,0,0,pi/12)
  for(let j=-2;j<=2;j++){
    const panel=face(face(t,0,0,j*pi/6),0,.92)
    for(const y of levels.slice(1))lights(panel,0,y,1,1.8,.38)
    for(const d of sides)panel.cyl(d*.153,10.73,.107,.059,.087,.628,buff,8)
  }
}

function east(s){
  const f=face(s,-2.96,-19.1,-pi/2)
  f.box(0,4.73,-3.98,18.6,11.22,7.96,freestone)
  f.block(0,-3.98,18.6,7.96)
  pitch(f,4.18,eaves,-3.98,26.96,7.96,4.31,slate,freestone)
  const rear=face(f,4.9,-7.96,pi)
  for(const [b,n] of [[f,7],[rear,11]]){
    const w=b===f?18.6:28.4
    bands(b,0,w)
    for(let j=0;j<n;j++){
      const x=((j+.5)/n-.5)*w
      for(const y of levels){
        if(j===2&&b===f&&y===1.87)doorway(b,x)
        else lights(b,x,y,2,1.78)
      }
    }
    for(const x of [-3.31,1.22,5.69])dormer(b,x)
  }
  peak(f,-6.64,5.49,4.14,4.33)
  peak(rear,10.67,6.43,4.12,4.3)
  for(const x of [-7.97,1.05,10.1])stack(f,x,-4.04,4,16.14)
  const end=face(f,-9.3,-3.98,-pi/2)
  bands(end,0,7.96)
  for(const x of [-2.44,0,2.44])for(const y of levels)lights(end,x,y)
  lights(end,0,11.54,3)
}

export function hertfordNorth(ground){
  const s=site(0,0,607.68,35.1,.024)
  lane(s)
  broad(s)
  east(s)
  surface(ground,597.19,15.09,16.31,18.34,.024,.03,'#b29e81')
  surface(ground,597.46,14.92,11.24,12.61,.024,.074,'#878d57')
  wall(588.19,16.43,592.97,5.97,2.37)
  wall(592.97,5.97,590.86,-6.44,2.37)
  wall(611.95,6.68,619.83,6.75,2.42)
}
