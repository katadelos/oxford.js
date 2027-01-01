import {placed} from '../../core/placement.js'
import {backboneAngle} from '../../survey/southStreetSurvey.js'
import {coalSpur,hinkseyFlight,hinkseyHeight} from '../../survey/grandpontSurvey.js'
import {brick,iron,oak,slate,trim,stone,sides,pi,face,opening,pitch} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {industrialRange} from '../../architecture/industrial.js'

const green='#3e534b',rust='#724536',steel='#666965',coal='#353634',plank='#917451'
function holder(s,x,z,r,h,lift){
  const p=face(s.level(x,z),x,z)
  const n=16,step=2*pi/n
  p.cyl(0,-.72,0,r+.91,r+1.06,3.36,brick,48)
  p.block(0,0,r*1.61,r*1.61)
  p.cyl(0,1.04,0,r+1.03,r+1.03,.26,stone,48)
  p.cyl(0,lift/2,0,r-.62,r-.62,lift,green,48)
  p.cyl(0,lift+.54,0,r*.36,r-.6,1.12,steel,48)
  p.cyl(0,lift+1.1,0,r*.37,r*.37,.14,coal,48)
  for(let y=1.35;y<lift;y+=2.67)p.cyl(0,y,0,r-.5,r-.5,.125,iron,48)
  for(let i=0;i<n;i++){
    const t=i*step,a=r*Math.sin(t),b=r*Math.cos(t),c=r*Math.sin(t+step),d=r*Math.cos(t+step)
    p.cyl(a,h/2,b,.226,.32,h,iron,8)
    for(const y of [1.48,h/2,h-.5,h])p.cyl(a,y,b,.436,.432,.325,green,8)
    for(const y of [1.2,h/2,h-.47,h])p.beam(a,y,b,c,y,d,.183,iron)
    for(const [y,Y] of [[1.26,h/2],[h/2,h-.46]]){
      p.beam(a,y,b,c,Y,d,.088,steel)
      p.beam(a,Y,b,c,y,d,.088,steel)
    }
    p.beam(a*.96,lift,b*.96,a*.32,lift+1.18,b*.32,.114,iron)
  }
  for(const k of sides)p.box(k*.41,h/2,r+.59,.092,h,.1,iron)
  for(let y=1;y<h;y+=.39)p.box(0,y,r+.62,.84,.052,.084,steel)
}

// Retain the diagonal to the spur on each of the OS yard ranges.
// A loading pair faces the yard and small iron lights face the holders.
export function gasSheds(){
  for(const [name,x,z,w,d,t,bays] of [
    ['spur',-39,1049,26,9,.31,6],['east',-19,1067,15,8,.15,3],
    ['south',-123,1097,34,11,.13,8],['west',-177,1040,17,8,-.24,4]]){
    const c=Math.cos(t),r=Math.sin(t)
    const end=k=>[x+(k*w*c+d*r)/2,z+(d*c-k*w*r)/2]
    industrialRange({id:'gasworks/'+name,period:1907,from:end(-1),to:end(1),
      source:'OS Oxford 25-inch, Grandpont gasworks, south bank',
      inferred:'Roof slopes, iron window divisions and positions of loading doors',
      depth:d,levels:1,floor:4.31,rise:d*.3,bays,wall:material('brick',brick),
      segmental:true,doors:[Math.floor((bays-1)/2)],rearDoors:[],windowWidth:1.96})
  }
}

