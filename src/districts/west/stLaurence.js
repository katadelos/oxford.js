import {districtPlan} from '../../architecture/districtPlan.js'
import {placed} from '../../core/placement.js'
import {tree,standard} from '../../landscape/trees.js'
import {face,arch,pi,sides,oak,iron} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'

// OS South Hinksey 25-inch. NHLE 1048297, Church of St Lawrence
// (St Laurence in parish usage). Earth plan and four obliques centred
// at -32 2533, EA 1 m DSM minus DTM: 11.6 m tower, 7.5 m nave.
// Register the whole church to the OS tower, about 4 m SW of the EA
// coordinates, to preserve the narrow verge between chancel and lane.
// Geograph 1411994, 1546414, 5621194 and 7648822 via Wikimedia Commons:
// plain parapet, paired belfry openings, chancel and north porch path.
const wall='#c0b399',dress='#d1c2a4',ashlar='#b2a386',roof='#847c6b',glass='#42494b',dark='#34322d',timber='#ded6bc'
const towerX=-40.3,towerZ=2537.6,bearing=Math.atan(.515)
function shell(f,w,d,h,c=wall,style='rubble'){
  masonry(f,0,h/2-.722,0,w,h+1.444,d,c,0,style)
  f.block(0,0,w,d)
}

// Broad courses of stone slates diminishing in width towards the ridge.
function roofRange(f,w,d,h,r,c){
  const slope=Math.atan2(r,d/2),depth=Math.hypot(d/2,r)
  for(const k of sides){
    f.box(0,h+r/2,k*d/4,w+.24,.144,depth+.267,roof,0,0,k*slope)
    f.gable(k*(w/2-.118),h,0,.241,r,d,c)
    for(let i=1;i<16;i++){
      const u=(i/16)**1.233
      f.box(0,h+r*(1-u)+.052,k*(u*d/2+.06),w,.046,.069,'#736c60',0,0,k*slope)
    }
    for(const j of sides)f.beam(j*w/2,h-.117,k*(d/2+.159),j*w/2,h+r+.171,0,.206,dress)
    f.box(0,h-.16,k*(d/2+.103),w+.169,.11,.147,iron)
  }
  f.box(0,h+r+.085,0,w+.312,.142,.231,dress)
}

function roundHead(f,x,y,w,h,col,z){
  f.cyl(x,y+h,z,w/2,w/2,.083,col,20,0,pi/2)
  f.box(x,y+h/2,z,w,h,.091,col)
}
function chancelWindow(f,w=1.11){
  const base=1.427,h=2.181,y=base+h
  roundHead(f,0,base-.181,w+.466,h+.181,dress,.049)
  roundHead(f,0,base,w,h,glass,.109)
  for(const k of sides){
    f.box(k*(w/2+.109),(base+y)/2,.176,.201,h,.162,dress)
    f.box(k*(w/2+.104),y,.178,.362,.172,.255,dress)
    f.box(k*w*.173,base+h*.613,.179,.035,h*1.191,.034,iron)
  }
  f.box(0,base-.095,.128,w+.623,.183,.37,ashlar)
  arch(f,0,y,w/2+.098,w/2+.093,.166,.175,dress)
  f.box(0,y+w/2+.098,.217,.271,.394,.212,dress)
  for(let j=1;j<=5;j++)f.box(0,base+h*j/5,.183,w,.03,.036,iron)
}

function lancet(f,x,y,w,h){
  const top=y+h,r=w*.691
  f.box(x,y+h/2-.045,.052,w+.325,h+.134,.176,dress)
  f.gable(x,top,.052,.174,r+.249,w+.325,dress,pi/2)
  f.box(x,y+h/2,.141,w,h,.041,glass)
  f.gable(x,top,.141,.041,r,w,glass,pi/2)
  for(const k of sides)f.beam(x+k*(w/2+.066),top,.199,x,top+r+.127,.199,.135,dress)
  f.box(x,y-.068,.175,w+.416,.14,.251,dress)
  for(let j=1;j<4;j++)f.box(x,y+h*j/4,.173,w,.028,.029,iron)
  f.box(x,y+(h+r)/2,.174,.03,h+r,.03,iron)
}

