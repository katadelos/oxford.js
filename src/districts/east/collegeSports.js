import {placed} from '../../core/placement.js'
import {parcel,path,gravel} from '../../landscape/cover.js'
import {collegePitch} from '../../landscape/pitches.js'
import {tree} from '../../landscape/trees.js'
import {crossLine} from '../../survey/stCrossSurvey.js'
import {site} from '../../core/site.js'
import {face,shell,pitch,door,opening,oak,cream,brick,slate,iron,pi,sides} from '../central/highSouthStone.js'

// OS 25-inch, XXXIII.15.13 and .18 on the 1876 index. New College
// Archives NCA 4936 CON/31 dates the purchase from Merton to 1891.
// Boundary of Balliol's ground still has the step at Love Lane, shown on
// the 1900 Holywell School map. The wicket positions are illustrative.
const merton=[[708,-350],[857,-422],[901,-304],[919,-262],[759,-234],[749,-246],[740,-245],[728,-301]]
const balliol=[[792,-235],[918,-258],[926,-239],[939,-216],[968,-191],[974,-185],[944,-152],[929,-108],[922,-87],[860,-101],[857,-80],[812,-87],[751,-92],[748,-190],[791,-183],[797,-201]]
const newCollege=[[854,-455],[922,-476],[900,-528],[1017,-573],[1034,-563],[1057,-478],[1092,-350],[1101,-337],[931,-275],[917,-302],[899,-351],[883,-395],[866,-439]]
// Headington plate 1042, south of Trinity's ground. The pavilion
// faces the square from the south-east corner by the mill lane.
const magdalen=[[1587,-321],[1840,-326],[1844,-179],[1678,-174],[1652,-221]]
// Trinity College, The Life and Legacy of Henry Pelham, p.19, facsimile
// of the appeal of 1 July 1898. The OS 25-inch Headington plate, parcel
// 1083, locates the new pavilion and tennis enclosure north of 1042.
// Cricket is laid out for summer. The square and boundary are inferred.
const trinity=[[1587,-321],[1563,-341],[1550,-355],[1607,-442],[1668,-554],
  [1700,-533],[1742,-507],[1774,-491],[1798,-479],[1828,-471],[1834,-454],
  [1836,-420],[1838,-395],[1843,-365],[1840,-326]]
const plots=[
  [merton,812,-320,-.25,62,55,'#83934f'],
  [balliol,852,-166,.074,63,59,'#869656'],
  [newCollege,974,-416,-.3,77,75,'#81934e'],
  [magdalen,1747,-252,-.045,73,67,'#82924c'],
  [trinity,1718,-414,.095,93,77,'#829151']
]
const green='#354e42',wood='#e3d4ad',tile='#874e39'

function turf(s){
  for(const [outline,x,z,a,w,d,colour] of plots){
    parcel(outline,{colour,height:.11})
    collegePitch(s,x,z,a,w,d)
  }
}

// Low rails are divided at garden entrances and follow the bank along
// the east side. The back rails on the straighter boundaries are timber.
export function rails(s,points,wooden=false){
  const colour=wooden?'#756043':'#363e36'
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[X,Z]=points[i],length=Math.hypot(X-x,Z-z)
    const p=placed(s,x,z,Math.atan2(z-Z,X-x),0)
    const count=Math.ceil(length/2.66)
    for(let j=0;j<=count;j++)p.box(length*j/count,.51,0,.108,1.25,.108,colour)
    for(const y of [.34,.72,1.04])p.box(length/2,y,0,length,wooden?.106:.054,.06,colour)
    p.obstacle(length/2,0,length,.1)
  }
}

export function seat(p,x,z){
  for(let j=-1;j<=1;j++)p.box(x,.52,z+j*.145,2.6,.056,.123,wood)
  for(const k of sides){
    p.box(x+k*.95,.34,z,.116,.59,.46,green)
    p.box(x,.93+k*.088,z-.229,2.63,.13,.063,wood)
    p.box(x+k*.95,.59,z-.21,.078,1.03,.083,green)
  }
  p.block(x,z,2.52,.49,false)
}

