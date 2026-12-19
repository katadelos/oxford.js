import {site} from '../../core/site.js'
import {tree} from '../../landscape/trees.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {lancet,tip} from '../../colleges/collegeGothic.js'
import {hip} from '../north/woodstockCentre.js'
import {lamp} from '../central/pavement.js'
import {run,face,shell,pitch,passage,wall,opening,sash,arch,door,pediment,stack,slate,iron,trim,pi,sides} from '../central/highSouthStone.js'

// Abingdon c.1910. OS 25-inch SU 49 96–97, EA 1 m DSM minus DTM.
// Retain the wharf buildings, courts and clothing works before clearance.
// Reconstructed openings on lost buildings, finishes and rear roofs are
// approximate. The principal sightline is Taunt CC44_00040, 1890.
// Fettle references use postmark dates from postcards.fettle.org.uk.
const ash='#c4b494',stone='#b3a58a',buff='#d1c19f',grey='#7b756a',lead='#767776'
const brick='#995a46',red='#984f3b',tile='#8a5942',wash='#dfd6c2',cream='#ede2c7'
const oak='#594032',dark='#3b3932',green='#2e473e',gold='#e3bf74',glass='#384449'

function walls(points,h=1.11,c=stone){
  for(let i=1;i<points.length;i++)wall(...points[i-1],...points[i],h,c)
}

function buttress(f,x,h,w=.61){
  for(let i=0;i<3;i++){
    const t=h*i/3,d=.94-i*.19
    f.box(x,t+h/6-.43,d/2,w,h/3+.86,d,ash)
    f.box(x,t+h/3,d/2,w+.08,.17,d+.15,buff,0,0,.34)
  }
}

// NHLE 1300979. North door under the tower, paired belfry lancets,
// corner pinnacles and spire as seen down East St Helen in Taunt.
// EA resolves 21 m to parapet and 40 m of the pointed spire and tower.
// Allow for its unsampled tip, c.150 ft overall.
function tower(){
  const t=site(0,0,-1303.04,9704.63,-.324)
  t.box(0,9.66,0,6.76,22.56,6.76,stone)
  t.block(0,0,6.76,6.76)
  for(const y of [.37,5.92,11.47,15.14,20.27,20.56,21.41]){
    const w=y>20?7.26:7.01
    t.box(0,y,0,w,.21,w,buff)
  }
  t.box(0,20.98,0,6.99,.78,6.99,ash)
  for(const i of [0,1,2,3]){
    const f=face(face(t,0,0,i*pi/2),0,3.38)
    for(const k of sides){
      const x=k*2.98
      f.box(x,10.1,.079,.7,20.4,.19,ash)
      lancet(f,k*1.12,15.69,1.27,3.88,1,1.13,true)
      if(i)lancet(f,k*1.07,7.28,.77,3.37,1,.86)
    }
    for(let j=-5;j<=5;j++)f.box(j*.587,20.06,.154,.24,.23,.35,buff)
    if(i===2){
      const clock=face(f,0,.15)
      clock.cyl(0,13.39,0,1.21,1.21,.18,trim,28,0,pi/2)
      clock.cyl(0,13.39,.105,1.06,1.06,.08,'#353b39',28,0,pi/2)
      for(let n=0;n<12;n++){
        const a=n*pi/6
        clock.box(.89*Math.sin(a),13.39+.89*Math.cos(a),.184,.065,.205,.04,gold,0,-a)
      }
      clock.beam(0,13.39,.2,-.55,13.71,.2,.101,gold)
      clock.beam(0,13.39,.22,.69,13.81,.22,.085,gold)
      lancet(f,0,.09,2.17,4.1,1,1.43)
      door(f,0,1.97,2.55,oak)
      for(const k of sides){
        buttress(f,k*2.92,6.86,.63)
        lancet(f,k*2.09,.36,.72,3.05,1,.71)
        for(const x of [1.19,1.43]){
          f.cyl(k*x,1.49,.26,.106,.12,2.68,trim,8)
          f.box(k*x,2.81,.27,.29,.21,.44,buff)
          f.beam(k*x,2.88,.26,0,4.49,.26,.183,trim)
        }
      }
    }
  }
  for(const i of sides)for(const j of sides)tip(t,3*i,21.4,3*j,2.68,.45)
  // The octagonal lantern is particularly clear in Collier's 1908
  // street view and on the 21 Jan 1908 river postcard.
  t.cyl(0,23.45,0,3.11,3.11,4.54,ash,8,0,0,pi/8)
  t.cyl(0,25.64,0,3.22,3.28,.24,trim,8,0,0,pi/8)
  for(let i=0;i<8;i++){
    const f=face(face(t,0,0,i*pi/4),0,2.88)
    lancet(f,0,22.03,.79,2.84,1,.81,true)
  }
  t.cyl(0,35.45,0,.079,3.19,19.7,'#9b9483',8,0,0,pi/8)
  for(let i=0;i<8;i++){
    const a=pi/8+i*pi/4
    t.beam(3.23*Math.cos(a),25.61,3.23*Math.sin(a),0,45.3,0,.073,ash)
  }
  for(const h of [30.4,36.2,41.2]){
    const r=(45.6-h)*.161+.075
    t.cyl(0,h,0,r,r+.03,.159,trim,8,0,0,pi/8)
  }
  t.ball(0,45.29,0,.2,.28,.2,gold)
  t.box(0,45.9,0,.068,1.36,.068,iron)
  t.box(0,46.14,0,.72,.064,.064,iron)
}

function porch(f,w,d,h,r){
  f.box(0,h/2-.65,-d/2,w,h+1.3,d,stone)
  f.block(0,-d/2,w,d)
  pitch(face(f,0,-d/2,pi/2),0,h,0,d,w,r,grey,ash)
  lancet(f,0,.04,2.32,3.67,1,1.03)
  door(f,0,1.84,2.5,oak)
  for(const k of sides){
    buttress(f,k*(w/2-.31),h-.37,.47)
    f.beam(k*(w/2+.11),h,.122,0,h+r+.09,.122,.167,trim)
  }
}

