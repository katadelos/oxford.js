import {bulstake,bulstakeRoads} from './bulstake.js'
import {masonry} from '../../architecture/materials.js'
import {run,face,pitch,wall,door,opening,sash,stack,brick,iron,cream,stone,slate,pi,sides} from '../../architecture/range.js'
import {profiledStreet} from '../../survey/streetProfile.js'
import {botleyNorth} from './botleyNorth.js'
import {botleySouth} from './botleySouth.js'
import {botleyParade} from './botleyParade.js'
import {range,works,loading,terrace} from './thomasFabric.js'
import {tree} from '../../landscape/trees.js'
import {site} from '../../core/site.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {grid} from '../../survey/southRoads.js'

const red='#9e5139',buff='#b79362',blue='#393e44'

// New Botley, c.1914. OHC City Engineers Deposited Estate Plans 2 and 30,
// reproduced in Woolley, Kingerlee 150, pp 26–28. Use the OS streets as
// built rather than extending Oatlands Road to its projected length.
// Osney inset, OS 25-inch. Kerbs are dotted along the parade and
// at the junction mouths. Infer side-street flags inside the plot lines.
export const estateStreets=[
  profiledStreet([[-925,289,7,1.58,1.76],[-929.5,321,6.4,1.65,2.19],[-932,350,6.3,1.6,2.22],
    [-936.3,380,6.32,1.52,2.25],[-939.6,400,6.52,1.42,2.08],[-944.4,420,6.79,1.41,2.1],
    [-948.5,431,7,1.38,2.12],[-953,442,7.2,1.43,2.1],[-960.5,455,7.5,1.55,2.25],
    [-963.5,466,6.93,1.57,2],[-974,485,6.5,1.6,1.87],[-986,502,6.1,1.43,1.58],
    [-1019,561,5.9,1.27,1.35],[-1059,672,5.9,1.24,1.29]],true),
  profiledStreet([[-987,291.8,6,1.67,1.91],[-988.1,312,5.83,1.76,1.78],[-988.9,319,5.87,1.77,1.81],[-990.3,326,5.9,1.78,1.91],[-994.8,383,5.82,1.81,1.86],
    [-996.5,400,5.8,1.9,1.87],[-1006,454,5.75,1.87,1.91]],true),
  profiledStreet([[-1046,293.8,6.9,1.85,1.96],[-1049,330,6.57,2,2.1],
    [-1051,386,6.6,2.05,1.98],[-1054.2,451,6.46,2.04,2.06]],true),
  profiledStreet([[-1110.4,293.3,6.2,1.8,1.92],[-1110.4,328,5.9,1.81,1.86],[-1113,383.7,5.82,1.86,1.89]],true),
  profiledStreet([[-987,291.8,6.14,1.62,1.73],[-984.86,255,5.88,1.61,1.7],[-1033.94,145.49,5.78,1.65,1.74]],true),
  profiledStreet([[-1046,293.8,6.14,1.67,1.95],[-1046,255,6.1,1.87,1.7],
    [-1080,179,6.16,2.09,1.67],[-1107.7,118.3,6,2.34,1.66]],true)
]
const estate=[
  ...estateStreets,
  [[[-1095,294],[-1113.4,255.5],[-1169.9,129.7],[-1175.7,113.6],[-1183,101],[-1190.3,88.4],[-1201,76],[-1237,50],[-1263,22],[-1306,-44]],5.08,false],
  [[[-889,285.4],[-901,266],[-937,221],[-978,188],[-1033.94,145.49],[-1075,125],
    [-1107.7,118.3],[-1121,107],[-1161,98],[-1170,102],[-1175.7,113.6]],4.46,false]
]