// Hawksley's 1886–87 crossing. South Oxford History, St Ebbe's gasworks,
// OHC HT140 and D254356a captions. The 25-inch sheet omits the holders.
// Their dimensions, extensions and positions around the spur are inferred.
// Only the rail and cart bridge was present here before 1927.
function gasworks(s,fixed){
  holder(s,-184,951,19.8,20.1,14.6)
  holder(s,-149,1066,24.3,23.7,10.9)
  holder(s,-90,1064,21.4,19.6,16.9)
  const span=placed(fixed,-66,987.2,.893,-5.48)
  span.box(0,-.49,0,57,.62,7.67,iron)
  for(let i=0;i<228;i++)span.box((i-113.5)*.25,-.096,0,.244,.192,7.57,plank)
  for(let i=-27;i<=27;i+=3){
    span.box(i,-.74,0,.257,.43,8.48,iron)
    for(const k of sides){
      span.box(i,.66,k*3.89,.175,2.18,.18,green)
      span.beam(i,-.88,k*4.14,i,.15,k*3.72,.137,iron)
      if(i<27)for(const m of sides)span.beam(i,.76+m*.58,k*3.88,i+3,.76-m*.58,k*3.88,.093,green)
    }
  }
  for(const k of sides){
    for(const y of [.12,1.38,1.55])span.box(0,y,3.88*k,57,.16,.19,green)
    span.box(0,-.48,3.78*k,57,.88,.23,iron)
    span.box(0,.07,3.37*k,57,.252,.27,stone)
    span.obstacle(0,3.88*k,57,.19)
    span.box(27.69*k,-2.73,0,1.69,4.8,8.11,brick)
    span.box(27.69*k,-.83,0,1.97,.42,8.41,stone)
    span.cyl(0,-2.81,k*2.45,.68,.84,4.51,iron,14)
    for(const y of [-3.56,-1.64,-1.12])span.cyl(0,y,k*2.45,.83,.85,.22,green,14)
  }
  span.box(0,-1,0,1.62,.51,8.22,iron)
  // Timber staging between the bridge and the north retort house.
  for(let i=7;i<coalSpur.length-1;i++){
    if(i===8)continue
    const [a,b,y]=coalSpur[i],[A,B,Y]=coalSpur[i+1]
    const w=Math.hypot(A-a,B-b),n=Math.ceil(w/4.2)
    const f=placed(fixed,(a+A)/2,(b+B)/2,Math.atan2(b-B,A-a),(y+Y)/2)
    f.box(0,-.14,0,w+.42,.45,3.58,oak)
    for(let j=0;j<n;j++){
      const x=w*(j/n-.5)
      f.box(x,-.5,0,.47,.35,4.06,plank)
      for(const k of sides){
        f.box(x,-2.36,1.41*k,.33,4.05,.33,oak)
        f.beam(x,-.57,1.41*k,x+w/n,-3.73,1.41*k,.2,plank)
      }
    }
  }
  gasSheds()
  // Unloading gantry on the retort-house side of the bridge.
  const stage=placed(fixed,61,905,.419,-5.39)
  for(const k of sides){
    stage.box(0,.12,k*2.46,33,.23,1.36,plank)
    stage.box(0,1.17,k*3.09,33,.11,.11,iron)
    for(let j=-4;j<=4;j++){
      stage.box(j*4,-.31,3.09*k,.23,7.8,.23,iron)
      stage.beam(j*4,2.13,3*k,j*4,3.49,1.6*k,.143,iron)
    }
    stage.box(0,3.42,3*k,33,.29,.28,iron)
  }
  pitch(stage,0,3.56,0,33.4,6.84,1.66,slate,plank)
  // Buffer stop and cross bracing at the north end.
  stage.box(16.11,.79,0,.37,.45,2.68,rust)
  for(const k of sides)stage.beam(14,.1,k*.78,16.11,.79,k*.78,.22,iron)
  // Two short open wagons on the company line.
  for(const x of [-9,1]){
    stage.box(x,.75,0,6.43,.31,2.34,iron)
    for(const k of sides){
      for(const j of sides)stage.cyl(x+k*1.73,.47,j*.68,.43,.43,.17,iron,14,0,pi/2)
      for(let i=0;i<5;i++){
        stage.box(x,.99+i*.207,k*1.12,6.21,.19,.12,rust)
        stage.box(x+k*3.11,.99+i*.207,0,.12,.19,2.23,rust)
      }
      for(let j=-2;j<=2;j++)stage.box(x+j*1.49,1.38,k*1.19,.095,1.16,.074,iron)
    }
    stage.ball(x,1.77,0,3.05,.51,1.06,coal)
  }
  for(let j=0;j<13;j++){
    const x=-58+j*3.42,z=1030-j*.57
    s.cyl(x,.67,z,1.24,5.31,3.3+(j%4)*.61,coal,9)
    s.cyl(x+1.41,.58,z+3,.55,3.5,2.7+Math.sin(j),coal,9)
  }
}