function church(){
  // The five gables are independent roofs. Ridge profiles are from
  // the surviving building. The narrower treasury closes Reade's aisle.
  const c=site(0,0,-1313.15,9711.1,-.324)
  const sections=[[0,6.18,6.36,3.93,4],[6.18,11.76,6.62,2.12,4],
    [11.76,19.29,10.77,3.91,6],[19.29,25.94,6.41,1.63,4],[25.94,32.78,6.12,1.03,4]]
  for(const [a,b,h,r,n] of sections){
    const w=b-a,z=(a+b)/2
    const cut=a===25.94,span=cut?18.21:25.02,x=(span-25.02)/2
    c.box(x,h/2-.73,z,span,h+1.46,w,a>=19?ash:stone)
    c.block(x,z,span,w)
    pitch(c,x,h,z,span,w,r,r<2?lead:grey,ash)
    for(const k of sides){
      if(cut&&k>0)continue
      const f=face(c,k*12.51,z,k*pi/2)
      const nave=n===6
      if(a<11.76&&k>0){
        buttress(f,0,5.3)
        for(const i of sides)lancet(f,i*w*.229,1.7,w*.25,4.24,2,1.04)
      }else{
        const y=nave&&k<0?5.71:1.39
        lancet(f,0,y,w*.66,h+r*.52-y-.28,n,nave?2.68:1.32)
      }
      for(const i of sides)f.beam(i*(w/2+.11),h,.09,0,h+r+.12,.09,.2,trim)
      if(k<0)buttress(f,-w/2,5.98)
      f.box(0,.41,.1,w,.22,.32,ash)
    }
  }
  c.box(9.105,2.14,28.42,6.81,7.02,4.96,ash)
  c.block(9.105,28.42,6.81,4.96)
  pitch(c,9.105,5.65,28.42,6.81,4.96,1.27,lead,ash)
  lancet(face(c,12.51,28.42,pi/2),0,1.91,2.46,3.23,3,1.02)
  for(const k of sides){
    const cler=face(c,0,k<0?11.76:19.29,k<0?pi:0)
    for(let j=-3;j<=3;j++)lancet(cler,j*3.48,8.91,1.82,1.49,3,.43)
    cler.box(0,10.72,0,25.2,.19,.42,buff)
  }
  const south=face(c,-3.405,32.78)
  for(let j=-2;j<=2;j++){
    if(j!==1)lancet(south,3.55*j,1.48,2.28,3.88,3,.85)
    buttress(south,3.55*j-1.75,5.49,.52)
  }
  const north=face(c,0,0,pi)
  for(const x of [3.6,7,10.4])lancet(north,x,1.69,2.04,4.11,3,1.21)
  porch(face(c,-14.67,15.53,-pi/2),4.47,2.14,4.05,1.32)
  porch(face(c,.11,35.71),3.29,2.93,3.85,1.15)
  const lodging=face(c,.63,-4.2,pi)
  porch(lodging,6.85,4.21,7.21,2.53)
  lancet(lodging,0,4.41,2.39,2.48,3,.72)
  tower()
  // Classical gate on the north side. Leave the passage open.
  const gate=run(-1307.8,9699,-1311.1,9700.4)
  for(const k of sides){
    gate.box(k*1.56,1.25,0,.67,3.56,.78,stone)
    gate.block(k*1.56,0,.67,.78)
    gate.box(k*1.56,3.08,0,.84,.27,.91,trim)
    gate.ball(k*1.56,3.79,0,.22,.32,.22,stone)
  }
  for(const k of sides)arch(face(gate,0,0,k>0?0:pi),0,2.39,1.31,.86,.16,.31)
  gate.box(0,3.41,0,3.85,.24,.89,trim)
}

function lantern(f,x,y,z,sides){
  const r=sides===4?.91:1.1
  f.cyl(x,y+.15,z,r,r,.34,lead,sides,0,0,pi/sides)
  f.cyl(x,y+.89,z,r*.8,r*.8,1.22,glass,sides,0,0,pi/sides)
  for(let i=0;i<sides;i++){
    const a=(2*i+1)*pi/sides
    f.box(x+r*.78*Math.cos(a),y+.85,z+r*.78*Math.sin(a),.105,1.4,.105,trim)
  }
  f.cyl(x,y+1.55,z,r,r,.15,buff,sides,0,0,pi/sides)
  f.cyl(x,y+1.99,z,.28,r*1.15,.84,lead,sides,0,0,pi/sides)
  f.cyl(x,y+2.63,z,.052,.27,.5,lead,sides)
  f.ball(x,y+2.96,z,.147,.19,.147,gold)
}

// Christ's Hospital. NHLE 1048811, 1199995 and 1200005, AAAHS
// Walk 4 (2020) and the Town Council's three churchyard histories.
// Keep the oak gallery open, the lantern offset from the porch, and
// Brick Alley's ground arcade accessible below the upper gallery.
function hospital(){
  const long=run(-1323.22,9797.68,-1351.7,9745.4),d=5.12
  long.box(0,-2.51,-d/2,long.w-.06,2.61,d-.06,stone)
  const gardens=shell(long,d,3.15,2.38,stone,grey)
  for(let i=0;i<14;i++){
    const x=long.w*((i+.5)/14-.5),k=i%2?1:-1
    if(i===6||i===7)continue
    opening(long,x+k*.69,1.39,1.38,1.12,3,1,oak)
    door(long,x-k*1.22,.86,1.99,oak)
    opening(gardens,-x,1.45,1.39,1.29,3,1,trim)
    if(i%2===0)stack(long,x+1.97,5.57,-4.02,2,red)
  }
  // Lean-to carried by posts with arched timber braces.
  long.box(0,2.91,.91,long.w+.3,.129,2.22,grey,0,0,.46)
  long.box(0,2.47,1.77,long.w,.26,.24,oak)
  for(let i=0;i<=24;i++){
    const x=(i/24-.5)*long.w
    if(i===12)continue
    long.box(x,.95,1.77,.17,2.9,.17,oak)
    long.obstacle(x,1.77,.21,.21)
    for(const k of sides)if(i+k>=0&&i+k<=24)long.beam(x,1.78,1.77,x+k*.83,2.44,1.77,.11,oak)
  }
  for(const x of [-24.9,0,24.9]){
    const w=x?2.69:4.26,h=x?2.87:3.49
    for(const k of sides){
      long.box(x+k*w*.45,1.16,2.98,.214,h+.38,.24,oak)
      long.obstacle(x+k*w*.45,2.98,.214,.24)
      long.beam(x+k*w*.45,1.88,2.98,x+k*w*.23,h-.42,2.98,.132,oak)
    }
    long.box(x,h-.18,2.94,w,.62,.22,oak)
    pitch(face(long,x,1.61,pi/2),0,h,0,3.28,w,1.4,grey,oak)
    // Strong's painted panels are represented by framed ochre fields.
    for(const k of [-1,0,1])long.box(x+k*w*.281,h-.17,3.062,w*.25,.48,.05,k?'#986942':'#b68957')
    long.box(x,h+.38,3.201,w*.41,.61,.072,'#a2784b')
  }
  door(long,0,1.41,2.24,oak)
  for(const k of sides)opening(long,k*2.63,1.58,2.17,1.36,4,2,oak)
  const oriel=face(gardens,0,1.63)
  oriel.box(0,1.43,-.82,4.83,4.42,1.66,ash)
  opening(oriel,0,2.01,4.25,2.45,6,2,trim)
  oriel.box(0,3.65,-.82,5.03,.24,1.91,lead)
  const hallWindow=face(gardens,7.49,-.48)
  hallWindow.box(0,3.71,-.77,1.93,1.62,1.58,stone)
  pitch(face(hallWindow,0,-.77,pi/2),0,4.58,0,1.61,1.99,.97,grey,ash)
  opening(hallWindow,0,3.84,1.31,1.14,3,1)
  lantern(long,1.83,5.48,-2.57,8)
  path([[-1322.4,9797.01],[-1350.8,9744.7]],1.23)
  path([[-1328,9761],[-1337,9771]],1.9)

  const twitty=run(-1352.2,9725.8,-1330.3,9704.1)
  twitty.box(0,.91,-3.12,twitty.w,4.45,6.24,brick)
  twitty.block(0,-3.12,twitty.w,6.24)
  hip(twitty,twitty.w,6.24,3.12,2.31,tile)
  for(const k of sides)for(let i=0;i<3;i++){
    const x=k*(4.59+4.08*i)
    opening(twitty,x+k*.7,1.49,1.38,1.51,2,2,cream)
    door(twitty,x-k*1.18,.92,2.11,green)
    if(i!==1)stack(twitty,x,5.15,-3.12,2,red)
  }
  const centre=face(twitty,0,.66)
  centre.box(0,1.44,-.34,4.17,4.98,.73,red)
  door(centre,0,1.35,2.41,green)
  arch(centre,0,2.53,.86,.76)
  pediment(centre,0,3.99,4.28,1.22)
  lantern(twitty,0,5.36,-3.21,4)

  const alley=run(-1298.55,9753.22,-1318.75,9781.84)
  // The river wall behind the arcade is rubble with red dressings.
  alley.box(0,-2.51,-1.99,alley.w-.06,2.61,3.92,stone)
  const river=shell(alley,3.98,5.83,1.99,stone,tile)
  alley.box(0,5.42,.82,alley.w,.61,1.82,red)
  alley.box(0,3.08,.78,alley.w,.23,1.81,stone)
  alley.box(0,5.91,.86,alley.w+.19,.17,2.21,tile,0,0,.19)
  for(const k of sides){
    for(let i=0;i<3;i++){
      const x=k*(5+4.93*i)
      door(alley,x,.97,2.31,green)
      opening(alley,x,4.19,1.18,1.31,2,2)
      for(const y of [1.51,4.36])for(const j of sides)opening(river,-x+j*1.11,y,1.06,1.41,2,2,brick)
      arch(alley,x,4.07,2.36,1.36,1.74,.39,red)
      for(let j=0;j<12;j++){
        const v=(j+.5)/12,t=pi*v,h=1.57-1.36*Math.sin(t)
        alley.box(x+2.31*Math.cos(t),5.64-h/2,1.64,.62*Math.sin(t)+.077,h,.36,brick)
      }
      for(let j=-7;j<=7;j++)alley.box(x+j*.24,3.62,1.53,.056,.95,.056,oak)
      alley.box(x,4.01,1.53,4.63,.109,.16,oak)
      if(i!==1)stack(alley,x,7.8,-2,3,red)
    }
    for(let i=0;i<4;i++){
      const x=k*(2.45+4.98*i)
      alley.box(x,1.98,1.62,.61,6.99,.52,brick)
      alley.block(x,1.62,.61,.52)
      for(const y of [.38,4.11,5.63])alley.box(x,y,1.62,.75,.21,.68,red)
    }
  }
  const stair=face(alley,0,2.33)
  stair.box(0,2.51,-1.17,4.89,7.57,2.35,brick)
  stair.block(0,-1.17,4.89,2.35)
  door(stair,0,1.21,2.39,green)
  sash(stair,0,4.54,1.37,1.78)
  pediment(stair,0,6.25,5.04,1.33)
  for(const k of sides)for(let y=.23;y<6.19;y+=.38)stair.box(k*2.19,y,.04,.46,.296,.17,red)
}