// Ryan Cowan's Helen Road photograph, p 28. The 1905–06 houses have
// three-light upstairs sashes, canted bays with hipped caps, black coping
// and party stacks. EA 1 m DSM minus DTM gives ridges near 8 m here
// and on the Hill View side. Keep the continuous eaves across each run.
function bay(f,x,y,h){
  const b=face(f,x,0)
  b.box(0,y+h/2,.41,1.48,h,.94,brick)
  for(const [u,z,t,w] of [[0,.88,0,1.5],[-.994,.46,-.985,.996],[.994,.46,.985,.996]]){
    const g=face(b,u,z,t)
    g.box(0,y+h/2,-.057,w,h,.137,cream)
    sash(g,0,y+h*.573,w-.225,h*.65,1)
    g.box(0,y+h-.11,.094,w+.055,.164,.274,cream)
  }
  b.block(0,.44,2.33,.87,false)
  for(let i=0;i<4;i++)b.box(0,y+h+.064+.118*i,.36-i*.046,2.92-.31*i,.144,1.76-.334*i,slate)
}
function houses(a,b,A,B,n,col,garden,backDepth,front=false){
  const f=run(a,b,A,B),w=f.w/n,h=front?6.41:5.72,d=front?8.84:7.32
  const r=front?2.75:2.24
  const back=range(f,d,h,r,col)
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*w,k=i%2?-1:1,u=x+k*w*.284,v=x-k*w*.151
    const paint=['#284139','#60402d','#53312f','#303844'][i%4]
    f.box(u,1.22,.064,1.21,2.84,.151,cream)
    f.box(u,1.17,.161,.964,2.51,.068,paint)
    f.box(u,1.67,.209,.722,1.14,.066,'#455353')
    f.box(u,.694,.219,.71,.536,.068,'#553a2b')
    f.box(u,2.49,.13,1.42,.23,.39,cream)
    f.box(u,.05,.397,1.36,.21,.82,stone)
    f.ball(u+.32,1,.267,.062,.061,.072,'#cdaa68')
    bay(f,v,.17,2.36)
    if(front){
      bay(f,v,3.04,2.51)
      const g=face(f,v,.47)
      pitch(face(g,0,-2.09,pi/2),0,h-.79,0,5.64,3.37,2.14,slate,col)
      opening(face(g,0,.74),0,6.37,1.25,.91,2)
      for(const side of sides)g.beam(side*1.8,h-.88,.879,0,h+1.46,.879,.152,cream)
    }else{
      opening(f,v,4.28,2.1,1.6,3)
      f.box(v,4.28,.224,2.16,.081,.064,cream)
    }
    if(i%2===0){
      const t=x-w/2+.328
      stack(f,t,h+r-.24,-d/2,4,brick)
      f.box(t,h+r+.918,-d/2,1.99,.319,1.012,'#684637')
      f.cyl(t,h*.5,.16,.06,.069,h,iron,7)
    }
    if(garden){
      const width=w-1.41,m=x-k*.697
      f.box(m,.24,garden,width,.89,.255,col)
      f.box(m,.74,garden,width+.04,.151,.314,blue)
      f.block(m,garden,width,.27,false)
      f.box(x+w/2,.28,garden/2,.157,.962,garden,col)
    }
    // Projecting washhouse and yard dividers. Their partitions are inferred.
    const wing=face(back,-u,0)
    wing.box(0,2.02,1.87,2.33,5.31,3.74,col)
    wing.block(0,1.87,2.33,3.74)
    pitch(face(wing,0,1.87,pi/2),0,4.65,0,3.87,2.46,1.12,slate,col)
    for(const y of [1.46,3.66])sash(face(wing,0,3.74),0,y,.916,1.36,2)
    sash(back,-v,4.19,1.1,1.43,2)
    if(backDepth){
      back.box(-x+w/2,.371,backDepth/2,.129,1.47,backDepth,'#856f53')
      back.block(-x+w/2,backDepth/2,.129,backDepth,false)
    }
  }
  for(const k of sides){
    const g=face(f,k*f.w/2,-d/2,k*pi/2)
    g.box(0,h*.5,.061,.93,h+.31,.32,col)
    g.box(0,h+.53,.074,.62,1.04,.26,col)
    g.box(0,h+1.1,.103,.72,.16,.36,cream)
    for(const j of sides)g.beam(j*d*.51,h,.11,0,h+r+.1,.11,.155,'#73503f')
  }
  return f
}

function lamps(){
  for(const [x,z] of [[-1103,288.9],[-1054,288.3],[-996,296.85],[-1020,287.7],[-1060,298.99],[-977,286.1],[-942,294.9],[-1352,273],[-1407,249.5]]){
    const lamp=site(0,0,x,z)
    lamp.cyl(0,1.74,0,.074,.116,3.71,iron)
    lamp.cyl(0,.35,0,.153,.21,.82,iron)
    lamp.cyl(0,3.91,0,.316,.19,.69,{gas:'#f1d99a'},6)
    lamp.cyl(0,4.39,0,.064,.42,.29,iron,6)
    lamp.ball(0,4.61,0,.073,.136,.073,iron)
    lamp.block(0,0,.31,.31,false)
  }
}

