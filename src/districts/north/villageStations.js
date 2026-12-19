import {site} from '../../core/site.js'
import {grid} from '../../survey/southRoads.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {hedge} from './duckWest.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {path,parcel,gravel} from '../../landscape/cover.js'
import {face,pi,pitch,opening,slate,sides,iron,brick,trim,stone,pane,stack} from '../central/highSouthStone.js'
import {framedSash} from '../../core/sash.js'
import {hip} from './woodstockCentre.js'
import {house,barn,boundary} from './ducklington.js'

// GWR c.1912. Axes run eastwards along the centre of each formation.
// OS 25-inch SP4314 plots 279–86, SP4308 plots 113–17. EA 1 m DTM
// through the surviving cutting. At Eynsham interpolate under the later
// bypass from the adjacent fields and BM 210.0 at the station house.
const hand={a:-7689,b:-7699,angle:.576,base:12.09,start:-395,end:485,tracks:[-1.83,1.83],
  platforms:[[-35,61,-3.57,-10.4],[-35,61,3.57,8.45]]}
const eyn={a:-8004,b:-2340.5,angle:-.018,base:-.52,start:-360,end:290,tracks:[0],
  platforms:[[-32,40,-1.74,-8.5]]}
const white='#ebe1cb',brown='#573c30',paint='#374a3c',timber='#554738'
const metal='#5f5853',ballast='#807366'
const clamp=t=>Math.min(1,Math.max(0,t))
const grade=(p,x)=>p===hand?-.0025*(x-Math.min(60,Math.max(-35,x))):Math.max(0,-x-110)*.0035

export function gradeVillageStations(){
  for(const p of [hand,eyn]){
    const c=Math.cos(p.angle),s=Math.sin(p.angle),pad=53
    const west=p.a+c*p.start,east=p.a+c*p.end
    const n=p.b+s*p.start,m=p.b+s*p.end
    gradeTerrain(west-pad,Math.min(n,m)-pad,east+pad,Math.max(n,m)+pad,(X,Z,h)=>{
      const [a,b]=grid(X,Z),x=(a-p.a)*c+(b-p.b)*s,z=(b-p.b)*c-(a-p.a)*s
      const yard=p===hand?clamp((x+129)/34)*clamp((248-x)/34):clamp((x+195)/39)*clamp((78-x)/38)
      const verge=p===hand?6:3.8
      const half=verge+yard*((z<0?26:11)-verge)
      // A longer northern slope carries the access road up to the
      // Hanborough turnpike without a lip at the edge of the forecourt.
      const slope=p===hand&&z<0?10+yard*16:10
      const weight=clamp((half+slope-Math.abs(z))/slope)*clamp((x-p.start+9)/9)*clamp((p.end+9-x)/9)
      if(!weight)return h
      let bed=p.base+grade(p,x)
      // Station forecourts rise to the rear platform edge. Keep the two
      // running lines down in the cutting and the mill road underneath.
      if(z<0){
        const ramp=p===hand?clamp((96-x)/37):clamp((48-x)/20)
        bed+=1.12*clamp((-z-4)/6)*clamp((x+58)/26)*ramp
      }
      if(p===hand){
        const d=Math.abs(a+7344+(b+7473)*.12)
        if(d<11)bed+=(5.48-bed)*clamp((11-d)/5)
      }
      return h+weight*(bed-h)
    })
  }
}

export function villageStationDeck(a,b){
  for(const p of [hand,eyn]){
    if(Math.abs(a-p.a)>72||Math.abs(b-p.b)>50)continue
    const c=Math.cos(p.angle),s=Math.sin(p.angle),x=(a-p.a)*c+(b-p.b)*s,z=(b-p.b)*c-(a-p.a)*s
    for(const [start,end,edge,back] of p.platforms){
      if(x>=start-7&&x<=end+7&&(z-edge)*(z-back)<=0)
        return p.base+1.12*clamp(1+Math.min(x-start,end-x,0)/7)
    }
    if(p===eyn&&Math.abs(x-48)<4.5&&Math.abs(z)<2.1)return p.base+.23
  }
  return null
}

