import {bed} from '../landscape/cover.js'
import {pendant} from '../districts/central/pavement.js'
import {wykeham as at} from '../survey/eastSurvey.js'
import {world} from '../survey/southRoads.js'
import {site} from '../core/site.js'
import {tree} from '../landscape/trees.js'
import {crest,range} from './collegeGothic.js'
import {face,run,wall,pitch,shell,passage,opening,door,sash,surface,stack,pediment,arch,
  ash,trim,shadow,stone,lead,slate,oak,iron,gilt,pi,sides} from '../districts/central/highSouthStone.js'

// New College, c.1905. OS 25-inch building lines on the Great Quad axis.
// EA 1 m DSM minus DTM, checked against Earth plan and obliques centred
// on 451757,206431. Returns hidden by trees and yard details are inferred.
const span=range.bind(null,at),axis=-23.44
const pale='#d4c19e',dark='#a38d6e',gravel='#b7a385'

// Geograph 1943726 and Historic England 1200452, south face. The stair
// turret rises above the parapet at one corner only.
function bellTower(){
  const b=span(-19.67,-64.71,9.47)
  b.box(0,13.12,-4.94,9.47,28.82,9.88,stone)
  b.block(0,-4.94,9.47,9.88)
  b.box(0,27.58,-4.94,9.25,.17,9.71,lead)
  for(let i=0;i<4;i++){
    const a=i*pi/2,f=face(b,4.735*Math.sin(a),-4.94+4.94*Math.cos(a),a)
    const w=i%2?9.88:9.47
    for(const h of [7.77,14.41,20.18,26.71])f.box(0,h,.08,w+.26,.171,.38,pale)
    for(const k of sides){
      const x=k*.96
      f.box(x,22.79,.076,1.93,5.19,.23,trim)
      f.box(x,22.68,.196,1.33,4.76,.06,iron)
      for(let j=0;j<16;j++)f.box(x,20.44+.274*j,.227,1.31,.096,.124,'#5c5147',0,0,.42)
      arch(f,x,24.61,.652,.46,.273,.126,pale)
      for(let j=0;j<8;j++)f.box(k*(w/2-.27),3.18+3.15*j,.021,.62,.48,.072,ash)
    }
    for(const y of [9.27,15.81]){
      f.box(0,y,.028,.64,2.04,.125,pale)
      f.box(0,y,.094,.36,1.84,.062,iron)
      f.box(0,y-.93,.161,.79,.155,.37,trim)
    }
    for(let j=-3;j<=3;j++)f.beam(j*1.31,26.44,.04,j*1.31,26.9,.39,.233,dark)
    crest(f,w,27.04,5)
  }
  const t=face(b,-3.94,-.62)
  t.cyl(0,15,0,1.37,1.37,31.72,ash,8,0,0,pi/8)
  for(const y of [7.77,14.41,20.18,26.71,30.49])t.cyl(0,y,0,1.49,1.51,.199,pale,8,0,0,pi/8)
  for(let j=0;j<8;j++){
    const f=face(t,0,0,j*pi/4)
    f.box(0,31.14,1.11,.56,.75,.34,pale)
    if(j%2===0)f.box(0,29.39,1.27,.21,.81,.067,iron)
  }
}

