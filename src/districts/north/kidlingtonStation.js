import {broadleaf} from '../../landscape/trees.js'
import {site} from '../../core/site.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {path,gravel,parcel} from '../../landscape/cover.js'
import {grid} from '../../survey/southRoads.js'
import {railwayTrack} from './thruppRail.js'
import {run,face,shell,pitch,opening,door,stack,sash,slate,stone,trim,brick,iron,sides,pi} from '../central/highSouthStone.js'
import {house,barn,boundary} from './ducklington.js'

// OS 25-inch SP 483 148, GWR station between the timber yard and
// The Pits, railway hotel and Woodstock bay. Track centres and cutting
// levels from EA 1 m DTM, relative to 64 m. The branch opened in 1890
// (Kidlington Town Council, Kidlington and the Great Western Railway).
// Former station NHLE 1437896. Lost platform buildings, truss details,
// signal positions within the marked groups and colours interpreted.
const line=[[-2673,-8710,1.6],[-2677,-8620,1.61],[-2680,-8540,1.62],
  [-2680,-8450,1.68],[-2679,-8370,1.74],[-2677,-8290,1.8],
  [-2672,-8200,1.85],[-2661,-8000,2],[-2644,-7820,2.15]]
const clamp=t=>Math.max(0,Math.min(1,t))
const top=2.9,paint='#374e43',cream='#eee0c3',chocolate='#593b2a'

export function gradeKidlington(){
  // Hairpin between the canal bridge and the railway bridge. Grade
  // through the modern realignment without carrying the bank into
  // the hotel's frontage or the coal wharf.
  gradeTerrain(-2795,-8538,-2700,-8450,(x,z,h)=>{
    const [a,b]=grid(x,z)
    if(a< -2767||a> -2700)return h
    const offset=b+8511-(a+2754)*.691
    const road=3.84+clamp((a+2754)/53)*3.6
    const bank=3.55+(road-3.55)*clamp((14-offset)/8)
    const edge=clamp((offset+16)/9)*clamp((30-offset)/12)*clamp((a+2767)/7)
    return h+(bank-h)*edge
  })
  gradeTerrain(-2731,-8710,-2610,-7808,(x,z,h)=>{
    const [a,b]=grid(x,z)
    if(b< -8710||b> -7820)return h
    const i=line.findIndex((p,j)=>j&&p[1]>=b)
    const [u,v,y]=line[i-1],[U,V,Y]=line[i],t=(b-v)/(V-v)
    const d=a-u-(U-u)*t
    const yard=clamp((b+8450)/53)*clamp((-8246-b)/49)
    const half=6+yard*(d<0?32:6)+(d<0?3*clamp((-8350-b)/54):0)
    const bed=y+(Y-y)*t-.22
    // Preserve the approach embankments while opening the cutting.
    const bank=clamp((Math.abs(d)-half)/9)
    const ramp=clamp((13-Math.abs(b+8453-(a+2679)*22/27))/7)*clamp((Math.abs(d)-9)/8)*clamp((43-Math.abs(d))/18)
    const level=h+(7.48-h)*ramp
    return h+(bed+(level-bed)*bank-h)*clamp((-7820-b)/16)
  })
}