function track(f,p,y,x,z,X,Z){
  const length=Math.hypot(X-x,Z-z),line=face(f,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x))
  const low=y+grade(p,x),high=y+grade(p,X),mid=(low+high)/2,slope=Math.atan2(high-low,length)
  line.box(0,mid-.11,0,length+.04,.34,3.2,ballast,0,slope)
  const count=Math.round(length/.82)
  for(let i=0;i<count;i++){
    const t=(i+.5)/count
    line.box((t-.5)*length,low+t*(high-low)+.085,0,.244,.115,2.61,timber,0,slope)
  }
  for(const k of sides){
    line.box(0,mid+.19,.75*k,length+.03,.13,.077,metal,0,slope)
    line.box(0,mid+.261,.75*k,length+.03,.024,.086,'#a49f94',0,slope)
  }
}
function formation(f,p,y){
  path([f.point(p.start,0),f.point(p.end,0)],p===hand?8.1:4.18,{...gravel,colour:ballast})
  const cuts=p===hand?[p.start,-35,60,p.end]:[p.start,-110,p.end]
  for(const z of p.tracks)for(let i=1;i<cuts.length;i++)track(f,p,y,cuts[i-1],z,cuts[i],z)
  const sidings=p===hand?[
    [[-130,-1.83],[-89,-6.4],[-54,-10.9],[-37,-12.2]],
    [[285,-1.83],[237,-6.16],[193,-10],[107,-10],[61,-10]],
    [[236,-6.2],[192,-6.2],[125,-6.2],[72,-1.83]]
  ]:[
    [[-257,0],[-205,-3.9],[-126,-3.9],[-88,0]],
    [[-205,-3.9],[-156,-21],[-124,-24],[-40,-26]]
  ]
  for(const line of sidings){
    for(let i=1;i<line.length;i++)track(f,p,y,...line[i-1],...line[i])
    const [x,z]=line.at(-1)
    if(!p.tracks.includes(z)){
      for(const k of sides)f.beam(x+2,y+.2,z+k*.75,x,y+1.12,z+k*.75,.18,iron)
      f.box(x,y+1.16,z,.23,.32,2.34,'#90412d')
    }
  }
}
function platform(f,p,y,start,end,edge,back){
  const w=Math.abs(back-edge),z=(edge+back)/2,k=Math.sign(edge)
  f.box((start+end)/2,y+.42,z,end-start,1.24,w,stone)
  f.box((start+end)/2,y+1.06,z,end-start,.12,w,'#a5977e')
  for(let x=start+.5;x<end;x++)f.box(x,y+1.08,edge+k*.29,.982,.13,.57,trim)
  for(const side of sides){
    const x=side<0?start:end
    f.box(x+side*3.5,y+.45,z,7.11,.23,w,stone,0,-side*Math.atan(.16))
  }
  for(const x of [start+6,end-16]){
    f.cyl(x,y+2.92,edge+k*2.42,.045,.089,3.61,iron,8)
    f.cyl(x,y+4.93,edge+k*2.42,.29,.17,.48,'#f1dfb6',4)
    f.cyl(x,y+5.25,edge+k*2.42,.06,.4,.2,iron,4)
  }
  const board=face(f,end-9,back-k*.39,k===1?pi:0)
  for(const t of sides)board.box(2.2*t,y+2.43,0,.155,2.75,.145,white)
  board.box(0,y+3.25,0,4.83,1.16,.17,white)
  if(p===hand){
    board.sign('HANDBOROUGH',0,y+3.48,.093,4.66,.53,paint,white)
    board.sign('FOR BLENHEIM',0,y+2.977,.094,4.66,.48,paint,white)
  }else board.sign('E Y N S H A M',0,y+3.25,.096,4.64,.98,paint,white)
  for(const x of [start+13,end-21]){
    const bench=face(f,x,back-k*.81,k===1?pi:0)
    bench.box(0,y+1.59,0,2.72,.105,.51,brown)
    for(const j of sides)bench.box(j*1.04,y+1.36,0,.086,.48,.42,iron)
    for(let i=0;i<3;i++)bench.box(0,y+1.72+.14*i,-.21,2.72,.114,.07,brown)
  }
}

// SP and WM on the OS station plans. Arms and lamps in rail/signals.
// Ladder, picket spacing and the colour of the ironwork inferred.
function signal(f,y,x,z,k){
  const post=face(f,x,z,k*pi/2)
  post.box(0,y+3.26,0,.22,6.95,.21,white)
  post.box(0,y+.61,0,.26,1.47,.27,iron)
  post.cyl(0,y+6.84,0,.03,.19,.32,white,6)
  for(const j of sides)post.beam(j*.19,y,-.9,j*.19,y+6,-.19,.047,iron)
  for(let i=1;i<=18;i++)post.box(0,y+i*.31,-.9+i*.037,.43,.041,.042,iron)
}
function fence(f,y,x,X,z){
  const n=Math.ceil((X-x)/.187)
  for(let i=0;i<=n;i++){
    const u=x+(X-x)*i/n
    f.box(u,y+.49,z,.112,1.11,.061,white)
    if(i%12===0)f.box(u,y+.46,z,.143,1.4,.143,brown)
  }
  for(const h of [.23,.83])f.box((x+X)/2,y+h,z-.068,X-x,.097,.09,brown)
  f.obstacle((x+X)/2,z,X-x,.11)
}