// Road from the Botley sheet at 2 px/m. The developed ribbon ends at
// Poplar Road. Leave the low meadows between the bridges open.
export const botleyRoads=[
  [[[-2760,554],[-2621,478],[-2533,412],[-2501,385],[-2430,328],
    [-2394,300],[-2358,274],[-2320,250],[-2250,220],[-2176,193],
    [-2134,186],[-2074,189],[-1998,197],[-1943,204],[-1901,209],
    [-1772,218],[-1624,234],[-1457,250],[-1405,256],[-1343,267],
    [-1309,271],[-1245,277]],9.7,true],
  ...estate,
  ...bulstakeRoads,
  [[[-2176,193],[-2171,220],[-2154,243],[-2131,292],[-2097,343],[-2059,390],[-2016,466]],5.44,true],
  [[[-2154,243],[-2110,228],[-2067,209],[-2050,191]],4.1,false],
  [[[-2131,292],[-2097,254],[-2067,209]],2.44,false],
  [[[-2134,186],[-2183,163],[-2204,144],[-2239,76],[-2278,-10]],4.65,false],
  [[[-2056,191],[-2064,155],[-2052,144],[-1981,109],[-1940,84]],2.49,false],
  [[[-1986,198],[-1985,207],[-1974,220],[-1966,234],[-1968,250]],2.91,false],
  [[[-2048,192],[-2045,210],[-2031,240],[-2026,255]],2.32,false],
  [[[-2131,292],[-2110,270],[-2046,250],[-2026,255],[-1997,258],[-1971,272]],1.84,false],
  [[[-2162,231],[-2145,221],[-2131,211]],1.59,false],
  [[[-2074,190],[-2083,202],[-2145,225]],1.63,false],
  [[[-2097,343],[-2158,376],[-2253,452]],2.81,false],
  [[[-2501,385],[-2527,349],[-2561,304],[-2586,272]],5.6,true],
  [[[-2430,328],[-2454,296],[-2503,237]],5.6,true],
  [[[-2409,312],[-2387,370],[-2366,419]],3.14,false]
]

// The causeway crossed the mill leat, a flood relief opening and
// Bulstake Stream. The number of small arches at Seven Arches and the
// parapet limits follow the OS. Other spans and masonry profiles inferred.
// See Oxford Urban Archaeological Resource Assessment, Post-medieval p 29.
const crossings=[
  [-1943,204,.112,36,3,-5.14],
  [-1624,234,.103,44,7,-5.21],
  // EA 1 m DTM at Bulstake gives a bed near -8.95. Hold the
  // approach grade one terrain sample past the masonry.
  [-1293.4,272.5,.101,27,3,-5.37,3.54,3.8]
]
// Binsey Lane by the laundry. OS BM 189.4 ft. Infer a simple
// timber-railed deck between masonry abutments on the narrow crossing.
const binsey=[-1183,101,Math.atan2(12.6,7.3),29.12,1,189.4*.3048-64,2.55,4.15,2.58]
const decks=[...crossings,binsey]
export function botleyDeck(a,b){
  for(const [x,z,t,w,,level,,,halfWidth=6.55] of decks){
    const u=a-x,v=b-z,c=Math.cos(t),s=Math.sin(t)
    if(Math.abs(u*c+v*s)<=w*.5&&Math.abs(v*c-u*s)<=halfWidth)return level
  }
  return null
}
export function gradeBotley(){
  // The four-metre terrain samples straddle the backwater at the east
  // corner of the plot 33 store. Hold the bank up to the sill here.
  gradeTerrain(-899,349,-885,368,(X,Z,h)=>{
    const [a,b]=grid(X,Z)
    const edge=Math.max(Math.abs(a+893)-3.4,Math.abs(b-360)-5)
    return h+Math.max(0,-7.14-h)*Math.min(1,Math.max(0,1-edge/2.7))
  })
  for(const [x,z,t,w,,level,depth=2.04,landing=2.1] of decks){
    const c=Math.cos(t),s=Math.sin(t)
    gradeTerrain(x-w/2-24,z-28,x+w/2+24,z+28,(X,Z,h)=>{
      const [a,b]=grid(X,Z),u=Math.abs((a-x)*c+(b-z)*s),v=Math.abs((b-z)*c-(a-x)*s)
      const dist=Math.max(u-w/2,v-6.7)
      if(dist>=17)return h
      const core=Math.max(0,Math.min(1,(w/2-u-landing)/3.5))
      const target=level-.056-depth*core
      return h+(target-h)*(1-Math.max(0,dist/17))
    })
  }
  // Bring the park path onto the south landing without grading the channel.
  gradeTerrain(-1180,92,-1154,117,(X,Z,h)=>{
    const [a,b]=grid(X,Z)
    const edge=Math.hypot(a+1170,b-102)
    const ramp=-6.99+.063*(b-102)
    return h+Math.max(0,ramp-h)*Math.min(1,Math.max(0,(12-edge)/9))
  })
}
function causeway(s){
  const [a,b,angle,length,,height]=binsey
  const bridge=site(0,0,a,b,angle),y=height-bridge.height
  bridge.box(0,y-.17,0,length,.34,5.34,'#876f55')
  for(const k of sides){
    bridge.box(k*11.58,y-1.81,0,1.42,3.28,5.68,stone)
    const z=2.57*k
    for(let i=-7;i<=7;i++)bridge.box(i*2.05,y+.41,z,.17,1.33,.17,'#534637')
    for(const h of [.52,1.04])bridge.box(0,y+h,z,length,.124,.14,'#75604b')
    bridge.obstacle(0,z,length,.18)
  }
  for(const [x,z,t,w,n,level] of crossings){
    const p=site(0,0,x,z,t),bay=w/n
    // Shift the bridge onto the fixed crossing datum after terrain grading.
    const y=level-p.height
    p.box(0,y-.193,0,w,.378,13.25,'#93816d')
    p.footprint(0,0,w,13.25)
    for(let i=0;i<=n;i++){
      const u=bay*i-w/2
      p.box(u,y-1.52,0,1.15,2.73,13.48,'#988268')
      if(i===n)break
      for(let j=0;j<16;j++){
        const a=(j+.5)*pi/16,r=(bay-1.08)/2
        const rise=1.23*Math.sin(a)
        const width=r*(Math.cos(j*pi/16)-Math.cos((j+1)*pi/16))
        const v=u+bay*.5+r*Math.cos(a)
        p.box(v,y-1.04+rise/2,0,width+.04,1.82-rise,13.39,stone)
        for(const k of sides){
          const b=(j+1)*pi/16,A=j*pi/16
          p.beam(u+bay*.5+r*Math.cos(A),y-1.82+1.23*Math.sin(A),6.7*k,
            u+bay*.5+r*Math.cos(b),y-1.82+1.23*Math.sin(b),6.7*k,.282,cream)
        }
      }
    }
    for(const k of sides){
      p.box(0,y-.02,k*5.66,w,.213,1.64,stone)
      p.box(0,y+.48,k*6.47,w,.993,.45,'#aa9274')
      p.box(0,y+1.04,k*6.47,w+.12,.155,.61,cream)
      p.block(0,k*6.47,w,.45,false)
      for(const j of sides){
        p.box(j*w/2,y+.42,k*6.47,.87,1.52,.86,stone)
        p.box(j*w/2,y+1.21,k*6.47,.984,.18,.978,cream)
      }
    }
  }
  for(const [x,z] of [[-1906,194],[-1902,222],[-1715,211],[-1632,216],[-1570,259],[-1522,257],[-1472,224],[-1313,314]])tree(s,x,z,9,1897)
}

