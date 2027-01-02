// Hall’s 67/C/6/2, sheet 3, existing stores only. The hatch cover,
// stillages, lead service runs, bin divisions and lighting are inferred.
import {timber} from '../../architecture/craft/timber.js'
import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {loft} from '../../architecture/geometry/surfaces.js'
import {gasPendant} from '../../architecture/sittingRoom.js'
import {origin,rise} from '../../survey/chequers.js'
import {beer,wine,wineDoor,drop,treads,cellarBed,crossCut} from '../../survey/chequersCellar.js'
import {cask} from './hanleySquares.js'

const wall=material('brick','#935944'),wash=material('render','#c8bfa6')
const oak=material('wood','#705035'),deal=material('wood','#a77848'),iron=material('iron','#47443b')
const flags=material('weatheredAshlar','#918572'),brass=material('brass','#ac813a')
const glass=material('glaze','#2a3321')
const pi=Math.PI

function stillage(f,x,z,yaw,count){
  const p=placed(f,x,z,yaw,0)
  for(const k of [-1,1]){
    timber(p,[-count*.377,.25,k*.23],[count*.377,.25,k*.23],{width:.124,depth:.095,chamfer:.007,colour:oak})
    for(let i=0;i<=count;i++){
      const u=(i-count/2)*.722
      p.box(u,.094,k*.23,.112,.188,.136,oak)
      p.box(u,.192,k*.23,.153,.02,.14,iron)
      if(k===1)p.box(u,.116,0,.068,.083,.456,deal)
    }
  }
  for(let i=0;i<count;i++){
    const u=(i-(count-1)/2)*.74
    const vat=placed(p,u,0,0,.605)
    cask(vat,true)
    for(const k of [-1,1]){
      p.box(u+k*.15,.322,0,.08,.044,.583,oak,0,k*.445)
    }
    vat.cyl(.024,-.147,.405,.018,.021,.056,brass,20,0,pi/2)
    vat.cyl(.024,-.147,.451,.026,.026,.092,brass,20)
    vat.cyl(.024,-.096,.451,.009,.013,.039,iron,16)
    vat.box(.024,-.077,.451,.087,.009,.022,brass)
    vat.cyl(.024,-.147,.49,.015,.018,.08,brass,16,0,pi/2)
    vat.cyl(.024,-.162,.526,.014,.016,.057,brass,16)
  }
}

function bins(f){
  const x=wine[2][0]+.37
  for(let i=0;i<5;i++){
    const z=wine[0][1]-.33-i*.49
    f.box(x,.82,z,.396,1.64,.041,oak)
    for(let j=0;j<6;j++){
      const y=.137+j*.281
      f.box(x+.182,y,z,.049,.049,.046,deal)
      f.cyl(x+.21,y,z,.006,.006,.015,iron,10,pi/2,pi/2)
      if(i===4)continue
      f.box(x,y,z-.245,.377,.032,.451,deal)
      const rows=(i+j)%4===1?1:2
      for(let r=0;r<rows;r++)for(let k=0;k<5-r;k++){
        const p=placed(f,x+.086,z-.245+.084*(k-2+r/2),pi/2,y+.058+r*.073)
        const bottle=p
        // Neck outwards, base towards the wall. Racked on its side.
        const profile=[[-.252,.001],[-.262,.035],[-.26,.04],[-.091,.04],[-.068,.038],
          [-.049,.031],[-.037,.017],[-.024,.014],[.026,.013],[.027,.016],[.038,.016],[.04,.01]]
        loft(bottle,reliefColour(glass),profile.map(([d,a])=>Array.from({length:18},(_,m)=>
          [a*Math.cos(m*pi/9),a*Math.sin(m*pi/9),d])),{caps:true})
        p.cyl(0,0,.041,.009,.009,.006,oak,16,0,pi/2)
      }
    }
  }
}

