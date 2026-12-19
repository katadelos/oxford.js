import * as T from 'three'
import {site} from '../../core/site.js'
import {framedSash} from '../../core/sash.js'
import {face,arch,pi,sides} from '../central/highSouthStone.js'
import {parcel,gravel,lawn} from '../../landscape/cover.js'

// Blenheim c.1912, after Duchêne's remodelling of the Great Court.
// NHLE 1052912; OS 25-inch, plot 59; EA 1 m DSM/DTM E443850–444340
// N215930–216340. Henry Taunt CC49/00027 (south), Palace north-front
// and palace-north-front-gates photographs, World History image 16375.
// The four lanterns, open pediment, quadrants and courtyards follow the
// surviving massing. Sculptures, roof lights and internal faces schematic.
const a=-6891,b=-9577.5,bearing=-.567,c=Math.cos(bearing),s=Math.sin(bearing)
const stone='#c9b28a',trim='#dbc79e',shade='#a18b6e',lead='#66676a'
const ashlar='#bfaa86',glass='#384044',paint='#e8dabe',bronze='#433d32',gold='#d3a74d'
const point=(x,z)=>[a+c*x-s*z,b+s*x+c*z]
const stairs=[
  {z:6.1,d:5.95,w:15.6,n:16,side:-1},
  {z:49.4,d:7.05,w:18.2,n:18,side:1}
]

export function blenheimSteps(A,B){
  if(Math.abs(A-a)>43||Math.abs(B-b)>59)return null
  const x=Math.abs((A-a)*c+(B-b)*s),z=(B-b)*c-(A-a)*s
  for(const q of stairs){
    const u=(z-q.z)*q.side
    if(x<q.w/2&&u>=-6.2&&u<=q.d)return 33+2.65*Math.min(1,1-u/q.d)
  }
  return null
}

function mass(p,x,z,w,d,h){
  p.box(x,h/2-.85,z,w,h+1.7,d,stone)
  p.box(x,h,z,w+.07,.23,d+.07,lead)
  p.block(x,z,w,d)
}

function course(f,w,y,h,d,color=trim){
  f.box(0,y,d/2-.026,w,h,d,color)
}

function cornice(f,w,y,deep=false){
  course(f,w,y-.58,.22,.29,shade)
  course(f,w,y-.32,.37,.41,stone)
  course(f,w,y,.28,deep?.91:.59)
  course(f,w,y+.22,.17,deep?.97:.66,ashlar)
  if(deep){
    const n=Math.round(w/.83)
    for(let i=0;i<n;i++)f.box(w*((i+.5)/n-.5),y-.41,.44,.33,.69,.75,trim)
  }
}

function sash(f,x,y,w,h,round=false){
  framedSash(f.box,x,y,0,w,h,glass,paint,trim,w>1.3?4:3,Math.ceil(h/.49),1,.049)
  for(const k of sides)f.box(x+k*(w/2+.143),y,.078,.18,h+.28,.197,trim)
  f.box(x,y-h/2-.16,.115,w+.58,.21,.39,trim)
  const top=y+h/2
  if(round){
    const r=w/2
    f.cyl(x,top,.028,r,r,.054,glass,18,0,pi/2)
    arch(f,x,top,r+.103,r+.103,.092,.19,trim)
    for(let i=1;i<=5;i++){
      const a=i*pi/6
      f.beam(x,top,.072,x+r*Math.cos(a),top+r*Math.sin(a),.072,.039,paint)
    }
    f.box(x,top+r+.11,.156,.29,.41,.3,trim)
  }else f.box(x,top+.15,.099,w+.51,.18,.31,trim)
}

function oculus(f,x,y,r){
  f.cyl(x,y,.043,r+.12,r+.12,.17,trim,16,0,pi/2)
  f.cyl(x,y,.146,r,r,.059,glass,16,0,pi/2)
  for(let i=0;i<3;i++)f.box(x,y,.191,r*2,.05,.049,paint,0,i*pi/3)
}

