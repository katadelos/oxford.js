import {districtPlan} from '../../architecture/districtPlan.js'
import {placed} from '../../core/placement.js'
import {masonry} from '../../architecture/materials.js'
import {face,sash,door,stack,pitch,arch,oak,trim,iron} from '../../architecture/range.js'

// NLS 25-inch plots. The 1893 reduced pitch of the campanile is retained.
// Tower and basilica dimensions from the EA 1 m surface minus local terrain.
// The foundry was redeveloped. Shop roofs and stack positions are inferred.
const cream='#d1bea4',sand='#b09a7d',band='#945943',pale='#eadabe',pane='#343638',slate='#615c5a'
const pi=Math.PI,D=[-1,1]
function roof(f,w,d,h,r,col=slate,wall=cream){
  for(const k of D)f.gable(k*(w/2-.093),h,0,.186,r,d,wall)
  for(const k of D){
    f.box(0,h+r/2,k*d/4,w+.24,.16,Math.hypot(d/2,r)+.27,col,0,0,k*Math.atan2(2*r,d))
    f.box(0,h,k*d/2,w+.22,.17,.39,sand)
    for(const t of D)f.beam(t*w/2,h+r,0,t*w/2,h,k*d/2,.19,sand)
  }
  f.box(0,h+r,0,w+.19,.16,.22,sand)
}
function base(f,w,d,h,col,style){
  masonry(f,0,h/2-.68,0,w,h+1.36,d,col,0,style)
  f.block(0,0,w,d)
}
function opening(a,x,y,w,h,c=pane,edge=band){
  a.box(x,y,.072,w,h,.191,c)
  a.cyl(x,y+h/2,.071,w/2,w/2,.194,c,16,0,pi/2)
  for(let i=0;i<11;i++){
    const t=(i+.5)*pi/11
    a.box(x+Math.cos(t)*(w/2+.08),y+h/2+Math.sin(t)*(w/2+.08),.11,.192,(w+.23)*.147,.23,i%2?edge:sand,0,t)
  }
  for(const k of D)a.box(x+k*(w/2+.072),y,.109,.145,h,.225,sand)
  a.box(x,y-h/2,.111,w+.42,.18,.41,pale)
}
// Parish clock history: Gillett & Johnson, 1890. Jericho Online,
// St Barnabas Church, dates the shallower roof to 1893. Profiles
// on the present 1 m DSM give 33–34 m at the roof. The cross and
// clock hands are interpreted. Earth L21 310:24 and 65:21 show
// the belfry's three lights and the pierced tympanum.
function campanile(f){
  base(f,6.25,6.25,33.04,cream,'ashlar')
  for(const y of [1,8.23,8.98,10,17.78,18.49,19.19,22.82,23.54,31.4,32.69,33.17]){
    const w=y===33.17?7.01:6.62
    f.box(0,y,0,w,.21,w,y===8.98||y===18.49||y===22.82?band:sand)
  }
  for(const y of [3.58,6.89,8.57,16.96,24.7,25.98,27.16,28.32,29.53,30.61])f.box(0,y,0,6.34,.106,6.34,band)
  for(let j=0;j<4;j++){
    const a=placed(f,0,0,j*pi/2,0)
    const b=placed(a,0,3.13,0,0)
    for(const k of D){
      b.box(k*2.74,21.52,.061,.59,22.32,.33,cream)
      b.box(k*2.36,20.96,.16,.51,3.55,.59,pale)
      opening(b,k*.98,5.29,1.31,3.71,'#9b8468')
      for(let i=0;i<17;i++)b.box(k*2.76,10.56+i*.431,.243,i%2?.78:.47,.17,.17,sand)
      for(let i=0;i<5;i++)b.box(k*1.72,9.5+i*.36,.227,1.84,.11,.224,band)
    }
    for(const x of [-1.17,0,1.17]){
      opening(b,x,26.21,.987,5.19,'#27211e')
      for(let i=0;i<14;i++)b.box(x,23.84+i*.36,.199,.94,.078,.115,'#534336')
    }
    for(const k of D){
      b.cyl(.591*k,26.36,.27,.098,.137,5.22,pale,9)
      for(const y of [23.85,28.81])b.box(.591*k,y,.25,.29,.24,.41,sand)
    }
    arch(b,0,28.74,2.03,2.76,.24,.35,band)
    arch(b,0,28.74,1.83,2.51,.27,.154,pale)
    for(const [x,y] of [[-.53,29.68],[.53,29.68],[0,30.45]]){
      b.cyl(x,y,.176,.48,.48,.27,pale,16,0,pi/2)
      b.cyl(x,y,.338,.325,.325,.11,pane,14,0,pi/2)
    }
    opening(b,0,14.33,1.19,2.85)
    arch(b,0,15.71,.94,1.06,.27,.22,band)
    for(const k of D)b.box(k*.88,15.48,.26,.42,.19,.51,pale)
    for(let i=0;i<13;i++){
      b.box(-2.76+i*.46,17.34,.195,.19,.43,.21,sand)
      b.box(-2.76+i*.46,31.97,.215,.213,.33,.37,band)
    }
    b.cyl(0,20.96,.153,1.31,1.31,.34,band,26,0,pi/2)
    b.cyl(0,20.96,.361,1.09,1.09,.13,pane,26,0,pi/2)
    b.cyl(0,20.96,.438,.957,.957,.069,pale,26,0,pi/2)
    for(let i=0;i<12;i++)b.box(.811*Math.cos(i*pi/6),20.96+.811*Math.sin(i*pi/6),.481,.206,.058,.051,pane,0,i*pi/6)
    b.beam(0,20.96,.524,-.29,21.43,.524,.078,pane)
    b.beam(0,20.96,.524,.74,21.28,.524,.054,pane)
    for(let i=-3;i<=3;i++)b.box(i*.79,32.39,.11,.34,.46,.43,sand)
    for(let k=-3;k<=3;k++)
      b.beam(k*.84,33.22,.36,0,34.91,-3.13,.068,'#526b5d')
  }
  f.cyl(0,34.02,0,.081,5.02,1.71,'#719084',4,0,0,pi/4)
  f.cyl(0,35.57,0,.041,.051,1.76,pane)
  f.box(0,35.88,0,.94,.073,.09,pane)
}
// Hills & Saunders, c.1870, SSJE photograph in the parish archives:
// west rose, striped archivolts, twin porch gables and tiled baptistery.
// The later tower and side additions follow Earth L21 and OS 1899,
// Jericho Study Appendix 1, pp.3–4 (1876 and 1899).
function church(plot){
  const m=face(plot,-4.33,0)
  base(m,35.86,10.71,11.96,cream,'ashlar')
  roof(m,35.86,10.71,11.96,3.3)
  for(const y of [7.31,7.78,8.26,10.61,11.59])m.box(0,y,0,36.01,.095,10.93,band)
  for(const k of D){
    const a=placed(m,0,k*5.38,k===1?0:pi,0)
    for(const x of [-14.37,-9.17,-3.86,1.41,6.08,8.44,11.67,14.13]){
      opening(a,k*x,9.17,1.29,2.91)
      a.box(k*x,9.48,.201,.055,3.43,.076,sand)
      arch(a,k*x,10.63,.922,.924,.191,.154,band)
    }
    for(let j=0;j<18;j++){
      a.box(k*17.27,7.42+j*.24,.149,j%2?.71:1.22,.099,.223,band)
    }
    for(let j=-11;j<=11;j++){
      a.box(j*1.53,11.72,.157,.165,.29,.211,sand)
    }
    const aisle=placed(m,-5.36,k*7.51,0,0)
    base(aisle,25.11,4.37,4.11,cream,'ashlar')
    aisle.box(0,5.39,0,25.34,.149,5.37,'#63646a',0,0,k*.504)
    for(const j of D)aisle.gable(j*12.49,4.08,-k*2.19,.2,2.53,8.72,cream)
    const face=placed(aisle,0,k*2.19,k===1?0:pi,0)
    for(let j=-2;j<=2;j++)for(const t of D)opening(face,5.11*j+t*.57,2.19,.71,1.28)
    for(const y of [.59,1.4,3.22])face.box(0,y,.073,25.1,.142,.24,band)
    const porch=placed(aisle,-12.67,0,-pi/2,0)
    porch.box(0,1.46,.18,4.32,4.73,1.37,cream)
    porch.gable(0,3.8,.17,1.45,1.74,4.42,cream,pi/2)
    const front=placed(porch,0,.89,0,0)
    for(const j of D){
      porch.box(j*1.15,4.71,.23,3.01,.16,1.88,slate,0,-j*.662)
      front.box(j*1.34,1.04,.21,.32,3.06,.54,sand)
      for(let i=0;i<11;i++)front.box(j*1.34,.17+i*.22,.51,.46,.074,.13,band)
    }
    opening(front,0,1.19,2.08,2.55,'#743d39')
    arch(front,0,2.45,1.29,1.3,.29,.15,pale)
    arch(front,0,2.45,1.54,1.54,.27,.192,band)
    front.box(0,2.37,.31,2.19,.17,.25,sand)
    front.box(0,1.11,.29,.069,2.42,.14,oak)
    for(const j of D)for(const y of [.72,1.89])front.box(j*.71,y,.32,.61,.085,.082,iron)
  }
  const north=placed(m,13.45,-8.22,0,0)
  base(north,12.12,5.72,6.52,cream,'ashlar')
  roof(north,12.12,5.72,6.52,2.41)
  for(const k of D){
    const g=placed(north,k*6.06,0,k*pi/2,0)
    for(let j=-1;j<=1;j++)opening(g,j*1.36,3.42,.85,3.32)
  }
  const south=placed(m,12.34,8.23,0,0)
  base(south,10.22,5.82,10.68,cream,'ashlar')
  roof(south,10.22,5.82,10.68,.54,'#838789')
  for(const y of [5.71,7.06,8.41,9.74])south.box(0,y,0,10.44,.142,6.03,band)
  for(const [x,r,h] of [[17.86,5.21,11.28],[-17.93,3.01,6.22]]){
    m.cyl(x,h/2-.44,0,r,r,h+.88,cream,24)
    m.cyl(x,h+.85,0,.04,r+.31,1.82,x>0?'#88898a':'#745648',24)
    m.block(x,0,1.62*r,1.62*r)
    for(const y of [h*.37,h*.51,h*.88,h*.95])m.cyl(x,y,0,r+.081,r+.081,.132,band,24)
    for(let j=-2;j<=2;j++){
      const a=placed(m,x,0,(x>0?pi/2:-pi/2)+j*.521,0)
      opening(placed(a,0,r,0,0),0,h*.684,.55,h*.285)
    }
  }
  const west=placed(m,-17.94,0,-pi/2,0)
  for(const [r,z,c] of [[2.14,.13,band],[1.91,.26,pale],[1.62,.39,pane]])west.cyl(0,10.02,z,r,r,.17,c,28,0,pi/2)
  for(let j=0;j<4;j++)west.box(0,10.02,.5,3.18,.054,.072,sand,0,j*pi/4)
  arch(west,0,10.02,2.36,2.36,.164,.21,band)
  for(const k of D){
    west.box(k*4.73,6.28,.117,.84,11.51,.31,sand)
    for(let t=0;t<18;t++)west.box(k*4.69,6.51+t*.29,.28,t%2?.76:1.14,.112,.17,band)
  }
  west.box(0,15.53,.04,.076,1.22,.11,iron)
  west.box(0,15.69,.04,.671,.081,.11,iron)
  campanile(placed(m,11.78,14.32,0,0))
  const entry=placed(m,5.73,12.83,0,0)
  base(entry,5.84,6.22,4.14,cream,'ashlar')
  roof(entry,5.84,6.22,4.14,.58,'#797c78')
  opening(placed(entry,-2.93,0,-pi/2,0),0,1.38,2.26,2.82,'#803d40')
  const arcade=placed(entry,0,3.11,0,0)
  for(let i=-3;i<=3;i++)opening(arcade,i*.69,2.84,.359,.539)
  for(const y of [.65,1.61,2.31,3.63])arcade.box(0,y,.113,5.97,.144,.24,band)
}
function boundary(m,x,z,X,Z,h=1.35,c=band){
  const g=face(m,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x)),w=Math.hypot(X-x,Z-z)
  g.box(0,h/2-.35,0,w,h+.7,.29,c)
  g.box(0,h,0,w+.08,.142,.37,cream)
  g.block(0,0,w,.29)
}
// Use the street survey for the plan but a separate sill per range.
function range(s,m,x,z,yaw){
  const [a,b]=m.point(x,z),[A,B]=m.point(x+1,z)
  return face(s.level(a,b),a,b,yaw+Math.atan2(b-B,A-a))
}
// OS party lines, courts and rear wings. Cottage openings, paint and
// outbuildings are inferred. Surviving ridges stand 7–9 m above EA ground.
function terrace(f,w,n,c,d=7.6,h=5.48,yard=0){
  drawTerrace(f,w,n,c,d,h,yard)
}
function drawTerrace(f,w,n,c,d,h,yard){
  base(face(f,0,-d/2),w,d,h,c,'brick')
  pitch(f,0,h,-d/2,w,d,2.12,slate,c)
  f.box(0,h-.18,.025,w,.178,.27,trim)
  const step=w/n
  for(let i=0;i<n;i++){
    const x=step*(i+.5-n/2),k=i%2?1:-1
    door(f,x+k*step*.263,.93,2.15,['#284341',oak,'#463836','#3a4649'][i%4])
    f.box(x+k*step*.263,.03,.27,1.42,.236,.67,sand)
    sash(f,x-k*step*.168,1.54,1.26,1.51,2)
    sash(f,x-k*step*.127,4.05,1.12,1.37,2)
    f.box(x-k*step*.168,2.48,.099,1.67,.138,.37,c===band?trim:band)
    if(i%2===0)stack(f,x+(i===n-1?0:step*.5),h+1.99,-d/2,4,band)
    const back=face(f,x,-d,pi)
    sash(back,.42,4.11,1.09,1.31,2)
    if(!yard)continue
    const a=face(back,k*step*.195,1.38)
    base(a,step*.51,2.76,2.72,c,'brick')
    pitch(a,0,2.72,0,step*.51,2.76,.74,slate,c)
    sash(face(a,0,1.38),0,1.56,.98,1.13,2)
    boundary(back,-step/2,0,-step/2,yard)
  }
  if(yard)boundary(f,-w/2,-d-yard,w/2,-d-yard)
}
function churchyard(s,m){
  for(const [x,z,X,Z] of [
    [-25.6,-12.5,18.9,-12.5],[18.9,-12.5,18.9,17.5],
    [-25.6,-12.5,-25.6,-9.1],[-25.6,-5.8,-25.6,5.8],[-25.6,9.1,-25.6,17.5],
    [-25.6,17.5,-5.8,17.5],[-2.8,17.5,4.2,17.5],[10.8,17.5,18.9,17.5]
  ])boundary(m,x,z,X,Z,.78,sand)
  for(const [x,z] of [[-25.6,-9.1],[-25.6,-5.8],[-25.6,5.8],[-25.6,9.1],[-5.8,17.5],[-2.8,17.5]]){
    m.box(x,.54,z,.521,1.95,.521,cream)
    m.box(x,1.51,z,.66,.19,.66,sand)
  }
  for(const k of D)m.box(-24.55,-.104,k*7.5,2.65,.34,2.67,sand)
  m.box(-4.3,-.124,14.96,2.43,.36,5.84,sand)
  m.box(-2.83,-.098,12.86,2.89,.33,2.42,sand)
  // Dawson Place and the staggered west side of St Barnabas Street.
  terrace(range(s,m,3.83,-17.44,.012),28.61,6,'#b48360',7.63,5.26,5.1)
  terrace(range(s,m,-35.68,32.94,pi/2-.096),8.46,1,'#ad7456',9.28,6.59)
  terrace(range(s,m,-37.19,46.64,pi/2-.096),18.81,4,'#aa7253',8.05,5.31,4.31)
  terrace(range(s,m,-39.68,70.68,pi/2-.096),27.67,6,band,7.72,5.47)
}
// Jericho Study, Appendix 1, OS 1876 and 1899. School Court and
// Baptist Chapel histories, Jericho Online. Compare Earth L21 obliques
// with EA DSM. The infill behind the former schools is later.
function schools(s){
  const m=face(s,-402,-348,.67),red='#a05d46',buff='#b49673'
  const plot=(x,z,yaw=0)=>range(s,m,x,z,yaw)
  // Canal Street round into Cardigan Street, then Albert Street.
  terrace(plot(-57.4,-28.73,-pi/2),9.76,2,buff,8.66,5.34)
  terrace(plot(-57.4,-1.42,-pi/2),44.69,9,buff,8.66,5.34,7.98)
  terrace(plot(-44.54,-33.91,pi+.041),8.31,2,red,8.12,5.57)
  terrace(plot(7.65,-36.02,pi+.039),28.27,6,red,8.54,5.46,10.13)
  terrace(plot(29.11,-22.94,pi/2),27.11,6,buff,7.09,5.33)
  terrace(plot(29.11,5.14,pi/2),10.11,2,red,9.26,5.7)
  terrace(plot(8.43,-3.13,pi/2),26.22,6,'#9b694d',7.76,5.28,6.93)
  terrace(plot(-46.61,30.92,.018),21.49,5,red,7.89,5.51)
  terrace(plot(12.65,29.91,.023),32.49,7,buff,7.45,5.66,10.39)
  function hall(f,w,d,h,r,c=red){
    base(face(f,0,-d/2),w,d,h,c,'brick')
    pitch(face(f,0,-d/2,pi/2),0,h,0,d,w,r,slate,c)
    for(const k of D){
      f.beam(k*w/2,h,.154,0,h+r,.154,.21,trim)
      const a=face(f,k*w/2,-d/2,k*pi/2)
      const n=Math.round(d/3.35)
      for(let i=0;i<n;i++){
        const x=d*((i+.5)/n-.5)
        sash(a,x,h*.58,1.59,h*.54)
        a.box(x,h*.88,.12,2.04,.16,.43,trim)
      }
    }
  }
  function lights(f,y,h){
    for(let i=-1;i<=1;i++){
      const extra=i?0:.62
      opening(f,1.01*i,y+extra/2,.76,h+extra,pane,trim)
      f.box(1.01*i,y,.216,.826,.085,.109,trim)
    }
  }
  // G.E. Street, 1856. NHLE 1369374. Earth L21 321:17 and 0:90
  // show three narrow gables breaking a single long slate roof.
  // The yard openings and the tracery are approximate.
  const boys=plot(-19.78,30.53,.021)
  base(face(boys,0,-3.79),32.04,7.58,4.26,cream,'rubble')
  pitch(boys,0,4.26,-3.79,32.04,7.58,4.45,slate,cream)
  for(const t of D){
    const wall=t>0?boys:face(boys,0,-7.58,pi)
    wall.box(0,3.96,.124,32.05,.16,.32,trim)
    // The west return takes the last 2½ m of the courtyard elevation.
    const gables=t>0?[-12.91,.22,12.67]:[-12.27,-7.98,-3.88,.18,6.36,11.5]
    for(const x of gables){
      const a=face(wall,x,.11)
      a.box(0,4.61,-.58,3.24,1.71,1.53,cream)
      pitch(face(a,0,-1.36,pi/2),0,5.46,0,3.09,3.24,2.53,slate,cream)
      const tracery=face(a,0,.185)
      for(const j of D)tracery.beam(j*1.68,5.43,.085,0,8.1,.085,.165,trim)
      for(let i=-1;i<=1;i++){
        opening(tracery,i*.72,4.93,.53,1.55,pane,trim)
        tracery.cyl(i*.58,i?6.23:6.86,.072,.193,.193,.15,pane,9,0,pi/2)
      }
    }
    const bays=t>0?[-12.91,-8.68,-4.51,4.51,8.68,12.67]:[-12.27,-7.98,-3.88,3.46,7.44,11.5]
    for(const x of bays)lights(face(wall,x,0),1.86,1.45)
    opening(wall,0,1.12,2.12,2.3,oak,trim)
    for(const j of D)wall.beam(j*1.28,2.28,.27,0,3.84,.27,.211,sand)
    wall.box(0,1.46,.31,.062,3.01,.095,iron)
  }
  // Former school quadrangles with a gate in the Cardigan Street wall.
  for(const [x,z,a,w,d,h] of [
    [-36.39,22.93,0,6.14,19.29,4.84],[-33.86,-20.91,pi,11.58,15.07,5.31],
    [-27.98,-17.61,-pi/2,6.49,13.66,4.87],[-10.34,-35.09,pi,7.91,32.14,5.27]
  ]){
    const g=plot(x,z,a)
    hall(g,w,d,h,2.82)
    lights(g,3.32,2.43)
    stack(g,w*.33,h+1.62,-d*.59,2,red)
  }
  const fence=plot(0,0)
  for(const [a,b] of [[-40,-30],[-26.8,-14.19]])boundary(fence,a,-34.4,b,-34.4,1.72)
  for(const x of [-30,-26.8]){
    fence.box(x,.99,-34.4,.63,2.78,.63,red)
    fence.box(x,2.44,-34.4,.78,.17,.78,trim)
  }
  boundary(fence,-6.4,-4,-6.4,21.8,1.78)
  // Albert Street chapel (1881), western gable and adjacent return.
  // The side range and the arrangement of the doors are conjectural.
  const chapel=plot(39.58,-13.24,-pi/2)
  hall(chapel,6.52,14.67,5.64,2.97)
  for(const k of D){
    opening(chapel,k*1.37,3.39,1.13,3.21,pane,trim)
    chapel.box(k*1.37,3.49,.24,.098,3.51,.117,pale)
    chapel.box(k*2.94,2.69,.119,.58,5.91,.62,red)
  }
  for(const [r,z,c] of [[.84,.146,cream],[.63,.26,pane]])chapel.cyl(0,6.44,z,r,r,.173,c,19,0,pi/2)
  door(chapel,0,1.19,2.22)
  const side=plot(39.58,-18.87,-pi/2)
  hall(side,4.72,10.44,3.93,1.81)
  opening(side,0,1.29,1.64,2.66,oak,trim)
}
function works(s){
  function plot(x,z,a=0){return placed(s.level(x,z),x,z,a,0)}
  function shop(x,z,w,d,h,r,a=0,office=false){
    shed(plot(x,z,a),w,d,h,r,office)
  }
  function shed(f,w,d,h,r,office=false){
    base(f,w,d,h,office?'#a75f47':'#935a46','brick')
    roof(f,w,d,h,r,office?slate:'#594c45',band)
    for(const k of D){
      const wall=placed(f,0,k*d/2,k===1?0:pi,0)
      const n=Math.max(2,Math.round(w/4))
      for(let i=0;i<n;i++){
        const u=w*((i+.5)/n-.5)
        if(i===0){
          wall.box(u,1.56,.12,2.68,3.24,.3,'#494238')
          for(const t of D)wall.beam(u+t*1.23,.18,.303,u,3.01,.303,.119,'#706354')
        }else opening(wall,u,office?2.01:h*.55,1.71,office?1.67:2.25,pane,band)
        if(office)opening(wall,u,5.23,1.53,1.73,pane,band)
      }
      const end=placed(f,k*w/2,0,k*pi/2,0)
      opening(end,0,h-.7,Math.min(d*.57,3.5),1.79,pane,band)
      for(let i=-1;i<=1;i++)end.box(i*.46,h-.36,.185,.067,2.24,.086,sand)
      if(!office&&w>16){
        f.box(0,h+r+.22,0,w*.76,.86,1.27,pane)
        f.box(0,h+r+.71,0,w*.79,.18,1.71,slate)
      }
    }
  }
  // Iron and brass shops between canal and St Sepulchre's cemetery.
  shop(-551.74,-748.92,44.93,10.18,7.12,2.56,-.024,true)
  shop(-518.87,-744.81,20.97,5.96,5.44,1.92,-.024)
  shop(-526.99,-759.31,10.88,11.7,6.88,2.85,-.2,true)
  // The three parallel shops address the quay. The form of the
  // timber sliding doors and the lower lights is conjectural.
  const sheds=plot(-554.91,-726.14,.014)
  for(let i=0;i<3;i++){
    const shopfront=face(sheds,0,(i-1)*8.34)
    shed(shopfront,36.43,8.32,7.55,2.43)
    // OS Jericho, Eagle Ironworks. Continue the plinth down the
    // falling east end of the quay without tilting the roof trusses.
    shopfront.box(0,-2,0,36.42,2,8.31,'#744737')
    const a=face(shopfront,-18.215,0,-pi/2)
    a.box(0,1.23,.088,3.88,5.88,.21,'#201f1e')
    a.box(0,4.34,.31,7.52,.19,.28,iron)
    for(const k of D){
      const x=k*(i===1?1.29:.942)
      a.box(x,1.18,.224,1.82,5.73,.23,'#534035')
      for(let j=-2;j<=2;j++)a.box(x+j*.36,1.21,.363,.047,5.67,.054,'#43362e')
      for(const y of [.34,2.01,3.81])a.box(x,y,.39,1.85,.142,.137,oak)
      for(const t of D){
        a.box(x+t*.63,4.04,.434,.093,.71,.081,iron)
        a.beam(x-.84,2.01,.402,x+.84,2.01+t*1.72,.402,.14,oak)
      }
      opening(a,k*2.97,2.43,1.23,1.87,pane,band)
      for(const j of D)a.box(k*2.97+j*.188,2.54,.212,.056,2.19,.071,iron)
      for(const j of [-1,0,1])a.box(k*2.97,2.56+j*.49,.211,1.22,.056,.077,iron)
    }
  }
  shop(-539.44,-712.21,28.78,10.34,6.89,2.46,.502)
  shop(-523.24,-722.3,18.91,7.43,5.32,1.84,.49)
  shop(-488.09,-742.42,42.43,10.57,7.73,3.04,.545)
  shop(-481.19,-756.96,19.55,8.54,6.11,2.55,.703)
  shop(-552.22,-697.09,11.16,5.14,4.63,1.44,.51)
  shop(-558.32,-677.93,14.42,5.28,4.49,1.68,-1.462)
  shop(-565.51,-680.26,7.76,8.65,4.64,2.39,-.076)
  for(const [x,z,h] of [[-530,-735,24.42],[-504,-750,18.49]]){
    const a=plot(x,z)
    base(a,3.39,3.39,4.13,'#7d503c','brick')
    a.cyl(0,h/2,0,.88,1.51,h,'#894e39',12)
    for(const y of [h-.83,h-.33,h])a.cyl(0,y,0,1.07,1.07,.25,'#5c4034',12)
  }
  const board=face(sheds,-18.215,0,-pi/2)
  board.sign('W. LUCY  &  CO.    •    EAGLE  FOUNDRY',0,5.19,.52,15.46,1.08,'#362e24','#eadbb5')
}
export function barnabas(s){
  districtPlan(s,'west/barnabas',drawDistrict)
}

export function drawDistrict(s){
  const plot=face(s.level(-505,-340),-505.38,-339.73,.714)
  church(plot)
  churchyard(s,plot)
  schools(s)
  works(s)
}
