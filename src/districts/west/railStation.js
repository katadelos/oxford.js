import {coalSpur} from '../../survey/grandpontSurvey.js'
import * as T from 'three'
import {grid,world} from '../../survey/southRoads.js'
import {gradeTerrain,surveyPoint} from '../../landscape/terrain.js'
import {placed} from '../../core/placement.js'
import {masonry} from './castle.js'

// GWR after the 1891 reconstruction. 25-inch OS, Jericho to Osney;
// Culham Ticket Office's contemporary views of Botley Road station.
// The separate LNWR terminus and its approach belong to rewley.js.
const K=[-1,1],pi=Math.PI,angle=Math.atan(.196),along=Math.cos(angle)
const centre=z=>-571.6+.196*z
const rail='#908a7c',iron='#343737',cream='#ded2af',red='#914938',wood='#644939',
  stone='#b49d7c',brown='#58392e',roof='#515052',green='#264138',glass='#43565b'
const main=[[-718,-950],[-711,-833],[-706,-703],[-697,-599],[-681,-493],
  [-670,-428],[-652,-356],[-633,-290],[-618,-230],[-603,-160],[centre(-114),-114]]
const south=[[centre(295),295],[-501,358],[-490,409],[-479,467],[-474,509],[-464,563],[-449,617],[-421,677]]
const gauges=[-5.55,-1.85,1.85,5.55]

// Keep the railway horizontal across the platforms and over the two spans.
// The lower Botley carriageway and the separate southern footway pass below.
export function gradeRail(){
  const approach=(X,Z,h)=>approachGrade(...grid(X,Z),h)
  gradeTerrain(-1190,-2600,-676,-946,approach)
  gradeTerrain(-448,660,460,2130,approach)
  gradeTerrain(-685,-176,-435,326,(X,Z,h)=>{
    const [x,z]=grid(X,Z)
    if(x< -685||x> -435||z< -176||z>326)return h
    const u=x-centre(z),road=z-249+(x+523)*.058
    const mix=(base,d,w)=>T.MathUtils.lerp(base,h,T.MathUtils.smoothstep(d,0,w))
    if(Math.abs(road)<31&&Math.abs(u)<72){
      const approach=-8.94+Math.max(0,Math.abs(u)-14)*.044
      const r=Math.max(Math.abs(road)-5.9,Math.abs(u)-55)
      h=mix(approach,r,7.4)
      if(Math.abs(u)<33)h=mix(-7.43,Math.max(Math.abs(road-13.45)-1.7,Math.abs(u)-21),5)
      if(Math.abs(road-5)<19)return h
    }
    if(Math.abs(z+83)<14)return h
    const w=z< -97?12:z<205?25:12
    return mix(-4.54,Math.max(Math.abs(u)-w,-141-z,z-287),14)
  })
}

// Invert the rigid station frames. A point on Botley Road or the raised
// footway must stay at street level below the bridge, even on the rail axis.
export function railHeight(a,b,h){
  if(a< -610||a> -364||b< -15||b>282)return h
  if(b>229)return h
  const u=Math.abs((a-centre(b))*along)
  const v=(a-centre(0))*Math.sin(angle)+b*along
  if(u>7.15&&u<15.86&&v>=-12&&v<=218){
    const t=Math.min(1,(v+12)/6,(218-v)/6)
    return -4.54+t*(u<7.56?.864:.77)
  }
  if(u<7.15&&v>=-12&&v<=218)return -4.54+.156
  const dx=a+375,dz=b-220,c=Math.cos(.56),t=Math.sin(.56)
  const side=Math.abs(dx*c-dz*t),distance=-dx*t-dz*c
  if(side<7.24&&distance>22.03&&distance<102.245){
    const base=surveyPoint(...world(-389,198))[2]
    return base+(side>3.53?.425:.156)
  }
  return h
}

