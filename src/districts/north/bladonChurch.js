import {site} from '../../core/site.js'
import {face,pitch,pi,sides,trim,iron,oak,pane} from '../central/highSouthStone.js'
import {crest,lancet,tip} from '../../colleges/collegeGothic.js'

// St Martin's after Blomfield's 1891 work, c.1900. NHLE 1053025,
// Woodstock & Bladon parish history (1887 Jubilee clock), OS 25-inch
// at SP4492414827, EA 1 m DSM less DTM (tower ~14 m, nave ~9 m).
// South elevation and tomb forms from TravelSignposts DSC_9317, 2010.
// Roof finish, west door, north details and individual graves inferred.
const ashlar='#c5b89f',coping='#d7cbb4',tile='#766155',gold='#d4b66b'
const bearing=.238

function clock(f){
  f.cyl(0,9.42,.064,.8,.8,.16,coping,32,0,pi/2)
  f.cyl(0,9.42,.16,.7,.7,.06,'#23282c',32,0,pi/2)
  for(let i=0;i<12;i++){
    const a=i*pi/6
    f.box(.56*Math.sin(a),9.42+.56*Math.cos(a),.206,.05,.17,.035,gold,0,-a)
  }
  f.beam(0,9.42,.23,-.31,9.61,.23,.06,gold)
  f.beam(0,9.42,.24,.41,9.71,.24,.045,gold)
}

function tower(s){
  s.box(0,6.2,0,5.3,14.4,5.3,ashlar)
  s.block(0,0,5.3,5.3)
  for(const y of [.68,4.35,8.49,10.32])s.box(0,y,0,5.52,.126,5.52,coping)
  for(let i=0;i<4;i++){
    const f=face(face(s,0,0,i*pi/2),0,2.65)
    crest(f,5.26,13.48,6)
    lancet(f,0,10.97,1.22,2.08,2,.81,true)
    if(i===1)continue
    if(i===3){
      lancet(f,0,.06,1.67,3.44,1,1)
      f.box(0,1.21,.17,1.65,2.36,.055,oak)
      f.box(0,1.21,.204,.046,2.36,.02,iron)
    }else lancet(f,0,1.36,.43,1.88,1,.35)
    lancet(f,0,5.78,.45,1.96,1,.39)
    if(!i)clock(f)
  }
  for(const x of sides)for(const z of sides)tip(s,2.51*x,14.04,2.51*z,2.88,.36)
}

function cross(f,x,y,z){
  f.box(x,y+.34,z,.088,.74,.1,coping)
  f.box(x,y+.47,z,.41,.094,.105,coping)
}

function buttress(f,x,h){
  f.box(x,h/2-.56,.26,.53,h+1.12,.54,ashlar)
  f.box(x,h,.265,.62,.16,.69,coping,0,0,.4)
  f.box(x,.53,.28,.62,.15,.62,coping)
  f.obstacle(x,.26,.53,.54)
}

function porch(s){
  const p=face(s,3.83,7.97)
  for(const k of sides){
    p.box(k*1.46,.89,-1.16,.59,3.76,2.32,ashlar)
    p.obstacle(k*1.46,-1.16,.59,2.32)
    p.box(k*.99,.49,0,.44,2.82,.46,ashlar)
    p.obstacle(k*.99,0,.44,.46)
    p.box(k*.8,1,.22,.15,2,.2,trim)
    const u=t=>k*(.78-.78*t*t)
    for(let i=0;i<9;i++){
      const x=u(i/9),X=u((i+1)/9),y=1.89+i*.117
      p.box((x+k*1.27)/2,y+.05,0,1.27-Math.abs(x),.123,.44,ashlar)
      p.beam(x,y,.22,X,y+.117,.22,.15,trim)
    }
  }
  p.box(0,3.1,0,3.52,.36,.46,ashlar)
  p.footprint(0,-1.16,3.52,2.32)
  pitch(face(p,0,-1.04,pi/2),0,3.27,0,2.58,3.58,1.86,tile,ashlar)
  cross(p,0,5.13,.27)
  lancet(face(p,0,.26),0,3.45,.37,.84,1,.32)
  const door=face(p,0,-2.31)
  lancet(door,0,.03,1.42,2.72,1,.77)
  door.box(0,.99,.19,1.42,1.92,.08,oak)
  for(const y of [.41,1.57])door.box(0,y,.24,1.29,.075,.052,iron)
}