// Taunt, Beating the Bounds at the George Inn (Historic England,
// Google Arts & Culture hAEuAEQTvGlwtA, 1892). The two-light upper
// front and the timber porch face the water behind the low stone wall.
function george(){
  // The river lies to the east of the inn.
  const river=run(-1955.93,230.71,-1955,218.97)
  range(river,7.94,5.94,3.42,'#ad9b7f','#786a55',0,'rubble')
  for(const x of [-3.53,3.2]){
    sash(river,x,4.43,1.36,1.51,3)
    sash(river,x,1.58,1.46,1.64,3)
    for(const k of sides)river.box(x+k*1.065,1.62,.121,.62,1.83,.13,'#b5aa93')
  }
  river.sign('THE  GEORGE  INN',0,4.87,.142,4.74,.642,'#bfb197','#41362b')
  door(river,0,1.18,2.51)
  const porch=face(river,0,1,pi/2)
  pitch(porch,0,2.18,0,2.48,3.07,1.43,'#725441',brick)
  for(const k of sides)river.box(1.24*k,1.12,1.86,.136,2.45,.14,'#473427')
  stack(river,-4.85,9.28,-4.07,3,brick)
  // River wall returns to the older western abutment.
  wall(-1952.47,211.9,-1952.93,234.64,1.03)
  wall(-1961.1,211.3,-1952.47,211.9,1.05)
  const road=face(river,river.w/2,-3.97,pi/2)
  for(const i of [-1,1]){
    opening(road,i*1.85,4.33,1.36,1.55,2)
    if(i<0)door(road,i*1.85)
    else sash(road,i*1.85,1.66,1.38,1.57)
  }
  opening(road,0,6.88,1.04,1.11,2)
  const rear=face(river,0,-7.94,pi)
  for(const y of [1.58,4.46])for(const x of [-3.6,0,3.6])sash(rear,x,y,1.34,1.58)
  road.box(2.93,4.04,1.17,.11,.12,2.68,iron)
  road.sign('GEORGE',2.93,3.22,1.75,1.39,1.11,'#482d22',cream,pi/2)
  road.sign('GEORGE',2.91,3.22,1.75,1.39,1.11,'#482d22',cream,-pi/2)
  for(const z of [1.16,2.34])road.box(2.93,3.77,z,.063,.54,.066,iron)
  // Timber landing and bank protection on the second arm.
  const landing=run(-1941.1,213,-1931.41,232.4)
  for(const k of sides){
    landing.box(0,.61,k*.146,landing.w,.14,.143,'#68523b')
    for(let i=-4;i<=4;i++)landing.box(i*2.61,.093,k*.146,.143,1.73,.145,'#68523b')
  }
  landing.block(0,0,landing.w,.34,false)
}

