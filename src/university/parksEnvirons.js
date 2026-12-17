import {tree} from '../landscape/trees.js'
import {masonry} from '../districts/west/castle.js'
import {lamp} from '../districts/central/pavement.js'
import {run,face,wall,shell,pitch,door,opening,sash,stack,pediment,slate,stone,cream,trim,iron,brick,oak,sides,pi} from '../districts/central/highSouthStone.js'

// 1914. OS 25-inch north plate and 1876 town plan index XXXIII.15.7/12.
// Keble Terrace, Jackson's Oxford Journal 16 Oct 1869 6d and 14 Oct
// 1871 6c, Oxford City conservation boundary review fig.33 (1898).
// Earth 342:20 and plan at 249,-535, EA 1 m surface minus terrain
// 17–19 m. Rear service rooms and the garden divisions are inferred.
const buff='#c8af82',red='#985840',roof='#734e40',green='#30492e'

function crossGable(f,x,y,w,r,d,c){
  const g=face(f,x,.35)
  pitch(face(g,0,-d/2,pi/2),0,y,0,d,w,r,slate,c)
  for(const k of sides)g.beam(k*(w/2+.09),y,.12,0,y+r+.15,.12,.17,cream)
  return g
}

function bay(f,x,w,c){
  const a=face(f,x,1.21)
  a.box(0,1.43,-.58,w,4.06,1.29,c)
  a.block(0,-.58,w,1.29)
  opening(a,0,2.02,w-.41,2.09,3)
  for(const k of sides)opening(face(a,k*w/2,-.58,k*pi/2),0,2.02,.77,2.09,1)
  for(const y of [.71,3.41])a.box(0,y,-.51,w+.31,.19,1.63,trim)
  a.box(0,3.58,-.54,w+.34,.13,1.59,slate)
}

// Oxford City, Central Conservation Area Boundary Review (Jan 2019),
// §2.2.2. Yellow brick, stone dressings, pointed doors and cast-iron
// first-floor balconies. The ironwork pattern and fanlights are inferred.
function entrance(f,x,c){
  const p=face(f,x,0)
  door(p,0,1.19,2.51,c)
  p.box(0,2.89,.12,1.27,.47,.18,'#37454a')
  p.gable(0,3.12,.12,.18,.49,1.27,'#37454a',pi/2)
  p.box(0,3.12,.22,.058,.93,.051,trim)
  for(const k of sides){
    p.box(k*.738,1.19,.15,.21,3.24,.36,cream)
    p.box(k*.738,2.69,.17,.34,.19,.44,stone)
    p.beam(k*.738,2.7,.17,k*.56,3.24,.17,.211,cream)
    p.beam(k*.56,3.24,.17,0,3.68,.17,.211,cream)
    p.beam(k*.49,2.74,.22,0,3.24,.22,.054,trim)
  }
  for(let j=0;j<3;j++)p.box(0,-.02+j*.12,.54-j*.16,1.81-j*.1,.27,1.12-j*.32,stone)
}

function balcony(f,x){
  const p=face(f,x,1.43)
  for(const y of [3.72,4.49]){
    p.box(0,y,0,3.52,.059,.068,iron)
    for(const k of sides)p.box(k*1.73,y,-.708,.066,.059,1.44,iron)
  }
  for(const k of sides)for(let j=1;j<=5;j++)p.box(k*1.73,4.1,-j*.253,.041,.81,.041,iron)
  for(let i=-6;i<=6;i++){
    const u=i*.288
    p.box(u,4.1,0,.042,.81,.042,iron)
    if(i<6)for(const k of sides)p.beam(u,4.11+k*.29,0,u+.288,4.11-k*.29,0,.025,iron)
  }
}