function bellOpening(f){
  f.box(0,9.508,.062,1.608,2.01,.159,dress)
  f.box(0,9.484,.15,1.357,1.744,.035,'#716855')
  for(const k of sides){
    const x=k*.333
    roundHead(f,x,8.67,.483,1.134,dark,.182)
    arch(f,x,9.804,.284,.29,.228,.089,dress)
    for(let i=0;i<7;i++)f.box(x,8.75+i*.161,.25,.48,.062,.103,'#786b56',0,0,.43)
    f.box(k*.763,9.496,.195,.125,1.889,.236,dress)
  }
  f.box(0,9.492,.215,.147,1.813,.259,dress)
  f.box(0,10.408,.187,1.937,.158,.343,dress)
  f.box(0,8.571,.178,1.754,.128,.341,dress)
}
function tower(f){
  shell(f,5.154,5.29,11.001,ashlar,'ashlar')
  for(const [y,w,h] of [[.27,5.491,.773],[.731,5.379,.142],[8.002,5.386,.155],[11.081,5.518,.185]])
    f.box(0,y,0,w,h,w+.136,dress)
  f.box(0,11.183,0,4.883,.119,5.012,'#797971')
  for(const g of [face(f,-2.577,0,-pi/2),face(f,2.577,0,pi/2),face(f,0,2.645),face(f,0,-2.645,pi)]){
    bellOpening(g)
    g.box(0,11.494,-.124,5.282,.641,.288,ashlar)
    g.box(0,11.858,-.133,5.458,.123,.437,dress)
    for(const k of sides){
      for(let i=0;i<3;i++)g.box(k*2.279,11.286+i*.205,.036,.519,.195,.111,dress)
      g.box(k*1.102,11.193,.006,.043,.224,.209,iron)
    }
  }
  for(const g of [face(f,0,2.645),face(f,0,-2.645,pi)]){
    g.box(0,6.026,.051,.498,1.169,.164,dress)
    g.box(0,6.039,.161,.164,.927,.054,dark)
  }
  // West door in a shallow four-centred opening. The stair on the
  // north is contained below the bell chamber.
  const west=face(f,-2.577,0,-pi/2)
  west.box(0,5.186,.027,1.72,2.217,.119,ashlar)
  west.box(0,4.056,.191,1.831,.179,.457,dress)
  west.box(0,5.112,.224,.108,1.964,.152,dress)
  west.box(0,6.342,.178,1.958,.134,.348,dress)
  for(const k of sides){
    lancet(west,k*.353,4.192,.543,1.563)
    for(const j of sides)west.ball(k*.353+j*.235,5.69,.182,.093,.113,.05,dress)
    west.box(k*.806,1.02,.121,.244,2.348,.314,dress)
    west.box(k*.826,5.166,.165,.131,2.257,.286,dress)
    west.beam(k*.81,2.091,.138,k*.574,2.438,.138,.232,dress)
    west.beam(k*.574,2.438,.138,0,2.702,.138,.216,dress)
  }
  for(const y of [.766,1.735]){
    west.box(-.296,y,.238,.796,.057,.041,iron)
    west.box(-.649,y,.237,.064,.263,.054,iron)
  }
  west.cyl(.432,1.298,.238,.094,.094,.054,iron,10,0,pi/2)
  west.cyl(.432,1.298,.27,.063,.063,.026,oak,10,0,pi/2)
  west.box(0,1.021,.124,1.441,2.284,.147,oak)
  west.gable(0,2.141,.124,.148,.499,1.426,oak,pi/2)
  for(let i=-3;i<=3;i++){
    west.box(i*.194,1.102,.207,.014,2.097,.037,dark)
    for(const y of [.454,1.088,1.684])west.ball(i*.194+.057,y,.233,.033,.035,.019,iron)
  }
  const stair=face(f,1.25,-2.725)
  shell(stair,1.72,1.235,7.637,ashlar,'ashlar')
  stair.box(0,7.677,0,1.828,.194,1.521,roof,0,0,-.296)
  for(const y of [2.731,5.311])stair.box(0,y,-.628,.113,.642,.062,dark)
}