// Three-light arcades and quatrefoils after the early view from the
// cloisters reproduced by Victorian Web (architecture/oxford/new/4).
function gallery(f,n,w=f.w){
  const b=w/n,d=4.95
  f.box(0,1.67,-d+.21,f.w,5.74,.42,stone)
  f.block(0,-d+.21,f.w,.42)
  f.box(0,-.18,0,w,1.91,.59,ash)
  f.box(0,.79,0,w,.177,.75,pale)
  f.obstacle(0,0,w,.67)
  f.box(0,4.37,-d/2,f.w,.36,d,ash)
  pitch(f,0,4.55,-d/2,f.w,d,1.94,slate)
  f.box(0,4.17,.012,w,.29,.61,trim)
  f.box(0,4.39,-d,f.w,.19,.39,trim)
  f.box(0,4.5,-d-.13,f.w,.098,.192,lead)
  for(const k of sides)f.cyl(k*(f.w/2-.71),2.23,-d-.18,.07,.07,4.56,lead,7)
  f.box(0,.46,-d,f.w,.21,.34,ash)
  for(let i=0;i<=n;i++){
    const x=b*(i-n/2)
    f.box(x,2.29,.03,.42,4.04,.55,stone)
    f.box(x,1.85,.28,.35,3.95,.49,ash)
    for(const y of [.91,3.73])f.box(x,y,.24,.49,.19,.72,pale)
    f.box(x,4.02,-2.41,.17,.39,4.42,oak)
    if(i===n)continue
    const u=x+b/2,r=b/2-.19
    for(const k of sides){
      f.box(u+k*r/3,1.89,0,.115,2.24,.3,pale)
      f.beam(u+k*r/3,2.95,.028,u+k*r*.23,3.76,.028,.091,pale)
      f.beam(u+k*r*.24,3.68,.028,u,3.98,.028,.094,pale)
      for(let j=0;j<5;j++){
        const p=t=>[u+k*r*(1-t*t),2.54+1.57*t*(1.41-.41*t),.026]
        f.beam(...p(j/5),...p((j+1)/5),.188,trim)
      }
    }
    for(let j=-1;j<=1;j++){
      const v=u+j*r*2/3,y=j?2.57:2.85
      for(const k of sides){
        f.beam(v+k*r/3,y,.033,v+k*.284,y+.33,.033,.109,pale)
        f.beam(v+k*.284,y+.33,.033,v,y+.57,.033,.109,pale)
      }
    }
  }
}

function cloister(g){
  gallery(span(-30.955,-59.81,51.55),12,41.65)
  gallery(span(-30.955,-31.57,51.55,pi),12,41.65)
  gallery(span(-51.78,-45.69,28.24,pi/2),8)
  gallery(span(-10.13,-48.255,23.11,-pi/2),7)
  const jamb=span(-10.13,-32.205,1.27,-pi/2)
  shell(jamb,4.95,4.55,1.94,stone)
  const entry=span(-10.13,-34.77,3.86,-pi/2)
  passage(entry,9.93,5.76,1.26,2.07,.97)
  pendant(entry,0,3.04,-4.65)
  entry.box(0,5.74,-4.96,3.91,.165,10.06,lead)
  for(const [x,z,w,d] of [[-30.95,-62.29,51.54,4.94],[-30.95,-29.1,51.54,4.94],
    [-54.25,-45.69,4.95,28.24],[-7.65,-45.69,4.95,28.24],[-2.64,-34.77,4.95,3.86]]){
    surface(g,...at(x,z),w,d,at.bearing,.063,'#afa28d')
  }
  bed(site(0,0,...at(-30.95,-45.71),at.bearing),0,0,41.65,28.26)
  tree(g,...world(...at(-42.62,-54.39)),14.24)
  bellTower()
}
function rooms(f,n,d,h=11.23,r=1.74,c=stone){
  const rear=shell(f,d,h,r,c,lead),step=f.w/n
  for(const side of [f,rear]){
    side.box(0,h,.056,f.w,.21,.37,trim)
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*step
      if(i%5===2)door(side,u,1.35,2.56)
      else opening(side,u,2.08,1.48,1.74,2)
      opening(side,u,5.92,1.51,1.93,2)
      opening(side,u,h-1.73,1.43,1.66,2,0)
      if(side===f&&i%3===1)stack(f,u+step*.33,h+r-.1,-d*.47,i%2+2,stone)
    }
    side.box(0,7.87,.07,f.w,.17,.26,pale)
  }
}
// Photochrom 10,095 P.Z., Oxford, New College Garden Front (c.1890–1900).
// The inner blocks step back twice. Sashes and alternating curved and
// triangular hoods replace medieval lights on the seventeenth-century work.
function gardenFront(f,w,n,h,entrance=false){
  crest(f,w,h,Math.round(w/1.18))
  for(const y of [3.77,h-.59])f.box(0,y,.091,w+.15,.198,.368,pale)
  if(entrance){
    for(const k of sides)f.box(k*(w/4+.48),.54,.091,w/2-.96,.198,.368,pale)
  }else f.box(0,.54,.091,w,.198,.368,pale)
  for(const k of sides)f.box(k*(w/2-.29),h/2,.055,.52,h,.147,ash)
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    if(entrance&&i===Math.floor(n/2)){
      door(f,x,1.59,2.78)
      pediment(f,x,3.06,2.24,.43)
    }else sash(f,x,2.03,1.34,2.04)
    sash(f,x,5.51,1.42,2.25)
    sash(f,x,h-1.96,1.34,1.88)
    if(i%2===0)pediment(f,x,6.83,1.79,.446)
    else{
      f.box(x,6.83,.13,2.04,.145,.45,trim)
      arch(f,x,6.83,.94,.426,.237,.144)
    }
    for(const k of sides)f.box(x+k*.752,6.69,.194,.133,.301,.282,trim)
  }
}