function column(f,x,z,base,h,r,square=false,order=false){
  const capital=base+h-r
  f.box(x,base+.235,z,2.65*r,.47,2.65*r,ashlar)
  f.box(x,base+.56,z,2.87*r,.18,2.87*r,trim)
  if(square)f.box(x,(base+capital+.6)/2,z,r*2,capital-base-.6,r*2,order?trim:stone)
  else{
    f.cyl(x,base+.77,z,1.19*r,1.27*r,.28,trim,16)
    f.cyl(x,(base+capital+.87)/2,z,.866*r,r,capital-base-.86,order?trim:stone,16)
  }
  f.cyl(x,capital-.23,z,r*1.06,r*.97,.18,trim,12)
  f.cyl(x,capital+r*.32,z,1.42*r,r,r*1.04,trim,12)
  f.box(x,base+h-.09,z,2.9*r,.26,2.9*r,trim)
  if(order)for(let i=0;i<8;i++){
    const t=i*pi/4
    f.ball(x+r*Math.cos(t),capital+r*.36,z+r*Math.sin(t),.31*r,.75*r,.31*r,stone)
  }
}

function balustrade(f,w,y){
  f.box(0,y+.12,.02,w,.28,.48,stone)
  f.box(0,y+1.12,.02,w,.22,.48,trim)
  const n=Math.round(w/.47)
  for(let i=0;i<=n;i++){
    const x=w*(i/n-.5)
    if(i%8===0||i===n)f.box(x,y+.63,0,.56,1.19,.52,stone)
    else f.cyl(x,y+.62,0,.127,.174,.91,trim,6)
  }
}

function trophy(f,x,y,z,h){
  f.box(x,y+.12,z,.57*h,.24,.55*h,trim)
  f.cyl(x,y+.31*h,z,.136*h,.23*h,.52*h,stone,8)
  f.cyl(x,y+.63*h,z,.21*h,.12*h,.29*h,trim,8)
  f.ball(x,y+.86*h,z,.135*h,.168*h,.131*h,stone)
  f.beam(x-.22*h,y+.19*h,z,x-.18*h,y+1.12*h,z,.066*h,trim)
  f.ball(x+.18*h,y+.49*h,z+.04*h,.156*h,.25*h,.095*h,ashlar)
}

function pediment(f,w,y,rise,depth){
  f.gable(0,y,-depth/2,depth,rise,w,stone,pi/2)
  course(f,w+.58,y,.37,.58)
  for(const k of sides){
    f.beam(k*(w/2+.27),y,.18,0,y+rise+.15,.18,.39,trim)
    f.beam(k*w*.46,y+.067,.14,0,y+rise-.46,.14,.164,shade)
  }
}

function centralFront(f,north){
  // The deep portico shelters the central three bays.
  for(const k of sides){
    for(const x of [2.6,6.41])f.box(k*x,9.53,.005,1.56,13.97,.023,'#958167')
    f.box(k*4.39,9.49,.006,2.12,1.49,.026,'#958167')
  }
  course(f,40,1.19,2.41,.16,ashlar)
  course(f,40,2.52,.28,.48)
  cornice(f,40,17.94,true)
  for(let i=-4;i<=4;i++){
    const x=i*4.39
    if(i===0){
      f.box(0,6.15,.18,3.62,7.06,.19,shade)
      f.box(0,5.87,.311,3.02,6.45,.118,'#523b2a')
      for(const k of sides)for(const y of [3.92,6.12,8.14])
        f.box(k*.71,y,.398,1.16,1.72,.104,'#705038')
      f.box(0,9.62,.39,4.11,.36,.86,trim)
    }else sash(f,x,6.06,1.84,5.08)
    sash(f,x,12.51,i?1.87:2.83,4.09,true)
    if(Math.abs(i)>1)oculus(f,x,1.31,.43)
  }
  for(const k of sides){
    for(const x of [7.03,11.11,15.46,19.42])column(f,k*x,.18,2.61,13.82,.595,true,true)
    const parapet=face(f,k*14.67,0)
    balustrade(parapet,10.36,18.25)
    for(const x of [10.54,14.78,19.04])trophy(f,k*x,19.46,0,1.99)
  }

  const projection=north?6.04:5.27,w=north?16.66:18.53
  const front=face(f,0,projection)
  f.box(0,1.18,projection/2,w,2.93,projection,ashlar)
  f.footprint(0,projection/2,w,projection)
  f.box(0,17.41,projection/2,w,2.06,projection+.63,stone)
  for(const k of sides){
    for(const x of [2.23,6.22,w/2-.5]){
      column(front,k*x,-.74,2.65,13.91,.79,x>6.9,true)
      front.obstacle(k*x,-.74,1.55,1.55)
    }
    column(front,k*(w/2-.5),-projection*.59,2.65,13.91,.78,true,true)
    front.obstacle(k*(w/2-.5),-projection*.59,1.54,1.54)
  }
  cornice(front,w+.67,18.4,true)
  if(north){
    pediment(front,w+.46,18.72,4.72,projection)
    // The arms and supporting figures in relief beneath Britannia.
    for(const k of sides){
      for(let i=0;i<5;i++){
        front.ball(k*(1.51+i*.75),19.87-i*.16,.21,.52,.83-i*.091,.28,trim)
        front.beam(k*1.41,19.05,.29,k*(2.13+i*.645),21.37-i*.41,.29,.16,ashlar)
      }
      trophy(front,k*7.77,18.85,-.41,1.77)
    }
    front.ball(0,20.29,.265,1.19,1.32,.42,trim)
    front.box(0,20.31,.681,.27,1.82,.12,ashlar)
    front.box(0,20.45,.682,1.64,.22,.124,ashlar)
    trophy(front,0,23.46,0,2.25)
  }else{
    front.box(0,19.71,-2.65,w-1.78,2.36,5.74,ashlar)
    front.box(0,20.98,-2.65,w-.93,.31,6.14,trim)
    front.ball(0,21.08,.21,1.03,1.31,.73,stone)
    front.ball(0,22.31,.21,.62,.77,.57,trim)
    for(const k of sides)for(let i=0;i<5;i++)
      front.ball(k*(1.33+i*.74),21.14,.19,.66,.74-i*.096,.38,trim)
  }
}