function porch(f){
  // Timber and leaded glass in front of the older round-headed door.
  roundHead(f,0,-.307,1.675,1.966,dress,.101)
  roundHead(f,0,-.307,1.331,1.966,oak,.165)
  arch(f,0,1.659,.75,.737,.267,.15,dress)
  for(const k of sides){
    const g=face(f,k*1.614,1.162,k*pi/2)
    masonry(g,0,.077,0,2.366,1.334,.28,wall)
    g.box(0,1.497,0,2.291,1.487,.115,'#676d62')
    for(const y of [.8,1.459,2.23])g.box(0,y,0,2.387,.124,.192,timber)
    for(let j=-2;j<=2;j++)g.box(j*.55,1.502,0,.125,1.54,.198,timber)
    for(let j=-2;j<2;j++)arch(g,j*.55+.275,1.963,.218,.233,.092,.068,timber)
    f.box(k*.912,3.058,1.199,2.656,.154,2.948,roof,0,-k*.798)
    f.beam(k*1.831,2.103,2.648,0,4.073,2.648,.167,timber)
    f.beam(k*.788,2.24,2.377,0,3.191,2.377,.145,timber)
    f.box(k*1.177,.962,2.34,.926,2.457,.134,glass)
    for(const x of [.745,1.201,1.645])f.box(k*x,1.072,2.424,.116,2.536,.138,timber)
    f.box(k*1.206,.384,2.413,.882,.819,.133,timber)
    f.box(k*.358,.921,2.391,.707,1.93,.087,timber)
    lancet(face(f,0,2.396),k*.348,.941,.324,.869)
  }
  f.box(0,2.304,2.423,3.499,.149,.164,timber)
  for(const k of sides)f.beam(0,3.933,2.439,k*.993,2.298,2.439,.085,timber)
  f.gable(0,2.296,2.303,.146,1.64,3.338,glass,pi/2)
  for(const j of [-1,0,1])f.box(j*.701,j?2.78:3.1,2.419,.102,j?.987:1.67,.116,timber)
  f.box(0,3.966,1.226,.135,.169,3.021,ashlar)
  f.box(0,.074,2.626,1.743,.194,.606,ashlar)
  f.block(0,1.254,3.35,2.487)
}

function church(f){
  tower(f)
  const nave=face(f,9.713,0),chancel=face(f,19.596,0)
  shell(nave,14.301,6.531,4.165)
  roofRange(nave,14.301,6.531,4.165,3.444,wall)
  shell(chancel,5.503,5.61,4.197,'#b4a68c','ashlar')
  roofRange(chancel,5.503,5.61,4.197,2.915,'#b4a68c')
  chancelWindow(face(chancel,2.751,0,pi/2),1.373)
  for(const k of sides)chancelWindow(face(chancel,0,k*2.805,k>0?0:pi))
  const south=face(nave,0,3.266)
  lancet(south,-4.753,1.61,.465,1.759)
  lancet(south,-3.11,1.649,.473,1.712)
  lancet(south,2.933,1.576,.559,1.727)
  south.box(-2.716,1.928,.051,.383,.464,.149,dress)
  for(let j=1;j<6;j++){
    const a=j*pi/6
    south.beam(-2.716,2.012,.145,-2.716+.15*Math.cos(a),2.012-.192*Math.sin(a),.145,.014,dark)
  }
  const north=face(nave,0,-3.266,pi)
  for(const k of sides)lancet(north,-3.614+k*.298,1.498,.442,1.613)
  north.box(-3.614,3.644,.131,1.721,.189,.321,dress)
  porch(face(north,1.098,0))
}

function edge(s,x,z,X,Z){
  const p=face(s,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x))
  p.w=Math.hypot(X-x,Z-z)
  return p
}
function boundary(s,h,...points){
  for(let i=1;i<points.length;i++){
    const g=edge(s,...points[i-1],...points[i])
    masonry(g,0,h/2-.56,0,g.w+.09,h+1.12,.426,'#a49a81')
    g.box(0,h,0,g.w+.115,.105,.472,'#b4a58b')
    g.obstacle(0,0,g.w,.426)
  }
}
function gate(s,a,b,A,B){
  const g=edge(s,a,b,A,B)
  for(const k of sides){
    const x=k*g.w/2
    masonry(g,x,.493,0,.576,1.862,.576,ashlar)
    g.box(x,1.432,0,.698,.137,.691,dress)
    g.obstacle(x,0,.576,.576)
  }
  const leaf=face(g,-g.w/2+.123,-g.w/2,pi/2)
  for(const y of [.234,.976])leaf.box(0,y,0,g.w-.374,.092,.072,oak)
  for(let j=-4;j<=4;j++)leaf.box(j*(g.w-.495)/8,.657,0,.073,1.148,.066,oak)
  leaf.beam(-.726,.227,0,.723,.995,0,.069,oak)
}
function path(s,...points){
  for(let i=1;i<points.length;i++){
    const g=edge(s,...points[i-1],...points[i])
    g.box(0,-.087,0,g.w+.32,.232,1.428,'#b09f81')
  }
}