// Moore's Balliol pavilion, Oxford Chronicle 15 Oct 1892 (Oxfordshire
// Buildings Index p.66). OS gives the other pavilion sites. The boarded
// walls, verge details, verandas and club colours are reconstructions.
function pavilion(x,z,a,w,d,n,colour,roof){
  const p=site(0,0,x,z,a)
  p.w=w
  const rear=shell(p,d,3.58,2.17,wood,roof)
  p.box(0,.14,-d/2,w+.36,.99,d+.18,brick)
  for(let j=0;j<14;j++)p.box(0,.78+.19*j,.014,w,.026,.05,'#baa380')
  for(let j=0;j<n;j++){
    const u=((j+.5)/n-.5)*w
    if(j===Math.floor(n/2))door(p,u,1.31,2.68,colour)
    else opening(p,u,1.99,1.61,1.65,3,1,colour)
    opening(rear,-u,2.24,1.49,.99,3,0)
  }
  for(const k of sides){
    const end=face(p,k*w/2,-d/2,k*pi/2)
    opening(end,0,2.06,2.12,1.61,3,1,colour)
    end.cyl(0,4.44,.19,.47,.47,.14,colour,16,0,pi/2)
    for(const j of sides)end.beam(j*d/2,3.567,.14,0,5.78,.14,.169,cream)
    for(let i=-2;i<=2;i++)end.box(0,4.44+.143*i,.27,.68,.051,.065,cream)
  }
  p.box(0,.13,1.31,w+.3,.81,2.65,brick)
  for(let i=0;i<3;i++)p.box(0,.11+i*.174,3.48-i*.349,w+.4,.18,.38,wood)
  for(let j=0;j<16;j++)p.box(0,.55,.085+j*.165,w+.41,.05,.156,wood)
  p.box(0,3.37,1.33,w+.85,.138,3.49,roof,0,0,.264)
  for(const y of [2.82,3])p.box(0,y,2.81,w+.83,.14,.165,colour)
  for(let i=0;i<=n;i++){
    const u=(i/n-.5)*w
    p.box(u,1.65,2.53,.139,2.85,.139,colour)
    p.box(u,2.81,2.51,.24,.18,.25,cream)
    for(const k of sides)if(i+k>=0&&i+k<=n)p.beam(u,2.18,2.53,u+k*.64,2.82,2.53,.105,colour)
    if(i===n||i===Math.floor(n/2))continue
    p.box(u+w/(2*n),1.37,2.54,w/n,.082,.113,colour)
    for(let j=1;j<10;j++)p.box(u+j*w/n/10,.97,2.53,.061,.78,.06,cream)
  }
  const g=face(p,0,3.01)
  g.gable(0,2.96,-1.6,3.35,1.57,4.28,wood,pi/2)
  pitch(face(g,0,-1.63,pi/2),0,2.99,0,3.52,4.45,1.62,roof,wood)
  for(const k of sides)g.beam(k*2.32,2.96,.22,0,4.71,.22,.154,colour)
  g.box(0,3.52,.14,2.29,.54,.14,colour)
  for(const k of sides)g.box(k*.69,3.53,.245,.083,.52,.06,cream)
  p.cyl(0,6.78,-d/2,.053,.089,4.21,cream,9)
  for(let j=0;j<8;j++)p.box(.12+j*.225,8.33-j*.023,-d/2+Math.sin(j*.69)*.15,.247,.94-j*.074,.043,colour)
  for(const k of sides)seat(p,k*(w/2+2.58),1.22)
  p.block(0,1.22,w+.29,2.45,false)
}