function burialGround(g){
  parcel([[-1310,9698],[-1335,9710],[-1370,9749],[-1322,9799],[-1293,9748]],lawn)
  for(const [x,z,n] of [[-1343,9723,4],[-1351,9735,5],[-1341,9738,4],
    [-1326,9752,5],[-1324,9768,4],[-1312,9758,3],[-1303,9749,3]]){
    for(let i=0;i<n;i++){
      const m=site(0,0,x+i*1.63,z-i*.46,-.32),h=.64+(i%3)*.11
      m.box(0,h/2-.13,0,.61,h+.26,.173,grey)
      m.cyl(0,h,0,.301,.301,.173,grey,14,0,pi/2)
      m.obstacle(0,0,.61,.17)
    }
  }
  for(const p of [[-1351,9728,12],[-1347,9740,8],[-1338,9731,9],[-1325,9756,8],
    [-1322,9774,9],[-1316,9750,12],[-1366,9753,11]])tree(g,...p)
  lamp([-1324,9799])
  lamp([-1288,9744])
}

// Bay codes follow the frontage from left to right. Narrow courts
// behind the street are given their actual entrances and rear ranges.
function shop(f,x,w,c=green){
  f.box(x,1.52,.118,w,2.86,.29,c)
  opening(face(f,x,.276),0,1.59,w-.49,1.87,Math.round(w/.81),1,c)
  f.box(x,2.86,.19,w+.17,.46,.49,c)
  f.box(x,3.1,.17,w+.29,.106,.56,oak)
}

function inn(f,name,bg=green){
  const x=.39*f.w
  f.sign(name,0,2.89,.458,f.w-.26,.51,bg,'#f8e7b7')
  f.box(x,4.3,.88,.084,.109,1.97,iron)
  f.beam(x,3.68,.11,x,4.31,.81,.086,iron)
  for(const k of sides){
    f.box(x,4.08,1.18+k*.37,.05,.47,.05,iron)
    face(f,x+k*.03,1.18,k*pi/2).sign(name,0,3.57,.017,1.21,.79,bg,cream)
  }
}

function dormers(f,n,h,roof=tile){
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5),t=face(f,x,-.65)
    t.box(0,h+.47,-.87,1.56,1.61,1.76,stone)
    pitch(face(t,0,-.87,pi/2),0,h+1.27,0,1.8,1.62,.66,roof,wash)
    opening(t,0,h+.68,1.13,.91,2,1)
  }
}

function house(a,b,A,B,d,h,r,bays,c=brick,roof=tile,gables=0){
  const f=run(a,b,A,B),w=f.w,u=w/bays.length,tall=h>=8
  let rear
  if(gables){
    f.box(0,h*.5-.68,-d/2,w,h+1.36,d,c)
    f.block(0,-d/2,w,d)
    const p=w/gables
    for(let i=0;i<gables;i++){
      const x=(i+.5)*p-w/2
      pitch(face(f,x,-d/2,pi/2),0,h,0,d,p,r,roof,c)
      if(r>2.47)opening(f,x,h+.8,1.26,1.09,2,1,oak)
      for(const k of sides)f.beam(x+k*p*.5,h,.084,x,h+r,.084,.148,c===wash?oak:trim)
    }
    rear=face(f,0,-d,pi)
  }else rear=shell(f,d,h,r,c,roof)
  for(let i=0;i<bays.length;i++){
    const x=(i+.5)*u-w/2,bay=bays[i],sw=Math.min(1.34,u*.54)
    if(bay==='d'||bay==='p'){
      door(f,x,1.07,h<5.6?2.21:2.52,i%2?green:oak)
      if(bay==='p'){
        for(const k of sides)f.box(x+k*.789,1.44,.155,.224,2.94,.227,trim)
        pediment(f,x,2.93,2.05,.57)
      }
    }else if(bay==='s')shop(f,x,u-.05,i%2?oak:green)
    else if(bay==='w')opening(f,x,1.49,u*.65,1.21,3,1)
    else sash(f,x,1.6,sw,h>6?1.83:1.53)
    if(bay==='w'||h<5.5)opening(f,x,h-1.04,sw,1.14,2,1)
    else sash(f,x,tall?h*.53:h-1.29,sw,tall?1.83:1.53)
    if(tall)sash(f,x,h-1.24,sw*.91,1.25)
    if(i%2===0)for(const y of [1.44,h-1.26])opening(rear,-x,y,sw,1.23,2)
  }
  if(tall)for(const y of [3.23,h-2.58])f.box(0,y,.052,w,.158,.18,c===red?buff:trim)
  if(gables)stack(f,w*(.5-.5/gables),h+r-.45,-d*.73,2,brick)
  else{
    stack(f,.76-w*.5,h+r-.29,-d*.5,tall?4:2,brick)
    if(w>9)stack(f,w*.5-.77,h+r-.34,-d*.5,3,red)
  }
  return f
}