function terrace(s){
  // The stepped outline on the OS is the line of projecting bays.
  const f=run(226.16,-515.25,294.51,-537.75)
  const w=f.w/11,d=11.38
  masonry(f,0,6.52,-d/2,f.w,15.88,d,buff,0,'brick')
  f.block(0,-d/2,f.w,d)
  pitch(f,0,14.46,-d/2,f.w,d,3.18,slate,buff)
  const back=face(f,0,-d,pi)
  for(const y of [3.97,7.57,11.11,14.39])f.box(0,y,.053,f.w,.22,.37,trim)
  for(let i=0;i<11;i++){
    const x=(i-5)*w,k=i%2?1:-1
    const gabled=[2,3,6,7,10].includes(i)
    const g=gabled?crossGable(f,x,14.43,w-.09,3.7,6.37,buff):f
    entrance(f,x+1.84*k,i%3===1?green:oak)
    bay(f,x-1.19*k,3.36,buff)
    balcony(f,x-1.19*k)
    for(const j of sides){
      const u=x+j*1.58
      for(const y of [5.84,9.48,12.73]){
        sash(f,u,y,1.25,y<11?2.02:1.71,2)
        f.box(u,y+(y<11?1.16:1),.13,1.66,.17,.37,trim)
      }
      for(const y of [2,5.84,9.48,12.73])sash(back,-u,y,1.05,1.58,2)
      if(gabled)sash(g,j*.62,15.39,.86,1.32,2)
    }
    stack(f,x-w/2+.55,17.73,-5.71,4,brick)
    const rear=face(back,-x+1.44*k,i===7?17.12:2.34)
    rear.w=2.96
    shell(rear,i===7?17.2:2.43,6.66,1.33,brick)
    door(rear,0)
    sash(rear,0,5.09,1.12,1.55)
    const a=x-w/2
    if(i%2===0)f.box(a+.09,7.16,.258,.108,14.53,.109,iron)
    wall(...f.point(a,0),...f.point(a,5.35),.49,buff)
    wall(...f.point(a,-d),...f.point(a,-42),1.46,brick)
    for(const j of [0,1]){
      const z=-20-j*14+3*Math.cos(i)
      tree(s,...f.point(x,z),5.86+2.1*Math.sin(i*1.3+j))
    }
    const gate=face(f,x+1.84*k,5.35)
    for(const j of sides){
      const width=w/2-j*k*1.84-.83,u=j*(.83+width/2)
      gate.box(u,.04,0,width,.97,.35,stone)
      gate.box(u,.51,0,width,.12,.426,trim)
      gate.block(u,0,width,.35,false)
      gate.box(j*.83,.54,0,.31,1.78,.39,buff)
      gate.box(j*.83,1.44,0,.41,.139,.48,cream)
      for(const y of [.72,1.26])gate.box(u,y,0,width,.066,.064,iron)
      const bars=Math.ceil(width/.222)
      for(let b=0;b<bars;b++)gate.box(j*(.83+width*(b+.5)/bars),.99,0,.039,.93,.039,iron)
    }
    for(let j=0;j<5;j++)gate.box(0,-.093,-.43-j*.86,1.38,.32,.849,j%2?stone:'#b7a68a')
    if(i%3===0)tree(s,...f.point(x-1.41*k,3.6),6.42+i*.31)
  }
  wall(...f.point(f.w/2,0),...f.point(f.w/2,5.35),.49,buff)
  wall(...f.point(f.w/2,-d),...f.point(f.w/2,-42),1.46,brick)
  wall(...f.point(-f.w/2,-42),...f.point(f.w/2,-42),1.64,brick)
  const end=face(f,f.w/2,-d/2,pi/2)
  bay(end,0,5.29,buff)
  for(const y of [5.89,9.41,12.81])for(const u of [-3.6,0,3.6])sash(end,u,y,1.44,1.84,2)
  for(const [x,z,h] of [[303,-542,9],[309,-539,11],[313,-545,8],[300,-551,13],[304,-556,8],[293,-563,12],[221,-527,7],[218,-538,9]])tree(s,x,z,h)
}