function cabin(f,y,x,z,k,label){
  const b=face(f,x,z,k>0?pi:0)
  b.block(0,-1.7,6.79,3.4)
  b.box(0,y+1,-1.7,6.79,2.85,3.4,brick)
  b.box(0,y+3.56,-1.7,6.91,2.29,3.52,white)
  pitch(b,0,y+4.72,-1.7,7.32,4.08,1.38,slate,white)
  for(const side of sides){
    const end=face(b,3.46*side,-1.7,side*pi/2)
    opening(end,0,y+3.69,3.21,1.49,6,1,white)
  }
  opening(face(b,0,.067),0,y+3.69,6.6,1.49,12,1,white)
  b.box(0,y+2.58,.13,7.11,.19,.21,brown)
  b.sign(label,0,y+2.56,.25,3,.39,paint,white)
  for(const k of sides){
    b.box(k*3.27,y+3.53,.083,.138,2.34,.13,brown)
    b.box(k*2.02,y+1.27,.069,1.07,.93,.131,iron)
    for(let j=-2;j<=2;j++)b.box(k*2.02+j*.192,y+1.27,.154,.044,.91,.05,timber)
  }
  for(let j=0;j<5;j++)b.box(0,y+1.97+.108*j,.078,6.81,.064,.08,brown)
}
function warehouse(f,y,x,z,w,d,material){
  const g=face(f,x,z)
  g.box(0,y+2.29,0,w,5.84,d,material)
  g.block(0,0,w,d)
  pitch(g,0,y+5.21,0,w+.35,d+.45,3.56,slate,material)
  for(const k of sides){
    const end=face(g,k*w/2,0,k*pi/2)
    end.box(0,y+2.24,.07,3.81,4.52,.17,iron)
    for(const j of sides)end.box(j*1.85,y+2.31,.14,.21,4.58,.29,trim)
    end.box(0,y+4.65,.14,4.18,.32,.33,trim)
    opening(end,0,y+6.2,1.26,.74,4,0)
    const side=face(g,0,k*d/2,k===1?0:pi)
    for(const dx of [-.32,.32])opening(side,w*dx,y+3.43,2.07,1.51,5,2)
    side.box(0,y+2.39,.1,3.92,3.3,.19,brown)
    for(let j=-6;j<=6;j++)side.box(j*.296,y+2.39,.204,.027,3.3,.039,timber)
    side.box(0,y+4.16,.19,4.54,.21,.29,iron)
    side.box(0,y+.63,.91,4.17,1.16,1.85,stone)
  }
  const pen=face(g,-w/2-5,-2)
  for(const k of sides){
    for(let i=-2;i<=2;i++)pen.box(i*2,y+.75,k*2,.14,1.62,.14,brown)
    for(const h of [.55,.97,1.39]){
      pen.box(0,y+h,k*2,8.13,.1,.11,timber)
      pen.box(k*4,y+h,0,.11,.1,4.11,timber)
    }
  }
}

function stationDoor(f,x,y,w=1.1){
  f.box(x,y+1.21,.06,w+.21,2.43,.14,white)
  f.box(x,y+1.14,.15,w,2.28,.1,brown)
  for(const k of sides){
    f.box(x+k*w*.234,y+.65,.216,w*.39,.88,.042,timber)
    f.box(x+k*w*.234,y+1.71,.216,w*.39,.83,.042,pane)
  }
  f.ball(x+w*.37,y+1.13,.261,.052,.052,.052,'#cbac68')
}