function yard(a,b,A,B,d,h=3.25,r=1.56,c=stone,roof=tile){
  const f=run(a,b,A,B),n=Math.max(1,Math.floor(f.w/3.7))
  shell(f,d,h,r,c,roof)
  // Warehouses at the water’s edge stand on deep wharf masonry.
  if(b>9670&&a>-1300)f.box(0,-2.94,-d/2,f.w-.05,3.35,d-.05,stone)
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5)
    if(i===0){
      for(const k of sides){
        f.box(x+k*.59,1.01,.056,1.14,2.97,.13,oak)
        f.beam(x+k*.09,.14,.159,x+k*1.05,2.19,.159,.101,dark)
      }
    }else opening(f,x,1.54,1.16,1.06,2,1,oak)
    if(h>4.7)opening(f,x,h-1.14,1.16,1.21,2,1)
  }
  return f
}

function entry(a,b,A,B,d,h,c){
  const f=run(a,b,A,B)
  passage(f,d,h,Math.min(f.w*.36,1.71),2.32,.95,c)
  pitch(f,0,h,-d/2,f.w,d,2.42,slate,c)
  sash(f,0,4.65,1.24,1.59)
  if(h>8)sash(f,0,h-1.29,1.16,1.42)
  path([f.point(0,1),f.point(0,-d-2)],2.68)
}

// Fettle, East St Helen's from County Hall, postmarked 8 July 1904.
// Punch Bowl (NHLE 1048884), Nos 5 and 8 (1199577, 1283316).
function marketEnd(){
  house(-1234.95,9457.42,-1244.9,9451.8,8.9,7.9,3.12,'sds',red)
  const punch=house(-1227.34,9463.11,-1234.95,9457.42,9.4,6.13,2.91,'sds',wash,tile,2)
  for(let i=-2;i<=2;i++)punch.box(i*1.9,4.59,.079,.151,3.01,.167,oak)
  punch.box(0,6.05,.063,punch.w,.21,.193,oak)
  inn(punch,'PUNCH BOWL',oak)
  const five=house(-1223.5,9465.4,-1227.34,9463.11,9.26,7.83,2.71,'sd',cream,slate)
  const flank=face(five,-five.w/2,-4.88,-pi/2)
  for(const i of [-1,0,1]){
    shop(flank,i*2.91,2.79,oak)
    sash(flank,i*2.91,5.6,1.24,1.81)
  }
  house(-1234.3,9479.3,-1229.52,9474.57,7.24,5.76,2.69,'sdw',wash,tile,2)
  house(-1239.6,9486.7,-1234.3,9479.3,8.8,6.07,2.31,'dss',brick)
  house(-1247.5,9493.1,-1239.6,9486.7,8.03,7.15,3.22,'ssds',cream,slate)
  // Return into the narrow neck of Bridge Street.
  house(-1186.5,9450.64,-1199.6,9460.6,6.33,6.46,3.71,'sdsds',brick,tile,2)
  house(-1199.6,9460.6,-1207.7,9466,9.8,8.84,2.47,'ssd',wash,slate)
  house(-1207.7,9466,-1213,9470.8,9.74,5.93,3.37,'sd',brick,tile,1)
  house(-1213,9470.8,-1218.8,9476.8,10.5,7.03,2.48,'dss',cream)
  house(-1218.8,9476.8,-1223.5,9482.2,9.44,5.65,2.61,'wd',stone)
  // King's Head and Bell, No 10. AAAHS Walk 3 and Town Council
  // account of the Edwardian refacing. Retain the inn yard entrance.
  inn(house(-1223.5,9482.2,-1229.08,9492.94,8.41,9.27,3.07,'sspss',cream,slate),"KING'S HEAD & BELL")
  entry(-1229.08,9492.94,-1230.89,9497.93,8.6,8.84,cream)
  house(-1230.89,9497.93,-1232.8,9503.7,9.16,8.61,2.96,'sd',brick)
  yard(-1211,9489,-1198,9493,5.21,4.97)
  yard(-1200,9499,-1217,9495,7.27,5.63)
  yard(-1203,9477,-1206,9482.8,6.41,3.46)
  yard(-1194,9493,-1197,9507,6.03)
  lamp([-1234.5,9501.1])
}

export function abHelen(g){
  church()
  hospital()
  burialGround(g)
  marketEnd()
  eastBank(g)
  eastCourts(g)
  lombardStreet()
  westHelen(g)
  works(g)
  wharf(g)
}

function rail(f,x,z,w,y=0){
  const n=Math.ceil(w/.167)
  for(let i=0;i<=n;i++)f.box(x+w*(i/n-.5),y+.73,z,.043,1.32,.046,iron)
  for(const h of [.21,1.19])f.box(x,y+h,z,w,.059,.061,iron)
  f.box(x,y-.05,z,w,.46,.29,ash)
  if(!y)f.obstacle(x,z,w,.19)
}

// No.20, Twickenham House (NHLE 1368281). The land falls south
// towards the river, so the steps and area sit back behind the flags.
function twickenham(){
  const f=run(-1242.4,9538.8,-1246.74,9554)
  shell(f,12.86,7.99,3.61,red,tile)
  f.box(0,7.84,0,f.w+.56,.32,.74,trim)
  f.box(0,8.33,-.1,f.w,.77,.34,brick)
  f.box(0,8.74,-.1,f.w+.21,.155,.57,buff)
  for(let i=-17;i<=17;i++)f.box(i*.451,7.53,.14,.17,.28,.41,trim)
  for(let i=-2;i<=2;i++){
    const x=i*3.11
    if(i)sash(f,x,2.58,1.51,2.11)
    sash(f,x,5.96,1.49,2.01)
    for(const y of [3.74,7.07])if(i||y>4)f.box(x,y,.08,1.87,.17,.29,trim)
  }
  f.box(0,4.17,.064,f.w,.19,.24,buff)
  dormers(faceWidth(f,-1.68),4,8.39)
  for(let i=0;i<5;i++)f.box(0,i*.186-.46,1.53-i*.299,2.82,1.26,.34,buff)
  f.box(0,2.04,.092,1.68,2.57,.19,green)
  for(const k of sides){
    for(const h of [1.43,2.52])f.box(k*.36,h,.197,.583,.84,.04,'#455948')
    f.cyl(k*1.13,2.34,.61,.165,.204,2.84,trim,12)
    for(const y of [1.04,3.69])f.box(k*1.13,y,.61,.54,.21,.56,buff)
    for(const j of sides)f.cyl(k*1.13+j*.225,3.62,.86,.131,.131,.12,ash,10,0,pi/2)
    stack(f,k*6.42,11.18,-6.34,4,red)
    rail(f,k*4.56,1.91,6.31)
  }
  arch(f,0,3.24,.83,.49)
  f.box(0,3.92,.4,3.29,.28,1.18,trim)
  pediment(face(f,0,.91),0,4.07,3.13,.73)
}

function faceWidth(f,z){
  const t=face(f,0,z)
  t.w=f.w
  return t
}