// Earth plan and obliques at SP 52825 06844 show the footprint cleared,
// confirmed by the low EA surface. Follow the OS recess and rear projection.
// The timber finish, paired gables, roof, flag and lettering are conjectural.
function trinityPavilion(){
  const p=site(0,0,1823.52,-345.46,2.217)
  const blue='#264548',boards='#d8c9a2'
  p.w=20.34
  const rear=shell(p,6.73,3.59,2.48,boards,tile)
  p.box(0,.03,-3.35,20.58,1.05,6.98,brick)
  for(let j=0;j<15;j++)p.box(0,.74+j*.183,.027,p.w,.024,.059,'#a69372')
  for(const k of sides){
    const g=face(p,8.27*k,2.02)
    g.w=3.8
    g.box(0,1.26,-1.04,3.8,4.39,2.08,boards)
    g.block(0,-1.01,3.8,2.02)
    g.gable(0,3.45,-2.01,4.12,1.99,3.8,cream,pi/2)
    pitch(face(g,0,-2.08,pi/2),0,3.46,0,4.56,4.14,2.01,tile,cream)
    g.box(0,.22,-.96,3.92,.74,2.13,brick)
    opening(g,0,1.98,2.7,1.77,4,1,blue)
    for(const j of sides){
      g.beam(j*2.16,3.47,.32,0,5.61,.32,.17,cream)
      g.beam(j*1.67,3.5,.139,0,4.45,.139,.117,blue)
      g.box(j*1.74,1.94,.132,.14,3.14,.14,blue)
      g.box(j*.43,4.01,.116,.113,1.18,.111,blue)
    }
    g.box(0,3.49,.148,4.06,.166,.19,blue)
    g.box(0,4.58,.161,.132,2.63,.13,blue)
    g.ball(0,5.96,.15,.122,.156,.122,cream)
    const end=face(p,k*10.17,-3.28,k*pi/2)
    for(const x of [-1.68,1.68])opening(end,x,2.03,1.86,1.59,3,1,blue)
    for(const j of sides)end.beam(j*3.46,3.54,.156,0,6.13,.156,.132,cream)
    end.box(0,4.45,.092,1.18,1.08,.123,blue)
    for(let j=-2;j<=2;j++)end.box(0,4.45+j*.163,.184,.98,.058,.093,cream)
    opening(p,k*3.75,2.04,2.82,1.72,4,1,blue)
    opening(rear,k*8.02,2.12,1.83,1.21,3,1,blue)
  }
  const wing=face(rear,0,2.34)
  wing.w=11.76
  shell(wing,2.34,3.12,1.06,boards,tile)
  for(const x of [-4.62,-2.34,2.34,4.62])opening(wing,x,2.08,1.5,1.17,3,1,blue)
  door(wing,0,1.29,2.6,blue)
  door(p,0,1.59,2.74,blue)
  p.box(0,.055,1.01,12.74,.89,2.09,brick)
  for(let i=0;i<13;i++)p.box(0,.541,.083+i*.16,12.74,.091,.15,wood)
  p.box(0,3.31,1.06,13.22,.161,2.97,tile,0,0,.239)
  p.box(0,2.93,2.19,13.16,.235,.186,cream)
  for(let j=0;j<6;j++){
    const x=(j-2.5)*2.48
    p.box(x,1.74,1.93,.157,2.71,.159,blue)
    for(const k of sides)if(Math.abs(x+k)<6.42)p.beam(x,2.15,1.94,x+k*.79,2.89,1.94,.123,blue)
    if(j===2||j===5)continue
    p.box(x+1.24,1.42,1.91,2.48,.097,.143,blue)
    for(let i=1;i<=11;i++)p.box(x+i*.207,.972,1.91,.058,.83,.067,cream)
  }
  for(let j=0;j<3;j++)p.box(0,.075+j*.186,2.96-j*.345,2.56,.211,.378,wood)
  p.block(0,1.04,12.79,2.09,false)
  p.box(0,3.29,2.37,3.57,.634,.17,blue)
  p.sign('TRINITY',0,3.295,2.465,3.24,.435,blue,cream)
  p.cyl(0,7.19,-3.36,.042,.091,4.73,wood,10)
  for(let i=0;i<8;i++)p.box(.129+i*.24,9.06-.028*i,-3.36+.11*Math.sin(i*.8),.26,.99-i*.073,.048,blue)
  for(const k of sides)seat(placed(p,0,0,0,.58),k*4.59,.72)
}

