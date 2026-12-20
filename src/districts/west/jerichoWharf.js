import {placed} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'
import {masonry} from '../../architecture/materials.js'
import {face,pitch,stack,opening,sash,door,slate,iron,oak,sides,pi} from '../../architecture/range.js'

// Oxford City Council, Jericho Study, appendix 1, OS 1876 & 1899, and
// the 25-inch wharf, ferry, timber yard and Ink Works plots. Hills &
// Saunders' c.1870 west end of St Barnabas shows the open ground behind.
// EA 1 m DSM/DTM and Earth at the canal give nearby terrace heights
// only. The lost workshops, boat under repair and yard gear are inferred.
const red='#9a5c46',deal='#bc905d',tar='#403c35',wood='#70523a'
function plot(s,x,z,a){return placed(s.level(x,z),x,z,a,0)}
function front(s,x,z,X,Z){
  const p=plot(s,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x))
  p.w=Math.hypot(x-X,z-Z)
  return p
}
function fence(p,h=1.75){
  p.box(0,h/2-.34,0,p.w,h+.68,.14,'#7c644c')
  for(let i=0,n=Math.ceil(p.w/2.6);i<=n;i++)p.box(p.w*(i/n-.5),h/2-.23,0,.18,h+.68,.21,wood)
  for(const k of sides)p.box(0,h*.66,k*.09,p.w,.145,.09,wood)
  p.block(0,0,p.w,.17)
}
function range(p,d,h,c,n,homes=false){
  const w=p.w,v=w/n,r=d*.31
  masonry(p,0,h/2-.6,-d/2,w,h+1.2,d,c,0,'brick')
  p.block(0,-d/2,w,d)
  pitch(p,0,h,-d/2,w,d,r,slate,c)
  p.box(0,h-.1,.04,w+.2,.22,.28,tar)
  const back=face(p,0,-d,pi)
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5),k=i%2?-1:1
    if(homes){
      door(p,x+.239*v*k,.92,2.16,i%2?oak:'#364943')
      for(const y of [1.51,4.11])sash(p,x-.16*v*k,y,1.05,1.29,2)
      sash(back,-x,4,1.04,1.19,2)
      sash(back,-x,1.46,1.07,1.35,2)
      if(i%2===0)stack(p,x+(i+1<n?v*.45:0),h+r-.31,-d/2,3,c)
    }else if(i===0||i===n-1){
      p.box(x,1.25,.05,2.36,2.87,.16,wood)
      for(let j=-5;j<=5;j++)p.box(x+j*.193,1.25,.14,.016,2.87,.025,oak)
      for(const t of sides){
        for(const y of [.31,2.46]){
          p.box(x+t*.59,y,.157,1.15,.145,.09,oak)
          p.box(x+t*.96,y,.21,.59,.072,.05,iron)
        }
        p.beam(x+t*1.08,.39,.165,x+t*.06,2.39,.165,.115,'#5b412d')
      }
      p.box(x,2.79,.065,2.77,.203,.27,tar)
      if(h>5)opening(p,x,h-1.11,1.43,1.32,3,1,tar)
    }else opening(p,x,h*.56,1.88,h*.49,4,2,tar)
    if(!homes&&n>1)opening(back,-x,h*.59,1.65,h*.4,4,2,wood)
  }
  for(const k of sides){
    const end=face(p,k*w/2,-d/2,k*pi/2)
    opening(end,0,homes?4.06:h*.56,1.31,1.42,3,1,homes?'#d2c3a3':wood)
  }
}
function deals(p,x,z,n,l=6){
  for(let i=0;i<n;i++){
    for(const k of sides)p.box(x+k*l*.34,.071+i*.31,z,.156,.14,1.97,wood)
    for(let j=0;j<3;j++)p.box(x+.091*Math.sin(i+j),.214+i*.31,z+(j-1)*.61,l,.161,.59,(i+j)%2?deal:'#aa784a')
  }
  p.block(x,z,l,1.88)
}
function shelter(p,d){
  const w=p.w,h=3.81,n=Math.ceil(w/5.4)
  pitch(p,0,h,-d/2,w+.3,d+.36,1.21,'#625953',wood)
  for(const k of sides)p.box(0,h-.04,-d/2+k*(d/2-.1),w,.29,.21,oak)
  for(let j=0;j<=n;j++){
    const x=(j/n-.5)*w
    p.box(x,h-.11,-d/2,.18,.24,d,wood)
    for(const z of [-.1,-d+.1]){
      p.box(x,h/2-.47,z,.2,h+.94,.2,wood)
      p.block(x,z,.2,.2)
      for(const k of sides)if(j+k>=0&&j+k<=n)p.beam(x,h-1.13,z,x+k*.95,h-.1,z,.14,wood)
    }
    if(j<n&&j!==1)deals(p,x+w/n/2,-d/2,5+j%4,w/n-.68)
  }
  p.footprint(0,-d/2,w,d)
}
function chimney(p,x,z,h){
  p.cyl(x,h/2-.3,z,.61,1.13,h+.6,'#874d38',12)
  for(const y of [h,h-.33])p.cyl(x,y,z,.76,.79,.19,tar,12)
  p.block(x,z,2,2)
}
function casks(p,n){
  for(let i=0;i<n;i++){
    const x=(i%4)*.89,z=Math.floor(i/4)*.94
    for(const k of sides){
      p.cyl(x,.51+k*.25,z,k<0?.4:.33,k>0?.4:.33,.5,i%3?wood:'#906543',10)
      for(const j of [.18,.425])p.cyl(x,.51+k*j,z,.43-.16*j,.43-.16*j,.053,iron,10)
    }
  }
  p.block(1.34,(Math.ceil(n/4)-1)*.47,3.5,Math.ceil(n/4)*.94)
}
function industry(s){
  // Howkins, St Sepulchre's burial history, 1891 census, 35 Juxon
  // Street. Keep the ink boiling ground clear between perimeter ranges.
  const cottage=front(s,-553,-543,-557.5,-548.4)
  range(cottage,6.14,5.28,'#a17254',1,true)
  range(front(s,-561,-549,-571,-561),4.15,3.16,red,3)
  range(front(s,-543,-586,-564,-571),5.3,4.68,red,4)
  range(front(s,-569,-621,-578,-621),4,3.12,red,2)
  const ink=front(s,-568,-612,-556,-597)
  range(ink,4,4.49,'#86503c',3)
  chimney(ink,4,-2,11)
  ink.sign('UNIVERSITY   INK   WORKS',0,4.03,.31,8.3,.64,tar,'#eee0c0')
  fence(front(s,-575,-566,-576,-591))
  fence(front(s,-576,-596,-577,-617))
  fence(front(s,-553,-599,-544,-588))
  casks(plot(s,-567.7,-606,-.9),7)
  casks(plot(s,-569,-575,.5),8)
  // Harrison's tallow works at the head of Canal Street. See Jericho
  // Online, A slice of Jericho history, and the OS 1876 Tallow Factory.
  range(front(s,-573,-482,-551,-491),7.5,5.52,red,4)
  const tallow=front(s,-569,-463,-572,-482)
  range(tallow,5.3,4.53,'#845441',4)
  chimney(tallow,4,-2.6,12.7)
  range(front(s,-564,-465,-552,-470),4.43,3.66,red,3)
  casks(plot(s,-561,-475,.4),12)
  casks(plot(s,-563,-482,.39),6)
  // Three shallow plots backing on the timber-yard palings.
  range(front(s,-538.81,-454.21,-544.14,-466.38),5.24,4.97,'#9e644c',3,true)
  fence(front(s,-552,-470,-535,-432))
  fence(front(s,-535,-432,-530,-420))
  shelter(front(s,-566,-412,-569,-432),6.32)
  shelter(front(s,-531,-419,-562,-406),4.05)
  for(const [x,z,n,l] of [[-564,-453,7,8],[-563,-449,6,9],[-559,-441,4,10],[-554,-431,5,7],[-550,-422,4,10],[-543,-427,6,5]])
    deals(plot(s,x,z,.42),0,0,n,l)
  const logs=plot(s,-571,-445,-1.48)
  for(let j=0;j<3;j++)for(let i=0;i<5-j;i++){
    const x=.33*Math.sin(i+j),y=.3+.43*j,z=(i-2+j/2)*.51
    logs.cyl(x,y,z,.22,.25,9.9,i%2?wood:'#6b4833',10,pi/2)
    for(const k of sides)logs.cyl(x+k*4.95,y,z,.191,.191,.018,'#b49168',10,pi/2)
  }
  logs.block(0,0,10,2.5)
}
function ferry(s){
  // M. Davies, Jericho embraces the canal. Jericho Community Association,
  // Needs Assessment (2021), appendix 7: chain ferry on Ferry Road,
  // renamed Combe Road in 1959. Keep the channel free of a footbridge.
  const corner=front(s,-517.82,-394.32,-525.75,-413.15)
  range(corner,7.65,5.54,'#a66b4f',5,true)
  const end=face(corner,-corner.w/2,-3.825,-pi/2)
  end.sign('FERRY  ROAD',1.66,2.87,.15,2.28,.407,'#373836','#ebdfc1')
  door(end,-1.83,.87,2.13)
  sash(end,.96,1.43,1.14,1.23)
  range(front(s,-510.84,-378.62,-515.18,-388.89),7.85,5.41,'#b6875b',2,true)
  for(let i=0;i<4;i++)fence(front(s,-524.89-i*1.59,-391.35-i*3.77,-533.21-i*1.59,-388.03-i*3.77),1.43)
  range(front(s,-558,-378.5,-537,-386.8),6.77,5.32,red,5,true)
  range(front(s,-534,-382.3,-553,-374.7),6.5,5.28,'#a46a4d',4,true)
  const house=front(s,-559,-371,-556,-353.5)
  range(house,5,5.12,'#b79570',3,true)
  house.sign('F E R R Y',0,2.78,.245,3.32,.59,'#334536','#e2cb98')
  fence(front(s,-562,-350,-543,-355))
  for(let i=0;i<5;i++)fence(front(s,-560+i*4,-385-i*1.58,-564+i*4,-399-i*1.58),1.32)
  for(let i=0;i<4;i++)fence(front(s,-550.61+i*4.75,-368.67-i*1.9,-546.1+i*4.75,-354.53-i*1.9),1.41)
  fence(front(s,-543,-355,-532.7,-360.4),1.55)
  range(front(s,-529,-374.4,-524.87,-365.2),4.58,3.28,'#a56c50',2)
  const base=s.level(-573,-364),punt=placed(base,-573,-364,-1.46,-6.632-base.height)
  punt.box(0,.08,0,4.9,.15,1.36,wood)
  for(const k of sides){
    punt.box(0,.28,k*.64,4.9,.42,.12,tar)
    punt.box(k*2.41,.28,0,.12,.44,1.28,tar)
    punt.box(k*1.27,.43,0,.33,.115,1.28,deal)
  }
  punt.beam(-2.71,.52,.3,2.84,.5,-.59,.065,deal)
  punt.box(0,.34,-1.54,3.52,.22,1.38,wood)
  for(const k of sides)punt.cyl(k*1.67,.22,-1.02,.117,.143,1.28,oak,8)
  punt.box(0,.36,7.39,3.73,.2,1.43,wood)
  for(const z of [-1.92,7.49])punt.cyl(-1.68,.31,z,.147,.169,1.65,oak,9)
  punt.beam(-1.68,1,-1.92,-1.68,.64,-.61,.043,iron)
  punt.beam(-1.68,.64,-.61,-1.68,.64,.61,.043,iron)
  punt.beam(-1.68,.64,.61,-1.68,-.37,3.78,.043,iron)
  punt.beam(-1.68,-.37,3.78,-1.68,1,7.49,.043,iron)
}
function repair(p){
  for(const x of [-6,-2,2,6])p.box(x,.2,0,.39,.48,3.09,wood)
  for(let i=-9;i<=9;i++){
    const d=1.03-.19*Math.max(0,Math.abs(i)-6)**1.28
    p.box(i,.49,0,1.02,.13,d*1.9,tar)
    for(const k of sides){
      p.beam(i,.49,k*d*.88,i,1.84,k*d,.116,wood)
      if(i<9){
        const next=1.03-.19*Math.max(0,Math.abs(i+1)-6)**1.28
        for(let j=0;j<(k>0?2:5);j++){
          const y=.65+j*.192
          p.box(i+.5,y,k*((d+next)/2+.034),Math.hypot(1,d-next)+.039,.184,.09,j%2?wood:oak,k*Math.atan(d-next))
        }
      }
    }
  }
  p.block(0,0,19,2.25)
}
function coalCart(p){
  p.box(0,.71,0,2.24,.24,1.33,wood)
  p.box(0,.94,0,2.11,.32,1.28,iron)
  for(const k of sides){
    p.box(0,.95,k*.69,2.34,.54,.1,'#744335')
    p.box(k*1.12,.95,0,.1,.54,1.32,wood)
    p.beam(.66,.66,.51*k,3.66,.42,.57*k,.1,wood)
    p.cyl(0,.67,.85*k,.14,.14,.4,iron,10,0,pi/2)
    for(let i=0;i<20;i++){
      const t=i*pi/10,x=.66*Math.cos(t),y=.66*Math.sin(t)
      p.box(x,.67+y,k*.85,.079,.22,.1,iron,0,t)
      if(i%2===0)p.beam(0,.67,k*.85,x,.67+y,k*.85,.067,'#954d38')
    }
  }
  p.block(1.21,0,4.85,1.75)
}
function wharf(s){
  // Jericho Wharf Trust, Wharf History (Pigot 1842, Henry Ward,
  // boatbuilder & coal merchant). Retain open frontage by the W.M.
  repair(plot(s,-555,-333,-1.33))
  const bins=plot(s,-546,-341,.25)
  for(let i=0;i<4;i++){
    bins.box(i*4-6,.72,0,.18,2.14,4.8,wood)
    if(i===3)break
    const x=i*4-4
    bins.box(x,.71,-2.28,4,2.11,.19,oak)
    bins.cyl(x,.72,0,.65,2.21,1.86,'#353333',9)
    for(let j=0;j<19;j++)bins.ball(x+1.41*Math.cos(j*2.3),1+.33*Math.sin(j),1.5*Math.sin(j*2.3),.44,.36,.49,'#403d3a')
  }
  bins.block(0,0,12,4.8)
  const crane=plot(s,-556,-323,.39)
  crane.cyl(0,2.18,0,.22,.32,4.74,wood)
  crane.beam(0,2.43,0,-6.41,5.14,0,.34,wood)
  crane.beam(0,.82,0,-4.72,4.36,0,.26,wood)
  crane.beam(0,4.48,0,-6.42,5.23,0,.079,iron)
  crane.cyl(-6.45,5.18,0,.31,.31,.21,iron,12,0,pi/2)
  crane.box(-6.72,3.88,0,.051,2.66,.053,iron)
  crane.cyl(-6.72,2.51,0,.143,.14,.27,iron)
  for(const k of sides){
    crane.cyl(0,1.12,k*.43,.49,.49,.084,iron,14,0,pi/2)
    crane.cyl(0,1.12,k*.49,.13,.13,.19,wood,10,0,pi/2)
    crane.beam(0,1.12,k*.55,.37,.87,k*.55,.054,iron)
    crane.box(.37,.87,k*.69,.071,.071,.31,wood)
  }
  crane.block(0,0,.71,.71)
  coalCart(plot(s,-541,-332,-.83))
  casks(plot(s,-550,-307,.61),4)
  deals(plot(s,-546,-316,.43),0,0,4)
  deals(plot(s,-547,-311,.43),0,0,3)
  const office=front(s,-521,-299,-525,-296)
  range(office,3.16,2.99,red,1)
  opening(face(office,0,-3.16,pi),0,1.48,1.71,1.33)
  const scale=plot(s,-530,-302,.58)
  scale.box(0,.063,0,5,.16,2.76,iron)
  for(let i=-7;i<=7;i++)scale.box(i*.328,.15,0,.305,.041,2.58,'#695849')
  fence(front(s,-542,-292,-530,-299),1.33)
  for(const [x,z,h] of [[-545,-348,6],[-541,-361,5],[-549,-358,5],[-562,-395,8],[-547,-398,6],[-571,-518,9],[-554,-518,7],[-572,-583,6],[-573,-616,7]])tree(s,x,z,h)
}
// Oxford Canal Heritage Trail (2014), p.7, Lucy's products. Stack
// pipe lengths on bearers above the steep bank, clear of the towpath.
function foundryQuay(s){
  for(const z of [-732,-719,-709]){
    const p=plot(s,-576.8,z,-pi/2)
    p.box(0,-.6,0,6,1.46,3.66,wood)
    for(let j=0;j<15;j++)p.box(.4*(j-7),.16,0,.39,.11,3.78,'#8c6848')
    for(const k of sides){
      p.box(k*2.11,.24,0,.28,.19,3.48,tar)
      for(const i of [-2.71,0,2.71])p.box(i,-.74,k*1.87,.22,2.17,.22,oak)
    }
    for(let j=0;j<3;j++)for(let i=0;i<5-j;i++){
      const v=(i-2+j*.5)*.58,y=.57+j*.52
      p.cyl(0,y,v,.246,.246,5.4,iron,12,pi/2)
      for(const k of sides){
        p.cyl(k*2.65,y,v,.29,.29,.18,'#57524b',12,pi/2)
        p.cyl(k*2.75,y,v,.193,.193,.03,'#1e1d1c',12,pi/2)
      }
    }
    p.block(0,0,6,3.78)
  }
  coalCart(plot(s,-576,-699,-1.51))
}
export function jerichoWharf(s){
  // Ash and gravel under the loading ground and along the yard tracks.
  for(const [x,z,w,d,a] of [[-551,-327,13,43,.235],[-543,-334,13,22,.19],[-539,-314,19,13,-.68],
    [-561,-439,16,49,.095],[-550,-428,14,24,-.41],[-560,-477,23,14,.38],
    [-579,-721,8,67,.01]])s.box(x,-.043,z,w,.142,d,'#988972',a)
  for(let i=0;i<6;i++)for(let j=0;j<12;j++)
    s.box(-574.5+3*i,-.04,-611.5+3*j,3,.195,3,'#988972')
  industry(s)
  ferry(s)
  wharf(s)
  foundryQuay(s)
}