// No.22 and the shop gables of No.26 frame Taunt CC44_00040.
// No.28 Unicorn House has the later continuous eaves. No.30,
// St Ethelwold's, retains the pair of steep gables. See AAAHS
// Walk 3 and Fettle 12 Sep 1905 and 15 Jul 1908 East St Helen.
function eastBank(g){
  house(-1233.45,9503.2,-1236.9,9510.7,8.72,6.22,2.78,'dsw',wash)
  house(-1236.9,9510.7,-1239.55,9517.9,10.63,8.85,2.67,'vdv',brick,slate)
  house(-1239.55,9517.9,-1241.67,9524.4,7.31,5.59,2.87,'dw',cream,tile,1)
  yard(-1228,9512,-1210,9519.5,6.12,5.36)
  yard(-1210,9535,-1208,9519.5,4.39,3.33)
  yard(-1227,9532,-1242,9527.3,5.36,5.28,1.56,brick)
  walls([[-1242.1,9524.4],[-1245.4,9537.4],[-1242.4,9538.8]],1.86,brick)
  twickenham()
  yard(-1231,9545,-1224,9547,5.78,4.39,1.56,brick)
  const no22=house(-1248.42,9553.74,-1251.8,9566,11.23,7.18,2.92,'vpvv',brick,slate)
  for(const k of sides)for(let i=0;i<16;i++)no22.box(k*(no22.w/2-.22),.48+i*.409,.035,i%2?.66:.44,.35,.12,buff)
  no22.box(0,3.47,.072,no22.w,.16,.22,trim)
  house(-1251.8,9566,-1252.89,9570.7,8.16,5.74,2.73,'wd',stone)
  const gables=house(-1252.89,9570.7,-1256.24,9581.9,10.22,5.83,3.43,'sds',wash,tile,3)
  for(const x of [-1.87,1.87])gables.box(x,4.49,.13,.149,2.94,.27,oak)
  const unicorn=house(-1256.24,9581.9,-1259.89,9595.55,10.32,6.32,3.22,'vvvvp',cream,tile)
  unicorn.box(0,6.27,.13,unicorn.w+.18,.18,.59,wash)
  walls([[-1259.89,9595.55],[-1263.12,9603.7]],2.44,brick)
  const ethel=house(-1262.75,9604.5,-1266.37,9616,10.18,6.84,3.37,'vvpvv','#914e40',tile,2)
  for(const k of sides){
    rail(ethel,k*3.59,1.02,4.86)
    ethel.box(k*5.89,1.39,1.04,.51,3.45,.46,brick)
    ethel.box(k*5.89,3.12,1.04,.69,.21,.65,trim)
    for(let i=0;i<5;i++)for(let j=0;j<3;j++){
      const x=ethel.w*k/4+(j-1)*.95+(i%2?.3:0)
      if(Math.abs(x-ethel.w*k/4)>.86||i<2)ethel.box(x,6.98+.26*i,.027,.136,.108,.073,ash)
    }
  }
  arch(ethel,0,3.03,1.06,.87,.27,.143)
  yard(-1257,9619.8,-1235.3,9631.8,7.16,6.38,1.56,red)
  walls([[-1267.45,9615.8],[-1270.07,9622.3]],1.62,brick)
  house(-1270.07,9622.3,-1276,9637.4,4.88,4.86,2.76,'wdwwd',stone)
  house(-1276,9637.4,-1278.8,9645.4,10.12,5.43,3.19,'wdw',cream,tile,1)
  house(-1278.8,9645.4,-1284,9658.7,5.24,5.12,2.16,'wddw',wash)
  house(-1284,9658.7,-1288.2,9669.6,9.36,5.88,3.37,'sdws',wash,tile,2)
  // The single gable terminating the view is on an oblique return
  // set apart from the last pair by a narrow access to the river.
  const corner=house(-1281.7,9678.26,-1289.62,9674.18,9.7,5.86,4.05,'dsd',wash,tile,1)
  const side=face(corner,corner.w/2,-5.59,pi/2)
  for(const i of [-1,0,1]){
    sash(side,i*3.24,4.48,1.29,1.64)
    if(i)opening(side,i*3.24,1.59,1.48,1.64,2,1)
    else door(side,0,1.06,2.38,oak)
  }
  path([[-1295,9670],[-1282,9675],[-1260,9682],[-1241,9692]],2.24)
  house(-1294.26,9683.7,-1294.5,9693.1,5.48,5.63,2.41,'dvw',cream)
  inn(house(-1294.5,9693.1,-1291.6,9704.48,7.17,5.86,2.26,'sds',brick,slate),'LORD NELSON',oak)
  house(-1291.6,9704.48,-1287.92,9715.4,6.41,5.17,2.51,'wddw',wash)
  // Malthouse and the linked ranges on the waterfront. NHLE
  // 1199491 for No 52, Fettle 21 Jan 1908 for the river elevation.
  const malt=yard(-1287.92,9715.4,-1278.6,9742.1,7.24,5.34,3.64,stone)
  dormers(malt,5,5.34)
  const waterGable=face(malt,malt.w/2,-3.62,pi/2)
  opening(waterGable,0,2.06,2.43,1.62,3,1,trim)
  opening(waterGable,0,5.66,2.15,1.12,3,0,buff)
  waterGable.box(0,2.99,.059,2.99,.16,.27,ash)
  const river=yard(-1280.6,9714.1,-1259.6,9702.6,6.43,5.81,3.66,stone)
  for(const x of [-7.3,0,7.3]){
    const w=x?2.17:3.63,t=face(river,x,-.37)
    t.box(0,6.49,-.79,w,1.48,1.61,ash)
    t.box(0,7.33,-.78,w+.26,.134,1.97,grey,0,0,.14)
    opening(t,0,6.71,w-.48,1.02,x?2:4,0,trim)
  }
  yard(-1287.7,9693.3,-1269.5,9702.2,3.56,3.38,1.56,brick)
  yard(-1284.56,9703.1,-1279.2,9701.3,4.44)
  // Three independently founded bays on the slope to the wharf.
  yard(-1278.3,9689.6,-1267.52,9695.1,7.22,5.31,2.72,brick)
  yard(-1267.52,9695.1,-1256.74,9700.6,7.22,5.43,2.72,brick)
  yard(-1256.74,9700.6,-1248.9,9704.6,7.22,5.87,2.72,brick)
  yard(-1245.13,9698.54,-1235.39,9689.68,4.13,3.67)
  yard(-1259.1,9675.1,-1233.51,9687.8,4.47,3.83)
  yard(-1269.1,9640.7,-1257,9646,4.11)
  yard(-1262.2,9638,-1258.1,9626.4,4.78,4.31)
  yard(-1243.4,9608.1,-1226.63,9616.3,4.83,4.12)
  yard(-1244.48,9578.48,-1231,9585.3,4.93,4.52,1.92,red)
  yard(-1242,9570.4,-1227,9575.6,4.24)
  walls([[-1239,9559],[-1212,9569],[-1218,9590],[-1246,9577]],1.73)
  walls([[-1218,9590],[-1204,9598],[-1209,9617],[-1193,9622]],1.54)
  walls([[-1237,9627],[-1211,9641]],1.31)
  walls([[-1268,9647],[-1221,9670]],1.46,brick)
  for(const p of [[-1218,9576,9],[-1225,9586,6],[-1241,9594,7],[-1211,9605,9],
    [-1229,9623,7],[-1201,9624,8],[-1241,9642,10],[-1225,9642,7],[-1223,9656,9],
    [-1246,9658,8],[-1256,9666,7],[-1272,9654,6],[-1236,9675,8]])tree(g,...p)
  parcel([[-1240,9587],[-1210,9599],[-1206,9622],[-1228,9620]],lawn)
  parcel([[-1251,9628],[-1212,9647],[-1227,9668],[-1259,9648]],lawn)
}