function church(){
  const s=site(8,0,-6084,-8327.38,bearing)
  function body(x,z,w,d,h){
    s.box(x,h/2-.86,z,w,h+1.72,d,ashlar)
    s.box(x,.51,z,w+.18,.16,d+.18,coping)
    s.block(x,z,w,d)
  }
  tower(s)
  body(8.4,.33,11.5,10.7,4.3)
  pitch(s,8.4,4.3,.33,11.6,10.7,5.24,tile,ashlar)
  for(const side of sides){
    const aisle=face(s,0,.33+side*5.35,side===1?0:pi)
    for(const x of side===1?[7.93,11.94]:[-4.54,-8.15,-12.1]){
      pitch(face(aisle,x,-.96,pi/2),0,4.28,0,2.1,3.87,2.34,tile,ashlar)
      lancet(aisle,x,1.34,1.42,3.45,2,1.04)
    }
    for(const x of [2.88,6.08,10,13.95])buttress(aisle,side*x,3.68)
  }
  porch(s)
  body(18.6,1.22,8.9,5.62,4.29)
  pitch(s,18.6,4.29,1.22,8.9,5.62,3.68,tile,ashlar)
  const east=face(s,23.05,1.22,pi/2)
  lancet(east,0,1.31,2.88,4.84,3,1.72)
  cross(east,0,7.97,0)
  for(const k of sides){
    east.beam(k*2.92,4.28,0,0,8.12,0,.23,coping)
    s.beam(14.17,4.28,.33+k*5.43,14.17,9.69,.33,.23,coping)
  }
  cross(s,14.17,9.64,.33)
  const south=face(s,0,4.03)
  for(const x of [14.46,17.13,19.92,22.75])buttress(south,x,3.42)
  for(const x of [15.82,18.56])lancet(south,x,1.43,.69,2.52,1,.65)
  south.cyl(21.36,2.53,.06,.76,.76,.16,trim,24,0,pi/2)
  for(let i=0;i<6;i++){
    const a=i*pi/3
    south.cyl(21.36+Math.sin(a)*.38,2.53+Math.cos(a)*.38,.16,.194,.194,.07,pane,10,0,pi/2)
  }
  body(17.15,-3.86,6,4.54,3.72)
  pitch(s,17.15,3.72,-3.86,6,4.54,1.98,tile,ashlar)
  lancet(face(s,20.15,-3.86,pi/2),0,1.18,1.92,3.09,3,1.19)
  const north=face(s,17.15,-6.13,pi)
  for(const x of [-1.37,1.37])lancet(north,x,1.29,1.13,2.1,2,.61)
  lancet(face(s,21.62,-1.59,pi),0,1.48,1.41,2.43,2,.59)
}

// Lych gate, 1893 memorial to Majendie's mother (Geograph 1812353).
// Timber framing conjectural. Keep both the passage and the porch open.
function gate(){
  const g=site(0,0,-6104.2,-8302,bearing)
  g.footprint(0,0,2.52,3.02)
  for(const k of sides){
    g.box(k*1.06,-.18,0,.4,1.93,2.84,ashlar)
    g.obstacle(k*1.06,0,.4,2.84)
    g.box(k*1.06,.8,0,.52,.15,2.92,coping)
    g.box(k*1.06,2.42,0,.23,.24,3.16,oak)
    for(const z of [-1,1]){
      g.box(k*1.06,1.59,z,.19,1.63,.2,oak)
      g.beam(k*1.06,1.72,z,k*.55,2.41,z,.11,oak)
      g.beam(k*1.06,1.62,z,k*1.06,2.42,0,.11,oak)
      g.beam(k*1.37,2.51,z,0,3.63,z,.14,oak)
    }
    g.box(0,2.42,k,2.44,.19,.23,oak)
  }
  for(const k of sides)g.box(k*.72,3.09,0,1.94,.15,3.38,tile,0,-k*.69)
  g.box(0,3.71,0,.16,.17,3.58,coping)
  cross(g,0,3.74,1.61)
}

function yardWall(a,b,A,B){
  const n=Math.ceil(Math.hypot(A-a,B-b)/4),w=Math.hypot(A-a,B-b)/n
  for(let i=0;i<n;i++){
    const t=(i+.5)/n
    const s=site(0,0,a+(A-a)*t,b+(B-b)*t,Math.atan2(B-b,A-a))
    s.box(0,0,0,w+.01,1.98,.42,ashlar)
    s.box(0,1,0,w+.02,.164,.5,coping)
    s.obstacle(0,0,w,.42)
  }
}

function graves(){
  for(let row=0;row<9;row++)for(let i=0;i<8;i++){
    const v=(row*37+i*13)%17
    if(v<4)continue
    const x=row*3.7+7.3,z=i*1.98+10.37+.04*v
    const s=site(0,0,-6091.77+.972*x-.236*z,-8329.9+.236*x+.972*z,bearing)
    const stone=v%2?ashlar:'#a69b88'
    if(v===5||v===11){
      s.box(0,.17,0,1.83,1.2,.83,stone)
      for(const y of [.17,.82])s.box(0,y,0,2.05,.19,1.07,coping)
      s.obstacle(0,0,1.92,.94)
    }else{
      const h=.56+v*.032
      s.box(0,h/2-.25,0,.16,h+.5,.59,stone)
      s.cyl(0,h,0,.29,.29,.16,stone,14,pi/2)
      s.box(0,.11,0,.38,.22,.76,stone)
      s.obstacle(0,0,.28,.7)
    }
  }
}

export function bladonChurch(){
  church()
  gate()
  yardWall(-6103.06,-8301.71,-6059.8,-8290.5)
  yardWall(-6059.8,-8290.5,-6054.7,-8291.6)
  yardWall(-6054.7,-8291.6,-6036.2,-8342.9)
  yardWall(-6036.2,-8342.9,-6053.8,-8348.5)
  yardWall(-6105.36,-8302.28,-6109,-8303)
  yardWall(-6109,-8303,-6095.5,-8361)
  graves()
}