// Oxford City Council, 25 April 2007, item 5, officer assessment §3.
// The detached houses along Keble's edge preceded the Hayward and
// de Breyne ranges. Their footprints follow the north OS sheet. Gables,
// joinery and brick colours interpret the surviving western pair and
// Museum Villas. Earth 63:30, EA ridge across 304,-347 is 13–14 m.
function blackhall(s){
  for(const [x,z,X,Z,d,h,c] of [
    [298.4,-393.2,303.9,-386.3,11.43,9.35,red],
    [308.3,-380.9,314.9,-373.1,10.68,9.84,buff],
    [319.2,-367.6,324.4,-358.8,11.04,9.35,red],
    [325.9,-356.7,329.7,-350.5,9.83,7.09,brick],
    [309.2,-342.1,302.7,-354.4,10.68,9.86,buff]
  ]){
    const f=run(x,z,X,Z),w=f.w,r=h>8?3.47:2.68
    const b=shell(f,d,h,r,c)
    const paired=w>12
    for(const k of sides){
      const u=k*w*.26
      stack(f,k*(w/2-1.04),h+r,-d/2,3,brick)
      if(paired||k<0){
        const g=crossGable(f,u,h-.03,w*.47,r+.18,d*.59,c)
        sash(g,0,h+.94,1.01,1.37,2)
        bay(f,u+(paired?.86*k:0),Math.min(3.06,w*.39),c)
      }
      if(paired||k>0){
        const a=paired?1.18*k:u
        door(f,a,1.12,2.51,k>0?green:oak)
        f.box(a,2.89,.42,1.94,.19,1.06,cream)
        for(const j of sides)f.beam(a+j*.68,2.23,.15,a+j*.68,2.86,.84,.116,stone)
      }
      const end=face(f,k*w/2,-d/2,k*pi/2)
      for(let y=1.86;y<h;y+=3.07){
        if(y>2)sash(f,u,y,1.49,1.78,2)
        sash(b,-u,y,1.28,1.64,2)
        for(const i of sides)sash(end,i*d*.23,y,1.12,1.63,2)
      }
    }
    f.box(0,3.47,.11,w,.16,.34,trim)
  }
  for(const [x,z,X,Z] of [
    [296,-397,317,-411],[304,-384,325,-400],[315,-371,331,-383],
    [322,-357,336,-366],[329,-346,339,-352],[303,-357,251,-330],
    [311,-341,280,-325],[232,-446,239,-434],[239,-434,265,-412],
    [265,-412,287,-392],[287,-392,304,-368]
  ])wall(x,z,X,Z,1.74,stone)
  // L-shaped yard range behind Black Hall and the narrow service
  // range at Keble's kitchen gate. The OS gives plans only.
  for(const [x,z,X,Z,d,h] of [
    [260.4,-332.7,271.3,-337.1,5.45,4.32],
    [270.9,-337.1,274.6,-328.2,4.22,4.91],
    [270.7,-415.9,277.6,-410.3,8.56,5.46],
    [272.1,-407.5,279.7,-401.6,2.8,3.14],
    [288.4,-401.9,318.3,-415.8,2.97,3.19]
  ]){
    const f=run(x,z,X,Z)
    shell(f,d,h,Math.min(2.15,d*.41),brick)
    door(f,0,1.88,2.56)
    for(const k of sides){
      const n=Math.max(1,Math.round(f.w/8))
      for(let j=0;j<n;j++)sash(f,k*(j+.66)*f.w/(2*n),1.68,1.16,1.46,2)
    }
  }
  // 1892 brick piers along the college enclosure, JOJ 15 Oct 1892 6b.
  for(const [x,z,X,Z] of [[219.36,-486.46,231.8,-441.1],[231.8,-441.1,266.94,-416.64],[266.94,-416.64,290.7,-430.98]]){
    const f=run(x,z,X,Z)
    const n=Math.ceil(f.w/4.4)
    for(let i=0;i<n;i++){
      const a=f.w*(i/n-.5)
      f.box(a,.98,0,.67,3.56,.67,brick)
      f.box(a,2.79,0,.82,.21,.82,stone)
    }
  }
  for(const [x,z,h] of [
    [244,-475,12],[250,-461,9],[245,-449,8],[264,-433,10],[267,-422,9],
    [242,-418,10],[253,-409,12],[262,-401,7],[274,-395,10],[278,-386,11],
    [285,-377,7],[290,-374,10],[300,-364,8],[288,-352,7],[278,-348,9],
    [313,-361,6],[314,-339,8],[323,-391,6],[330,-377,8],[336,-362,6],
    [343,-350,7],[353,-358,6],[367,-363,10],[380,-365,7],[390,-357,10],
    [283,-322,8],[272,-327,9],[269,-345,8],[240,-348,12],[255,-346,8]
  ])tree(s,x,z,h)
}

// NHLE 1369433, Harrison's 1906–14 Schools of Rural Economy and
// Forestry. Four bays, broken segmental doorway and mullioned lights.
// Surviving facade at 415,-302 (Earth 0:90 and 290:22, EA ridge c.10 m).
// Low return wings around the former rear court extrapolated from OS.
function school(){
  const f=run(432.8,-285.4,423.2,-312.6)
  const back=shell(f,7.63,7.29,2.78,'#d5c39f',roof)
  for(const y of [3.72,6.94,7.71])f.box(0,y,.09,f.w+.12,.23,.51,cream)
  f.box(0,7.37,0,f.w,.58,.36,stone)
  for(const i of [-1.5,-.5,.5,1.5]){
    const x=i*6.97
    for(const a of [f,back]){
      opening(a,x,2.04,3.11,2.31,3)
      opening(a,x,5.47,3.54,2.19,4)
    }
    f.box(x,3.4,.19,3.56,.14,.36,trim)
  }
  pediment(f,0,7.8,7.94,1.59,stone)
  door(f,0,1.78,2.85,oak)
  for(const k of sides){
    f.box(k*1.11,1.44,.22,.33,3.1,.39,stone)
    for(let j=0;j<7;j++){
      const x=i=>k*1.36*Math.cos(i*.166),y=i=>3.05+.91*Math.sin(i*.166)
      f.beam(x(j),y(j),.34,x(j+1),y(j+1),.34,.24,trim)
    }
    const wing=face(f,k*9.57,-7.57,pi)
    const side=face(wing,-k*3.04,7.83,-k*pi/2)
    side.w=15.68
    const inner=shell(side,6.11,4.21,2.29,buff,roof)
    for(const u of [-5.61,-1.87,1.87,5.61]){
      opening(inner,u,2.22,2.17,2.37,3)
      opening(side,u,2.22,2.17,2.37,3)
    }
  }
  const link=face(f,0,-23.12,pi)
  link.w=24.59
  shell(link,4.63,4.12,1.97,stone,roof)
  for(const x of [-10,-6,-2,2,6,10])sash(link,x,2.09,1.92,2.11)
}