// Hanborough Parish Appraisal, photograph facing the bridge after p.64.
// Board spelling, paired platforms, planting and the gable of the up
// building follow that view. Great Western station register, RCHS p.76.
// Reconstruct the canopy and yard from the OS. Glazing and paint inferred.
function handborough(f,y){
  const hall=face(f,-2,-5.36)
  hall.box(0,y+2.66,-3.32,9.13,4.13,6.64,'#d7c8a8')
  hall.block(0,-3.32,9.13,6.64)
  pitch(hall,0,y+4.74,-3.32,9.56,6.96,2.2,slate,trim)
  for(const k of sides){
    const end=face(hall,k*4.57,-3.32,k*pi/2)
    if(k===1)stationDoor(end,0,y+1.12)
    else opening(end,0,y+2.94,1.33,1.67,3,2,white)
    for(const j of sides){
      end.beam(j*3.53,y+4.73,.23,0,y+7.02,.23,.127,brown)
      end.box(j*3.23,y+2.95,.083,.157,3.65,.146,brown)
    }
    stack(hall,k*3.45,y+6.74,-3.32,2,brick)
    const wall=k===1?hall:face(hall,0,-6.64,pi)
    stationDoor(wall,0,y+1.12,1.86)
    for(const j of sides)opening(wall,j*2.83,y+2.99,1.46,1.65,3,2,white)
  }
  hall.box(-2.45,y+4.43,1.09,14.6,.22,2.56,slate,0,0,.09)
  hall.box(-2.45,y+4.16,2.31,14.65,.31,.13,white)
  for(let j=0;j<79;j++)hall.box(-9.68+j*.185,y+3.96,2.31,.127,.17,.11,white)
  for(const x of [-8.94,-4.7,1.46,4.19]){
    hall.cyl(x,y+2.64,1.34,.065,.091,3.13,brown,10)
    for(const k of sides)hall.beam(x,y+3.14,1.34,x+k*.83,y+4.25,1.34,.104,brown)
  }
  const shelter=face(f,-2,5.48,pi)
  shelter.box(0,y+2.65,-2.32,10.34,3.35,.32,trim)
  shelter.obstacle(0,-2.32,10.34,.32)
  shelter.footprint(0,-1.25,10.34,2.5)
  for(const k of sides){
    shelter.box(k*5,y+2.65,-1.13,.31,3.35,2.38,stone)
    shelter.obstacle(k*5,-1.13,.31,2.38)
  }
  pitch(shelter,0,y+4.34,-1.05,10.71,3.1,1.11,slate,white)
  for(let i=0;i<22;i++){
    const x=14+i*1.52
    f.ball(x,y+1.43,7.83,.93,.49,.63,'#536838')
    for(let j=0;j<4;j++)f.ball(x-.6+.37*j,y+1.72+.1*Math.sin(i*j),7.67,.14,.13,.14,j%2?'#d9b271':'#9c554d')
  }
  fence(f,y+1.12,-34,-8,8.33)
  fence(f,y+1.12,4,51,8.33)
  fence(f,y+1.12,5,27,-10.26)
  signal(f,y,76,-12.43,-1)
  signal(f,y,110,6.64,1)
  cabin(f,y,96,7.72,1,'HANDBOROUGH')
  warehouse(f,y,150,-11.81,19.45,12.13,'#867157')
  parcel([[-7748,-7761],[-7700,-7740],[-7676,-7721],[-7593,-7671],[-7522,-7630],
    [-7535,-7616],[-7665,-7687],[-7754,-7752]],gravel)
  // Retain the ground route through the mill road underbridge.
  const cross=face(f,411,0,.45)
  for(const k of sides){
    cross.box(k*5.44,y-4.2,0,2.12,6.18,14.78,brick)
    cross.box(k*5.44,y-1.28,0,2.38,.27,14.92,trim)
    f.box(411,y-1.11,k*3.61,20,.55,.34,iron)
  }
  f.box(411,y-1.31,0,20,.54,7.36,iron)
}