function track(s,points,offset=0){
  for(let j=1;j<points.length;j++){
    const [x,z]=points[j-1],[X,Z]=points[j],length=Math.hypot(X-x,Z-z)
    const f=placed(s,(x+X)/2+offset,(z+Z)/2,Math.atan2(X-x,Z-z),0)
    f.box(0,.015,0,3.53,.106,length+.1,'#857969')
    for(const k of K)f.box(.748*k,.187,0,.079,.138,length+.106,rail)
    const count=Math.ceil(length/.91)
    for(let n=0;n<count;n++)f.box(0,.102,length*((n+.5)/count-.5),2.6,.11,.219,n%4?wood:'#574538')
  }
}
function shedRoof(f,w,d,h,r){
  f.gable(0,h,0,w,r,d,red)
  for(const k of K)f.box(0,h+r/2,k*d/4,w+.39,.17,Math.hypot(r,d/2)+.53,roof,0,0,k*Math.atan2(2*r,d))
  f.box(0,h+r+.07,0,w+.26,.18,.33,lead)
}
const lead='#706863'
function sash(f,x,y,w,h){
  f.box(x,y,.041,w+.29,h+.23,.22,cream)
  f.box(x,y,.169,w,h,.093,glass)
  f.box(x,y,.237,.063,h,.074,cream)
  for(const t of [-.27,0,.27])f.box(x,y+t*h,.236,w,.052,.061,cream)
  f.box(x,y-h/2-.19,.14,w+.52,.17,.41,stone)
}
function office(p,w,d,h,n,main=false){
  masonry(p,0,(h-.94)/2,0,w,h+.94,d,red,0,'brick')
  p.block(0,0,w,d)
  shedRoof(p,w,d,h,d*.283)
  for(const k of K){
    const f=placed(p,0,k*d/2,k<0?pi:0,0)
    for(const y of [h-.41,h-.17])f.box(0,y,.12,w+.22,.19,.36,stone)
    let from=-w/2-.11
    function course(to){
      f.box((from+to)/2,1.24,.12,to-from,.19,.36,stone)
    }
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      if(i%4===1){
        course(x-.87)
        from=x+.87
        // The inward doors meet the platform. From the level forecourt
        // three 160 mm risers climb to the existing 480 mm threshold.
        const sill=k<0?.77:.48
        if(k>0)for(let j=0;j<3;j++){
          const top=sill-j*.16
          const depth=j?.335:.7
          f.box(x,(top-.28)/2,.7+j*.335-depth/2,2.04+j*.092,top+.28,depth,stone)
        }
        f.box(x,(4.055+sill)/2,.081,1.74,4.055-sill,.27,cream)
        f.box(x,(3.76+sill)/2,.22,1.48,3.76-sill,.12,brown)
        for(const j of K)f.box(x+.344*j,2.68,.305,.563,1.63,.13,glass)
        f.box(x,4.04,.24,2.06,.27,.48,stone)
      }else sash(f,x,2.94,1.48,2.05)
      if(h>7)sash(f,x,6.57,1.36,1.86)
    }
    course(w/2+.11)
    for(const j of K)f.cyl(j*(w/2-.19),h/2,.2,.072,.097,h,iron,8)
    if(main){
      f.sign('GREAT WESTERN RAILWAY',0,4.74,.33,13.59,.86,brown,cream)
      for(const x of [-w/2,-5.8,5.8,w/2])f.box(x,h/2,.08,.49,h,.36,stone)
    }
  }
  for(const k of K){
    const x=k*w*.32
    p.box(x,h+d*.22,0,1.38,3.93,1.08,red)
    p.box(x,h+d*.22+1.86,0,1.66,.26,1.38,stone)
    for(const j of [-1,0,1])p.cyl(x+j*.45,h+d*.22+2.45,0,.17,.198,.94,red,9)
  }
}
function canopy(f,n){
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*6.1
    for(const k of K){
      f.box(x,5.94,k*2.07,6.12,.13,4.36,k>0?roof:'#696865',0,0,k*.232)
      f.box(x,5.39,k*4.17,6.12,.36,.14,brown)
      for(let j=0;j<20;j++)f.box(x-2.91+j*.305,5.14,k*4.2,.222,.25,.103,cream)
      f.box(x,6.39,k*.46,6.09,.065,.87,'#8a9b99',0,0,k*.232)
    }
    for(const z of [-2.57,2.57]){
      f.cyl(x,3.11,z,.082,.128,4.87,green,10)
      for(const y of [1.09,1.41,4.82,5.21])f.cyl(x,y,z,.192,.192,.18,cream,10)
      for(const k of K)f.beam(x,4.21,z,x+k*1.76,5.31,z,.101,green)
    }
    f.box(x,5.36,0,.153,.138,8.45,green)
    for(const k of K)f.beam(x,5.37,k*4.11,x,6.38,0,.11,green)
    f.box(x,5.95,0,.11,1.06,.12,green)
  }
}
function station(p){
  for(const k of K){
    // Separate Down and Up buildings, facing Cripley and the Rewley yard.
    const platform=placed(p,k*11.52,103,k*pi/2,0)
    platform.box(0,.371,0,218,.798,8.68,'#948572')
    for(let i=-54;i<55;i++)platform.box(i*2-.98,.79,-4.17,1.987,.148,.411,cream)
    canopy(placed(platform,0,0,0,0),35)
    for(const j of K){
      platform.box(j*112,.301,0,6.06,.17,8.68,'#948572',0,-j*Math.atan(.77/6))
      platform.box(j*112,.385,-4.17,6.06,.154,.41,cream,0,-j*Math.atan(.77/6))
    }
    for(const x of [-86,-41,23,91]){
      for(const j of K)platform.box(x+j*2.43,2.12,-2.89,.119,2.78,.119,green)
      platform.box(x,3.09,-2.89,5.12,1,.16,brown)
      for(const j of K)platform.sign('O X F O R D',x,3.091,-2.89+.096*j,4.91,.79,brown,cream,j>0?0:pi)
    }
    const building=placed(p,k*18.91,140,k*pi/2,0)
    office(building,34.93,6.51,8.17,11,true)
    for(const j of K)office(placed(building,j*34.18,0,0,0),33.34,6.51,5.09,10)
    if(k===1)canopy(placed(building,0,6.81,0,-1.1),5)
    for(const z of [28,65,96,165,196]){
      const f=placed(p,k*13,z,k*pi/2,0)
      f.box(0,1.22,0,4.11,.13,.49,brown)
      for(const x of [-1.59,1.59])f.box(x,1.16,0,.11,.89,.35,green)
      f.box(0,1.56,.2,4.11,.41,.079,brown)
    }
    // Subway entrances on the two platforms.
    const mouth=placed(p,k*11.35,171,k*pi/2,0)
    mouth.box(0,.818,0,4.5,.101,2.58,iron)
    for(const j of K){
      mouth.box(0,1.31,1.33*j,4.73,1.1,.28,red)
      mouth.box(0,1.91,1.33*j,4.83,.13,.36,cream)
    }
    mouth.sign('SUBWAY',0,1.47,1.51,2.31,.49,green,cream)
    mouth.block(0,0,4.71,2.71)
  }
}