// Western frontage of East St Helen. Taunt CC44_00040 gives the
// two shallow iron balconies, gas standards and successive setbacks.
// The former courts are particularly clear on the 25 inch sheet.
function eastCourts(g){
  house(-1253.6,9511.2,-1251.7,9501.92,9.64,5.78,3.11,'dsw',wash,tile,2)
  house(-1256.4,9524.2,-1253.6,9511.2,10.81,8.72,2.78,'svpdv',red,slate)
  house(-1258,9531,-1256.4,9524.2,9.71,6.78,2.39,'sd',cream)
  house(-1259.87,9540.07,-1258,9531,9.55,6.39,3.21,'swp',brick,tile,2)
  house(-1263.05,9552.53,-1260.76,9543.49,9.81,8.61,2.9,'dvv',brick,tile)
  house(-1264.63,9559.8,-1263.05,9552.53,10.11,6.19,2.9,'dw',cream,tile,1)
  house(-1266.21,9566.8,-1264.63,9559.8,10.55,6.06,2.43,'dvv',brick)
  house(-1267.79,9573.8,-1266.21,9566.8,10.23,5.87,3.04,'wwd',wash)
  const town=house(-1270.5,9582.5,-1267.79,9573.8,10.21,9.32,2.39,'dvv','#ad9372',slate)
  for(const x of [0,town.w/3]){
    rail(town,x,.58,1.71,3.81)
    town.box(x,3.77,.3,1.83,.147,.72,lead)
    for(const k of sides)town.beam(x+k*.61,3.29,.12,x+k*.61,3.72,.51,.066,iron)
  }
  house(-1272.27,9588.93,-1270.5,9582.5,8.59,5.57,2.32,'sd',cream,slate)
  house(-1275.02,9597.94,-1272.27,9588.93,11.33,6.45,3.17,'dsv',red,tile,2)
  house(-1279,9609,-1275.02,9597.94,11.99,7.84,3.38,'vvpd',wash,tile,2)
  // Nos 51–55 and 57 (NHLE 1368279 and 1199427).
  const row=house(-1284.2,9622.49,-1279,9609,10.45,5.62,3.19,'dwddwd',wash)
  row.box(0,2.78,.159,row.w,.287,.49,oak)
  for(let i=-4;i<=4;i++)row.beam(i*1.66,2.09,.091,i*1.66,2.81,.46,.151,oak)
  dormers(row,4,5.62)
  const no57=house(-1289.04,9634.4,-1284.2,9622.49,11.39,6.76,3.64,'vvpvv',red)
  dormers(no57,3,6.76)
  for(const k of sides)for(const x of [1.29,6.01])no57.box(k*x,3.29,.08,.56,6.61,.18,brick)
  no57.box(0,6.43,.17,no57.w,.21,.26,cream)
  house(-1291.72,9641.5,-1289.04,9634.4,8.34,5.63,2.02,'dvw',wash,slate)
  house(-1294.66,9649.63,-1291.72,9641.5,7.94,6.07,2.79,'dsw',brick)
  const end=house(-1298,9659.05,-1294.66,9649.63,6.96,5.95,2.47,'vdp',cream)
  for(const k of sides)for(const y of [1.51,4.44])sash(face(end,-end.w/2,-3.48,-pi/2),k*1.44,y,1.26,1.56)

  yard(-1270,9528,-1287,9524,4.25,4.95)
  yard(-1273.6,9541.2,-1279,9540,4.38)
  yard(-1273,9555,-1282,9552.1,4.02,4.97)
  yard(-1281,9568,-1277.4,9567.8,7.53)
  yard(-1295,9582,-1280,9584,4.26,4.84)
  yard(-1287,9593,-1300,9592,7.26,4.7)
  yard(-1297,9610,-1292,9611,5.13)
  yard(-1297,9634,-1301.4,9631.8,3.31)
  yard(-1304.2,9641,-1300,9641.31,3.52)
  walls([[-1284,9549],[-1299,9544],[-1302,9590]],1.74)
  walls([[-1269,9554],[-1288,9550]],1.41,red)
  walls([[-1275,9569],[-1300,9565],[-1325,9565]],1.57)
  walls([[-1301,9590],[-1326,9593]],1.52,brick)
  walls([[-1287,9610],[-1317,9606]],1.38)
  walls([[-1301,9608],[-1303,9630]],1.54)
  parcel([[-1321,9656],[-1298,9658],[-1302,9665],[-1308,9669],[-1315,9666]],lawn)
  for(const p of [[-1314,9661,9],[-1306,9664,6],[-1310,9542,9],[-1292,9554,8],[-1282,9574,5],
    [-1298,9580,7],[-1300,9620,6],[-1308,9614,8],[-1305,9620,6],[-1317,9571,6]])tree(g,...p)
  for(const p of [[-1264.64,9581.6],[-1271.8,9597],[-1281.79,9625.4],[-1281,9650.7]])lamp(p)
}

// Lombard House (6 West St Helen, NHLE 1368311). Barley Mow at
// 13 Lombard Street, pub returns 1911. Yard elevations inferred.
function lombardStreet(){
  const corner=house(-1321.19,9481.7,-1310.2,9483.68,7.7,8.77,2.84,'vvvp',brick)
  for(const y of [1.67,4.44,7.37])sash(face(corner,-corner.w/2,-3.81,-pi/2),0,y,1.33,1.73)
  house(-1310.2,9483.68,-1302.33,9484.63,7.56,5.82,3.11,'sds',wash,tile,1)
  house(-1302.33,9484.63,-1295.03,9485.63,6.65,5.61,2.33,'vdw',brick)
  house(-1295.03,9485.63,-1286.2,9486.93,6.22,6.71,2.87,'dpv',cream,slate)
  house(-1286.2,9486.93,-1278.2,9488.21,6.43,6.05,3.07,'sdw',red)
  house(-1278.2,9488.21,-1269.1,9489.57,6.63,5.35,2.19,'wdv',stone)
  house(-1269.1,9489.57,-1261.5,9491.2,5.24,5.18,2.38,'dww',brick)
  walls([[-1261.5,9491.2],[-1254.1,9492.73],[-1247.5,9493.1]],2.11,brick)
  house(-1261.14,9500.95,-1272.27,9497.94,8.78,6.15,2.94,'svdp',brick)
  house(-1272.27,9497.94,-1282.08,9496.41,7.66,5.76,3.46,'dww',wash,tile,2)
  house(-1282.08,9496.41,-1291.6,9494.88,7.59,6.37,2.14,'dvv',stone,slate)
  house(-1291.6,9494.88,-1301.79,9493.6,9.24,5.38,2.78,'dwwd',brick)
  house(-1301.79,9493.6,-1313.4,9492.1,8.36,6.47,2.51,'svdv',cream)
  inn(house(-1313.4,9492.1,-1324.53,9490.39,9.75,6.2,2.63,'sds',red),'BARLEY MOW')
  yard(-1318,9505,-1309,9508,3.95)
  yard(-1300,9504,-1300,9524,4.19,4.91)
  yard(-1286,9503,-1289,9524,4.77,5.07)
  yard(-1270,9509,-1274,9524,5.61,4.84)
  lamp([-1290,9495.03])
}