// Oxford Heritage Walks 3 pp.15–16, Tyack, Oxoniensia 62 (1997)
// p.288. The Warden's garden continued to the road in 1914. Retain
// the double belt of trees, greenhouses and Victorian wall box instead
// of the much later Rhodes House. Walks and planting density inferred.
function garden(s){
  wall(442.3,-308.3,458.9,-314.3,2.47)
  wall(462.3,-315.5,485,-322,2.47)
  const edge=wall(463,-245,442.3,-308.3,2.47)
  const box=face(edge,edge.w/2-3.52,.27)
  box.box(0,1.33,0,.63,.98,.14,'#9e2920')
  box.box(0,1.56,.08,.46,.07,.09,iron)
  box.box(0,1.66,.11,.57,.057,.21,'#86241b')
  box.box(0,1.25,.08,.32,.29,.043,cream)
  box.sign('V R',0,.98,.092,.42,.14,'#9e2920','#dfbf71')
  for(const [x,z] of [[458.9,-314.3],[462.3,-315.5]]){
    const a=run(x-.35,z,x+.35,z)
    a.box(0,1.18,0,.71,3.46,.71,stone)
    a.box(0,2.96,0,.92,.25,.92,cream)
    a.block(0,0,.71,.71)
  }
  for(const [x,z,X,Z] of [[460.6,-314.9,469,-291],[469,-291,486,-298],[486,-298,509,-262],[469,-291,478,-265],[478,-265,509,-262]]){
    s.box((x+X)/2,.048,(z+Z)/2,Math.hypot(X-x,Z-z)+.17,.104,1.61,'#bcab8e',Math.atan2(z-Z,X-x))
  }
  for(const [x,z,h] of [
    [449,-304,8],[454,-295,11],[458,-285,12],[464,-274,9],[469,-266,11],
    [471,-306,8],[477,-302,7],[486,-287,10],[475,-279,7],[480,-273,8],
    [455,-268,11],[470,-223,10],[486,-186,11],[497,-161,12],[505,-141,9]
  ])tree(s,x,z,h)
  for(let i=0;i<5;i++)for(const j of [0,1])
    tree(s,475+i*5.61+j*1.72,-259-i*2.13+j*5.3,8+i%3+1.7*j,6,true)
  for(let j=0;j<2;j++){
    const f=run(490+j*1.65,-235+j*4.66,502+j*1.65,-239+j*4.66)
    shell(f,2.89,1.48,.87,'#849598','#94a1a1')
    for(let i=-6;i<=6;i++){
      const x=i*.975
      f.box(x,.73,.03,.066,1.48,.071,cream)
      f.beam(x,1.49,.05,x,2.41,-1.44,.075,cream)
      f.beam(x,2.41,-1.44,x,1.49,-2.93,.075,cream)
    }
  }
}

function streetFurniture(){
  // OS north plate, L.B. at the north kerb of Keble Road. The cylindrical
  // pattern follows Oxford History, Victorian post boxes (1889–1901).
  // The maker, exact fittings and lamp positions are uncertain.
  const p=run(323.4,-543.4,324.3,-543.7),paint='#a32f23'
  p.cyl(0,.14,0,.259,.281,.65,iron,16)
  p.cyl(0,.87,0,.253,.253,.88,paint,16)
  p.cyl(0,1.32,0,.295,.304,.079,paint,16)
  p.cyl(0,1.391,0,.093,.291,.089,paint,16)
  p.box(0,1.17,.253,.29,.071,.043,iron)
  p.box(0,1.229,.255,.326,.055,.104,paint)
  p.box(0,.93,.255,.158,.207,.026,cream)
  p.obstacle(0,0,.56,.56)
  for(const at of [[198,-498.8],[239,-503.3],[277,-524.2],[308,-524.7],
    [229,-480],[232,-438],[272,-410.3],[304,-373],[334,-340]])lamp(at)
}

export function parksEnvirons(s){
  streetFurniture()
  terrace(s)
  blackhall(s)
  school()
  garden(s)
}
