import {eynshamLanes} from './eynshamLanes.js'
import {acreEnd} from './eynshamAcre.js'
import {eynshamMarket} from './eynshamMarket.js'
import {eynshamGardens} from './eynshamGardens.js'
import {boundary} from './ducklington.js'
import {site} from '../../core/site.js'
import {tree} from '../../landscape/trees.js'
import {parcel,path,lawn} from '../../landscape/cover.js'
import {face,pitch,run,opening,oak,trim,iron,pi,sides,slate,gilt} from '../../architecture/range.js'
import {crest,lancet} from '../../colleges/collegeGothic.js'
import {masonry} from '../../architecture/materials.js'

// Eynsham, 1908. OS 25-inch SP4309 at BM 224.7, EA 1 m DSM less DTM,
// E442700–443700 N208850–210050. The north aisle, clock and projecting
// porch follow Eynsham Image Archive 2016 (26 April 1908, looking SW).
// Compare 2017 (catalogued 1919, looking SE) for tracery, railing and
// shaft only. Retain the high round dial shown in 2016.
// Eynsham Record 5 (1988), p.34, correction. NHLE 1048964, Kelly's,
// Leicester p16445coll4/51807 p.102. Exclude the 1915 organ chamber
// (VCH Oxford XII, Eynsham: Churches). Lost fittings and graves inferred.
const stone='#c6b695',dress='#d6c7aa',tile='#786c5e'

function clock(n){
  n.cyl(0,10.99,.1,.97,.97,.19,dress,32,0,pi/2)
  n.cyl(0,10.99,.22,.87,.87,.1,'#2d3538',32,0,pi/2)
  for(let i=0;i<12;i++){
    const a=i*pi/6
    n.box(.704*Math.sin(a),10.99+.704*Math.cos(a),.29,.055,.19,.036,gilt,0,-a)
  }
  n.beam(0,10.99,.34,-.39,11.25,.34,.085,gilt)
  n.beam(0,10.99,.34,.57,11.36,.34,.057,gilt)
  n.ball(0,10.99,.34,.102,.102,.09,gilt)
}

function buttress(f,x,h){
  masonry(f,x,h/2-.56,.28,.61,h+1.12,.61,stone)
  f.box(x,.5,.38,.79,.21,.81,dress)
  f.box(x,h,.31,.72,.19,.79,dress,0,0,.42)
  f.box(x,h*.56,.61,.66,.15,.19,dress)
  f.obstacle(x,.3,.65,.67)
}

// The three openings and foliated heads under the weatherings are
// clearest in Archive 2017. Simplified stone cusps, leaded-in gutters.
function bellStage(f){
  crest(f,5.21,17.42,4)
  lancet(f,0,13.57,2.03,3.46,3,1.33)
  for(const x of [-.676,0,.676]){
    for(const y of [13.82,14.19,14.56,14.93,15.28])
      f.box(x,y,.261,.565,.09,.176,'#756c57',0,0,.46)
    for(const k of sides)f.beam(x+k*.305,15.24,.297,x,15.68,.297,.097,dress)
  }
  for(const [x,y] of [[0,16.48],[-.368,16.01],[.368,16.01]]){
    f.cyl(x,y,.256,.28,.28,.112,dress,12,0,pi/2)
    f.cyl(x,y,.32,.192,.192,.035,iron,12,0,pi/2)
    for(const k of sides)f.ball(x+k*.143,y+.065,.342,.059,.057,.048,dress)
  }
  for(const k of sides){
    f.box(k*2.28,17.16,.43,.32,.34,.61,stone,0,0,.22)
    f.ball(k*2.28,17.03,.77,.194,.188,.211,stone)
    f.box(k*2.28,17.025,.96,.182,.079,.05,iron)
    f.box(k*1.22,15.7,.16,.36,.149,.39,dress)
  }
}