// The pecked outlines fix the tennis enclosures. The number and
// alignment of nets within them are inferred from the usable spans.
function grassCourt(s,x,z,yaw,w){
  const p=placed(s,x,z,yaw,0)
  parcel([p.point(-w,-17),p.point(w,-17),p.point(w,17),p.point(-w,17)],{colour:'#758b45',height:.034,priority:2})
  for(const k of sides){
    for(const u of [4.115,5.485])p.box(k*u,.051,0,.074,.027,23.77,cream)
    p.box(0,.051,k*11.885,11.03,.027,.084,cream)
    p.box(0,.051,k*6.4,8.25,.027,.071,cream)
    p.box(k*6.4,.54,0,.084,1.08,.084,green)
    p.beam(0,.91,0,k*6.4,1.06,0,.054,cream)
    for(let i=1;i<7;i++)p.beam(0,i*.13,0,k*6.4,i*.15,0,.019,green)
    for(let i=1;i<32;i++){
      const h=.91+.15*i/32
      p.box(k*i*.2,h*.5,0,.016,h,.016,green)
    }
  }
  p.box(0,.051,0,.071,.027,12.8,cream)
  p.obstacle(0,0,12.8,.1)
}

// Inferred wire stops across the two ends of the grass courts.
// Access is through the open sides, clear of the seats.
function netting(s,x,z,yaw,width,length){
  const p=placed(s,x,z,yaw,0)
  const n=Math.round(width/4)
  for(const k of sides){
    for(let j=0;j<=n;j++){
      const u=width*(j/n-.5)
      p.box(u,1.21,k*length,.084,2.68,.084,green)
      if(j===0||j===n)p.beam(u,2.24,k*length,u+(j?-1:1)*1.33,.03,k*length,.071,green)
    }
    for(let j=1;j<=16;j++)p.box(0,j*.15,k*length,width,.017,.017,iron)
    p.obstacle(0,k*length,width,.12)
  }
}

function marstonGrounds(s){
  trinityPavilion()
  pavilion(1830,-187,2.17,13.8,9.1,5,'#394941',slate)
  for(const k of sides)grassCourt(s,1594+k*8,-375.88+k*.52,-.064,8)
  for(const x of [1630,1645,1660])grassCourt(s,x,-304,0,7.5)
  netting(s,1594,-375.88,-.064,32,17.6)
  netting(s,1645,-304,0,45,17.68)
  // Small shed just inside Magdalen's western corner. Use as a
  // groundsman's store, although the map does not label its use.
  const shed=site(0,0,1600.14,-316.12,pi+1.131)
  shed.w=7.4
  shell(shed,4.47,2.72,1.78,wood,slate)
  // The bank falls sharply under the western corner. Keep the timber
  // work level above a deeper brick plinth on the riverside.
  shed.box(0,-1.14,-2.235,7.61,2.58,4.65,brick)
  door(shed,0,2.46,2.28,green)
  for(const k of sides)opening(shed,k*2.58,1.61,1.16,1,2,1,green)
  rails(s,[[1668,-554],[1607,-442],[1551,-355],[1561,-345]],true)
  rails(s,[[1566,-339],[1587,-321],[1593,-321.14]],true)
  rails(s,[[1598,-321.26],[1839.6,-326]],true)
  rails(s,[[1828,-471],[1834,-455],[1835,-421],[1838,-393]])
  rails(s,[[1839,-387],[1843,-362],[1842,-335]])
  rails(s,[[1841,-329],[1840,-301],[1837,-271],[1837,-239],[1840,-211]])
  rails(s,[[1841,-205],[1844,-179],[1680,-174]],true)
  rails(s,[[1587,-321],[1652,-221],[1675,-182]],true)
  path([[1847,-332],[1841,-332],[1834,-340],[1831,-350],[1823,-357],[1819,-349]],2.31)
  path([[1844,-390],[1830,-390],[1824,-379],[1824,-357]],1.54)
  path([[1846,-209],[1838,-209],[1828,-203],[1825,-192]],2.14)
  path([[1563,-341],[1589,-346],[1612,-352],[1615,-366]],1.7)
  parcel([[1811,-340],[1818,-351],[1826,-360],[1830,-352],[1818,-335]],gravel)
  // Marked trees continue down Marston Road from the Ferry Road
  // gardens. Keep gaps between the trunks at the two entrance walks.
  for(const [x,z,h] of [
    [1832,-442,10],[1831,-428,9],[1831,-419,12],[1832,-405,11],[1833,-394,8],
    [1836,-382,9],[1839,-371,11],[1840,-358,9],[1840,-346,10],[1839,-335,11],
    [1838,-317,10],[1836,-306,9],[1836,-295,11],[1835,-286,9],[1834,-275,12],
    [1834,-263,11],[1835,-252,9],[1836,-244,11],[1838,-231,10],[1839,-220,9]
  ])tree(s,x,z,h,x-z)
  for(const [x,z,a] of [[1799,-337,-2.82],[1778,-336,-3],[1820,-398,-1.52],
    [1616,-364,-1.47],[1616,-370,-1.47],[1618,-386,-1.47]])seat(placed(s,x,z,a,0),0,0)
}