function hall(p){
  mass(p,0,28.13,40,31.96,17.93)
  centralFront(face(p,0,12.15,pi),true)
  centralFront(face(p,0,44.11),false)
  for(const k of sides){
    const side=face(p,k*20,28.13,k*pi/2)
    cornice(side,31.96,17.93)
    for(const x of [-9,-3,3,9])sash(side,x,12.3,1.78,3.66,true)
    p.box(k*13.69,18.97,28.29,11.16,.21,29.31,lead,0,-k*.16)
  }
  p.box(0,21.16,18.58,16.1,7.73,20.47,stone)
  for(const k of sides){
    p.box(k*4.03,26.25,18.58,8.91,.28,20.54,lead,0,-k*.329)
    const end=face(p,0,18.58+k*10.24,k<0?pi:0)
    pediment(end,16.35,24.97,2.91,.52)
    const side=face(p,k*8.05,18.58,k*pi/2)
    cornice(side,20.55,24.81)
    for(const x of [-7.71,-2.57,2.57,7.71])sash(side,x,21.96,2.07,2.77,true)
    const cleft=face(p,6.67*k,8.21,pi)
    cleft.box(0,21.47,.49,2.46,6.97,1.34,stone)
    cleft.beam(k*1.42,24.9,1.28,-k*2.24,26.61,1.28,.51,trim)
    cleft.box(-k*1.84,25.8,.44,.89,2.03,1.83,stone)
    sash(face(p,0,8.34,pi),k*3.33,22.07,1.58,2.97,true)
  }
  p.cyl(0,28.1,8.26,.27,.48,.85,trim)
  p.ball(0,28.92,8.26,.71,.71,.71,gold)
}

function pinnacle(f,x,z){
  f.cyl(x,23.97,z,.64,.81,.48,trim,8)
  f.cyl(x,24.39,z,.34,.49,.56,stone,8)
  for(let i=0;i<4;i++){
    const t=i*pi/2
    f.ball(x+.31*Math.sin(t),24.89,z+.31*Math.cos(t),.32,.34,.32,shade)
  }
  f.ball(x,25.39,z,.45,.49,.45,stone)
  f.cyl(x,26.06,z,.35,.16,.87,trim,8)
  f.cyl(x,26.66,z,.69,.39,.48,stone,8)
  for(let i=0;i<6;i++){
    const t=i*pi/3
    f.cyl(x+.51*Math.cos(t),27.09,z+.51*Math.sin(t),.08,.18,.44,trim,5)
  }
}