// Botley corn mill before the road widening of the 1920s. Oxford
// Archaeology OXFAS17 part 1 pp 20,31 and Taunt HT01815 catalogue
// description for the surviving timber infill. Wheel and roof inferred.
function cornMill(){
  const g=run(-1943,235,-1961,237.1)
  // Set the upper storey on the masonry bank and an open timber bay
  // above the north-south leat. The wheel runs clear of the lower wall.
  const w=g.w,d=8.68,h=6.84
  masonry(g,2.55,1.09,-d/2,w-5.1,4.28,d,'#ae9c7e',0,'rubble')
  masonry(g,0,4.975,-d/2,w,3.73,d,'#cfc09c',0,'ashlar')
  pitch(g,0,h,-d/2,w,d,3.5,'#736557','#baab91')
  g.block(0,-d/2,w,d)
  const south=face(g,0,-d,pi)
  for(const end of [g,south]){
    for(const y of [3.1,6.75])end.box(0,y,.084,w+.13,.18,.29,'#4c3a2c')
    for(let i=-3;i<=3;i++)end.box(i*2.95,4.89,.12,.16,3.56,.24,'#4c3a2c')
  }
  for(let i=-2;i<=2;i++)sash(south,(i-.5)*2.95,4.91,1.62,1.62)
  loading(south,-3.03,0,2.89,2.79)
  for(const z of [0,-4.34,-8.68]){
    masonry(g,-8.68,-.52,z,.86,3.19,.87,'#9f907b',0,'rubble')
    g.box(-8.68,.42,z,.31,5.51,.31,'#514233')
    g.beam(-8.68,1.67,z,-7.21,3.04,z,.2,'#514233')
  }
  // Head sluice and inclined braces behind the mill.
  for(const x of [-8.87,-4.15]){
    g.box(x,.19,6,.22,5.69,.24,iron)
    g.beam(x,1.76,6,x,-.65,9,.176,'#513927')
  }
  g.box(-6.51,2.71,6,5.33,.23,.29,'#513927')
  for(let i=0;i<8;i++)g.box(-6.51,.22+i*.181,6,4.64,.17,.17,'#755331')
  for(let i=-3;i<3;i++){
    const x=i*2.95+1.47
    if(i===-1){
      loading(g,x,0,2.22,2.87)
      loading(g,x,3.22,2.18,2.84)
      g.box(x,6.56,1.26,.19,.28,3.22,'#4c3a2c')
      g.cyl(x,4.71,2.59,.03,.03,3.61,iron)
    }else{
      if(i>=0)opening(g,x,1.59,1.24,1.54,2)
      if(i===-3||i===2)g.beam(x-1.39,3.32,.126,x+1.39,6.51,.126,.19,'#4c3a2c')
      else opening(g,x,4.78,1.35,1.58,2)
    }
  }
  for(const k of sides){
    const end=face(g,k*9.06,-4.34,k*pi/2)
    opening(end,0,7.98,1.59,1.77,2)
    for(const j of sides)opening(end,j*2.07,4.75,1.51,1.71,2)
  }
  const wheel=face(g,-6.49,2.18)
  wheel.cyl(0,1.66,0,.216,.216,5.11,iron,10,pi/2)
  for(let i=0;i<28;i++){
    const a=i*pi/14,u=2.43*Math.cos(a),v=2.43*Math.sin(a)
    wheel.box(0,1.66+u,v,2.37,.45,.089,'#60472f',0,0,a)
    for(const k of sides){
      wheel.box(k,1.66+u,v,.17,.166,.612,'#493b2d',0,0,a)
      if(!(i%4))wheel.beam(k,1.66,0,k,1.66+u,v,.123,iron)
    }
  }
}