function church(){
  // The tower occupies the westernmost bay of the *north aisle*.
  const s=site(0,0,-7708.6,-2727.16,.064)
  function body(x,z,w,d,h,ashlar=false){
    masonry(s,x,h/2-.67,z,w,h+1.34,d,stone,0,ashlar?'ashlar':'rubble')
    s.box(x,.44,z,w+.17,.184,d+.17,dress)
    s.block(x,z,w,d)
  }
  body(2.6,-5.35,5.2,5.1,17.52,true)
  for(const h of [5.2,9.92,13.17])s.box(2.6,h,-5.35,5.48,.15,5.38,dress)
  for(let i=0;i<4;i++){
    const f=face(face(s,2.6,-5.35,i*pi/2),0,i%2?2.6:2.55)
    bellStage(f)
    if(i===2){
      clock(f)
      lancet(f,0,5.95,.52,1.6,1,.43)
      buttress(f,2.22,12.67)
    }else if(i===3){
      lancet(f,0,1.47,2.2,3.45,3,1.54)
      lancet(f,0,6.18,.54,1.38,1,.47)
      buttress(f,-2.24,12.84)
    }
  }
  s.box(4.75,4.65,-7.66,1.66,10.6,1.61,stone)
  s.obstacle(4.75,-7.66,1.66,1.61)
  s.cyl(4.75,14.25,-7.66,.96,.96,8.85,stone,8,0,0,pi/8)
  for(const h of [9.94,13.16,17.44,18.7])s.cyl(4.75,h,-7.66,1.04,1.04,.17,dress,8,0,0,pi/8)
  for(const h of [3,7,10.87,15.5])s.box(4.75,h,-8.565,.15,.91,.07,iron)
  body(11.34,.35,22.68,6.3,9.32)
  pitch(s,11.34,9.32,.35,22.68,6.3,.94,tile,stone)
  lancet(face(s,0,.35,-pi/2),0,1.76,4.32,6.3,5,1.72)
  for(const k of sides){
    const north=k<0,d=north?3.54:4.7,len=north?17.48:22.68
    const x=22.68-len/2,z=.35+k*3.15
    body(x,z+k*d/2,len,d,5.41)
    s.box(x,6.15,z+k*d/2,len+.09,.16,Math.hypot(d,1.5)+.16,slate,0,0,k*Math.atan2(1.5,d))
    for(const j of sides)s.gable(x+j*(len/2-.09),5.4,z,.18,1.51,2*d,stone)
    const side=face(s,0,z+k*d,north?pi:0),upper=face(s,0,z,north?pi:0)
    side.box(k*x,5.34,.05,len,.23,.35,dress)
    for(let i=0;i<4;i++){
      const u=k*(7.45+i*4.33)
      lancet(upper,u,7.56,1.41,1.38,2,.31)
      upper.box(u,9,.09,1.86,.15,.34,dress)
    }
    for(const u of north?[9.95,14.09,18.24,22.24]:[.42,5.26,10.77,16.75,22.27])buttress(side,k*u,4.72)
    if(north){
      for(const u of [-12,-16.21,-20.21])lancet(side,u,1.26,2.55,3.55,3,.94)
      for(let i=0;i<28;i++)side.ball(-9.87-i*.46,5.32,.24,.089,.086,.08,trim)
    }else{
      for(const u of [2.75,13.79,19.58])lancet(side,u,1.27,2.4,3.27,u<5?3:2,1.1)
      lancet(side,7.92,0,1.78,2.88,1,.85)
      side.box(7.92,.9,.23,1.71,2.27,.14,oak)
      for(const h of [.53,1.52])side.box(7.92,h,.31,1.67,.091,.046,iron)
      lancet(face(s,22.68,5.77,pi/2),0,1.18,2.37,3.51,2,1.09)
      lancet(face(s,0,5.77,-pi/2),0,1.42,1.56,3.32,2,1.08)
    }
  }
  body(7.38,-8.37,4.26,4.06,5.78)
  const p=face(s,7.38,-10.4,pi)
  pitch(face(s,7.38,-8.37,pi/2),0,5.78,0,4.17,4.26,.89,tile,stone)
  for(const k of sides){
    crest(face(s,7.38+k*2.11,-8.37,k*pi/2),4,5.57,4)
    p.beam(k*2.25,5.8,.12,0,6.84,.12,.24,dress)
    buttress(p,k*1.89,4.61)
  }
  lancet(p,0,0,2.19,3.15,1,.83)
  // Deep, two-order porch arch and timber doors below the upper room.
  p.box(0,.03,.43,2.28,.18,.76,dress)
  for(const k of sides){
    p.box(k*1.317,1.02,.229,.163,2.59,.394,dress)
    p.box(k*1.317,2.32,.289,.31,.172,.459,dress)
    for(let i=0;i<6;i++){
      const x=k*(i+.5)*.175,h=2.32+.805*Math.sqrt(1-(x/1.09)**2)
      p.box(x,h/2,.211,.162,h,.104,oak)
      const a=i/6,b=(i+1)/6
      p.beam(k*1.317*(1-a*a),2.32+a,.321,k*1.317*(1-b*b),2.32+b,.321,.152,dress)
    }
    for(const y of [.58,1.84]){
      p.box(k*.66,y,.281,.86,.08,.051,iron)
      for(const j of sides)p.beam(k*.52,y,.29,k*.31,y+j*.174,.29,.052,iron)
    }
    p.ball(k*.142,1.19,.31,.078,.078,.053,iron)
  }
  opening(p,0,4.62,.94,1.28,2,0)
  p.box(0,6.94,0,.116,.94,.16,dress)
  p.box(0,7.12,0,.63,.119,.16,dress)
  body(29.03,.49,12.7,6.98,5.82)
  pitch(s,29.03,5.82,.49,12.7,6.98,4.24,tile,stone)
  lancet(face(s,35.38,.49,pi/2),0,1.33,3.68,6.73,4,2.16)
  const south=face(s,0,3.98)
  for(const u of [24.63,29.63,33.6])lancet(south,u,1.37,1.94,3.27,2,1.13)
  lancet(south,27.19,.03,1.06,2.47,1,.67)
  south.box(27.19,.87,.196,1,1.89,.12,oak)
  body(26.89,-5.47,4.97,4.94,5.17)
  pitch(face(s,26.89,-5.47,pi/2),0,5.17,0,4.94,4.97,2.9,tile,stone)
  for(const u of sides)lancet(face(s,26.89,-7.94,pi),u,1.21,.68,2.94,1,.72)
  lancet(face(s,32.57,-3,pi),0,1.45,1.91,3.31,2,1.12)
}