function tower(f,k,n){
  mass(f,0,0,11.6,11.6,17.54)
  for(let i=0;i<4;i++){
    const side=face(face(f,0,0,i*pi/2),0,5.8)
    cornice(side,12.11,17.91,true)
    if(i===(n>0?0:2)||i===(k>0?1:3)){
      for(let j=0;j<24;j++)course(side,11.61,.39+j*.661,.604,.08,j%4?stone:ashlar)
      for(const y of [2.36,9.62,15.88])course(side,11.82,y,.21,.32)
      for(const x of [-3.48,0,3.48]){
        const bay=face(side,x,.088)
        for(const y of [4.86,11.95])sash(bay,0,y,1.42,3.89,true)
        oculus(bay,0,1.24,.47)
      }
    }
    // The open lantern carries four buttressed pinnacles. Shadowed
    // returns behind the round arches give a clear view through the top.
    const lantern=face(side,0,-1.59)
    for(const j of sides){
      lantern.box(j*2.68,20.68,0,3.04,4.67,.78,stone)
      column(lantern,j*1.86,.38,18.24,4.69,.37,true)
      lantern.box(j*3.93,20.37,.32,.78,4.43,1.27,ashlar)
      for(let m=0;m<6;m++){
        const x=(m+.5)/6,dh=1.1*(1-Math.sqrt(1-x*x))
        lantern.box(j*x*1.19,22.83-dh/2,0,.212,.38+dh,.8,stone)
      }
      lantern.beam(j*3.93,19.9,.52,j*5.16,18.23,1.34,.65,trim)
    }
    arch(lantern,0,21.55,1.19,1.16,.39,.236,trim)
    cornice(lantern,8.9,23.38)
    pinnacle(f,i<2?3.86:-3.86,i===1||i===2?-3.86:3.86)
  }
  f.box(0,23.34,0,8.9,.77,8.9,stone)
  f.box(0,23.79,0,8.5,.17,8.5,lead)
}

function wingFront(f,w,n){
  course(f,w,2.33,.31,.31)
  course(f,w,9.36,.29,.36)
  cornice(f,w,13.72)
  balustrade(f,w,14.11)
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    sash(f,x,5.32,1.54,3.73,true)
    sash(f,x,11.52,1.36,1.81)
    oculus(f,x,1.11,.38)
  }
}

// The recessed quadrants are quarter circles cut out of the north
// corners. Follow the same curve in the ashlar, cornice and walking edge.
function quadrant(p,k){
  const R=11.1,X=21.9,Z=-2.5
  function arc(t){return [k*(X+R*Math.sin(t)),Z+R*Math.cos(t)]}
  const outline=new T.Shape()
  outline.moveTo(k*20,-18.4)
  outline.lineTo(k*33,-18.4)
  for(let i=10;i>=0;i--){
    const [x,z]=arc(i*pi/20)
    outline.lineTo(x,-z)
  }
  outline.lineTo(k*20,-8.6)
  outline.closePath()
  const geo=new T.ExtrudeGeometry(outline,{depth:15.37,bevelEnabled:false})
  geo.rotateX(-pi/2)
  const solid=new T.Mesh(geo,new T.MeshLambertMaterial({color:stone}))
  solid.position.y=-1.33
  solid.castShadow=solid.receiveShadow=true
  p.add(solid)
  for(let i=0;i<7;i++){
    const x=20+(i+.5)*13/7,z=Z+Math.sqrt(R*R-Math.max(0,x-X)**2)
    p.block(k*x,(z+18.4)/2,13/7,18.4-z)
  }
  for(let i=0;i<5;i++){
    const t=(i+.5)*pi/10,[x,z]=arc(t)
    const f=face(p,x,z,pi+k*t)
    // The chord is slightly inside the paved court.
    f.box(0,6.31,.087,3.61,15.47,.334,stone)
    const panel=face(f,0,.259)
    sash(panel,0,4.97,1.33,3.68)
    oculus(panel,0,7.87,.61)
    oculus(panel,0,1.22,.34)
    sash(panel,0,11.64,1.14,1.77)
    for(const y of [2.4,9.33,13.87])course(panel,3.77,y,.32,.43)
    balustrade(panel,3.62,14.06)
    column(panel,-1.74*k,.14,2.48,6.58,.41)
  }
}