// West St Helen was extensively cleared. House divisions follow the
// original plot walls, including the cottages turning into the alleys.
// Grapes Inn NHLE 1048880, Britannia No 47 (pub returns 1911), and
// the surviving rendered house at 48 in AAAHS Walk 4.
function westHelen(g){
  house(-1353.8,9447.46,-1361.2,9445.92,10.05,6.81,3.17,'dss',cream)
  const grapes=house(-1361.2,9445.92,-1375.8,9443.01,11.54,6.29,2.44,'svdvs',wash,slate)
  inn(grapes,'THE GRAPES',oak)
  const side=face(grapes,grapes.w/2,-5.77,pi/2)
  for(const x of [-3.74,0,3.74]){
    sash(side,x,4.96,1.31,1.61)
    if(x)sash(side,x,1.64,1.38,1.72)
    else door(side,0,1.13,2.43,oak)
  }
  yard(-1376.3,9464.2,-1366.7,9465.3,9.3,5.41,2.97,red)
  house(-1328,9464,-1326.39,9454.73,5.33,6.5,2.34,'sdv',wash)
  house(-1329.43,9472.18,-1328,9464,8.05,5.73,2.43,'vwd',brick)
  yard(-1347.7,9468,-1337.6,9470.24,6,4.26)
  walls([[-1356.1,9457],[-1356.3,9466.8],[-1347.7,9468]],1.87)
  yard(-1377.8,9464,-1378.8,9485,4.39)
  yard(-1366,9485,-1373.7,9483.7,4.71,4.23)
  walls([[-1378.8,9485],[-1379.6,9502],[-1381,9524],[-1376,9524]],2.02,brick)
  house(-1316.79,9465.03,-1318.78,9473.83,9.12,5.89,2.72,'dwv',stone)
  house(-1334.67,9493.24,-1331.06,9478.32,8.89,6.34,2.87,'sdwvds',cream,tile,3)
  house(-1337.92,9507.37,-1334.67,9493.24,7.31,5.44,2.32,'wdvwd',brick)
  house(-1341.52,9524.89,-1337.92,9507.37,8.31,5.71,2.79,'dvvwddv',wash)
  yard(-1352.74,9479.4,-1340,9482.6,5.74,4.72)
  yard(-1348,9495,-1343,9484,6.06)
  yard(-1346,9503.2,-1359.6,9499,7.13,4.78)
  walls([[-1358,9471],[-1361,9484],[-1374,9521]],1.83)
  yard(-1360,9515,-1349,9518,4.37,5.29)
  house(-1343.72,9537,-1341.52,9524.89,10.81,5.58,2.23,'dwwd',stone)
  house(-1344.64,9547.2,-1343.72,9537,8.54,6.34,2.86,'vdp',brick)
  house(-1345.22,9556.08,-1344.64,9547.2,10.42,5.43,2.21,'dvw',wash)
  house(-1346.11,9567.7,-1345.22,9556.08,16.09,7.21,3.97,'vvpd',red,slate)
  house(-1346.73,9575.71,-1346.11,9567.7,6.98,5.76,2.68,'dsw',cream)
  yard(-1370,9531,-1355,9534.41,7.21,4.59)
  yard(-1362,9536,-1352,9539,3.55)
  yard(-1359,9554.31,-1361,9543,5.1,4.41)
  yard(-1354,9574.92,-1354,9568.13,5.49,5.24,2.03,brick)
  house(-1380,9572.25,-1360.9,9573.81,6.13,5.27,2.32,'wdwdwdwd',brick)
  walls([[-1368,9531],[-1379,9564],[-1380,9572.25]],1.76)
  walls([[-1369,9546],[-1356,9550]],1.56)
  walls([[-1372,9557],[-1360,9562]],1.56)
  house(-1324.53,9500.24,-1328.56,9512.9,7.89,5.53,2.53,'vdwdv',stone)
  house(-1328.56,9512.9,-1333.48,9526.12,7.08,6.49,3.01,'dsvdw',brick,tile,2)
  yard(-1324.38,9526.09,-1300.27,9528.2,4.79,3.44)
  yard(-1313,9511,-1319,9510,4.35)
  house(-1334.05,9532.23,-1334.59,9543.24,12.1,6.12,3.09,'sdvp',wash,tile,2)
  house(-1334.59,9543.24,-1334.47,9553.22,7.54,6.52,2.67,'vvvd',brick)
  house(-1334.47,9553.22,-1333.41,9568.91,8.43,5.46,2.81,'wddwwd',stone)
  house(-1333.41,9568.91,-1332,9580.81,6.67,5.87,2.67,'svdp',cream)
  house(-1332,9580.81,-1330.26,9591.94,6.7,6.61,2.51,'vvpv',red,slate)
  yard(-1298.19,9534.6,-1322,9532.66,4.45,4.67)
  yard(-1309,9545,-1326.87,9548.15,4.44,5.21)
  walls([[-1329,9559],[-1310,9558],[-1299,9560]],1.54)
  yard(-1323.43,9590.9,-1302,9589,3.61,4.97)
  house(-1330.26,9591.94,-1328.09,9604.2,7.21,5.33,2.78,'dwwvd',brick)
  house(-1328.09,9604.2,-1326.16,9617.17,6.94,6.37,2.92,'wvpvd',wash)
  house(-1326.16,9617.17,-1324.03,9631.33,7.64,5.82,2.77,'dvvwdv',brick)
  yard(-1313.5,9598,-1322,9599,4.27)
  yard(-1317,9615,-1315.7,9626,5.03,4.27)
  yard(-1302.13,9632,-1318,9633,5.63,5.21)
  path([[-1328,9636],[-1315,9635],[-1303,9636]],2.24)
  house(-1323.34,9639,-1321.8,9648.07,9,6.16,2.79,'vpvv',wash)
  house(-1321.8,9648.07,-1320.43,9655.03,6.33,5.32,2.26,'dww',brick)
  house(-1314.74,9655.53,-1304.43,9655.9,5.85,5.13,2.11,'dwwdwd',cream)
  yard(-1313.4,9645,-1304.4,9646.2,5.26,4.51)

  // Winsmore Lane turns into the wide part opposite the courts.
  house(-1343.82,9595.89,-1346.41,9582.72,8.93,6.35,2.31,'dvsvd',red,slate)
  house(-1341.81,9606.35,-1343.82,9595.89,10.43,6.11,2.76,'swvd',cream)
  house(-1339.8,9617.87,-1341.81,9606.35,7.76,5.24,2.53,'dwwd',brick)
  entry(-1338.58,9623.8,-1339.8,9617.87,8.53,5.88,stone)
  house(-1336.89,9634.05,-1338.58,9623.8,6.24,5.62,2.62,'wdvw',wash)
  inn(house(-1335.13,9644.13,-1336.89,9634.05,7.83,6.26,2.41,'sdws',red),'BRITANNIA',oak)
  house(-1332.19,9658.35,-1335.13,9644.13,6.27,5.21,2.26,'dwwdwd',brick)
  house(-1355.3,9583.91,-1372,9581.35,6.03,5.17,2.2,'dwwdwd',stone)
  house(-1372,9581.35,-1388.33,9579.12,6.14,5.55,2.61,'dwwdwd',wash)
  house(-1388.11,9586.29,-1387.12,9608.38,6.27,5.38,2.44,'wdwdwdwddwwd',brick)
  yard(-1371,9589,-1369,9604,5.61,4.42)
  yard(-1352.84,9605.67,-1366.8,9609.1,5.07,4.33)
  yard(-1361,9618,-1349,9615,4.48)
  house(-1344.5,9628,-1362.4,9632.92,7.15,5.63,2.17,'wdwddwwd',stone)
  house(-1366.71,9634,-1365,9647.78,5.33,5.21,2.15,'wdwdwd',brick)
  house(-1359.69,9648.8,-1343.07,9644.61,5.32,5.13,2.61,'vddvwdwd',red)
  house(-1359,9663.44,-1338.78,9658.75,5.87,5.52,2.37,'dwwddwwd',brick)
  path([[-1336,9621],[-1349,9623],[-1369,9628]],2.35)
  path([[-1357,9667],[-1361,9651],[-1341,9646]],1.83)
  for(const p of [[-1378,9497,7],[-1366,9515,8],[-1368,9541,7],[-1373,9559,7],
    [-1374,9595,7],[-1363,9595,5],[-1366,9615,7],[-1354,9621,6]])tree(g,...p)
  for(const p of [[-1326.28,9462.23],[-1331,9509],[-1342.34,9536],[-1346.1,9572],
    [-1341.14,9603],[-1325.45,9627],[-1330.68,9654]])lamp(p)
}