// Stock positions and liveries are illustrative. All axle centres are
// referred to the rail head and wheel centres lie on the gauge lines.
const black='#252829',brass='#c79b4f',tyre='#595753'
function wheel(f,x,r,spokes){
  const y=.256+r
  f.cyl(x,y,0,.12,.12,1.82,black,10,0,pi/2)
  for(const k of K){
    f.cyl(x,y,k*.75,r,r,.131,tyre,20,0,pi/2)
    f.cyl(x,y,k*.84,r-.07,r-.07,.061,black,20,0,pi/2)
    for(let i=0;i<spokes;i++)f.box(x,y,k*.88,r*1.8,.052,.05,green,0,i*pi/spokes)
    f.cyl(x,y,k*.94,.127,.127,.11,rail,12,0,pi/2)
  }
}
function buffers(f,L,y){
  for(const k of K){
    f.box(k*L,y,0,.14,.35,2.5,red)
    for(const j of K){
      f.cyl(k*(L+.16),y,j*.86,.105,.105,.31,iron,10,pi/2)
      f.cyl(k*(L+.35),y,j*.86,.195,.195,.086,black,14,pi/2)
    }
  }
}
function locomotive(f){
  for(const x of [-1.87,.31,2.51])wheel(f,x,.783,9)
  f.box(0,1.37,0,7.42,.69,1.24,black)
  f.box(0,1.87,0,7.39,.16,2.39,green)
  buffers(f,3.71,1.39)
  for(const k of K){
    f.box(.32,1.12+k*.29,1.04*k,4.62,.135,.085,rail)
    for(const x of [-1.87,.31,2.51]){
      f.cyl(x,1.12+k*.29,1.07*k,.119,.119,.11,brass,9,0,pi/2)
      f.box(x,1.88,k*1.07,1.46,.071,.26,brass)
    }
    f.box(-2.83,2.38,k*1.13,1.75,.98,.113,green)
    f.box(-2.83,2.38,k*1.21,.92,.42,.076,brass)
    f.box(-2.83,2.38,k*1.26,.83,.34,.046,black)
    for(const j of K)f.box(-2.83+j*.79,3.32,k*1.14,.104,1.34,.103,green)
    f.box(.34,2.6,k*.87,5.01,.059,.054,brass)
  }
  f.cyl(.14,2.49,0,.724,.724,4.44,green,28,pi/2)
  for(const x of [-1.53,-.27,1.19])f.cyl(x,2.49,0,.742,.742,.058,brass,24,pi/2)
  f.cyl(2.8,2.49,0,.758,.758,1.13,black,24,pi/2)
  f.cyl(3.43,2.49,0,.653,.653,.13,iron,22,pi/2)
  f.cyl(3.55,2.49,0,.123,.123,.16,brass,10,pi/2)
  f.cyl(2.83,3.6,0,.258,.224,.931,black,16)
  f.cyl(2.83,4.066,0,.354,.252,.173,'#b37c4d',16)
  f.cyl(.51,3.24,0,.331,.39,.46,green,16)
  f.ball(.51,3.49,0,.328,.23,.33,green)
  f.cyl(-.96,3.37,0,.193,.28,.51,brass,14)
  f.box(-1.99,3.01,0,.131,1.84,2.28,green)
  for(const k of K){
    f.cyl(-1.9,3.47,k*.67,.32,.32,.058,brass,18,pi/2)
    f.cyl(-1.85,3.47,k*.67,.26,.26,.056,glass,18,pi/2)
    f.box(-2.93,3.99,k*.64,2.19,.12,1.36,black,0,0,k*.106)
  }
  f.block(0,0,7.54,2.43)
  const tender=placed(f,-6.87,0,0,0)
  for(const x of [-1.52,0,1.52])wheel(tender,x,.492,5)
  buffers(tender,2.37,1.39)
  tender.box(0,1.29,0,4.68,.39,2.41,black)
  tender.box(0,2,0,4.61,1.27,2.48,green)
  tender.block(0,0,4.74,2.51)
  for(const k of K){
    for(const y of [1.62,2.46])tender.box(0,y,k*1.251,4.32,.03,.023,brass)
    tender.sign('G   W   R',0,2.05,k*1.26,2.39,.61,green,cream,k>0?0:pi)
  }
  for(let j=0;j<14;j++)tender.ball((j%7-3)*.53,2.66,j<7?-.39:.39,.64,.32,.64,'#393635')
}
function wagon(f,i){
  const colour=[brown,'#7a766c','#7d4635','#575854'][i%4]
  for(const x of [-1.57,1.57])wheel(f,x,.428,4)
  f.box(0,1.09,0,5.98,.28,2.36,wood)
  buffers(f,3,1.23)
  f.block(0,0,6.3,2.36)
  for(const k of K){
    f.box(k*2.93,1.87,0,.12,1.42,2.41,colour)
    for(let j=0;j<7;j++)f.box(0,1.32+.194*j,k*1.14,5.92,.18,.099,colour)
    for(let j=-2;j<=2;j++)f.box(j*1.43,1.89,k*1.21,.096,1.49,.075,iron)
    f.sign(i%3?'G . W . R .':'C O A L',0,1.94,k*1.263,3.12,.57,colour,cream,k===1?0:pi)
  }
  if(i%3!==1)for(let j=-1;j<=1;j++)f.ball(j*1.61,2.43,0,1.33,.46,1.09,'#393537')
}
function deck(p,v,d){
  const f=placed(p,0,v,0,0)
  f.box(0,-.33,0,16.92,.68,d,iron)
  for(const k of K){
    const x=k*8.39
    f.box(x,.19,0,.28,1.88,d+.16,green)
    for(const y of [-.71,1.12])f.box(x,y,0,.53,.154,d+.4,black)
    for(let j=0;j<d;j+=1.2){
      f.box(x,.19,j-d/2+.25,.47,1.77,.103,iron)
      for(const y of [-.47,.19,.88])f.cyl(x+k*.26,y,j-d/2+.25,.042,.042,.088,rail,7,pi/2)
    }
    f.box(0,-3.22,k*(d/2+1.27),17.14,6.54,2.56,red)
    f.box(0,-.71,k*(d/2+.62),17.74,.43,1.5,stone)
    // Water still blocks passage at Sheepwash. Both road arches are open.
    f.block(0,k*(d/2+1.27),17,2.52)
  }
  for(let j=-4;j<=4;j++)f.box(j*1.85,-.63,0,.22,.42,d,black)
}