// Eynsham Record 6 (1989), p.24, postcard postmarked July 1912,
// and Record 3 (1986), p.22, view west and comparison after closure.
// The hipped timber office, 1892 box and stone shed stand north of a
// single line. Omit the 1944 loop and second platform.
function eynshamStation(f,y){
  const hall=face(f,-1,-5.31)
  hall.box(0,y+2.57,-2.44,14.26,3.93,4.88,'#decfae')
  hall.block(0,-2.44,14.26,4.88)
  for(let j=0;j<19;j++)hall.box(0,y+1.18+j*.183,-2.44,14.29,.023,4.91,'#af9c7c')
  hip(hall,14.26,4.88,y+4.54,1.65,slate)
  for(const k of sides){
    stack(hall,k*5.63,y+5.86,-2.44,2,brick)
    const wall=k===1?hall:face(hall,0,-4.88,pi)
    for(const x of [-5.71,-1.53,1.53,5.71])
      framedSash(wall.box,x,y+2.92,0,1.08,1.62,pane,white,trim,3,4,1,.046)
    for(const x of [-3.61,3.61])stationDoor(wall,x,y+1.12)
    const end=face(hall,k*7.13,-2.44,k*pi/2)
    opening(end,0,y+2.85,1.29,1.48,3,2,white)
  }
  hall.sign('EYNSHAM',0,y+4.11,.064,3.32,.52,paint,white)
  for(const k of sides){
    hall.box(0,y+4.51,-2.44+k*2.57,14.73,.15,.14,paint)
    hall.cyl(k*6.96,y+2.83,.11,.063,.063,3.49,paint,8)
    hall.box(k*7.19,y+4.51,-2.44,.13,.15,5.18,paint)
  }
  fence(f,y+1.12,6.53,25,-8.35)
  fence(f,y+1.12,-31,-15,-8.35)
  signal(f,y,-38,3.42,1)
  signal(f,y,82,-3.32,-1)
  cabin(f,y,-11.49,-2.7,-1,'EYNSHAM')
  warehouse(f,y,-52.35,-11.12,16.31,12.75,stone)
  parcel([[-8189,-2348],[-8130,-2376],[-7971,-2382],[-7960,-2350],[-8041,-2345]],gravel)
  // Open leaves lie along the rails so that the road remains passable.
  for(const k of sides){
    const gate=face(f,48+4.13*k,-1.93*k)
    for(const j of [0,3.91]){
      gate.box(k*j,y+.93,0,.22,1.92,.22,white)
      gate.cyl(k*j,y+1.98,0,.05,.156,.19,white,4)
    }
    for(const h of [.52,1.62])gate.box(k*1.94,y+h,0,3.81,.12,.115,white)
    for(let j=1;j<16;j++)gate.box(k*j*.243,y+1.09,0,.066,1.27,.071,white)
    gate.beam(0,y+.52,.091,k*3.85,y+1.62,.091,.101,white)
    gate.cyl(k*2,y+1.05,.15,.32,.32,.1,'#ad372c',20,0,pi/2)
    gate.obstacle(k*1.94,0,4.09,.25)
  }
  for(let i=-6;i<=6;i++)f.box(48,y+.163,i*.29,8.03,.14,.273,timber)
  house([-7974,-2347,-7962,-2347],5.28,5.21,2.16,'sdss','s-ss',slate)
  house([-7945,-2368,-7943,-2359],6.92,5.35,2.6,'wdw','www',slate)
  house([-7964,-2401,-7958,-2379],8.85,5.16,3.13,'wdwwdwwd','ww-ww-ww')
  barn([-7932,-2375,-7947,-2376],4.9)
  house([-7979,-2457,-7976,-2447],7.37,4.72,2.56,'wdw','www')
  barn([-7976,-2447,-7973,-2437],6.82,3.18,2.63)
  barn([-7934,-2433,-7923,-2432],6.94)
  boundary([[-7942,-2355],[-7939,-2346],[-7904,-2347]])
}

export function villageStations(g){
  for(const p of [hand,eyn]){
    const f=site(0,0,p.a,p.b,p.angle),y=p.base-f.height
    formation(f,p,y)
    for(const section of p.platforms)platform(f,p,y,...section)
    if(p===hand)handborough(f,y)
    else eynshamStation(f,y)
  }
  // The 1912 approach has high deciduous crowns behind the gates and a
  // hedge down the western verge. Leave the turn to the goods yard clear.
  hedge([[-7989,-2447],[-7977,-2402],[-7971,-2381]],1.44)
  hedge([[-7950,-2320],[-7962,-2309],[-8019,-2261]],1.25)
  hedge([[-7939,-2319],[-7931,-2300],[-7919,-2261]],1.38)
  for(const [a,b,h] of [[-7994,-2417,14],[-7978,-2384,12],[-7986,-2380,9],
    [-8001,-2373,13],[-7946,-2411,14],[-7937,-2395,11],[-7912,-2367,13],
    [-7942,-2329,8],[-7934,-2317,11],[-7978,-2305,9],[-8034,-2369,10]])
    broadleaf(g,a,b,h,true)
  for(let i=0;i<13;i++)tree(g,-7868+18*i,-2394+12*Math.sin(i*.5),7+2*Math.sin(i),i)
}