// OS Botley sheet: paddocks in plots 447–449 and the detached ranges
// on both sides of the old road. The wall and hedge finishes, yard
// contents and individual orchard tree positions are interpretive.
function gardens(s){
  const timber='#746049',pale='#a89172'
  function fence(a,b,A,B,hedge=false){
    const f=run(a,b,A,B),n=Math.ceil(f.w/2.4)
    for(let i=0;i<=n;i++){
      const x=f.w*(i/n-.5)
      f.box(x,.26,0,.135,1.71,.134,timber)
      if(hedge)f.ball(x,.598,.41,1.54,.741+.153*Math.sin(i),.741,i%3?'#626638':'#546038')
    }
    for(const y of [.42,.934])f.box(0,y,0,f.w,.129,.071,timber)
    f.block(0,0,f.w,.24,false)
  }
  function shed(a,b,A,B,d,h,c){
    const f=run(a,b,A,B)
    const back=range(f,d,h,d*.343,c,c===timber?'#655449':'#746151',0,c===timber?'brick':'rubble')
    if(f.w>9){
      loading(f,-f.w*.23,0,2.69,2.36)
      opening(f,f.w*.235,1.68,1.81,1.26)
      opening(back,0,1.57,1.21,1.11,2)
    }else loading(f,0,0,Math.min(2.81,f.w*.69),2.32)
    if(c===timber){
      for(let i=0;i<f.w/.27;i++)back.box(-f.w/2+.09+i*.27,h/2,.013,.241,h,.058,timber)
    }
    for(const j of sides){
      const g=face(f,f.w*j/2,-d/2,j*pi/2)
      g.box(0,h-.13,.074,d,.137,.19,timber)
      g.box(0,h+.41,.084,.66,.59,.184,'#3a3229')
    }
    return f
  }
  // Black Horse: long back wing, rear service courts and field gates.
  shed(-2006.46,246.35,-2008.55,222.22,5.33,3.62,pale)
  shed(-2029.86,221.45,-2026.5,230.41,4.17,3.22,timber)
  shed(-2051.23,249.16,-2057.17,240,4.26,3.64,pale)
  shed(-1973.91,252.14,-1968.75,239.81,5.42,3.79,pale)
  shed(-1959.5,250.1,-1953.39,251.37,4.26,3.44,timber)
  shed(-1978,253.88,-1974.36,257.28,5.31,3.34,pale)
  wall(-1981.39,202.84,-1968.5,221.25,1.02)
  wall(-1968.5,221.25,-1966.1,230.56,1.02)
  wall(-1975.28,226.81,-1985.4,245.82,1.11)
  wall(-1985.4,245.82,-1998,253.03,1.11)
  wall(-2002.15,249.16,-1980.11,228.39,1.04)
  wall(-1991.25,207.58,-1982.89,221.16,1.34)
  wall(-2025.64,216.64,-2015.6,248.41,1.41)
  wall(-2021.81,250.08,-1997.7,254.88,1.21)
  wall(-2037.6,228,-2043.79,212.7,1.38)
  wall(-2037.6,228,-2028.72,250.76,1.32)
  wall(-2071.21,237.77,-2062.62,246.39,1.02)
  wall(-2104.32,250.64,-2097.4,260.76,1.28)
  wall(-2109.16,254.25,-2102.18,264.79,1.28)
  wall(-2117.74,241.34,-2104.63,231.26,1.25)
  fence(-1990,262,-1966.2,275.17,true)
  fence(-2040,255,-2036,300)
  fence(-2036,300,-2085,335,true)
  fence(-2075.76,258,-2092.17,263.51)
  fence(-2092.17,263.51,-2115,277.47)
  fence(-2115,277.47,-2124,288.17)
  fence(-2124,288.17,-2090.34,336.32,true)
  fence(-2042.3,294,-2082.61,322.33)
  fence(-2182.6,315,-2146.31,328.95)
  fence(-2146.31,328.95,-2121.35,345.48)
  // Compact orchard symbol on 448, then a second belt below North
  // Hinksey Lane. Keep the intervening public footpath free.
  for(const [x,z] of [[-2097,293],[-2090,300],[-2082,294],[-2076,302],[-2064,296],
    [-2067,288],[-2054,302],[-2104,305],[-2077,312],[-2066,306],[-2135,337],
    [-2121,346],[-2140,350],[-2157,365],[-2118,355],[-2151,354],[-2161,334]]){
    tree(s,x,z,6.1+Math.abs(x%3),1897)
  }
  // Fronts around the fork, narrow outbuildings backing onto the
  // footpaths and stables south of Seacourt House.
  shed(-2187.53,235.44,-2201,247.72,7.66,3.7,pale)
  shed(-2189.81,231.11,-2191.48,215.91,5.89,3.26,timber)
  shed(-2172.67,254.61,-2182.87,244.47,5.2,3.47,pale)
  shed(-2127,272.32,-2131.35,258.11,4.73,3.49,pale)
  shed(-2153.68,216.28,-2140.48,207.46,5.84,3.19,pale)
  shed(-2114.38,211.66,-2106,207.91,4.53,3.47,timber)
  shed(-2071.97,197.76,-2083.62,202.27,3.81,3.26,pale)
  shed(-2090.71,162.51,-2081.86,160.25,3.88,3.44,timber)
  shed(-2100.7,164.85,-2090.77,163.15,4.9,3.21,pale)
  shed(-2221,146,-2216.73,154.54,5.63,3.91,pale)
  shed(-2186.3,262,-2198.16,271.36,5.64,3.56,timber)
  shed(-2160,279.53,-2151.21,292.11,6.43,4.06,pale)
  shed(-2084.56,359.92,-2094.45,366.9,6.19,3.98,pale)
  wall(-2179,215.6,-2177.12,226.18,1.36)
  wall(-2177.12,226.18,-2224.28,263.34,1.43)
  wall(-2201.35,275.22,-2180,253.94,1.14)
  wall(-2179.3,281.7,-2154.19,268.35,1.17)
  wall(-2126.37,209.6,-2130.18,194.51,1.11)
  wall(-2068.52,155.54,-2102,162.6,1.21)
  wall(-2078.03,158.47,-2079.14,181.26,1.4)
  wall(-2120.9,180.37,-2147.18,175.04,1.12)
  fence(-1949,194,-2054,183,true)
  fence(-1951.8,188.14,-2044.32,178.9)
  fence(-1953.1,104.23,-1953.1,185.7)
  fence(-1953.1,104.23,-2058,153.71)
  fence(-2066.4,157.1,-2090,164.22)
  fence(-2106,165.86,-2127.28,176.65,true)
  fence(-2195,157.92,-2229.31,175.73)
  fence(-2230.84,175.4,-2244,147.12,true)
  // Barrels and a cart in the rear yard of the Black Horse.
  const yard=site(0,0,-2014,229,-.1)
  for(let i=0;i<5;i++){
    yard.cyl(0,.34,i,.433,.37,.68,'#926039')
    yard.cyl(0,.94,i,.37,.433,.52,'#926039')
    for(const y of [.14,.55,1.05])yard.cyl(0,y,i,.441,.441,.055,iron)
  }
  yard.block(0,2,.88,5,false)
  yard.box(3,1,6,1.88,.16,3.01,timber)
  for(const k of sides){
    for(let j=0;j<4;j++)yard.box(3+k*.937,1.22+j*.169,6,.1,.152,3.29,timber)
    yard.box(3+k*.72,.837,8.76,.135,.134,4.63,timber,0,0,.26)
    const side=face(yard,3+1.18*k,5.81,k*pi/2)
    for(let j=0;j<16;j++){
      const a=j*pi/8
      side.box(.779*Math.cos(a),.793+.779*Math.sin(a),0,.104,.311,.121,iron,0,a)
      if(j%2===0)side.beam(0,.79,0,.778*Math.cos(a),.793+.779*Math.sin(a),0,.065,timber)
    }
  }
  yard.block(3,6,2.5,3.13,false)
  for(const [x,z,h] of [[-1960,178,13],[-1961,254,7],[-1930,225,8],[-1977,206,10],
    [-1994,228,11],[-2060,181,7],[-2053,165,11],[-2011,171,12],[-1979,176,8],
    [-2123,174,8],[-2149,211,8],[-2183,213,9],[-2192,254,9],
    [-2228,158,9],[-2196,193,11],[-2140,282,7],[-2093,277,10],[-2090,136,9],
    [-2072,245,8],[-2172,300,9],[-2162,174,10],[-2230,193,11]]){
    tree(s,x,z,h,1897)
  }
}