function colonnade(p,k){
  mass(p,k*47,-22.54,4.86,16.92,10.82)
  const f=face(p,k*44.57,-22.54,-k*pi/2)
  course(f,17.03,1.05,2.88,1.75,ashlar)
  course(f,17.03,2.59,.27,2.02)
  course(f,17.03,10.57,1.02,2.07,stone)
  course(f,17.41,11.22,.32,2.31)
  for(let i=-4;i<=4;i++){
    column(f,i*1.94,1.24,2.68,7.52,.47)
    if(i!==4)oculus(face(f,0,1.77),i*1.94+.97,1.39,.38)
  }
  f.obstacle(0,1,16.87,2.01)
  for(const x of [-6,-3,0,3,6])trophy(f,x,11.31,.66,1.64)
  const rear=face(p,k*49.43,-22.54,k*pi/2)
  cornice(rear,16.93,10.89)
  for(let i=-2;i<=2;i++)sash(rear,i*3.21,5.47,1.46,4.45,true)
}

function sideRanges(p,k){
  for(const n of sides)tower(face(p,43.78*k,n<0?-8.26:39.96),k,n)
  // Separate the ranges around each open light court.
  mass(p,41.29*k,15.85,16.58,36.62,14.12)
  mass(p,35.49*k,-5.79,4.98,6.66,14.16)
  mass(p,26.5*k,35.41,13,13.84,14.06)
  mass(p,35.49*k,38.245,4.98,8.17,14.06)
  quadrant(p,k)
  colonnade(p,k)
  wingFront(face(p,k*28.99,42.33),17.98,5)
  wingFront(face(p,k*35.49,-9.12,pi),4.98,1)
  wingFront(face(p,k*33,21.84,-k*pi/2),14.17,4)
  const outer=face(p,k*49.58,15.85,k*pi/2)
  for(const j of sides)wingFront(face(outer,j*11.86,0),12.89,4)
  outer.cyl(0,5.54,-1.44,5.84,5.84,14.36,stone,12,0,0,pi/12)
  for(let i=-2;i<=2;i++){
    const depth=Math.sqrt(5.64**2-(i*2.11)**2)-1.44
    outer.obstacle(i*2.11,depth/2,2.11,depth)
    outer.footprint(i*2.11,depth/2,2.11,depth)
  }
  // Polygonal approximation of the two full-height bows.
  for(let i=-2;i<=2;i++){
    const t=i*.526
    const f=face(outer,5.64*Math.sin(t),5.64*Math.cos(t)-1.44,t)
    f.box(0,5.54,-.091,3.14,14.36,.196,stone)
    course(f,3.28,2.39,.33,.39)
    course(f,3.28,11.21,.36,.45)
    sash(f,0,5.73,1.58,4.61,true)
    oculus(f,0,9.92,.59)
    column(f,1.51,.19,2.39,8.63,.42,true)
    if(k<0)trophy(f,1.51,8.89,.4,1.81)
    balustrade(f,3.16,11.53)
  }
  for(const z of [2,17,29]){
    p.box(41.29*k,14.43,z,15.27,.16,1.21,lead)
    p.box(41.29*k,14.55,z,12.23,.22,.57,glass)
  }
  for(const z of [1.9,16.85,29.77]){
    for(const i of sides){
      const x=k*(36.33+i*.83)
      p.box(x,16.53,z,1.33,5.04,1.49,stone)
      p.box(x,19.01,z,1.64,.41,1.85,trim)
      p.cyl(x,19.69,z,.31,.42,1.04,shade,8)
    }
  }
}