function osneyBridge(s){
  const p=placed(s.level(-490,470),-472.5,467,.17,0)
  p.box(0,7.68,0,35.51,.31,2.36,wood)
  for(const k of K){
    p.box(0,7.45,k*1.12,35.71,.65,.18,green)
    p.box(0,8.99,k*1.12,35.71,.105,.091,iron)
    for(let i=-17;i<=17;i++){
      p.box(i,8.41,k*1.12,.077,1.21,.072,green)
      p.beam(i-.5,7.82,k*1.12,i+.5,8.95,k*1.12,.049,iron)
    }
    const f=placed(p,k*16.59,0,k>0?pi:0,0)
    for(let i=0;i<40;i++)f.box(0,7.68-i*.193,i*.257,2.16,.19,.31,wood)
    for(const j of K){
      f.beam(j,7.49,0,j,-.22,10.29,.19,green)
      f.beam(j,8.99,0,j,1.28,10.29,.083,iron)
      for(const u of [-1,1])f.box(j,3.32,u,.22,8.71,.21,green)
      for(let i=0;i<40;i+=3)f.box(j,8.23-i*.193,i*.257,.065,1.44,.068,iron)
    }
    f.block(0,4.53,2.22,11.79)
  }
}

function engineYard(s){
  // Long shed on the west bank of the main line, shortened southern
  // bays, water column, turntable and the radial stabling roads.
  const house=placed(s.level(-623,-132),-623,-132,.206,0)
  for(let i=-1;i<=1;i++){
    const L=i===0?75:i<0?43:54
    const f=placed(house,i*8.04,-24+L/2,pi/2,0)
    shedRoof(f,L,8.04,5.66,2.3)
    f.box(0,7.78,0,L-2.48,.81,1.48,wood)
    f.box(0,8.31,0,L-1.92,.29,1.92,roof)
    for(let j=0;j<L-4;j+=4.78){
      const x=j-L/2+2.39
      f.box(x,5.53,0,.16,.24,8.25,iron)
      for(const k of K)f.box(x,2.69,k*3.93,.38,6.18,.41,red)
    }
    for(const k of K){
      if(k===i){
        masonry(f,0,2.3,k*4,L,6.71,.34,red,0,'brick')
        for(let j=0;j<L-4;j+=4.78){
          const side=placed(f,j-L/2+2.39,k*4,k>0?0:pi,0)
          sash(side,0,3.21,2.34,2.99)
        }
      }
      f.box(-L/2,2.49,k*3.04,.43,6.38,1.93,red)
    }
    f.box(-L/2,5.19,0,.23,1.02,4.44,cream)
    f.box(L/2,2.17,0,.34,6.98,8.01,red)
    f.block(0,0,L,8.02)
  }
  const pivot=placed(s.level(-725,-262),-725,-262,.37,0)
  pivot.cyl(0,.02,0,10.12,10.3,.26,red,44)
  pivot.cyl(0,.154,0,9.73,9.73,.058,iron,44)
  pivot.box(0,.27,0,3.8,.23,19.7,wood)
  for(const k of K){
    pivot.box(k*.748,.438,0,.078,.129,19.74,rail)
    pivot.box(k*1.78,.98,0,.065,.066,19.65,green)
    for(let i=-9;i<=9;i+=2)pivot.box(k*1.78,.67,i,.071,.71,.071,iron)
  }
  for(const d of [0,5,11,16])track(s,[[-725+d*.38,-272],[-725+d,-300],[-698+d*.65,-346],[-681,-386],[-679,-436]])
  for(let i=0;i<4;i++)track(s,[[-690+i*7,-205],[-690+i*6,-308],[-683+i*3,-353],[-680,-402],[-686,-466]])
  for(const d of [-8,-4,0,4,8])track(s,[[-627+d,-156],[-638+d,-204],[-655+d,-269],[-672+d,-323],[-679,-385]])
  for(const d of [8,13,18,23])track(s,[[-659,-367],[-663-d,-426],[-681-d,-515],[-699-d,-634],[-708,-724]])
  for(const d of [0,1]){
    const f=placed(s.level(-683,-227),-683+7*d,-239,pi/2,0)
    for(let j=0;j<4;j++)wagon(placed(f,j*6.91,0,0,0),j+d)
  }
}
// Timber pens by the LNWR goods road and at the foot of Becket Street.
// OS 25-inch, cattle pens and weigh machines. Partitions are inferred.
function pens(f,n){
  const w=n*5.4
  f.box(0,.26,0,w,1.02,6.44,'#877564')
  f.block(0,0,w,6.44)
  for(let i=0;i<=n;i++){
    const x=5.4*i-w/2
    for(const z of [-3.16,0,3.16])f.box(x,1.42,z,.19,1.97,.19,wood)
    for(let j=0;j<4;j++)f.box(x,1.07+.37*j,0,.137,.139,6.38,wood)
    if(!i)continue
    for(const k of K){
      const z=3.16*k
      for(let j=0;j<4;j++)f.box(x-2.7,1.07+.37*j,z,5.26,.139,.12,wood)
      f.beam(x-5.26,1.06,z,x-.16,2.19,z,.151,wood)
      f.box(x-.26,1.67,z,.22,1.43,.23,iron)
    }
  }
  for(const k of K)f.box(0,.78,k*3.14,w,.14,.29,stone)
}
function southernSidings(s){
  pens(placed(s.level(-463,145),-463,145,-1.09,0),6)
  pens(placed(s.level(-448,428),-448,428,-1.31,0),7)
  office(placed(s.level(-437,411),-437,411,1.68,0),8.25,4.36,4.54,3)
  office(placed(s.level(-449,273),-449,273,1.56,0),9.8,4.51,4.47,3)
  const dock=placed(s.level(-457,321),-457,321,1.595,0)
  dock.box(0,.279,0,69,1.22,4.08,stone)
  dock.block(0,0,69,4.08)
  for(const k of K)dock.box(0,.91,k*1.94,69,.151,.31,wood)
  for(const [x,z,n] of [[-21,0,4],[-6,-.34,3],[18,.11,5]]){
    for(let i=0;i<n;i++)for(let j=0;j<2;j++){
      const a=x+i*1.43,b=z+j*1.25-.6
      dock.box(a,1.51,b,1.32,1.11,1.17,'#976b44')
      for(const k of K){
        dock.box(a+k*.52,1.51,b,.097,1.16,1.21,wood)
        dock.beam(a-.56,1.02,b+k*.59,a+.56,2.02,b+k*.59,.084,wood)
      }
    }
  }
  track(s,[[-460,272],[-461,351],[-459,390],[-472,449]])
  track(s,[[-453,278],[-453,366],[-451,401],[-457,427]])
  for(let i=0;i<4;i++)wagon(placed(s.level(-453,336),-453,325+i*6.81,pi/2,0),i+1)
  // A pair of hand cranes on the open transfer bank.
  for(const x of [-28,9]){
    dock.cyl(x,2.34,0,.21,.38,3.18,iron,12)
    dock.cyl(x,1.32,0,.59,.7,.67,iron,12)
    dock.beam(x,1.66,0,x,5.94,4.36,.268,wood)
    dock.beam(x,3.94,0,x,5.94,4.36,.081,iron)
    dock.cyl(x,5.94,4.36,.27,.27,.19,iron,12,pi/2)
    dock.box(x,4.92,4.61,.043,2.17,.043,iron)
    dock.ball(x,3.81,4.61,.12,.18,.12,iron)
  }
  for(const x of [-530,-525])track(s,[[x,282],[x+14,365],[-483,444]])
  for(const x of [-493,-487,-480]){
    track(s,[[x,274],[x+11,342],[x+14,393],[-475,447],[-479,467]])
    const p=placed(s.level(x+6,311),x+6,311,pi/2-.16,0)
    for(let i=0;i<4;i++)wagon(placed(p,(i-1.5)*6.9,0,0,0),i)
  }
  track(s,[[-448,267],[-447,323],[-445,370],[-447,401],[-457,427],[-480,460]])
  osneyBridge(s)
}
export function railStation(s){
  const frame=s.level(centre(140),140)
  const p=placed(frame,centre(0),0,angle,0)
  station(p)
  passengers(p)
  deck(p,-83/along,24.6)
  deck(p,254.3/along,28.7)
  for(const x of gauges){
    track(s,main,x/along)
    track(frame,[[centre(-114),-114],[centre(295),295]],x/along)
    track(s,south,x/along)
  }
  for(const x of [-19,-23,19,24])track(p,[[Math.sign(x)*5.55,-69],[x*.66,-39],[x,-12],[x,x<0?103:83]])
  locomotive(placed(p,5.55,62,pi/2,0))
  for(let j=0;j<7;j++)wagon(placed(p,5.55,74.87+j*6.89,pi/2,0),j)
  engineYard(s)
  southernSidings(s)
  approaches(s)
}