// Robinson's gate (1711) in the late C19 replacement screen. See the
// Historic England register, New College, Oxford. Scrollwork abbreviated.
function gardenScreen(){
  const f=span(123.65,axis,33.35,pi/2)
  for(const k of sides){
    const side=face(f,k*9.39,0)
    side.box(0,.091,0,14.66,.521,.4,ash)
    side.obstacle(0,0,14.66,.39)
    for(const y of [.36,.81,2.66,2.92])side.box(0,y,0,14.68,.051,.068,iron)
    for(let j=-36;j<=36;j++){
      const x=j*.201
      side.box(x,1.74,0,.032,2.91,.043,iron)
      side.cyl(x,3.24,0,.004,.062,.186,iron,4)
    }
    for(const u of [2.04,5.68,9.39,13.1,16.73]){
      const x=k*u,h=u===2.04?4.55:3.35
      for(const d of sides)f.box(x+d*.134,h/2,0,.067,h,.081,iron)
      for(let j=0;j<6;j++)f.beam(x-.134,h*j/6,0,x+.134,h*(j+1)/6,0,.042,iron)
      f.box(x,h,.01,.411,.137,.426,iron)
      f.ball(x,h+.203,0,.129,.19,.129,gilt)
    }
    // Open leaves keep the path through the screen clear.
    const leaf=face(f,k*1.91,0,-k*pi/2)
    for(const y of [.21,.88,2.86,3.36])leaf.box(-k*.91,y,0,1.82,.057,.072,iron)
    for(let j=0;j<10;j++)leaf.box(-k*(.095+j*.18),1.8,0,.042,3.28,.051,iron)
    for(let j=0;j<12;j++){
      const a=j*pi/6,b=(j+1)*pi/6
      leaf.beam(-k*.91+.58*Math.sin(a),1.91+.74*Math.cos(a),.013,
        -k*.91+.58*Math.sin(b),1.91+.74*Math.cos(b),.013,.054,iron)
    }
    for(let j=0;j<3;j++){
      const x=k*(4.37+4.39*j)
      f.beam(x,2.95,0,x+k*1.94,.32,1.09,.035,iron)
      f.beam(x,2.95,0,x-k*1.94,.32,1.09,.035,iron)
    }
  }
  arch(f,0,4.57,2.11,1.04,0,.087,iron)
  arch(f,0,4.57,1.98,.66,0,.075,iron)
  for(let j=-4;j<=4;j++)f.box(j*.29,5.32-.019*j*j,0,.047,.53,.052,iron)
  f.ball(0,5.54,0,.33,.43,.097,gilt)
}