// The footbridge stairs turn along the platforms, facing opposite ways.
export function kidlingtonStationDeck(a,b){
  const z=b+8349,x=a+2678.5-z*.025
  if(Math.abs(x)>16||Math.abs(z)>98)return null
  if(Math.abs(z)<1.06&&Math.abs(x)<9.5)return top+4.65
  const k=Math.sign(x)
  if(Math.abs(Math.abs(x)-8.5)<1.05&&k*z>=1&&k*z<10)return top+4.65*(10-k*z)/9
  if(Math.abs(x)<3.59||Math.abs(x)>(k<0?12.6:9.75))return null
  const ramp=clamp(1+Math.min(z+39,83-z)/6)
  if(ramp)return top-1.21*(1-ramp)
  return null
}
function platforms(){
  const f=site(0,0,-2678.5,-8349,-.025),y=top-f.height
  for(const k of sides){
    const edge=3.58,back=k<0?12.6:9.75,middle=k*(edge+back)/2
    f.box(middle,y-.96,22,back-edge,1.69,122,brick)
    f.box(middle,y-.077,22,back-edge,.154,122,'#b3a78e')
    for(const end of sides){
      f.box(middle,y-.666,22+end*64,back-edge,.15,6.18,'#a39881',0,0,end*.199)
    }
    for(let j=-39;j<83;j+=2)f.box(k*3.83,y-.065,j+1,.55,.173,1.982,trim)
    // A rail fence leaves space at the access road and the bridge.
    for(const [start,end] of [[-39,-23],[-16,-10],[34,82]]){
      for(let z=start;z<=end;z+=2)f.box(k*(back-.12),y+.51,z,.116,1.21,.13,chocolate)
      for(const h of [.48,.98])f.box(k*(back-.12),y+h,(start+end)/2,.079,.11,end-start,chocolate)
    }
    for(const z of [-30,44,65]){
      const bench=face(f,k*(back-1.32),z,k*pi/2)
      for(const end of sides)bench.box(end*1.13,y+.27,0,.135,.54,.58,paint)
      bench.box(0,y+.54,0,2.8,.096,.67,chocolate)
      for(const h of [.73,.96])bench.box(0,y+h,-.28,2.8,.18,.094,chocolate)
      f.obstacle(k*(back-1.32),z,.71,2.8)
    }
    const board=face(f,k*(back-.54),55,k*pi/2)
    for(const end of sides)board.box(end*2.43,y+1.21,0,.14,2.54,.14,cream)
    board.box(0,y+2.46,0,5.36,1.04,.17,cream)
    board.sign('K I D L I N G T O N',0,y+2.46,.1,5.19,.91,paint,cream)
    for(const z of [-30,38,71]){
      f.cyl(k*5.31,y+1.8,z,.06,.097,3.64,paint,8)
      f.cyl(k*5.31,y+3.87,z,.28,.18,.54,'#ffe6bc',4)
      f.cyl(k*5.31,y+4.22,z,.045,.38,.21,iron,4)
    }
    f.box(k*8.5,y+2.23,0,.32,4.48,.31,iron)
    f.obstacle(k*8.5,0,.32,.31)
    f.box(0,y+4.98,k*1.01,19,.9,.11,paint)
    f.box(0,y+5.72,k*1.01,19,.09,.089,iron)
    for(let j=-9;j<=9;j++)f.box(j,y+5.24,k*1.01,.075,1,.075,iron)
    for(let j=0;j<27;j++)f.box(k*8.5,y+4.65*(j+.5)/27-.09,k*(10-(j+.5)/3),2,.18,.35,'#8b775f')
    for(const end of sides){
      const x=k*8.5+end
      for(const h of [-.08,.99])f.beam(x,y+4.65+h,k,x,y+h,k*10,.11,paint)
      for(let j=0;j<=9;j++)f.box(x,y+4.65*(1-j/9)+.48,k*(1+j),.076,1.1,.076,paint)
    }
  }
  f.box(0,y+4.53,0,19,.23,2.1,chocolate)
}

function buildings(){
  // Main range on the west platform and the waiting room opposite.
  for(const k of sides){
    const f=site(0,0,-2678+k*6.34,-8330,k*pi/2),y=top-f.height
    const w=k<0?19.5:15.4,d=k<0?5.73:4.4,h=3.54
    f.w=w
    f.box(0,y+.92,-d/2,w,5.24,d,k<0?stone:brick)
    f.block(0,-d/2,w,d)
    pitch(f,0,y+h,-d/2,w,d,1.74,slate,k<0?stone:brick)
    for(const j of sides){
      const end=face(f,j*w/2,-d/2,j*pi/2)
      opening(end,0,y+1.72,1.41,1.37,3,2,cream)
      stack(f,j*(w/2-2.15),y+5,-d/2,2,brick)
      for(const x of [1.74,w/2-1.28])sash(f,j*x,y+1.5,1.15,1.55)
    }
    for(const x of [-w*.27,0,w*.27]){
      f.box(x,y+1.15,.036,1.29,2.35,.146,chocolate)
      f.box(x,y+1.68,.119,1.04,.89,.044,'#374047')
      for(const u of sides)f.box(x+.67*u,y+1.19,.15,.089,2.48,.088,cream)
    }
    f.box(0,y+3.27,1.19,w+.5,.14,2.71,slate,0,0,-.097)
    f.box(0,y+3.22,2.51,w+.5,.32,.107,cream)
    for(let j=0;j<6;j++){
      const x=(j/5-.5)*(w-1)
      f.cyl(x,y+1.6,2.128,.069,.104,3.24,paint,8)
      for(const s of sides)f.beam(x,y+2.39,2.13,x+s*.73,y+3.23,2.13,.087,paint)
    }
    f.sign(k<0?'BOOKING OFFICE':'WAITING ROOM',0,y+2.74,.14,3.34,.43,paint,cream)
  }
  const goods=run(-2716,-8373,-2705.5,-8370)
  shell(goods,14.1,4.46,2.8,brick,slate)
  door(goods,0,3.14,3.93,chocolate)
  const side=face(goods,-5.46,-7.2,-pi/2)
  side.box(0,.65,.95,10,1.48,1.92,brick)
  side.box(0,1.4,.95,10.25,.16,2.04,stone)
  for(const x of [-3,0,3])opening(side,x,3,1.55,1.47,3,2,cream)
  const hotel=house([-2725,-8479,-2754,-8501],7.6,5.72,2.32,'ssdsdss','sssssss',slate,'lcr')
  hotel.sign('RAILWAY HOTEL',0,2.98,.21,8.5,.62,paint,cream)
  house([-2755,-8444,-2736,-8468],6,4.63,1.94,'cdccdccd','c-cc-cc-',slate,'lcr')
  barn([-2755,-8363,-2754,-8380],6.4,3.3,1.85,slate)
  boundary([[-2787,-8452],[-2760,-8434],[-2733,-8467]])
  // Signal cabin by the sidings.
  const cabin=run(-2695,-8360,-2695,-8355)
  shell(cabin,4.12,4.73,1.42,brick,slate)
  opening(cabin,0,3.51,4.51,1.51,8,1,cream)
}