// Small groups waiting clear of the stairheads and the platform edge.
function passengers(p){
  const cases=['#77412c','#916039','#63513a','#68543d']
  function trunk(f,y,i){
    const hide=cases[i%cases.length]
    f.box(0,y+.218,0,.88,.42,.53,hide)
    f.box(0,y+.426,0,.9,.056,.55,hide)
    for(const k of K){
      f.box(.293*k,y+.235,0,.056,.462,.559,brown)
      f.box(.293*k,y+.266,.284,.089,.086,.026,brass)
      f.box(.12*k,y+.485,0,.037,.085,.038,black)
    }
    f.box(0,y+.534,0,.271,.041,.044,black)
    f.box(-.143,y+.231,.269,.136,.081,.014,cream,0,-.16)
  }
  for(const [u,v,a] of [[14.3,79,.12],[-11.8,116,-.15],[11.63,150,.03]]){
    const cart=placed(p,u,v,a,.77)
    for(const k of K){
      for(const j of K)cart.cyl(j*.495,.227,k*.68,.216,.216,.097,iron,11,pi/2)
      cart.beam(k*.4,.42,1.23,k*.4,1.12,1.57,.066,green)
    }
    cart.box(0,1.13,1.57,.89,.073,.075,green)
    cart.box(0,.463,0,1.13,.127,2.5,wood)
    cart.block(0,.11,1.06,2.75)
    for(let i=-1;i<=1;i++)trunk(placed(cart,0,i*.72,0,0),.532,i+2)
    trunk(placed(cart,-.04,.04,.08,0),.996,1)
  }
  let i=0
  for(const [u,v,a] of [[12,70,-1.48],[11.45,71.3,-2.78],[10.43,81,-1.79],
    [12.68,106,-1.24],[13.36,108,-2.63],[9.88,119,-1.34],[12,140,-1.23],
    [10.35,152,-.74],[-10.48,51,1.63],[-11.23,92,1.48],[-13.4,111,1.25],
    [-10.25,130,1.78],[-10,131.21,2.52],[-11.9,181,1.46]]){
    const f=placed(p,u,v,a,.77)
    const dress=i%3===1,coat=['#454340','#6a4850','#485053','#2e3841','#526057'][i%5]
    const skin=i%2?'#bf8e71':'#d2a080'
    for(const k of K){
      f.ball(k*.105,.068,.05,.086,.067,.15,black)
      if(!dress)f.cyl(k*.106,.459,0,.099,.079,.797,coat,7)
      f.beam(k*.194,1.366,0,k*.246,.887,.085,.127,coat)
      f.ball(k*.25,.85,.09,.062,.082,.061,skin)
    }
    if(dress)f.cyl(0,.551,0,.158,.325,.91,coat,10)
    f.ball(0,1.16,0,.21,.36,.151,coat)
    f.ball(0,1.372,.127,.078,.109,.041,cream)
    f.ball(0,1.44,.159,.061,.032,.021,red)
    f.cyl(0,1.494,0,.092,.097,.111,cream,8)
    f.ball(0,1.615,.023,.118,.152,.124,skin)
    f.ball(0,1.663,-.037,.129,.133,.116,brown)
    f.ball(0,1.607,.148,.025,.029,.03,skin)
    for(const k of K)f.ball(k*.042,1.639,.136,.011,.009,.008,iron)
    const brim=dress?.221:.171
    f.cyl(0,1.739,0,brim,brim,.028,black,12)
    f.cyl(0,1.811,0,.112,.132,.132,dress?coat:black,12)
    if(i%4===1)trunk(placed(f,-.82,0,.12,0),0,i)
    i++
  }
}