// Clarke, Sons & Co. Town Council, John Creemer Clarke. The high
// hipped end and stack appear behind the green on the 1904 view
// from County Hall. Shed pitches, lanterns and window counts inferred.
function workshop(a,b,A,B,d,h,r,n,hipped=false){
  const f=run(a,b,A,B)
  if(hipped){
    f.box(0,h/2-.66,-d/2,f.w,h+1.32,d,brick)
    f.block(0,-d/2,f.w,d)
    hip(f,f.w,d,h,r,slate)
  }else shell(f,d,h,r,brick,slate)
  const levels=Math.round(h/3.57)
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5)
    for(let j=0;j<levels;j++){
      const y=(j+.51)*h/levels
      if(!j&&i===1)door(f,x,1.94,2.77,green)
      else{
        opening(f,x,y,1.98,2.09,4,3,cream)
        arch(f,x,y+1.08,1.12,.31,.116,.21,red)
      }
      opening(face(f,0,-d,pi),-x,y,1.96,2.11,4,3)
    }
    f.box(x-f.w/(n*2)+.19,h/2-.19,.089,.37,h+.38,.26,red)
    if(!hipped)for(const k of sides)f.box(x,h+r*.52+.09,-d/2+k*d/4,2.13,.073,d*.41,'#607077',0,0,k*Math.atan2(2*r,d))
  }
  for(const side of sides){
    const end=face(f,side*f.w/2,-d/2,side*pi/2)
    for(let i=0;i<Math.floor(d/3.1);i++)for(let j=0;j<levels;j++){
      const x=d*((i+.5)/Math.floor(d/3.1)-.5)
      opening(end,x,(j+.51)*h/levels,1.59,2.03,3,2,trim)
    }
  }
  return f
}
function works(g){
  const main=workshop(-1317.8,9684,-1327.21,9662.63,15.31,10.86,3.34,6,true)
  main.box(0,10.58,.1,main.w,.26,.44,buff)
  main.sign('CLARKE, SONS & CO.',0,7.29,.162,11.4,.73,brick,cream)
  workshop(-1352,9694,-1334.2,9686.9,11.78,7.49,3.01,6)
  workshop(-1358.1,9670,-1358.13,9681.26,5.77,7.32,2.27,3)
  workshop(-1362.35,9676.1,-1371.25,9636.4,8.98,7.61,2.11,11)
  workshop(-1358.8,9724.92,-1353.2,9689,7.02,4.21,1.82,10)
  workshop(-1367.34,9725.81,-1360,9678.84,7,4.36,1.94,13)
  workshop(-1375.61,9726.47,-1367.74,9678,7.89,4.21,1.86,13)
  yard(-1390.4,9677.8,-1376.2,9678.25,12.59,4.66,2.47,brick,slate)
  const chimney=site(0,0,-1361.3,9671.12)
  chimney.box(0,2.52,0,3.33,7.07,3.33,red)
  chimney.block(0,0,3.33,3.33)
  chimney.cyl(0,17.07,0,.84,1.58,22.21,brick,12)
  for(const y of [26.39,27.44,28.2])chimney.cyl(0,y,0,1.13,1.09,.3,red,12)
  chimney.cyl(0,28.49,0,1.01,1.09,.48,dark,12)
  parcel([[-1323,9661],[-1374,9666],[-1384,9727],[-1350,9726],[-1346,9694],[-1318,9684]],gravel)
  walls([[-1315.26,9689],[-1324,9696],[-1328,9699]],1.08)
  walls([[-1351,9700],[-1349,9695],[-1331.5,9690.2]],1.08)
  walls([[-1390.41,9578],[-1390,9618],[-1391,9668]],1.72)
  walls([[-1390,9618],[-1367,9611]],1.24)
  walls([[-1390,9636],[-1374.88,9633]],1.23)
  yard(-1387,9659,-1385.5,9636.62,4.81)
  parcel([[-1389,9618],[-1367,9613],[-1369,9632],[-1389,9638]],lawn)
  for(const p of [[-1384,9623,9],[-1378,9623,11],[-1371,9625,9],[-1377,9631,6],[-1384,9614,8],[-1332,9694,7]])tree(g,...p)
}

// Fettle 2 November 1907 St Helen's Wharf and 26 July 1906
// Almshouses. The Anchor and the little ranges beyond it back on
// the garden wall. The Ock mouth and the bridge are separate.
function wharf(g){
  parcel([[-1381,9758],[-1356,9744],[-1327,9797],[-1366,9826]],lawn)
  path([[-1376,9757],[-1356,9796],[-1341,9787]],1.61)
  path([[-1357,9755],[-1334,9796]],1.61)
  path([[-1367,9775],[-1349,9767]],1.41)
  walls([[-1379,9763],[-1368,9816],[-1364,9824]],1.24)
  walls([[-1368,9816],[-1348,9806],[-1334,9794],[-1328,9799]],1.76)
  for(const p of [[-1358,9751,5],[-1361,9765,5],[-1361,9783,5],[-1351,9784,4],
    [-1348,9793,4],[-1360,9797,5],[-1364,9806,4],[-1373,9771,6]])tree(g,...p)
  const anchor=run(-1350.63,9820.1,-1336.52,9808.3)
  anchor.box(0,1.16,-4.29,anchor.w,9.52,8.58,brick)
  anchor.block(0,-4.29,anchor.w,8.58)
  hip(anchor,anchor.w,8.58,5.93,3.18,slate)
  for(const i of [-2,-1,0,1,2]){
    sash(anchor,3.4*i,4.64,1.41,1.69)
    if(i)sash(anchor,3.4*i,1.55,1.53,1.83)
    else door(anchor,0,1.21,2.41,green)
  }
  for(const k of sides){
    stack(anchor,k*4.92,8.77,-4.11,4,red)
    const end=face(anchor,k*anchor.w/2,-4.29,k*pi/2)
    for(const j of sides)for(const y of [1.69,4.54])sash(end,j*1.89,y,1.17,1.66)
  }
  inn(anchor,'THE ANCHOR')
  const row=house(-1360.52,9828.19,-1350.63,9820.1,7.64,4.96,2.49,'dwwdw',wash)
  row.box(0,-2.51,-3.82,row.w-.05,2.62,7.58,stone)
  yard(-1338.36,9801.77,-1331.38,9795.29,3.37,2.76)
}
