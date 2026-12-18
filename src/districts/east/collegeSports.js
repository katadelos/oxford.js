import {placed} from '../../core/placement.js'
import {parcel} from '../../landscape/cover.js'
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
const plots=[
  [merton,812,-320,-.25,62,55,'#83934f'],
  [balliol,852,-166,.074,63,59,'#869656'],
  [newCollege,974,-416,-.3,77,75,'#81934e'],
  [magdalen,1747,-252,-.045,73,67,'#82924c']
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

export function collegeSports(s){
  turf(s)
  pavilion(755,-252,-2.39,13.1,8.18,5,green,slate)
  pavilion(913.5,-112,2.36,15.27,6.82,5,'#773c39',tile)
  pavilion(1004.6,-322,2.8,15.8,10.4,5,'#2c484d',tile)
  pavilion(1830,-187,2.17,13.8,9.1,5,'#394941',slate)
  rails(s,magdalen.slice(0,3))
  // The sheet shows an enclosure for lawn tennis, individual nets inferred.
  for(const x of [1630,1645,1660]){
    const z=-304
    parcel([[x-7.5,z-17],[x+7.5,z-17],[x+7.5,z+17],[x-7.5,z+17]],{colour:'#758b45',height:.034,priority:2})
    for(const k of sides){
      for(const u of [4.115,5.485])s.box(x+k*u,.051,z,.074,.027,23.77,cream)
      s.box(x,.051,z+k*11.885,11.03,.027,.084,cream)
      s.box(x,.051,z+k*6.4,8.25,.027,.071,cream)
      s.box(x+k*6.4,.54,z,.084,1.08,.084,green)
      s.beam(x,.91,z,x+k*6.4,1.06,z,.054,cream)
      for(let i=1;i<7;i++)s.beam(x,i*.13,z,x+k*6.4,i*.15,z,.019,green)
    }
    s.box(x,.051,z,.071,.027,12.8,cream)
    s.obstacle(x,z,12.8,.1)
  }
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