function gardenQuad(g){
  for(const k of sides){
    const north=k===-1
    function block(x,z,w,d,n,h,c){
      const f=span(x,z,w,north?0:pi)
      const rear=shell(f,d,h,.74,c,lead)
      gardenFront(f,w,n,h,n===9)
      crest(rear,w,h,Math.round(w/1.24))
      for(let i=0;i<n;i++){
        const u=w*((i+.5)/n-.5)
        for(const y of [2.02,5.54,h-1.95])sash(rear,u,y,1.33,1.88)
        if(i%4===1)stack(f,u+.96,h+1,-d/2,3,ash)
      }
      return f
    }
    const inner=block(75.51,north?-27.54:-19.86,11.94,north?12.44:11.81,3,11.8,ash)
    gardenFront(face(inner,-k*5.97,-2.73,-k*pi/2),5.46,1,11.8)
    const width=north?7.08:7.93
    const middle=block(95.34,north?-33:-14.4,27.74,width,9,10.91,pale)
    const east=face(middle,-k*13.87,-width/2,-k*pi/2)
    crest(east,width,10.91,7)
    for(const y of [.54,3.77,10.32])east.box(0,y,.091,width,.198,.368,pale)
    for(const y of [2.04,5.54,8.97])sash(east,0,y,1.79,2.09,4)
    pediment(east,0,6.81,2.16,.57)
    for(const j of sides)east.box(j*(width/2-.24),5.45,.06,.48,10.91,.157,ash)
    const end=block(116.41,north?-40.05:-6.49,14.47,8.73,5,11.19,ash)
    const edge=face(end,-k*7.22,-4.365,-k*pi/2)
    gardenFront(edge,8.73,3,11.19)
    gardenFront(face(end,k*7.22,-4.365,k*pi/2),8.73,3,11.19)
    surface(g,...at(116.55,north?-31.77:-15.04),14.6,16.82,at.bearing,.048,gravel)
  }
  surface(g,...at(89.42,-23.71),40.07,18.65,at.bearing,.046,gravel)
  gardenScreen()
  // The service wing north of the quad meets a bastion of the city wall.
  rooms(span(86.67,-44.72,26.32),7,11.46,9.55,3.15)
  const back=span(55.66,-55.1,10.56)
  shell(back,8.74,9.2,3.61,stone)
  const rear=face(back,0,-8.74,pi)
  for(let i=-1;i<=1;i++)opening(rear,i*3.16,6.51,1.76,2.02)
  // Along Queen's Lane, the plot turns independently of the quad.
  const library=run(783.21,118.51,808.96,117.98)
  rooms(library,7,8.05,9.1,3.57)
  wall(808.96,117.98,827.97,117.69,2.21)
}
function rampart(a,b,A,B){
  const f=run(a,b,A,B)
  f.box(0,1.24,0,f.w+.12,5.51,1.61,dark)
  f.block(0,0,f.w,1.62)
  f.box(0,3.99,0,f.w,.18,1.79,ash)
  const count=Math.max(1,Math.round(f.w/8.36))
  for(let j=0;j<count;j++){
    const x=f.w*((j+.5)/count-.5)
    f.box(x,1.37,.95,.97,4.33,.69,stone)
    f.box(x,3.56,.95,1.06,.21,.84,ash,0,0,.21)
  }
  const n=Math.max(1,Math.round(f.w/3.01))
  for(let i=0;i<n;i++){
    const u=f.w*((i+.5)/n-.5)
    f.box(u,4.53,.35,2.12,1.25,.82,stone)
    f.box(u,5.14,.35,2.18,.135,.93,ash)
    f.box(u,4.58,.767,.093,.66,.039,shadow)
    f.box(u,4.62,.774,.3,.086,.045,shadow)
  }
}
function gardens(g){
  // The wall is broken by the entrances from Holywell. The straight
  // continuation to Longwall turns south behind the houses.
  rampart(...at(-15.3,-65.17),...at(94.22,-65.92))
  rampart(...at(99.75,-65.92),...at(148.49,-66.2))
  // Slype entrance on the service road from Holywell. Compare 1876 OS
  // town plan, stables and passage opposite Holywell Street 83–84.
  const entry=span(96.985,-65.12,5.54)
  passage(entry,1.61,4.83,1.997,2.57,1.43,dark)
  entry.box(0,4.87,-.81,5.74,.216,1.91,pale)
  for(const k of sides){
    entry.box(k*2.48,2.33,-.805,.66,5.12,2.13,ash)
    entry.box(k*2.48,4.96,-.805,.84,.244,2.28,trim)
  }
  for(const line of [[861.31,54.18,898.12,59.63],[898.12,59.63,925.86,63.58],
    [925.86,63.58,933.31,61.52],[933.31,61.52,931.37,119.47],[931.37,119.47,929.53,151.37],[929.53,151.37,927.48,182.51]])rampart(...line)
  for(const [a,b] of [[...at(47.48,-65.51)],[...at(106.29,-66.17)],[877.31,55.83],[933.31,61.52],[930.98,129.36],[927.48,182.51]]){
    const r=site(0,0,a,b)
    r.cyl(0,1.42,0,3,3.4,5.57,dark,16)
    r.cyl(0,4.18,0,3.24,3.24,.28,ash,16)
    r.obstacle(0,0,5.57,5.57)
    r.cyl(0,3.97,0,3.21,3.09,.21,stone,16)
    r.cyl(0,.42,0,3.43,3.56,.54,stone,16)
    for(let j=0;j<8;j++){
      const t=j*pi/4
      const merlon=face(r,2.63*Math.sin(t),2.63*Math.cos(t),t)
      merlon.box(0,4.91,0,1.45,1.35,.88,stone)
      merlon.box(0,5.61,0,1.55,.157,.94,pale)
      merlon.box(0,4.99,.451,.105,.68,.072,shadow)
    }
  }
  // Parks & Gardens, New College: informal planting by Hoggar's 1850
  // survey. The present west steps are 1990s. The shrub outlines beside
  // the screen follow P.Z. 10,095, species and border colours inferred.
  for(const k of sides){
    for(let i=0;i<12;i++)tree(g,...world(...at(124.72+.43*Math.sin(i),axis+k*(3.41+i*1.24))),1.88+.54*Math.sin(4*i))
  }
  for(let i=0;i<53;i++){
    const [x,z]=world(844+i*1.49,56+i*.214+.4*Math.sin(i))
    const h=.47+.18*Math.sin(i*2.91)
    g.ball(x,h*.72,z,1.24,h,1.11,['#4e5c32','#68753d','#52632e'][i%3])
    for(let j=0;j<3;j++)g.ball(x+j*.31,h*1.49,z+.543+.132*Math.sin(i+j),.197,.154,.21,
      ['#d8c599','#89769a','#ae6770','#c59155'][Math.floor(i/3)%4])
  }
  for(let i=0;i<24;i++){
    const t=i*pi/12
    tree(g,...world(898+13.2*Math.cos(t),96+12.43*Math.sin(t)),2.34+.66*Math.sin(i*3.54))
  }
  // The 19th-century wooded mound rises from open lawn. Its slopes
  // come from the terrain tile so the trees and walking height agree.
  for(const [a,b,h] of [[839,58,9],[853,59,11],[871,63,12],[887,65,9],[906,67,11],[919,70,9],
    [887,91,8],[891,99,10],[896,87,7],[902,87,10],[910,94,7],[904,104,9],[896,107,6],
    [835,108,8],[844,113,7],[913,177,10],[900,177,7],[891,170,9]])
    tree(g,...world(a,b),h)
}
export function newCollegeGrounds(g){
  cloister(g)
  gardenQuad(g)
  gardens(g)
}