// Grave groups and planting are illustrative, without individual
// inscriptions. Exclude the later war graves. Paired pollards by the
// path and the evergreen west of the tower follow the surviving site.
function graves(s){
  const stones=['#ada28b','#c3b69a','#928877','#b8b093','#9b897b']
  function marker(x,z,i){
    const f=face(s,x,z,bearing+pi/2+.053*Math.cos(i*37))
    const col=stones[i%5],h=.676+(i%4)*.093,w=.518+(i%3)*.119
    f.box(0,.048,0,w+.177,.287,.431,col)
    if(i%7===0){
      f.box(0,.233,0,.654,.318,.427,col)
      f.box(0,.837,0,.149,1.3,.171,col)
      f.box(0,1.124,0,.745,.157,.165,col)
    }else{
      f.box(0,h/2,0,w,h,.158,col)
      if(i%3!==1)f.cyl(0,h-.11,0,w/2,w/2,.151,col,16,0,pi/2)
      else f.gable(0,h-.023,0,.149,.178,w,col,pi/2)
      if(i%4===1){
        f.box(0,h-.164,.082,.032,.226,.023,'#817561')
        f.box(0,h-.105,.082,.153,.038,.023,'#817561')
      }
    }
    f.obstacle(0,0,w,.236)
    if(i%6===2){
      f.box(0,.018,.968,.824,.139,1.786,'#7a7856')
      for(const k of sides)f.box(k*.432,.091,.973,.093,.207,1.886,col)
      f.box(0,.087,1.915,.948,.196,.108,col)
    }
  }
  let seed=7161,index=0
  const rnd=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
  for(const [x,z,n] of [[-61,2534,8],[-54,2527,6],[-50,2522,5],[-53,2549,8],[-49,2546,9],
    [-42,2545,11],[-37,2544,8],[-31,2542,6],[-26,2540,4],[-21,2539,3],[-43,2512,6],[-32,2509,6]]){
    for(let j=0;j<n;j++){
      const a=x+.902*j+rnd()*.612,b=z+1.734*j+rnd()*.494
      if(rnd()>.19)marker(a,b,index++)
    }
  }
  for(const [x,z,t] of [[-47,2532,.44],[-45.29,2533.9,.42],[-28,2541.1,.5],[-50.11,2555,.45]]){
    const tomb=face(s,x,z,t)
    masonry(tomb,0,.261,0,1.82,.732,.887,'#9e947f',0,'ashlar')
    for(const y of [.069,.641])tomb.box(0,y,0,1.977,.164,1.043,wall)
    tomb.obstacle(0,0,1.951,1.087)
  }
}
function churchyard(s){
  boundary(s,.936,[-35.6,2500],[-36.1,2498.2],[-75.2,2535.6],[-44.1,2573.2],[-10.1,2549.5],[-11.1,2541.4],[-13.1,2538.2])
  boundary(s,.911,[-14.5,2535.8],[-34.3,2502.3])
  gate(s,-35.6,2500,-34.3,2502.3)
  gate(s,-14.5,2535.8,-13.1,2538.2)
  path(s,[-35,2501],[-35.68,2505],[-35.51,2518],[-35.24,2528.99])
  path(s,[-14,2537],[-21.21,2535.43],[-28.6,2537.8],[-40.1,2543],[-44.2,2541.2],[-44.6,2537.1],[-42.1,2531.83],[-35.33,2526.1])
  graves(s)
  tree(s,-49.2,2536.4,10.3,0,true)
  for(const [x,z,h] of [[-58.3,2549.4,8.9],[-68.22,2536.23,8.8],[-57.86,2522.6,9.1],
    [-50.174,2515.34,9.6],[-41.92,2507.5,6.41]])tree(s,x,z,h)
  for(const [x,z,h] of [[-38.73,2513.42,6.5],[-31.76,2514.16,6.26],
    [-38.61,2520.334,6.2],[-31.94,2519.82,6.76]])standard(s,x,z,h,'pollard')
  for(const [x,z,h] of [[-29.02,2516.7,8.29],[-19.5,2532.88,3.8],
    [-15.817,2548.191,7.74],[-23.383,2554.73,10.156],[-44.419,2567.209,8.21],[-53.285,2558.671,6.663]])tree(s,x,z,h)
}

export function stLaurence(s){
  districtPlan(s,'west/stLaurence',drawDistrict)
}

export function drawDistrict(s){
  const f=placed(s.level(-32,2533),towerX,towerZ,bearing,0)
  church(f)
  churchyard(s)
}