function village(s){
  gardens(s)
  cornMill()
  george()
  const rubble='#b7a488'
  // Cottage runs are placed individually at the breaks in the village
  // lane. The uses of the detached outbuildings are uncertain.
  function cottages(a,b,A,B,n,d,h,c){
    const f=run(a,b,A,B),w=f.w/n
    const back=range(f,d,h,d*.435,c,'#77634e',0,c===rubble?'rubble':'brick')
    for(let i=0;i<n;i++){
      const x=w*((i+.5)-n/2)
      door(f,x-w*.267,1.03,2.11)
      opening(f,x+w*.19,1.53,1.78,1.27,3)
      opening(f,x+w*.19,h-1.13,1.56,1.19,2)
      sash(back,-x,h-1.16,1.21,1.14,2)
      if(i%2===0)door(back,-x,.94,2.09)
      else sash(back,-x,1.49,1.18,1.38,2)
      f.box(x-w*.267,.04,.28,1.5,.192,.71,stone)
      if(c===rubble)for(const k of sides){
        f.box(x+w*.19,1.53+k*.817,.132,2.13,.157,.34,stone)
        f.box(x+w*.19,h-1.13+k*.688,.132,1.94,.157,.34,stone)
      }
      stack(f,x+w*.358,h+d*.43,-d/2,2,brick)
    }
    for(const k of sides){
      const end=face(f,k*f.w/2,-d/2,k*pi/2)
      end.box(0,h*.48,.072,1.33,h+.72,.53,c)
      for(const j of sides){
        end.beam(j*d*.512,h,.14,0,h+d*.435+.092,.14,.158,'#77634e')
        end.box(j*(d/2-.167),h*.48,.079,.29,h+.22,.233,stone)
        end.beam(j*.61,h,.246,j*.32,h+1.23,.246,.19,c)
        opening(end,j*d*.28,h-1.27,1.14,1.32,2)
      }
      sash(end,d*.28,1.43,1.21,1.28)
      end.box(0,h+.6,.083,.71,1.53,.44,c)
      end.box(0,h+1.34,.17,.87,.194,.45,stone)
    }
    return f
  }
  cottages(-1994,208,-2009,205.7,2,8.21,5.56,rubble)
  const horse=cottages(-2009,205.7,-2026,203.8,2,9.54,5.91,brick)
  horse.sign('BLACK   HORSE',0,2.92,.172,7.48,.66,'#38352f',cream)
  cottages(-2026,203.8,-2042.6,202.11,2,7.8,5.68,rubble)
  cottages(-2056,199.69,-2074.26,197.23,2,10.52,5.26,brick)
  cottages(-2106,180.7,-2093,181.78,2,11.37,5.11,rubble)
  cottages(-2076,181.68,-2065,182.51,1,8.04,5.84,rubble)
  cottages(-2137,193.98,-2148,195.47,2,7.31,5.18,brick)
  cottages(-2098.9,212.47,-2124,223,4,6.72,5.38,rubble)
  cottages(-2135,227,-2152,235,2,10.37,5.33,rubble)
  cottages(-2168,207.39,-2160,232.54,3,6.34,5.17,rubble)
  cottages(-2122,250.87,-2144,256.17,3,7.84,5.16,brick)
  cottages(-2116.14,249,-2106,239,2,7.11,5.73,rubble)
  cottages(-2149,271,-2168.81,243.16,4,8.72,5.47,rubble)
  cottages(-2134,301,-2156,312,3,8.08,5.24,brick)
  cottages(-2090,337,-2100,322,2,6.27,5.02,rubble)
  cottages(-2057,246.61,-2067,224,3,7.13,5.68,rubble)
  cottages(-2201,164.86,-2225,173,3,7.61,5.64,rubble)
  cottages(-2210.9,129.8,-2231.27,138.31,3,10.73,6.13,brick)
  wall(-2204.6,201.26,-2264,223.45,1.81)
  wall(-2112,178,-2112,166,1.45,brick)
  wall(-2180,202,-2201,210.8,1.24)
  wall(-2229,198,-2294,221,1.45)
  for(const [x,z] of [[-2213,183],[-2241,147],[-2258,175],[-2266,209],[-2190,169],
    [-2088,168],[-2042,181],[-2021,239],[-2112,281],[-2153,349],[-2122,364],[-2192,294]]){
    tree(s,x,z,10,1897)
  }
  // Poplar and Elms Roads and the farm courtyard south of the turnpike.
  terrace(-2483,352,-2437,316,8,8.03,5.87,red,{bays:true,yard:17})
  terrace(-2549,272,-2506,326,11,7.94,5.68,buff,{yard:17})
  terrace(-2465,292,-2491,261,6,7.71,5.69,brick,{yard:16})
  terrace(-2247,230,-2275,241,5,8.19,5.94,red,{bays:true})
  cottages(-2324,281,-2336,287,1,9,5.71,brick)
  cottages(-2295,263,-2308,269,2,9.53,5.84,rubble)
  cottages(-2395,374,-2406,378,1,11.44,5.71,rubble)
  works(-2423,372,-2448,386,6.76,4.55,5,'#a97655')
  works(-2423,401,-2418,412,7,3.69,2)
  works(-2435,427,-2442,411,8.37,4.02,3)
  wall(-2438,429,-2400,415,1.72)
  wall(-2391,346,-2319,328,1.73)
}

export function botleyWest(s){
  causeway(s)
  botleyNorth(houses)
  botleySouth(houses,bay)
  botleyParade(houses)
  lamps()
  bulstake()
  village(s)
}