function stationYard(g){
  // The Pits, timber yard, signal posts and canal towpath. No
  // continuous row of houses east of the station on the OS sheet.
  house([-2638,-8484,-2627,-8487],5.3,4.54,2.03,'dcc','cc',slate)
  house([-2644,-8353,-2643,-8366],5.3,4.78,2.14,'ccdc','ccc',slate)
  house([-2522,-8360,-2502,-8355],7.12,4.88,2.09,'cdcddc','cccc',slate,'lcr')
  barn([-2784,-8454,-2778,-8465],5.3,2.72,1.53,slate)
  path([[-2920,-8796],[-2873,-8712],[-2834,-8642],[-2804,-8579],[-2784,-8534],
    [-2783,-8521],[-2787,-8509],[-2811,-8470],[-2864,-8377],[-2904,-8310],
    [-2911,-8283],[-2926,-8194],[-2930,-8141],[-2929,-8069],[-2912,-7993],[-2886,-7921]],1.75)
  for(const [a,b] of [[-2746,-8361],[-2738,-8363],[-2752,-8347],[-2746,-8328]]){
    const f=site(0,0,a,b,.089)
    for(let j=0;j<6;j++)for(const k of sides)f.box(.48*k,.06+.18*j,0,.914,.166,7+j*.109,j%2?'#a27a50':'#c29865')
    f.obstacle(0,0,1.93,7.66)
  }
  for(const [a,b,h] of [[-2645,-8464,11],[-2612,-8461,9],[-2584,-8393,13],
    [-2638,-8411,10],[-2649,-8392,8],[-2616,-8416,12],[-2591,-8398,7],
    [-2746,-8427,13],[-2761,-8429,9],[-2739,-8301,13],[-2750,-8294,9],
    [-2660,-8257,10],[-2658,-8278,11],[-2652,-8313,14],[-2693,-8258,10],
    [-2651,-8280,9],[-2652,-8244,11],[-2699,-8235,8],[-2699,-8213,13],
    [-2745,-8542,13],[-2758,-8532,11],[-2800,-8500,10],[-2775,-8478,9],
    [-2652,-8467,12],[-2661,-8546,14],[-2628,-8511,12]])broadleaf(g,a,b,h)
}

export function kidlingtonStation(g){
  railwayTrack(line)
  railwayTrack([[-2682,-8473,1.68],[-2687,-8429,1.71],[-2693,-8390,1.73],[-2693,-8351,1.74]],false)
  railwayTrack([[-2684,-8452,1.68],[-2701,-8383,1.74],[-2734,-8293,1.8]],false)
  parcel([[-2730,-8382],[-2694,-8421],[-2690,-8290],[-2745,-8285]],{...gravel,colour:'#887d69'})
  path([[-2710,-8337],[-2690,-8326]],6.3)
  stationYard(g)
  platforms()
  buildings()
}