// 25-inch OS. West pair to Birmingham, eastern Bletchley branch. The
// third ordinate is the track bed above the local datum, sampled along
// the embankment rather than across the modern water beneath the bridge.
const northWay=[
  [-718,-950,-5.74],[-728,-1078,-5.78],[-741,-1215,-5.79],
  [-772,-1338,-5.75],[-796,-1500,-5.68],[-818,-1640,-5.65],
  [-850,-1781,-5.59],[-879,-1900,-5.55],[-906,-1990,-5.54],
  [-942,-2110,-5.51],[-975,-2200,-5.48],[-1013,-2300,-5.44],
  [-1061,-2400,-5.43],[-1114,-2510,-5.4],[-1167,-2600,-5.38]
]
const branchWay=[
  [-698,-948,-5.82],[-706,-1080,-5.8],[-723,-1215,-5.78],
  [-750,-1342,-5.74],[-779,-1500,-5.68],[-804,-1640,-5.64],
  [-831,-1786,-5.6],[-861,-1900,-5.55],[-888,-1990,-5.53],
  [-926,-2110,-5.5],[-958,-2200,-5.44],[-996,-2300,-5.41],
  [-1040,-2400,-5.39],[-1081,-2500,-5.36],[-1112,-2600,-5.33]
]
const grandpont=[
  [-421,677,-6.08],[-400,727,-5.94],[-373,783,-5.81],[-334.2,832,-5.68],
  [-302,878,-5.64],[-261.4,936,-5.68],[-211,1021,-5.88],
  [-148,1139,-6.35],[-82,1245,-6.83],[2,1385,-7.08],
  [42,1450,-7.21],[118,1589,-7.32],[168,1674,-7.43],
  [232,1777,-7.46],[307,1900,-7.51],[365,2000,-7.54],[440,2130,-7.57]
]
function approachGrade(x,z,h){
  // Coal spur peels east from the embankment. Stop grading at the
  // abutment so that the towpath and the river remain below the rails.
  if(z>919&&z<1042&&x> -282&&x< -80){
    for(let i=3;i<=11;i++){
      const [a,b,y]=coalSpur[i-1],[A,B,Y]=coalSpur[i]
      const u=A-a,v=B-b,t=T.MathUtils.clamp(((x-a)*u+(z-b)*v)/(u*u+v*v),0,1)
      const d=Math.hypot(x-a-u*t,z-b-v*t)
      if(d<8)h=T.MathUtils.lerp(y+t*(Y-y),h,T.MathUtils.smoothstep(d,3,8))
    }
  }
  const south=z>660
  if(south?(x< -448||x>460):(x< -1190||x> -676))return h
  for(const way of south?[grandpont]:[northWay,branchWay]){
    if(x<Math.min(way[0][0],way.at(-1)[0])-22||x>Math.max(way[0][0],way.at(-1)[0])+22)continue
    for(let i=1;i<way.length;i++){
      const [a,b,y]=way[i-1],[A,B,Y]=way[i]
      if((z-b)*(z-B)>0)continue
      const t=(z-b)/(B-b),u=x-a-t*(A-a)
      const outer=way===branchWay?(u>0?6.4:3.5):south&&z<1110?8.9:7.65
      // Leave the Isis and the two smaller watercourses open.
      const clear=south?Math.max(0,23-Math.abs(z-878+u*.04),
        8-Math.abs(z-1139),5-Math.abs(z-1450)):0
      const f=T.MathUtils.smoothstep(Math.max(Math.abs(u)-outer,clear),0,6)
      if(Math.abs(u)<outer)h=Math.min(h,y+(Y-y)*t)
      h=T.MathUtils.lerp(y+(Y-y)*t,h,f)
      break
    }
  }
  return h
}