// South Oxford History, Hinksey Halt, c.1910 storm photograph description.
// A timber walk across the reservoir, iron span and stairs over two
// tracks, and short railmotor platforms on the London side of the walk.
function backbone(fixed){
  const f=placed(fixed,309,1907,backboneAngle,0)
  function walk(a,b,h,color){
    const n=Math.ceil((b-a)/3),step=(b-a)/n
    const boards=Math.ceil((b-a)/.246),pitch=(b-a)/boards
    for(let j=0;j<boards;j++)f.box(a+(j+.5)*pitch,h-.062,0,pitch-.005,.124,2.28,color)
    for(const k of sides){
      f.box((a+b)/2,h-.252,k*.79,b-a,.277,.172,h< -7?oak:iron)
      f.obstacle((a+b)/2,k*1.12,b-a,.135)
    }
    for(const k of sides){
      for(const y of [.49,1.08])f.box((a+b)/2,h+y,k*1.12,b-a,.088,.087,green)
      for(let i=0;i<=n;i++){
        const x=a+i*step
        f.box(x,h+.48,k*1.12,.121,1.32,.135,green)
        if(i%2===0&&h< -7)f.box(x,h-1.24,k*.89,.238,2.39,.23,oak)
        if(h> -7&&i<n)for(const m of sides)f.beam(x,h+.55+m*.52,k*1.12,x+step,h+.55-m*.52,k*1.12,.1,iron)
      }
    }
  }
  walk(21.5,110.3,-8.11,plank)
  walk(-32,-20.6,-7.7,plank)
  walk(-9,9,-2.08,iron)
  const halt=placed(fixed,336.6,1949,.526,-7.52)
  for(const k of sides){
    const {run,rise,n}=hinkseyFlight(k)
    for(let j=0;j<n;j++){
      const x=k*(9+(j+.5)*run/n)
      f.box(x,hinkseyHeight(x)-.082,0,run/n+.014,.164,2.19,plank)
    }
    for(const m of sides){
      f.obstacle(k*(9+run/2),m*1.07,run,.147)
      if(k>0)f.box(0,-2.39,m*1.06,18,.68,.22,green)
      f.box(k*8.53,-5.56,m*.91,.33,6.94,.33,green)
      for(const y of [-2.41,-1.05])f.beam(k*9,y,m*1.07,k*(9+run),y-rise,m*1.07,.147,green)
      for(let j=0;j<=6;j++)f.box(k*(9+j*run/6),-1.78-j*rise/6,m*1.07,.097,1.58,.1,iron)
    }
    // Short timber platforms, enamel nameboards and corrugated pagodas.
    // Match Oxford's 1.62 m platform clearance from the running centre.
    const p=placed(halt,k*.24,0,0,0)
    p.box(k*4.86,.8,0,3.18,.24,44,plank)
    p.box(k*3.35,.915,0,.235,.073,44,trim)
    for(let j=-21;j<=21;j+=3){
      for(const x of [3.62,6.17])p.box(k*x,-.13,j,.18,1.69,.2,oak)
      p.box(k*6.26,1.49,j,.129,1.21,.138,green)
    }
    for(const y of [1.44,1.98])p.box(k*6.26,y,0,.116,.11,43,green)
    const hut=face(p,k*6.14,5,k*-pi/2)
    hut.box(0,2.05,0,5.31,2.26,.132,trim)
    for(const m of sides){
      hut.box(m*2.58,2.04,1,.144,2.29,2,trim)
      hut.box(m*1.81,2.06,2,1.64,2.28,.14,green)
      opening(face(hut,0,2),m*1.81,2.39,1.07,.96,3,1,trim)
      hut.box(7+m*1.92,2.09,0,.13,2.57,.132,green)
      for(let j=0;j<4;j++){
        const t=(j+.5)*.31
        hut.box(0,3.67-.42*t*t,1+m*t,5.62,.12,.46,green,0,0,m*Math.atan(.84*t))
      }
    }
    hut.box(0,1.35,.37,4.96,.15,.49,oak)
    hut.sign('HINKSEY  HALT',7,3.13,.11,4.06,.58,'#263b48',trim)
  }
}

export function southWorks(s){
  const origin=s.level(309,1907)
  const fixed=placed(origin,0,0,0,-origin.height)
  gasworks(s,fixed)
  backbone(fixed)
}