function railing(a,b,A,B,h){
  const f=run(a,b,A,B),n=Math.ceil(f.w/.184)
  f.box(0,-.15,0,f.w,.69,.25,stone)
  f.obstacle(0,0,f.w,.25)
  for(let j=0;j<=n;j++){
    const x=f.w*(j/n-.5)
    f.box(x,h*.5+.08,0,.032,h,.032,iron)
    f.cyl(x,h+.15,0,.004,.044,.143,iron,5)
  }
  for(const y of [.29,h-.101])f.box(0,y,0,f.w,.05,.062,iron)
  for(let i=0;i<n;i+=9){
    const x=f.w*(i/n-.5)
    f.box(x,h*.47,0,.064,h+.42,.064,iron)
    f.ball(x,h+.223,0,.065,.084,.065,iron)
    if(i+4<n)f.beam(x,.2,0,x+.69,h-.101,0,.038,iron)
  }
}

function graveyard(g){
  parcel([[-7739,-2710],[-7709,-2736],[-7652,-2711],[-7655,-2676],[-7686,-2670],[-7691,-2644],[-7745,-2649]],lawn)
  path([[-7703,-2717],[-7704,-2682],[-7707,-2664],[-7712,-2647]],1.54)
  path([[-7706,-2673],[-7692,-2673],[-7650,-2671],[-7582,-2677],[-7487,-2667]],1.31)
  boundary([[-7674,-2715],[-7650,-2708],[-7650,-2677],[-7687,-2674]],1.14)
  boundary([[-7690,-2669],[-7691,-2641],[-7709,-2642]],1.04)
  boundary([[-7714,-2642],[-7746,-2646]],1.04)
  railing(-7710,-2736.2,-7703.4,-2735.7,1.07)
  railing(-7699.1,-2735.4,-7693.8,-2734.9,1.07)
  for(const [a,b] of [[-7703.4,-2735.7],[-7699.1,-2735.4]]){
    const post=site(0,0,a,b,.064)
    post.box(0,.57,0,.182,1.734,.182,iron)
    for(const y of [.21,1.33,1.439])post.box(0,y,0,.25,.066,.25,iron)
    post.ball(0,1.564,0,.103,.127,.103,iron)
    post.obstacle(0,0,.25,.25)
  }
  for(let i=0;i<12;i++)for(let j=0;j<8;j++){
    const v=(i*11+7*j)%17
    if(v<5)continue
    const a=-7738+6.87*i+.093*v,b=-2709+4.28*j+.16*v
    if(Math.abs(a+7704)<3)continue
    const f=site(0,0,a,b,.063)
    if(v===7||v===13){
      masonry(f,0,.14,0,1.94,1.32,.83,stone)
      f.box(0,.86,0,2.06,.15,.98,dress)
      f.obstacle(0,0,2.1,1)
    }else{
      const h=.53+.036*v
      f.box(0,h/2-.14,0,.139,h+.28,.73,dress)
      f.cyl(0,h,0,.364,.364,.14,dress,16,pi/2)
      f.box(0,.06,0,.33,.19,.87,stone)
      f.obstacle(0,0,.32,.85)
    }
  }
  for(const p of [[-7670,-2682,10],[-7727,-2662,7],[-7697,-2710,5],[-7657,-2697,9]])tree(g,...p)
  for(const [a,b,h] of [[-7740,-2704,8],[-7739,-2686,6.5],[-7696,-2655,7.2],[-7680,-2709,6]])
    tree(g,a,b,h,4,true)
}

export function eynsham(g){
  church()
  graveyard(g)
  eynshamMarket(railing)
  acreEnd(g)
  eynshamLanes(g)
  eynshamGardens(g)
}