// Distant track is a continuous textured strip. Sleeper spacing stays in
// metres across bends and junctions without thousands of individual boxes.
function railSurface(){
  const image=document.createElement('canvas')
  image.width=128;image.height=256
  const g=image.getContext('2d')
  g.fillStyle='#877968';g.fillRect(0,0,128,256)
  for(let j=0;j<2700;j++){
    g.fillStyle=['#685f52','#a9957b','#776f64'][j%3]
    g.fillRect((j*3271)%128,(j*j*89+j*13)%256,2,2)
  }
  for(let j=0;j<8;j++){
    g.fillStyle=j%3?'#554135':'#604b3b'
    g.fillRect(16,32*j+12,96,9)
    for(const k of K){
      g.fillStyle='#362e29';g.fillRect(58+27*k,32*j+11,12,10)
    }
  }
  for(const k of K){
    g.fillStyle='#352f29';g.fillRect(61+27*k,0,6,256)
    g.fillStyle='#ada698';g.fillRect(62+27*k,0,2.8,256)
  }
  const texture=new T.CanvasTexture(image)
  texture.colorSpace=T.SRGBColorSpace
  texture.wrapT=T.RepeatWrapping
  texture.anisotropy=8
  return new T.MeshLambertMaterial({map:texture,side:T.DoubleSide})
}
function approaches(s){
  const mat=railSurface(),p=s.level(-421,677)
  const fixed=placed(p,0,0,0,-p.height)
  function strip(line,offset=0){
    const vertices=[],uv=[],indices=[]
    // Hold the same side through the hairpin on the gasworks branch.
    const direction=line[1][1]<line[0][1]?-1:1
    let run=0
    for(let i=0;i<line.length;i++){
      const [x,z,y]=line[i], [u,v]=line[Math.max(0,i-1)],[U,V]=line[Math.min(i+1,line.length-1)]
      const norm=Math.hypot(U-u,V-v)
      if(i)run+=Math.hypot(x-u,z-v)
      for(const k of K){
        const off=(offset+k*1.765)*direction
        vertices.push(x+off*(V-v)/norm,y+.137,z-off*(U-u)/norm)
        uv.push((k+1)/2,run/7.28)
      }
      const n=i*2
      if(i)indices.push(n-2,n,n-1,n-1,n,n+1)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    const mesh=new T.Mesh(geo,mat)
    mesh.receiveShadow=true
    fixed.add(mesh)
  }
  // The LNWR and GWR share the corridor but separate at Wolvercote.
  for(const off of gauges)strip(northWay,off)
  strip(branchWay)
  strip([[-698,-948,-5.82],[-700,-1005,-5.81],[-702,-1080,-5.8],
    ...branchWay.slice(2).map(([x,z,h])=>[x+3.76,z,h])])
  for(const off of [-1.85,1.85])strip(grandpont,off)
  // Outside loops converge before the river and beyond the sidings.
  strip([[-426.66,677,-6.08],[-405.97,727,-5.94],[-379.12,783,-5.81],
    [-340.98,832,-5.68],[-308.78,878,-5.64],[-268.18,936,-5.68],
    [-217.35,1021,-5.88],[-150.13,1139,-6.35]])
  strip([[-415.34,677,-6.08],[-393.95,727,-5.94],[-366.72,783,-5.81],[-331.94,832,-5.68]])
  strip(coalSpur)
  // Paired plate girders over the Thames with the towpath on the south.
  function span(a,b,y,angle,length,width){
    const f=placed(fixed,a,b,angle,y)
    f.box(0,-.22,0,width,.55,length,iron)
    for(const k of K){
      f.box(k*width/2,.21,0,.18,1.42,length,green)
      for(const h of [-.51,.9])f.box(k*width/2,h,0,.37,.105,length+.1,black)
      for(let i=1;i<length;i+=2)f.box(k*width/2,.21,i-length/2,.29,1.43,.101,iron)
      f.box(0,-1.95,k*(length/2-1),width+.24,3.71,2.24,red)
      f.box(0,-.41,k*(length/2-1),width+.61,.32,2.71,stone)
    }
  }
  span(-305.03,880.12,-5.64,.61073,75,7.19)
  span(-300.48,876.94,-5.64,.61073,75,3.87)
  span(-148,1139,-6.35,.525,29,8.76)
  span(42,1450,-7.21,.516,19,8.61)
  // An overbridge at Aristotle Lane and planked field crossings to
  // either side of the two companies' tracks across Port Meadow.
  const walton=placed(s,-704,-838,-.172,0)
  walton.box(0,.13,0,34,.143,5.6,wood)
  for(const k of K)for(const j of K)walton.box(k*17,.76,j*2.92,.22,1.81,.22,cream)
  const lane=placed(fixed,-759.8,-1339.9,.19,-5.74)
  lane.box(0,5.52,0,45,.31,2.84,wood)
  for(const k of K){
    lane.box(0,6.69,k*1.41,45,.127,.141,green)
    lane.box(0,5.41,k*1.41,45,.47,.21,iron)
    for(let i=-22;i<=22;i++){
      lane.box(i,6.05,k*1.41,.057,1.3,.057,green)
      lane.beam(i-.5,5.55,k*1.41,i+.5,6.65,k*1.41,.067,iron)
    }
    lane.box(k*21.55,2.37,0,2.59,6.08,3.74,red)
    lane.box(k*50.52,2.83,0,56.31,.31,2.83,wood,0,-k*.095)
    for(let j=0;j<7;j++)lane.box(k*(26.5+j*8),1.86-j*.38,0,7.96,6.08-j*.76,3.21,stone)
  }
  for(const [a,b,y,r,w] of [[-840,-1782,-5.6,.26,35],[-1004,-2296,-5.43,.31,37]]){
    const crossing=placed(fixed,a,b,r,y)
    crossing.box(0,.112,0,w,.12,2.16,wood)
    for(const k of K){
      for(const j of K)crossing.box(k*w/2,.73,1.12*j,.2,1.83,.2,cream)
      crossing.box(k*(w/2+1.07),.98,1.12,2.22,.12,.1,cream)
    }
  }
}
