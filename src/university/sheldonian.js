import * as T from 'three'
import {site} from '../core/site.js'
import {placed,retain} from '../core/placement.js'
import {centre,bearing,datum,rectangle} from './sheldonianPlan.js'
import {sheldonianHall} from './sheldonianHall.js'
import {both,pi,urn,surfaces,panel} from './sheldonianFabric.js'

// c.1905. OS north plate and 1876 town-plan index XXXIII.15.17;
// Oxford History, Broad Street, Sheldonian Theatre (1845 Schools front,
// later Broad Street photograph). ORI sections, EA DTM/DSM 451490,
// 206470, 60 m square, and Earth headings 346, 166, 76 show the changes
// of pitch and the square-ended stair bays. Heraldry and figures simplified.
const stone='#ceb583',light='#ebd5a8',shadow='#927656',pale='#dbc394',bronze='#493a2b'
const lead='#807a79',seam='#655f60',copper='#70a598',oak='#603320',black='#302b26'
const glass={fabric:new T.MeshLambertMaterial({transparent:true,opacity:.17,depthWrite:false}),tint:'#b3ced0'}
glass.fabric.userData.transmit=true
const radius=12.1,front=14.96
function lights(f,w,y,h,z,n,m,arched=false){
  f.box(0,y+h/2,z,w,h,.021,glass)
  for(let j=0;j<=n;j++){
    const x=w*(j/n-.5)
    f.box(x,y+h/2,z+.017,j%n?.024:.064,h,.067,bronze)
  }
  for(let j=0;j<=m;j++)f.box(0,y+h*j/m,z+.02,w,j%m?.026:.058,.073,bronze)
  if(arched)for(let i=-5;i<=5;i++){
    const a=i*pi/10
    f.beam(0,y+h,z,w*.5*Math.sin(a),y+h+w*.5*Math.cos(a),z,.036,bronze)
  }
}
function arch(f,y,z,r,h,d,w,col,n=14){
  for(let j=0;j<n;j++){
    const a=pi*j/n,b=pi*(j+1)/n
    const x=r*Math.cos(a),u=r*Math.cos(b),p=h*Math.sin(a),q=h*Math.sin(b)
    f.box((x+u)/2,y+(p+q)/2,z,Math.hypot(x-u,p-q)+w*.18,w,d,col,0,Math.atan2(p-q,x-u))
  }
}
function spandrel(f,s,r,y,h,d){
  const point=(x,y,z)=>{const [u,v]=f.point(x,z);return [u,y,v]}
  for(let i=0;i<16;i++){
    const a=i*pi/16,b=(i+1)*pi/16
    const x=r*Math.cos(a),u=r*Math.cos(b),p=y+h*Math.sin(a),q=y+h*Math.sin(b)
    for(const z of [0,-d])s.face(z?pale:stone,point(x,p,z),point(u,q,z),point(u,y+h+.04,z),point(x,y+h+.04,z))
    s.face(light,point(x,p,0),point(u,q,0),point(u,q,-d),point(x,p,-d))
  }
}
function door(f,w,h,open){
  for(const k of both){
    const g=placed(f,k*(open?w/2-.065:w/4),open?-.74:-.156,open?-k*pi/2:0,0)
    g.box(0,h/2,0,w/2,h,.114,oak)
    for(let i=0;i<4;i++)panel(g,0,h*(i+.5)/4,.072,w*.419,h*.211,'#45291e','#895638')
    g.ball(-k*w*.16,1.14,.159,.064,.061,.059,'#dcad55')
    f.box(k*(w/2+.046),h/2,-.18,.11,h,.32,bronze)
  }
  f.box(0,h+.067,-.16,w+.21,.144,.32,bronze)
}
function crest(f,y,z,r){
  for(const k of both){
    for(let i=0;i<11;i++){
      const u=(i+.5)/11
      const v=y-r*.96*Math.sin(pi*u)
      f.ball(k*r*(.61+2.58*u),v,z,.196*r,(.19+.13*Math.sin(pi*u))*r,.164*r,i%2?shadow:pale)
    }
    f.ball(k*.76*r,y-.26*r,z,.283*r,.73*r,.243*r,stone)
    f.box(k*.29*r,y-.13*r,z+.28*r,.43*r,1.17*r,.138*r,pale)
    urn(f,k*3.14*r,y-.41*r,z,.211*r,shadow)
  }
  f.ball(0,y-.07*r,z,.68*r,.88*r,.35*r,shadow)
  f.ball(0,y-.39*r,z+.29*r,.49*r,.39*r,.143*r,pale)
  f.box(0,y,z+.39*r,.9*r,.133*r,.126*r,shadow)
  f.box(0,y,z+.39*r,.131*r,1.06*r,.13*r,shadow)
  urn(f,0,y+.72*r,z,.195*r,light)
}
function statue(f,y,z,r){
  f.cyl(0,y+.29*r,z,.105*r,.176*r,.58*r,stone,12)
  f.cyl(0,y+.64*r,z,.148*r,.109*r,.27*r,pale,12)
  for(let i=-3;i<=3;i++)f.beam(i*.039*r,y+.034*r,z+.124*r,i*.024*r,y+.59*r,z+.085*r,.027*r,i%2?pale:stone)
  f.ball(0,y+.875*r,z,.079*r,.117*r,.083*r,stone)
  f.ball(0,y+.86*r,z+.083*r,.014*r,.023*r,.015*r,pale)
  for(const k of both){
    f.ball(.068*r*k,y+.905*r,z-.014*r,.044*r,.098*r,.073*r,shadow)
    f.beam(k*.107*r,y+.72*r,z,k*.183*r,y+.544*r,z+.044*r,.063*r,stone)
    f.beam(k*.183*r,y+.544*r,z+.044*r,k*.06*r,y+(.58+.074*k)*r,z+.141*r,.056*r,light)
  }
}
function balustrade(f,w,y,z,n){
  f.box(0,y,z,w+.09,.183,.49,stone)
  f.box(0,y+.854,z,w+.103,.146,.534,light)
  for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5)
    f.cyl(x,y+.274,z,.057,.116,.365,pale,8)
    f.cyl(x,y+.62,z,.119,.057,.332,light,8)
  }
  f.box(w/2,y+.426,z,.465,1.03,.55,stone)
  f.box(w/2,y+.952,z,.562,.159,.622,light)
}
function bay(f,s,w,{south=false,entry=false,royal=false,niche=false,stair=false,centre=false}={}){
  const r=south?1.126:1.237,y=south?5.02:5.23,d=south?.823:.69
  const half=w/2
  f.box(0,-.58,-d/2+.01,w+.075,1.16,d+.067,shadow)
  for(const k of both){
    f.box(k*(half+r)/2,y/2,-d/2,half-r+.027,y,d,stone)
    if(!south){
      for(let i=0;i<12;i++)f.box(k*(half+r)/2,(i+.5)*y/12,.041,half-r+.048,y/12-.034,.122,i%3?pale:stone)
    }
  }
  spandrel(f,s,r,y,r,d)
  f.box(0,(y+r+8.6)/2,-d/2,w+.05,8.6-y-r,d,stone)
  if(south)arch(f,y,.076,r,r,.24,.16,light)
  else{
    for(let j=0;j<13;j++){
      const a=pi*(j+.5)/13
      f.box(1.513*Math.cos(a),y+1.513*Math.sin(a),.097,.62,.328,.17,j===6?shadow:j%3?pale:stone,0,a)
    }
    arch(f,y,.086,r,r,.226,.084,shadow)
  }
  if(niche||royal){
    const sill=niche?.8:3.58
    f.box(0,(sill+y+r)/2,-.41,r*2,y+r-sill,.53,shadow)
    f.box(0,sill-.04,.012,r*2+.13,.236,.77,pale)
    statue(f,sill+.078,.144,niche?4.11:2.44)
    if(niche)f.box(0,.38,-.32,r*2,.8,.7,stone)
    else{
      door(f,2.08,sill-.21,true)
      crest(f,7.66,.411,.657)
    }
  }else if(south){
    if(entry){
      door(f,2.19,4.92,true)
      crest(f,7.56,.592,.734)
      for(const k of both)arch(f,5.49,.01,.487,k*.49,.17,.083,pale,16)
    }else{
      f.box(0,.644,-.32,r*2,1.294,.697,pale)
      f.box(0,1.31,-.182,r*2+.13,.156,.84,light)
      lights(f,2*r,1.39,3.63,-.24,7,11,true)
    }
    for(const k of both)f.box(k*r,2.57,.061,.129,5.1,.25,light)
    f.box(0,6.208,.162,.38,.393,.302,pale)
  }else{
    const gap=entry?1.96:.878,bottom=entry?0:1.04,top=entry?3.12:3.21
    for(const k of both)f.box(k*(r+gap/2)/2,y/2,-.401,r-gap/2,y,.52,stone)
    f.box(0,(y+top)/2,-.401,gap,y-top,.52,stone)
    if(entry)door(f,gap,top,!stair)
    else{
      f.box(0,bottom/2,-.401,gap,bottom,.52,stone)
      lights(f,gap,bottom,top-bottom,-.316,3,6)
      f.box(0,bottom,-.108,gap+.139,.113,.379,light)
    }
    f.box(0,y,-.144,2*r,.127,.6,shadow)
    for(let j=0;j<12;j++){
      const a=pi*j/6
      f.beam(.11*Math.sin(a),y+.519+.11*Math.cos(a),-.224,.456*Math.sin(a),y+.519+.456*Math.cos(a),-.224,.023,bronze)
    }
    for(let j=-1;j<=1;j+=2)arch(f,y+.519,-.227,.471,j*.471,.17,.094,bronze)
    for(let j=-6;j<=6;j++){
      const a=j*pi/13
      f.beam(0,y,-.245,1.2*Math.sin(a),y+1.2*Math.cos(a),-.245,.037,bronze)
    }
  }
  const wide=niche||stair?.8:2.29
  for(const k of both){
    f.box(k*(w+wide)/4,10.26,-.525,(w-wide)/2+.054,3.34,1.046,pale)
    f.box(k*(wide/2+.047),10.26,.05,.123,3.35,.197,light)
  }
  if(niche){
    f.box(0,10.26,-.5,wide+.1,3.34,1,stone)
    panel(f,0,10.27,.074,2.24,2.97,stone,light,.156)
    panel(f,0,10.27,.168,1.79,2.51,pale,shadow,.11)
  }else{
    lights(f,wide,8.67,3.15,-.29,stair?3:8,11)
    if(!stair)f.box(0,10.26,-.18,.137,3.29,.29,pale)
  }
  f.box(0,12.52,-.464,w+.057,1.23,.954,stone)
  f.box(half,10.347,.095,.605,4.222,.223,stone)
  panel(f,half,10.225,.205,.477,3.57,pale,light)
  f.box(half,12.231,.21,.734,.215,.377,light)
  for(const [h,H,D,col] of [[7.021,.19,.334,shadow],[7.31,.434,.298,pale],[7.63,.146,.409,light],[7.81,.138,.485,lead],
    [8.48,.24,.259,light],[12.27,.185,.309,pale],[12.57,.312,.41,stone],[12.87,.123,.48,shadow],[13.013,.197,.58,light]]){
    f.box(0,h,.04,w+.12,H,D,col)
  }
  for(let j=0;j<11;j++)f.box(w*(j/11-.46),12.77,.292,.116,.123,.179,pale)
  if(!south)balustrade(f,w,13.229,.03,10)
  if(centre){
    arch(f,12.16,.187,1.217,1.25,.201,.154,light)
    for(let j=-5;j<=5;j++)f.beam(0,12.161,.315,1.086*Math.sin(j*.29),12.18+1.09*Math.cos(j*.29),.315,.08,shadow)
    f.ball(0,12.64,.329,.334,.427,.136,light)
  }
}
function schools(t,s){
  const f=placed(t,0,front,0,0),w=radius*2/7
  for(let j=-3;j<=3;j++){
    const g=placed(t,j*w,front,0,0)
    bay(g,s,w,{south:true,entry:!j,niche:Math.abs(j)===3,centre:Math.abs(j)<2})
    if(Math.abs(j)<2){
      g.box(0,14.02,-.11,w+.042,2.91,.638,stone)
      crest(g,14.72,.287,.47)
    }
  }
  for(let i=-3.5;i<=3.5;i++){
    const x=i*w
    f.box(x,.321,.084,.912,.62,.799,stone)
    f.cyl(x,3.68,.116,.31,.398,5.93,pale,16)
    for(const [y,r] of [[.636,.505],[.814,.424],[6.373,.348],[6.848,.511]])f.cyl(x,y,.116,r,r,.145,light,16)
    f.cyl(x,6.632,.116,.474,.322,.469,light,12)
    for(let j=-3;j<=3;j++)f.ball(x+.401*Math.sin(j*.48),6.598,.122+.418*Math.cos(j*.48),.095,.161,.076,pale)
    for(const k of both){
      f.cyl(x+k*.369,6.761,.581,.14,.14,.13,pale,12,0,pi/2)
      f.ball(x+k*.369,6.761,.653,.082,.082,.039,shadow)
    }
    if(Math.abs(i)<2){
      f.box(x,11.581,.119,.617,7.55,.413,pale)
      f.box(x,15.218,.239,.865,.327,.457,light)
    }
  }
  for(const [w,y] of [[24.91,7.846],[11.66,15.49],[11.93,15.74]])f.box(0,y,.097,w,.209,1.08,light)
  for(let j=-16;j<=16;j++)f.box(j*.34,15.332,.484,.179,.169,.247,light)
  for(const k of both){
    const a=[0,18.39,front+.319],b=[k*6.05,15.76,front+.319]
    s.face(pale,a,b,[0,15.76,front+.319])
    f.beam(0,18.39,.409,k*6.14,15.737,.409,.297,light)
    f.beam(0,18.16,.424,k*5.49,15.737,.424,.088,shadow)
    f.beam(k*12.23,13.13,.081,k*5.45,16.414,.081,.279,pale)
    urn(f,k*5.53,16.069,.181,.238,pale)
  }
  for(let i=-9;i<=9;i++){
    const x=i*.135,h=Math.sqrt(1.31**2-x*x)
    f.box(x,15.89+h/2,.349,.139,h,.1,black)
    if(i%2===0)f.box(x,15.89+h/2,.431,.035,h,.06,bronze)
  }
  arch(f,15.896,.451,1.314,1.307,.197,.126,light)
  urn(f,0,18.51,.25,.236,pale)
}
function cupola(t){
  const f=retain(placed(t,0,-.28,0,0),'sheldonian-cupola',1600)
  for(let i=0;i<8;i++){
    const a=i*pi/4,p=placed(f,2.45*Math.sin(a),2.45*Math.cos(a),a,0)
    p.box(0,19.37,0,2.16,2.35,.216,'#e5d9bf')
    for(const k of both)p.box(k*.814,21.86,0,.569,2.88,.262,'#e9e2cf')
    p.box(0,23.68,0,2.16,.891,.28,light)
    for(const [y,d] of [[19.51,.51],[19.73,.38],[20.478,.346],[23.87,.42],[24.11,.548]])p.box(0,y,0,2.14,.148,d,light)
    for(let j=0;j<7;j++)p.box((j-3)*.291,23.973,.217,.138,.136,.204,shadow)
    arch(p,22.669,.028,.549,.585,.33,.123,light)
    for(const k of both)p.box(k*.552,21.56,.044,.092,2.294,.33,pale)
    for(const y of [21.23,21.93,22.66])p.box(0,y,0,1.1,.031,.118,bronze)
    p.box(0,21.79,0,.041,2.61,.119,bronze)
    p.box(.974,22.14,.12,.198,3.55,.237,light)
    urn(p,.967,20.34,.304,.167,copper)
    balustrade(p,2.432,19.045,.487,7)
    p.beam(.936,19.191,.633,.931,20.67,.091,.194,light)
    for(let j=0;j<8;j++){
      const a=j*pi/16,b=a+pi/16
      p.beam(1.02*Math.cos(a),24.27+2.59*Math.sin(a),2.48*Math.cos(a)-2.45,1.02*Math.cos(b),24.27+2.59*Math.sin(b),2.48*Math.cos(b)-2.45,.073,'#51867b')
    }
  }
  for(let j=0;j<8;j++){
    const a=j*pi/16,b=a+pi/16
    f.cyl(0,24.26+1.295*(Math.sin(a)+Math.sin(b)),0,2.665*Math.cos(b),2.665*Math.cos(a),
      2.59*(Math.sin(b)-Math.sin(a)),copper,8,0,0,pi/8)
  }
  f.cyl(0,27.51,0,.031,.068,1.78,black,10)
  f.ball(0,27.041,0,.254,.269,.254,'#dca344')
  f.box(0,28.044,0,1.26,.069,.066,black)
  f.box(.423,28.1,0,.437,.288,.045,black)
  for(const k of both)f.beam(-.71,28.044,0,-.382,28.044+.114*k,0,.043,black)
}
function roof(t,s){
  // Shared break line between the lead fan and the long slopes. Leave
  // the centre open to the cupola stair rather than capping the drum.
  const section=[[0,18.77],[4.68,18.01],[9.72,15.32],[12.33,13.29]]
  for(const k of both){
    for(let j=1;j<section.length;j++){
      const [x,y]=section[j-1],[u,v]=section[j]
      const start=j===1?2.14:0
      s.face(j===1?'#806664':lead,[k*x,y,start],[k*x,y,front],[k*u,v,front],[k*u,v,start])
      if(j===1)s.face(lead,[k*2.16,18.42,0],[k*2.16,18.42,start],[k*u,v,start],[k*u,v,0])
      s.face(stone,[k*x,y,front],[k*u,v,front],[k*u,12.99,front],[k*x,12.99,front])
      t.beam(k*u,v,0,k*u,v,front,.073,seam)
      for(let i=0;i<20;i++){
        const z=(i+.5)*front/20
        if(z>start)t.beam(k*x,y,z,k*u,v,z,.043,seam)
      }
    }
  }
  for(const k of both){
    s.face(lead,[k*4.68,18.01,0],[k*9.72,15.32,0],[k*12.41,13.29,0])
  }
  for(let j=0;j<18;j++){
    const a=j*pi/18,b=a+pi/18
    const p=(a,r,y)=>[r*Math.cos(a),y,-r*Math.sin(a)]
    s.face(lead,p(a,2.13,18.47),p(a,4.68,18.01),p(b,4.68,18.01),p(b,2.13,18.47))
    s.face(j%2?lead:'#908989',p(a,4.68,18.01),p(a,12.41,13.29),p(b,12.41,13.29),p(b,4.68,18.01))
    t.beam(...p(a,4.68,18.031),...p(a,12.41,13.313),.079,seam)
  }
  cupola(t)
}
export function sheldonian(){
  const m=site(0,0,...centre,-bearing),t=placed(m,0,0,0,datum-m.height),s=surfaces()
  t.block(0,front/2,radius*2,front)
  const pitch=.321,stop=-radius*Math.tan((pi-9*pitch)/2)
  for(let j=-4;j<=4;j++){
    const a=pi+j*pitch
    const f=placed(t,radius*Math.sin(a),radius*Math.cos(a),a,0)
    const w=2*radius*Math.tan(pitch/2)
    f.block(0,-radius/2,w,radius)
    bay(f,s,w,{royal:!j})
    // Oxford History, Oxford Inscriptions, Sheldonian Theatre.
    const words=['CAROLUS II','D • G • MAG • BRI','','FRAN • ET HIB','REX FI • DEF']
    if(j&&Math.abs(j)<3)f.sign(words[j+2],0,7.31,.211,w-.15,.366,stone,'#694f38')
  }
  for(const k of both){
    const edges=[stop,1.59,5.43,9.26,12.98,front]
    for(let i=1;i<edges.length;i++){
      const z=(edges[i-1]+edges[i])/2,w=edges[i]-edges[i-1]
      const f=placed(t,k*radius,z,k*pi/2,0)
      if(i===5)f.box(0,6.11,-.48,w,13.97,1,stone)
      else bay(f,s,w,{entry:i===1||i===4,stair:i===4})
    }
    for(const [z,a] of [[.03,k*pi/2],[-12.1,pi]]){
      if(z<0&&k<0)continue
      const x=z<0?0:k*radius
      for(let j=0;j<4;j++){
        const f=placed(t,x,z,a,0),h=-j*.15,v=.17+j*.34
        f.box(0,h-.334,v,2.49+.146*j,.668,.35,pale)
        if(z<0)rectangle(-1,z-v-.17,1,z-v+.17,h)
        else rectangle(x+k*(v-.17),-.8,x+k*(v+.17),.8,h)
      }
    }
  }
  for(let j=0;j<2;j++){
    t.box(0,-.29-j*.137,15.18+j*.43,2.67+j*.28,.58,.44,light)
    rectangle(-1,14.96+j*.43,1,15.39+j*.43,-j*.137)
  }
  schools(t,s);roof(t,s);s.finish(t);sheldonianHall(t)
}