function approach(p,q){
  const f=face(p,0,q.z,q.side<0?pi:0)
  const tread=q.d/q.n,rise=2.65/q.n
  for(let i=0;i<q.n;i++){
    const y=2.65-i*rise
    f.box(0,y/2-.18,(i+.5)*tread,q.w,y+.36,tread+.012,ashlar)
    f.box(0,y-.044,(i+.5)*tread,q.w+.09,.088,tread+.061,trim)
  }
  f.footprint(0,q.d/2,q.w,q.d)
  for(const k of sides){
    const x=k*q.w/2
    for(let i=0;i<q.n;i++){
      const y=3.61-i*rise
      f.box(x,y/2-.26,(i+.5)*tread,.71,y+.52,tread+.01,stone)
    }
    f.beam(x,3.83,0,x,1.18,q.d,.69,trim)
    f.obstacle(x,q.d/2,.78,q.d)
    f.obstacle(x,-2.94,.61,5.86)
    if(q.side<0){
      f.box(x,1.13,q.d,1.81,2.49,1.83,stone)
      f.obstacle(x,q.d,1.81,1.83)
      trophy(f,x,2.37,q.d,2.65)
    }
  }
}

function pier(p,x,z,urn=false){
  p.box(x,1.02,z,1.48,2.65,1.48,stone)
  p.box(x,2.35,z,1.82,.27,1.82,trim)
  p.box(x,.22,z,1.74,.44,1.74,ashlar)
  p.obstacle(x,z,1.61,1.61)
  if(urn){
    p.cyl(x,2.84,z,.31,.58,.69,trim,10)
    p.ball(x,3.48,z,.64,.69,.64,stone)
    p.cyl(x,3.98,z,.64,.32,.43,trim,12)
    p.cyl(x,4.68,z,.029,.42,1.03,ashlar,9)
  }
}

function boundary(p,x,z,X,Z){
  const w=Math.hypot(X-x,Z-z)
  const f=face(p,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x))
  f.box(0,.41,0,w+.11,1.69,.66,stone)
  f.box(0,1.28,0,w+.13,.17,.86,trim)
  f.obstacle(0,0,w,.71)
}

function grille(f,w){
  const n=Math.floor(w/.244)
  for(let i=0;i<=n;i++){
    const x=w*(i/n-.5)
    f.box(x,1.95,0,.052,3.73,.054,bronze)
    f.cyl(x,3.9,0,.01,.079,.27,gold,5)
  }
  for(const y of [.14,.61,3.22,3.55])f.box(0,y,0,w,.077,.092,bronze)
  f.obstacle(0,0,w,.13)
}

function court(p){
  const pave=(x,z,X,Z,material=gravel)=>parcel([point(x,z),point(X,z),point(X,Z),point(x,Z)],material)
  // Keep the transverse drive free through the two court entrances.
  pave(-56,-105,56,9)
  pave(-14,-117,14,-104)
  for(const k of sides){
    for(const [z,Z] of [[-104,-66.6],[-55.5,-17.1]]){
      pave(k*8.2,z,k*34.67,Z,{...lawn,height:.021,priority:21})
      boundary(p,k*35,z,k*35,Z)
      for(const end of [z,Z])pier(p,k*35,end,end===-17.1)
    }
    boundary(p,k*35,-17.1,k*25,-17.1)
    boundary(p,k*25,-17.1,k*25,-7.3)
    boundary(p,k*25,-7.3,k*32,-7.3)
    pier(p,k*25,-17.1,true)
    pier(p,k*25,-7.3)
    boundary(p,k*65,-105,k*23,-105)
    pier(p,k*23,-105)
    let last=[k*23,-105]
    for(let i=1;i<=9;i++){
      const t=i*pi/18,next=[k*(12+11*Math.cos(t)),-105-11*Math.sin(t)]
      boundary(p,...last,...next)
      last=next
    }
    boundary(p,...last,k*7,-116)
    // Swing the two halves inwards; the flanking panels remain fixed.
    grille(face(p,k*5.25,-116),3.5)
    grille(face(p,k*3.51,-114.25,pi/2),3.5)
    for(const x of [k*3.5,k*7]){
      p.box(x,2.04,-116,.19,4.11,.24,bronze)
      p.cyl(x,4.39,-116,.014,.162,.61,gold,6)
      for(const side of sides){
        arch(face(p,x,-116),side*.22,4.04,.21,.29,.02,.055,bronze)
        p.beam(x,3.69,-116,x+side*.43,4.02,-116,.056,bronze)
      }
      p.ball(x,1.81,-116,.18,.23,.17,gold)
    }
  }
}

export function blenheimPalace(){
  const p=site(0,0,a,b,bearing)
  hall(p)
  for(const k of sides)sideRanges(p,k)
  for(const q of stairs)approach(p,q)
  court(p)
}