export function collegeSports(s){
  turf(s)
  pavilion(755,-252,-2.39,13.1,8.18,5,green,slate)
  pavilion(913.5,-112,2.36,15.27,6.82,5,'#773c39',tile)
  pavilion(1004.6,-322,2.8,15.8,10.4,5,'#2c484d',tile)
  marstonGrounds(s)
  const hut=site(0,0,1022,-327,2.8)
  hut.w=9.15
  shell(hut,9.79,3.08,2.41,wood,slate)
  for(const u of [-2.9,2.9])opening(hut,u,1.76,1.96,1.44,3,1,green)
  door(hut,0,1.61,2.47,green)
  for(const points of [
    [[740,-245],[731,-299],[719,-335],[708,-350],[857,-422],[873,-385],[898,-319],[919,-261]],
    [[744,-237],[750,-240],[761,-233],[918,-257],[930,-231],[943,-215],[972,-191],[985,-166],[979,-145]],
    [[854,-455],[866,-439],[883,-395],[899,-351],[917,-302],[925,-284]],
    [[932,-275],[985,-295],[1089,-334],[1101,-336],[1085,-391],[1062,-461],[1032,-561],[1020,-571],[902,-528]],
    [[757,-231],[792,-235],[797,-201],[791,-183],[793,-156],[785,-156],[786,-136],[786,-89]],
    [[748,-190],[751,-134],[751,-91],[779,-90],[855,-79],[859,-100],[900,-91]],
    [[906,-90],[922,-86],[935,-119],[942,-152],[973,-146]],
    [[936,-269],[953,-275],[986,-287],[1087,-326],[1103,-331]]
  ])rails(s,points)
  // The split avenue on St Cross Road is marked tree by tree on the
  // north and Cherwell sheets. Keep both the bend and the field gates open.
  for(let i=11;i<crossLine.length;i++){
    const [a,b]=crossLine[i-1],[A,B]=crossLine[i]
    const n=Math.round(Math.hypot(A-a,B-b)/13)
    for(let j=0;j<n;j++){
      const z=b+(B-b)*j/n,x=a+(A-a)*j/n
      if(z< -471||z> -235||Math.abs(z+275)<6)continue
      for(const k of sides)tree(s,x+k*7.43,z-k*2.61,10.6+2*Math.sin(j*3.2+i))
    }
  }
  for(let i=0;i<13;i++)tree(s,795+9.64*i,-239.2-i*1.52,6.86+2*Math.cos(i*37))
  for(let j=0;j<14;j++)tree(s,944+j*10.72,-276-j*3.79,7.2+3*Math.sin(j*9))
  for(const [x,z,a] of [[779,-245,-3.27],[895,-263,3.01],[818,-102,3.13],[906,-125,2.39],[985,-330,2.78],[1019,-333,2.78]]){
    seat(placed(s,x,z,a,0),0,0)
  }
}
