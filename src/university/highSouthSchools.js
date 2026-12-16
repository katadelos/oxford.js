import {run,face,shell,wall,opening,door,pediment,arch,ash,trim,stone,shadow,slate,pane,iron,lead,sides,pi,surface} from '../districts/central/highSouthStone.js'

// The High Street entrance follows Jackson's engraving, including the open
// lantern, the advance of the corner bays and the five registers of lights.
// The carvings are reduced reliefs. The tall room roofs follow the EA DSM.
function pinnacle(f,x,y){
  f.box(x,y+.34,.18,.305,.74,.301,ash)
  f.box(x,y+.699,.18,.409,.127,.415,trim)
  f.cyl(x,y+1.271,.18,.037,.249,1.044,trim,4)
  f.ball(x,y+1.826,.18,.113,.165,.113,trim)
}
function chimney(f,x,y,z){
  f.box(x,y,z,1.714,5.235,.832,stone)
  for(let i=-1;i<=1;i++)f.box(x+i*.638,y,z,.477,5.313,1.068,trim)
  for(const dy of [1.911,2.329])f.box(x,y+dy,z,1.981,.191,1.216,trim)
}
function crest(f,x,y,r){
  f.cyl(x,y,.243,r,r,.188,shadow,8,0,pi/2)
  f.box(x,y,.367,r*1.148,r*1.14,.133,ash)
  f.box(x,y,.464,r*1.216,.109,.133,trim)
  f.box(x,y,.462,.107,r*1.231,.145,trim)
}
function screen(f,w,h,n){
  for(const dy of [0,1.443])f.box(0,h+dy,.069,w+.16,.217,.531,trim)
  for(let i=0;i<=n;i++){
    f.box((i/n-.5)*w,h+.693,.082,.176,1.357,.327,trim)
    if(i<n){
      const u=((i+.5)/n-.5)*w
      for(const k of sides)f.beam(u+k*w/(n*2),h+.968,.095,u,h+1.416,.095,.146,ash)
    }
  }
  for(const k of sides)pinnacle(f,k*w*.48,h+1.322)
}
function lantern(f){
  const c='#69675c'
  f.cyl(0,18.146,-6.3,1.877,1.877,4.227,stone,8)
  for(const [h,r] of [[19.976,1.799],[22.582,1.244]]){
    f.cyl(0,h,-6.3,r*1.141,r*1.141,.249,trim,8)
    f.cyl(0,h+2.447,-6.3,r*1.05,r*1.22,.363,c,8)
    for(let i=0;i<8;i++){
      const u=i*pi/4
      const b=face(f,r*Math.sin(u),r*Math.cos(u)-6.3,u)
      b.cyl(0,h+1.226,0,.156,.192,2.427,ash,8)
      for(const k of sides)b.beam(0,h+1.858,0,k*r*.354,h+2.331,-r*.148,.213,trim)
    }
  }
  f.cyl(0,25.861,-6.3,.225,1.593,1.884,c,8)
  f.cyl(0,26.948,-6.3,.118,.458,.969,c,8)
  f.cyl(0,27.771,-6.3,.046,.077,1.487,iron)
  f.box(0,28.093,-6.3,.996,.073,.091,iron)
}
function porch(f){
  f.box(0,2.873,.925,6.355,6.213,2.146,stone)
  f.block(0,1,6.38,2)
  const p=face(f,0,2)
  p.box(0,1.563,.058,2.356,3.796,.137,iron)
  p.cyl(0,3.432,.078,1.179,1.179,.114,iron,28,0,pi/2)
  arch(p,0,3.414,1.235,1.253,.224,.213)
  for(const x of [1.331,2.847,-1.331,-2.847]){
    p.cyl(x,1.706,.338,.167,.232,3.542,trim,10)
    for(const y of [.424,3.408])p.box(x,y,.309,.581,.333,.579,trim)
  }
  for(const k of sides){
    p.box(k*2.116,2.017,.066,1.047,2.354,.134,iron)
    crest(p,k*2.056,4.16,.552)
  }
  p.box(0,4.981,.231,6.753,.281,.71,trim)
  screen(p,6.292,4.961,11)
  p.box(0,6.655,.218,2.847,3.174,.274,ash)
  crest(face(p,0,.185),0,6.443,.938)
  pediment(face(p,0,.358),0,8.007,3.153,.812)
  pinnacle(p,0,8.691)
}
function entrance(){
  const f=run(881.55,266.45,845.89,259.94)
  shell(f,12.781,14.087,4.985,ash,slate)
  for(const y of [.679,1.628,12.977,13.971])f.box(0,y,.103,f.w,.249,.428,trim)
  const span=f.w/5
  for(let i=-2;i<=2;i++){
    const x=i*span,corner=Math.abs(i)===2
    const b=face(f,x,corner?1.085:0)
    if(corner){
      f.box(x,6.432,.474,span,15.287,1.214,ash)
      f.obstacle(x,.549,span,1.121)
      for(const y of [.612,1.644,12.758,13.927])b.box(0,y,0,span+.22,.252,.424,trim)
      screen(b,span,14.009,8)
      chimney(f,x,16.881,-1.664)
      chimney(f,x,16.881,-10.254)
      const k=Math.sign(i),end=face(f,k*f.w/2,-5.643,k*pi/2)
      screen(end,13.55,14.022,14)
      for(let a=-1;a<=1;a++)for(const y of [4.2,10.913])opening(end,a*3.761,y,1.987,3.358,2,1)
      pediment(end,0,14.253,11.536,4.762)
      opening(end,0,16.251,1.243,2.291,2,1)
    }
    opening(b,0,7.155,5.161,10.226,4,4)
    for(let j=0;j<5;j++)for(let n=0;n<4;n++){
      const u=(n-1.5)*1.296,y=3.772+j*2.026
      for(const k of sides)b.beam(u+k*.632,y-.141,.193,u,y+.343,.193,.093,ash)
      if(corner&&j===2)crest(b,u,y-.563,.486)
    }
    for(const k of sides){
      const u=k*(span/2-.217)
      b.box(u,6.601,.224,.449,14.599,.577,trim)
      for(const y of [1.362,7.543,13.131])b.box(u,y,.317,.596,.257,.769,stone)
      if(!corner)pinnacle(b,u,13.987)
    }
  }
  porch(f)
  lantern(f)
}
function delegacy(){
  const s=run(906.4,270.32,885.57,267.15)
  shell(s,10.87,10.949,4.014)
  for(const y of [.851,4.106,4.627,7.811])s.box(0,y,.121,s.w,.19,.451,trim)
  for(const i of [-1,0,1]){
    const w=s.w/3,x=i*w,b=face(s,x,0)
    const roof=face(b,0,-2.5,pi/2)
    for(const k of sides){
      roof.box(0,12.934,k*w/4,5.172,.144,Math.hypot(w/2,4.027),slate,0,0,k*Math.atan2(8.054,w))
      b.box(k*2.748,6.224,.073,1.217,2.887,.203,shadow)
      crest(b,k*2.748,6.142,.485)
      for(const dx of [2.133,2.991,3.413])b.box(k*dx,6.268,.259,.129,3.036,.195,trim)
    }
    b.gable(0,10.924,-.051,.312,4.096,w,ash,pi/2)
    for(const k of sides)b.beam(k*w/2,10.939,.086,0,15.064,.086,.177,trim)
    pinnacle(b,0,14.713)
    opening(b,0,9.526,3.127,2.854,4,1)
    pediment(b,0,11.145,3.517,1.102)
    opening(b,0,6.212,3.342,2.103,4,0)
    if(i)opening(b,0,2.472,2.126,2.096,3,1)
    else{
      door(b,0,1.83,3.126)
      arch(b,0,3.005,1.041,.751,.242,.196)
    }
    if(i)chimney(s,x,13.773,-6.188)
  }
  const end=face(s,-s.w/2,-5.437,-pi/2)
  for(const j of sides)for(const y of [2.612,6.438,9.679])opening(end,j*2.28,y,2.105,2.488,3,1)
}
function range(a,b,A,B,d,n){
  const s=run(a,b,A,B),r=shell(s,d,13.118,5.838,stone,slate)
  for(const f of [s,r]){
    for(const y of [1.082,4.883,12.853])f.box(0,y,.119,s.w,.247,.483,trim)
    for(let i=0;i<n;i++){
      const x=((i+.5)/n-.5)*s.w
      opening(f,x,2.841,2.23,2.516,3,1)
      opening(f,x,8.837,3.17,6.149,4,3)
      f.box(x-s.w/(2*n),6.132,.144,.516,13.998,.879,ash)
    }
  }
  return s
}
export function examinationSchools(g){
  entrance()
  delegacy()
  range(892.4,279.49,837.69,270.44,13.884,10)
  range(839.16,316.5,846.75,284.87,14.177,6)
  range(885.7,324.41,823.64,311.97,11.62,12)
  wall(885.541,267.158,881.332,266.49,3.043)
  wall(845.923,259.916,839.671,258.705,3.727)
  wall(903.712,280.894,886.81,336.518,2.193)
  wall(886.81,336.518,882.868,335.562,2.193)
  surface(g,863.63,304.92,41.42,28.31,.192,.062,'#bdac92')
  surface(g,873.91,306.6,19.307,22.961,.192,.098,'#77814d')
}