function stores(f){
  const [n,front]=beer[0],[s,back]=beer[3],[end,far]=wine[2]
  const height=-cellarBed-.188
  function run([x,z],[u,v],paint=wall){
    const len=Math.hypot(x-u,z-v)
    f.box((x+u)/2,height/2,(z+v)/2,len+.036,height,.22,paint,Math.atan2(z-v,u-x))
  }
  const [left,right]=[drop[2][0],drop[0][0]]
  run([n,front],[right,front])
  run([left,front],[s,front])
  for(let i=0;i<3;i++)run(beer[i],beer[i+1])
  for(let i=1;i<4;i++)run(wine[i],wine[(i+1)%4])
  run([s,front],[s,wineDoor+.484])
  run([s,wineDoor-.484],[s,far])
  f.box(s,2.023,wineDoor,.244,.278,1.276,flags)
  for(const k of [-1,1]){
    f.box(s,.941,wineDoor+k*.456,.233,1.882,.057,oak)
    f.box(s+.119,.934,wineDoor+k*.477,.029,1.868,.112,deal)
  }
  f.box(s,1.861,wineDoor,.23,.052,.876,oak)
  // Jointed flags, brick plinth and oak joists. End the short joists
  // at the doubled header beneath the lounge partition.
  function floor(x,z,u,v){
    const m=Math.ceil((u-x)/.62),r=Math.ceil((v-z)/.43),w=(u-x)/m,d=(v-z)/r
    f.box((x+u)/2,-.066,(z+v)/2,u-x,.094,v-z,wash)
    for(let i=0;i<m;i++)for(let j=0;j<r;j++)
      f.box(x+(i+.5)*w,-.021,z+(j+.5)*d,w-.006,.042,d-.005,flags)
  }
  floor(s,back,n,front)
  floor(left,front,right,drop[1][1])
  floor(end,far,s,wine[0][1])
  for(let i=0;i<13;i++){
    const x=s+.23+i*.456
    const from=x> -8.04?-5.13:back
    timber(f,[x,height-.065,from],[x,height-.065,front],{width:.085,depth:.132,chamfer:.005,colour:oak})
  }
  // House the trimmer in the floor build-up. Its underside must clear
  // the last going, 2.115 m below the boards, at the lounge return.
  f.box(-8.112,height+.037,-5.802,.144,.132,1.589,oak)
  f.box(-7.05,height-.065,-5.19,1.98,.132,.11,oak)
  f.box((s+end)/2,height-.065,(far+wine[0][1])/2,s-end,.13,.143,oak)
  // Keep the stair open up to the door under the house stair.
  for(const {top,points} of treads){
    const h=top-cellarBed
    loft(f,reliefColour(wall),[0,h-.044].map(y=>points.map(([x,z])=>[x,y,z])),{smooth:false,caps:true})
    loft(f,reliefColour(oak),[h-.044,h].map(y=>points.map(([x,z])=>[x,y,z])),{smooth:false,caps:true})
  }
  f.box(-7.32,1.52,-5.44,.084,3.04,.084,oak)
  f.ball(-7.32,3.051,-5.44,.061,.056,.061,deal)
  // Winder rail returns to a pair of framed cheeks beneath the upper stair.
  f.box(-6.38,.757,-5.68,.34,1.514,1.08,wall)
  f.box(-6.38,2.478,-5.68,.34,1.932,1.08,oak)
  f.box(-7.68,.409,-5.284,.72,.818,.306,wall)
  f.box(-7.68,.831,-5.284,.77,.058,.334,flags)
  for(let i=0;i<6;i++)f.box(-7.38-.12*i,1.605,-5.284,.119,1.49,.306,oak)
  for(const y of [.91,2.058]){
    f.box(-7.68,y,-5.113,.714,.099,.036,deal)
    for(const x of [-7.989,-7.37])f.cyl(x,y,-5.092,.006,.006,.008,iron,12,0,pi/2)
  }
  f.box(-7.348,1.56,-6.345,1.584,1.58,.25,wall)
  const grip=[[-6.612,2.942,-5.29],[-6.612,2.665,-5.685],[-6.831,2.452,-6.022],
    [-7.233,2.132,-6.154],[-7.877,1.291,-6.154],[-8.174,.943,-6.154]]
  for(const [i,p] of grip.entries()){
    if(i)f.beam(...grip[i-1],...p,.039,deal)
    f.ball(...p,.023,.023,.023,deal)
    if(i===0||i===1)f.beam(...p,-6.54,p[1]-.046,p[2],.018,iron)
    if(i===3||i===4)f.beam(...p,p[0],p[1]-.05,-6.243,.018,iron)
  }
  f.box(-8.168,.495,-6.154,.071,.99,.071,oak)
  // The shallow drop is closed at yard level. Two shoes guide a
  // barrel clear of the handholds at the foot.
  for(let i=0;i<3;i++)run(drop[i],drop[i+1])
  const [mid]=crossCut.site(0,0)
  const length=drop[1][1]-front
  for(let i=0;i<8;i++)f.box(mid-.49+i*.14,height-.058,front+length/2,.137,.116,length,oak)
  for(const k of [-1,1]){
    f.box(mid+k*.36,height-.147,front+length/2,.083,.084,length,iron)
    f.box(mid+k*.24,.832,front+length*.46,.088,.096,2.195,oak,0,0,-.65)
  }
  f.box(mid,.127,front+.102,.935,.254,.213,oak)
  f.box(mid,.754,front+1.067,.972,1.505,.183,wall)
  // Recess the joint beneath the limewashed footings. Stop each
  // length against a return, leaving the beer drop clear.
  for(const [x,u] of [[s,left],[right,-7.7]]){
    f.box((x+u)/2,1.353,-2.757,u-x,.085,.099,flags)
    f.box((x+u)/2,1.824,-2.737,u-x,.857,.089,wash)
  }
  f.box(mid,1.314,-2.71,right-left+.122,.142,.223,oak)
  stillage(f,-8.026,-3.179,pi,4)
  stillage(f,-10.264,-6.108,0,3)
  cask(placed(f,-11.344,-3.27,0,.395))
  bins(f)
  gasPendant(f,-9.43,-4.43,height,1.715,{enclosure:'hood'})
  gasPendant(f,-12.621,-5.36,height,1.733,{enclosure:'hood'})
}

export function chequersCellar(){
  const f=site(-3.82,0,...origin,Math.atan2(-6,-1))
  stores(placed(f,0,0,0,rise+cellarBed))
}
