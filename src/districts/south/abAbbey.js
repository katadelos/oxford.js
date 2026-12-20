import {site} from '../../core/site.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'
import {broadleaf,tree} from '../../landscape/trees.js'
import {parcel,path,lawn,gravel,oval} from '../../landscape/cover.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {masonry} from '../../architecture/materials.js'
import {run,face,pitch,passage,arch,door,opening,stack,pediment,pi,sides,iron,oak,pane,slate,trim,lead} from '../../architecture/range.js'
import {house,outbuilding,shell,sign,boundary,sash,stone,buff,brick,tile,green,lime,red,bay,gable} from '../east/oldHeadingtonFabric.js'

// Abingdon c.1910. OS Berkshire SU 49 97, 25-inch. EA 1 m LiDAR
// surface minus terrain for surviving ridges. Card dates below are
// postmarks in J Davis, Edwardian Abingdon (postcards.fettle.org.uk).
// Coursing, rear yards and the fittings of lost shops are inferred.
const ochre='#bcaa88',ash='#cebfa1',paint='#d5c9ac',dark='#494139',clay='#8e5a43'
function battlements(f,x,y,z,w,n){
  f.box(x,y,z,w,.54,.32,ash)
  f.box(x,y-.26,z,w+.16,.13,.45,trim)
  const step=w/(n-.5)
  for(let j=0;j<n;j++)f.box(x+w*(-.5+(j+.25)/(n-.5)),y+.52,z,step/2,.58,.35,buff)
}

function lantern(f,x,y,z){
  f.cyl(x,y,z,.25,.18,.56,'#e1ca8a',4,0,0,pi/4)
  f.cyl(x,y+.36,z,.08,.37,.23,iron,4,0,0,pi/4)
  f.cyl(x,y-.34,z,.27,.12,.14,iron,4,0,0,pi/4)
  for(const i of sides)for(const j of sides)f.beam(x+i*.13,y-.27,z+j*.13,x+i*.18,y+.27,z+j*.18,.029,iron)
}

// The central carriage arch, northern wicket and 1865 southern arch.
// West face on cards of 11 Jun 1904, 31 Mar and 19 Dec 1910. The
// damaged figure in the canopied niche represents St Mary.
function gateway(){
  const f=run(-1155.7,9422.3,-1152.2,9431.2)
  for(const k of [-1,0,1]){
    const a=face(f,3.49*k,0)
    a.w=k?2.58:4.41
    passage(a,5.25,5.19,k?.84:1.91,k?1.98:3.39,k?.81:1.15,stone)
    for(const b of [a,face(a,0,-5.25,pi)]){
      const r=k?1.08:2.11,h=k?2.99:4.82
      for(const j of sides){
        b.box(j*r,h/2,.07,.16,h,.24,trim)
        b.box(j*r,.37,.1,.31,.77,.36,buff)
      }
      b.box(0,h,.092,2*r+.21,.18,.29,ash)
      if(!k)for(const j of sides){
        arch(b,1.54*j,4.13,.34,.36,.16,.078,trim)
        arch(b,1.54*j,4.13,.34,-.36,.16,.078,trim)
      }
    }
  }
  masonry(f,0,7.32,-2.625,f.w,4.3,5.25,ochre,0,'ashlar')
  pitch(f,0,9.41,-2.625,f.w,5.25,2.46,tile,buff)
  for(const e of [f,face(f,0,-5.25,pi)]){
    e.box(0,5.23,.026,f.w+.16,.24,.48,trim)
    battlements(e,0,9.48,0,f.w,7)
    for(const k of sides){
      opening(e,k*2.49,7.33,1.55,2.31,2,0,ash)
      for(const j of sides)arch(e,k*2.49+j*.4,8.05,.34,.33,.12,.075,dress)
      e.box(k*2.49,8.68,.19,2.14,.16,.44,dress)
    }
  }
  f.box(0,6.96,.045,.78,3.1,.13,'#706354')
  f.box(0,5.61,.29,.87,.21,.64,trim)
  f.cyl(0,6.63,.31,.13,.27,1.92,buff,8)
  f.ball(0,7.72,.34,.17,.22,.17,ash)
  f.cyl(0,8.47,.27,.09,.62,1.26,trim,6)
  for(const k of sides)f.box(k*.39,7.05,.21,.092,3.17,.29,ash)
}
const dress='#dfd1b2'

// St Nicolas. The west elevation on the May 1903 and Sep 1909
// Market Place cards fixes the asymmetry of the arcade and bell tower.
function nicolas(){
  const f=run(-1174.5,9429.55,-1139.7,9416.95)
  const rear=shell(f,8.34,7.89,2.94,stone,tile)
  for(const side of [f,rear]){
    battlements(side,0,7.98,0,f.w,23)
    for(const x of [-8.9,-2.41,11.58])lancet(side,x,2.15,2.35,3.69,3,1.18)
  }
  const west=face(f,-f.w/2,-4.17,-pi/2)
  for(const k of sides){
    west.box(k*3.82,2.47,.37,.88,6.37,.81,ash)
    west.box(k*3.82,5.64,.37,1.03,.2,1.05,trim)
    west.obstacle(k*3.82,.37,.88,.81)
  }
  for(const i of [-1,0,1]){
    const x=i*2.32
    arch(west,x,1.91,1.12,.81,.25,.16,trim)
    if(i!==1)west.box(x+1.16,.93,.26,.17,2.07,.19,buff)
  }
  door(west,0,1.86,2.21,oak)
  west.box(0,2.89,.23,7.5,.19,.37,trim)
  lancet(west,-2.31,3.31,1.12,2.16,1,.54)
  const tower=face(west,.78,.14)
  masonry(tower,0,12.24,-2.47,4.84,8.93,4.98,stone)
  tower.box(0,7.44,-2.47,4.84,1.28,4.98,stone)
  lancet(tower,0,3.47,2.34,4.22,3,1.4)
  for(let j=0;j<4;j++){
    const side=face(face(tower,0,-2.47,j*pi/2),0,2.49)
    side.box(0,11.49,0,5.06,.19,.36,dress)
    side.box(0,9.69,.053,.37,1.21,.13,iron)
    lancet(side,0,12.62,1.17,2.07,2,.65,true)
    battlements(side,0,16.74,0,5.02,4)
  }
  tower.cyl(0,18.25,-2.47,.043,.053,3.31,iron,6)
  tower.box(0,19.54,-2.47,.94,.063,.068,iron)
  const clock=face(tower,0,.25)
  clock.cyl(0,11.54,0,.67,.67,.11,dark,16,0,pi/2)
  for(let i=0;i<12;i++)clock.box(.53*Math.sin(i*pi/6),11.54+.53*Math.cos(i*pi/6),.075,.041,.119,.02,trim,0,-i*pi/6)
  clock.beam(0,11.54,.1,.31,11.64,.1,.045,trim)
  clock.beam(0,11.54,.1,-.26,11.19,.1,.046,trim)
  lancet(face(f,f.w/2,-4.17,pi/2),0,1.97,3.61,5.27,4,1.54)
  boundary([[-1176,9413.3],[-1160,9407.3],[-1159,9414.7]],.95)
}

// Town Council histories, Guildhall and Richard Parsons. Enclosed court
// until 1938. No 1958 stair up the west wall and no 1966 eastern wing.
function guildhall(){
  const f=run(-1152.1,9431.28,-1169.8,9438.1)
  shell(f,6.32,10.38,2.92,stone,slate)
  for(const x of [-7.28,-3.67,3.67,7.28]){
    sash(f,x,7.19,1.56,3.39,3)
    opening(f,x,2.77,1.36,1.79,2,0,trim)
  }
  lancet(f,0,5.42,1.59,3.69,1,1.05)
  door(f,0,1.45,2.92,oak)
  for(const y of [.5,4.83,9.97,10.39])f.box(0,y,.104,f.w+.44,.25,.46,trim)
  for(const x of [-9.21,-1.68,1.68,9.21])f.box(x,7.46,.13,.39,4.93,.34,ash)
  const end=face(f,f.w/2,-3.16,pi/2)
  for(const x of [-1.59,1.59])sash(end,x,7.23,1.46,3.33,3)
  door(end,0,1.06,2.94,oak)
  f.box(-8.15,4,.66,.083,.089,1.46,iron)
  lantern(f,-8.15,4.4,1.23)
  const court=run(-1169.8,9438.1,-1174,9439.6)
  passage(court,.84,3.84,1.38,2.28,1.12,ash)
  for(const k of sides){
    court.box(k*1.87,2.04,0,.49,4.41,.79,trim)
    court.ball(k*1.87,4.28,0,.27,.27,.27,ash)
  }
  court.box(0,3.86,-.36,court.w+.34,.26,1.19,dress)
  const wing=run(-1154.3,9439.1,-1145.7,9459.6)
  shell(wing,7.86,6.43,3.14,stone,tile)
  for(const x of [-7.9,-4.2,0,4.33,8.02])opening(wing,x,2.58,2.13,2.82,3,2)
  wing.box(-6.37,7.42,-3.92,8.8,3.07,7.84,buff)
  pitch(wing,-6.37,8.94,-3.92,8.8,7.87,2.42,tile,buff)
  for(const k of [-1,0,1])sash(wing,-6.37+k*1.69,6.82,k?1.04:1.66,2.17)
  arch(wing,-6.37,7.91,.93,.88,.14,.16)
  parcel([[-1172,9444],[-1155,9437],[-1146,9461],[-1162,9467]],gravel)
  outbuilding(-1158.5,9464.7,-1145,9459.4,6.57,3.62)
  outbuilding(-1138,9427.4,-1127.4,9448.5,4.73,4.54)
  outbuilding(-1125,9444,-1104,9434,5.18)
}

// The Abbey Mill card posted 21 Jan 1908 shows a shallow masonry arch
// with a solid parapet. Grade from the two EA banks at either end.
const decks=[
  {a:-1038.5,b:9502.5,angle:Math.atan2(5.8,3.1),r:6.6,w:2.17},
  {a:-988.3,b:9473,angle:Math.atan2(7.9,4.7),r:8.1,w:1.24}
]
function level(p,x){
  const bank=k=>heightAt(...world(p.a+k*p.r*Math.cos(p.angle),p.b+k*p.r*Math.sin(p.angle)))+.08
  return (bank(-1)*(p.r-x)+bank(1)*(p.r+x))/(2*p.r)
}
export function abbeyDeck(a,b){
  for(const p of decks){
    const u=a-p.a,v=b-p.b
    if(Math.abs(u)>10||Math.abs(v)>10)continue
    const c=Math.cos(p.angle),s=Math.sin(p.angle),x=c*u+s*v,z=c*v-s*u
    if(Math.abs(z)<=p.w&&Math.abs(x)<=p.r)return Math.max(level(p,x),heightAt(...world(a,b)))
  }
  return null
}

function millBridge(){
  for(const p of decks){
    const f=site(0,0,p.a,p.b,p.angle)
    const y=level(p,0)-f.height,tilt=Math.atan2(level(p,p.r)-level(p,-p.r),2*p.r)
    const wood=p===decks[1],w=p.w,r=p.r
    f.box(0,y-.16,0,2*r+.12,.32,w*2+.21,wood?'#745c42':'#a7977b',0,tilt)
    for(const k of sides){
      if(wood){
        for(let i=-3;i<=3;i++)f.box(i*2.15,y+.48+i*2.15*Math.tan(tilt),k*1.11,.14,1.11,.15,oak)
        for(const h of [.49,1.01])f.box(0,y+h,k*1.11,13.19,.11,.1,oak,0,tilt)
        f.obstacle(0,k*1.11,13,.14)
      }else{
        f.box(0,y+.39,k*1.96,11.31,.87,.35,stone,0,tilt)
        f.box(0,y+.88,k*1.96,11.31,.14,.44,dress,0,tilt)
        f.obstacle(0,k*1.96,11.3,.35)
        arch(f,0,y-1.97,4.48,1.71,k*2.03,.26,trim)
        f.box(k*5.15,y-1.81,0,1.64,3.57,3.82,stone)
      }
    }
  }
}

// Hotel and pub names checked against Abingdon 1911 census summary,
// Bridge Street, district 2. Painted decoration and lettering conjectural.
function shop(a,b,A,B,d,h,r,col,front,roof=slate){
  const f=run(a,b,A,B)
  const rear=shell(f,d,h,r,col,roof)
  const n=Math.max(2,Math.round(f.w/3.09)),w=f.w/n
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*w
    sash(f,x,h-1.26,1.08,1.39,3)
    if(h>7.45)sash(f,x,4.61,1.18,1.72,3)
    opening(rear,-x,h-1.28,1.06,1.33,2)
    if(i===Math.floor((n-1)/2))door(f,x,1.13,2.42,front)
    else{
      f.box(x,1.22,.12,w-.19,2.77,.24,front)
      opening(face(f,0,.27),x,1.6,w-.47,1.87,3,0,front)
    }
  }
  f.box(0,2.95,.16,f.w,.52,.43,front)
  f.box(0,3.26,.21,f.w+.12,.13,.56,trim)
  stack(f,f.w/2-.76,h+r-.51,-d/2,3,brick)
  return f
}
function crown(){
  // OBR, Oxfordshire Buildings Record 69 p.6, on the framed ranges
  // before the 1930s renovations. Through coachway into the stable yard.
  const f=run(-1161.8,9479.5,-1152.8,9498.1)
  passage(f,10.61,8.18,1.92,2.31,1.19,buff)
  pitch(f,0,8.18,-5.31,f.w,10.6,2.72,tile,buff)
  for(const k of sides){
    for(const x of [1.59,4.81,8.07]){
      sash(f,k*x,6.99,1.08,1.27,3)
      sash(f,k*x,4.86,1.26,1.61,3)
      if(x>2)sash(f,k*x,1.71,1.42,1.81,3)
    }
    stack(f,8.81*k,10.37,-5.33,4,brick)
    f.box(k*9.76,3.63,.86,.104,.14,1.94,iron)
    lantern(f,9.76*k,3.94,1.62)
  }
  f.box(0,8.12,.16,f.w+.14,.27,.56,trim)
  sign(f,'CROWN & THISTLE HOTEL',9.38,3.64)
  const yard=face(f,0,-10.6)
  parcel([[-1149,9482],[-1119,9469],[-1111,9482],[-1143,9495]],gravel)
  path([f.point(0,3),yard.point(0,0),[-1122,9480]],3.65)
  house(-1144,9481.7,-1132.1,9477.6,10.74,6.17,2.78,buff,2)
  house(-1130.4,9477.1,-1117,9471.6,10.08,5.29,2.79,stone,2)
  outbuilding(-1103.2,9480.1,-1122.3,9491.4,4.64,3.26)
  outbuilding(-1109.4,9490.3,-1098.3,9504.4,4.21)
}

function bridgeStreet(){
  // The shops on the closed side of Roysse's Court. The 1909
  // Market Place card shows the hipped three-storey corner over a
  // glazed shop, with a clipped north-west angle and projecting oriel.
  const corner=shop(-1179.1,9441.8,-1175,9452.3,6.19,8.91,1.96,brick,green)
  const end=face(corner,-corner.w/2,-3.09,-pi/2)
  for(const x of [-1.66,1.66]){
    sash(end,x,4.61,1.15,1.71,3)
    sash(end,x,7.26,1.06,1.38,3)
    opening(end,x,1.52,2.21,2.09,3,1,green)
  }
  end.box(0,2.97,.068,6.18,.48,.36,green)
  shop(-1175,9452.3,-1171.7,9460.5,7.02,6.41,2.78,red,dark,tile)
  shop(-1171.7,9460.5,-1167.9,9469.5,6.99,7.98,2.41,brick,'#46382b')
  shop(-1167.9,9469.5,-1164.3,9478.2,7.07,6.09,2.78,buff,green,tile)
  outbuilding(-1161.2,9476.9,-1154.9,9474.3,2.86,3.09)
  crown()
  const cornerInn=shop(-1152.3,9498.2,-1141.3,9506.4,9.75,8.74,2.13,lime,'#51473a')
  for(const k of sides)cornerInn.box(k*5.87,4.12,.29,.046,.82,.58,iron)
  house(-1141.3,9506.4,-1135.6,9514.7,8.88,6.21,2.89,brick,2)
  const awning=shop(-1135.6,9514.7,-1130.2,9525.2,9.18,8.25,2.28,lime,green)
  awning.box(0,3.11,1.09,awning.w,.11,2.28,'#d8c799',0,0,.35)
  for(let j=0;j<19;j++)awning.box((j-9)*.59,2.65,2.1,.6,.18,.09,paint)
  // NHLE 1048929, Broad Face. Two bays, blocked upper opening.
  const broad=run(-1130.2,9525.2,-1124.37,9535.1)
  shell(broad,8.47,5.91,3.15,'#b68b6a',tile,true)
  sash(broad,-2.95,4.51,1.14,1.47,3)
  broad.box(2.96,4.51,.05,1.17,1.48,.1,'#99735a')
  for(const k of sides)sash(broad,k*3,1.57,1.24,1.64,3)
  door(broad,0,1.32,2.36,green)
  sign(broad,'BROAD FACE',3.71,3.01)
  stack(broad,-1.79,8.39,-4.22,3,brick)
  house(-1117.6,9532.6,-1105.6,9527.7,5.61,5.04,2.22,brick,2)
  outbuilding(-1101.8,9525.6,-1090.8,9521.4,7.33,3.97)
  outbuilding(-1094.6,9513.2,-1103.9,9499.2,4.48,3.74)

  // West, looking back from the bridge (3 September 1910).
  shop(-1180.5,9462,-1182.9,9455.9,5.29,9.12,2.77,brick,green)
  shop(-1176.5,9472.2,-1180.5,9462,8.72,8.37,2.93,red,'#68503a')
  shop(-1173.1,9481.3,-1176.5,9472.2,10.03,6.13,2.75,stone,green)
  shop(-1169.2,9491.1,-1173.1,9481.3,9.68,8.46,2.39,brick,dark)
  house(-1165.7,9501.7,-1169.2,9491.1,11.42,6.34,2.63,buff,2)
  house(-1169.7,9517.4,-1167,9505.9,8.42,5.84,2.41,stone,2)
  house(-1176,9530.9,-1170.25,9518.5,8.82,5.09,2.63,brick,2)
  house(-1185,9542.1,-1178.2,9533.5,4.41,4.69,2.28,stone,2)
  for(const p of [[-1158.8,9444],[-1137.3,9542.2],[-1110.7,9551.7]]){
    const f=site(0,0,...p)
    f.cyl(0,1.63,0,.062,.089,3.63,iron,8)
    f.cyl(0,.29,0,.121,.19,1.09,iron,8)
    lantern(f,0,3.61,0)
  }
}

// J B Clacy's County Police Station, 1856–7. Town Council former
// police station history and the two Bridge Street views. The lower
// court wing was still present. Stables and cell yard behind.
function police(){
  const station=run(-1141.5,9537.1,-1159.6,9514.3)
  shell(station,6.06,6.62,2.47,'#975b43',slate)
  for(let j=0;j<9;j++){
    const x=(j-4)*3.13
    sash(station,x,5.12,1.08,1.49,3)
    if(j===4)door(station,x,1.23,2.63,green)
    else sash(station,x,1.91,1.23,1.71,3)
  }
  for(const k of sides)stack(station,11.87*k,8.83,-3.01,4,brick)
  for(const y of [.62,3.52,6.43])station.box(0,y,.07,station.w,.16,.26,ash)
  boundary([[-1159.5,9513.3],[-1150.4,9524.65]],.49,true)
  boundary([[-1149.31,9526.29],[-1141.08,9536.89]],.49,true)
  const f=run(-1132.55,9549.74,-1141.47,9538.54)
  shell(f,14.97,8.11,3.57,brick,slate)
  for(const x of [-4.85,0,4.85]){
    gable(f,x,4.34,8.04,2.51,brick,5.54)
    opening(f,x,8.24,1.38,1.64,2,1,dress)
    if(x)bay(f,x,6.32,3.14)
    else{
      door(f,x,1.26,2.73,green)
      pediment(f,x,3,2.17,.55)
      sash(f,x,4.97,1.37,1.68,3)
    }
  }
  for(const k of sides)stack(f,k*5.91,11.19,-7.47,4,brick)
  outbuilding(-1166.6,9542.5,-1171.3,9538.4,3.76,3.22)
  outbuilding(-1165.7,9549.6,-1171.9,9544.1,4.26,3.17)
  outbuilding(-1174.6,9547.2,-1182.1,9555.9,4.55,3.13)
  parcel([[-1168,9524],[-1147,9546],[-1170,9545],[-1182,9549]],gravel)
}

function oldGaol(){
  // NHLE 1197975, P O Collier bridge postcard c.1908. The OS octagon
  // and three wings are clear on the DSM. In this period, after closure
  // as a prison, the building was in commercial use.
  const f=site(0,0,-1159.3,9572.5,-.046)
  f.cyl(0,7.08,0,9.66,9.66,16.74,buff,8,0,0,pi/8)
  f.cyl(0,16.83,0,1.45,9.94,2.92,slate,8,0,0,pi/8)
  f.cyl(0,18.66,0,.91,1.13,2.51,ash,8,0,0,pi/8)
  f.cyl(0,19.9,0,1.32,1.32,.28,trim,8,0,0,pi/8)
  for(const y of [4.99,10.26,15.32])f.cyl(0,y,0,9.87,9.87,.32,trim,8,0,0,pi/8)
  f.block(0,0,17.69,7.36)
  f.block(0,0,7.36,17.69)
  for(let i=0;i<8;i++){
    const wall=face(face(f,0,0,i*pi/4),0,8.94)
    for(const x of [-2.37,0,2.37])for(const y of [3.66,8.77,13.89])opening(wall,x,y,1.01,.72,3,0,buff)
  }
  for(const [angle,length,w] of [[-pi/2,14.65,5.98],[0,13.72,6.15],[3*pi/4,22.4,8.17]]){
    const wing=face(face(f,0,0,-angle),8.84+length/2,w/2)
    wing.w=length
    shell(wing,w,12.05,2.43,stone,slate,true)
    const n=Math.floor(length/3.1)
    for(const b of [wing,face(wing,0,-w,pi)]){
      for(const y of [4.17,8.04])b.box(0,y,.05,length,.24,.27,ash)
      for(let i=0;i<n;i++)for(const y of [3,6.79,10.66])opening(b,length*((i+.5)/n-.5),y,1.21,.7,4,0,ash)
    }
  }
  boundary([[-1168,9532.3],[-1197.2,9568.9],[-1169.7,9610.4],[-1135,9588.9],[-1127,9578.5]],3.05)
  outbuilding(-1167.8,9569.3,-1186.9,9566.1,6.64,3.81)
  outbuilding(-1181.6,9583.3,-1191.3,9570,4.23,3.75)
  house(-1120.7,9560.8,-1128.4,9551.5,6.86,5.71,2.29,stone,2)
  outbuilding(-1122.8,9564.5,-1129.7,9576.8,5.01,4.17)
}

// Taunt & Co 1243 (19 Aug 1905), looking along the open upper passage
// towards the Chequer, and the 3 May 1912 Abbey Ruins card. The town
// had opened the gallery to visitors. The much later theatre, adjoining
// the Chequer on the west, was still divided into separate premises.
function abbeyBuildings(){
  const f=run(-1001.7,9456.3,-1028,9471.4)
  const w=f.w,d=5.47
  masonry(f,0,1.68,-d/2,w,4.58,d,stone)
  f.block(0,-d/2,w,d)
  f.box(0,4.01,-d/2,w+.16,.31,d+.27,ash)
  f.box(0,5.65,-3.41,w,3.27,4.12,buff)
  f.box(0,5.74,-1.35,w,3.12,.14,dark)
  f.box(0,4.68,0,w,1.22,.14,'#a5886b')
  for(const y of [4.15,5.28,7.13])f.box(0,y,.04,w,.19,.23,oak)
  const n=15
  for(let i=0;i<=n;i++){
    const x=(i/n-.5)*(w-.18)
    f.box(x,5.62,.02,.17,3.21,.26,oak)
    if(i<n){
      f.beam(x,6.44,0,x+.51,7.11,0,.093,oak)
      f.box(x+w/n/2,4.7,.044,.094,1.06,.19,oak)
    }
  }
  pitch(f,0,7.21,-d/2,w,d,3.19,clay,stone)
  for(const x of [-11.1,8.4])stack(f,x,9.81,-d/2,2,stone)
  const garden=face(f,0,-d,pi)
  for(const x of [-12.3,-8.27,-4.14,0,4.16,8.29,12.38]){
    opening(garden,x,5.79,1.62,1.35,3,0,oak)
    if(x)opening(garden,x,2.41,.61,.68,1,0,trim)
    else door(garden,0,1.41,2.32,oak)
  }
  const chequer=run(-1028,9471.4,-1036.1,9476.1)
  const depth=11.42
  masonry(chequer,0,4.07,-depth/2,chequer.w,10.11,depth,stone)
  chequer.block(0,-depth/2,chequer.w,depth)
  for(const k of sides){
    const u=chequer.w*k/4
    pitch(face(chequer,u,-depth/2,pi/2),0,9.08,0,depth,chequer.w/2,2.81,clay,stone)
    lancet(chequer,u,4.59,1.17,3.23,1,1.01)
    chequer.box(k*4.41,4.19,.37,.65,9.19,.78,ochre)
    chequer.box(k*4.41,4.05,.39,.81,.22,.89,dress)
    chequer.obstacle(k*4.41,.39,.68,.79)
  }
  door(chequer,-2.38,1.15,2.39,oak)
  chequer.box(0,5.18,.078,1.32,2.76,.2,oak)
  chequer.gable(0,6.54,.13,.17,.73,1.32,oak,pi/2)
  arch(chequer,0,6.49,.79,.85,.19,.17,dress)
  for(let i=0;i<15;i++)chequer.box(0,3.83-i*.251,.39+i*.24,1.32,.12,.29,oak)
  for(const k of sides){
    chequer.beam(k*.63,3.72,.19,k*.63,-.14,4.09,.14,oak)
    chequer.beam(k*.63,4.62,.19,k*.63,.78,4.09,.086,oak)
    for(const j of [0,1])chequer.box(k*.63,4.16-j*3.72,.32+j*3.64,.09,1.04,.09,oak)
  }
  chequer.obstacle(0,2.12,1.31,3.83)
  const west=face(chequer,chequer.w/2,-depth/2,pi/2)
  for(const x of [-3.35,0,3.35])lancet(west,x,4.61,1.17,3.1,2,.83)
  const chimney=face(chequer,0,-depth,pi)
  chimney.box(1.5,5.36,.24,1.53,11.52,.87,buff)
  chimney.cyl(1.5,12.02,.34,.54,.85,2.2,stone,8)
  chimney.cyl(1.5,13.08,.34,.74,.74,.29,trim,8)
  // The rendered gable of the mill house is the white end visible
  // beyond the cottages in the 1908 view. NHLE 1048801.
  const g=run(-1031.5,9493.3,-1034.6,9487.9)
  masonry(g,0,2.1,-6.42,g.w,10.24,12.84,lime)
  g.block(0,-6.42,g.w,12.84)
  pitch(face(g,0,-6.42,pi/2),0,7.22,0,12.85,g.w,2.83,tile,lime)
  for(const y of [1.58,4.84,7.94])sash(g,0,y,y>7?.87:1.38,y>7?.98:1.74,3)
  stack(g,1.09,9.49,-6.22,3,brick)
  house(-1058.5,9501.34,-1035.4,9487.86,7.32,5.99,3.67,stone,4)
  house(-1073.1,9510.27,-1058.5,9501.34,7.13,6.1,2.99,stone,2)
  const terrace=house(-1089,9519.6,-1073.1,9510.27,7.01,5.89,3.21,lime,3)
  for(const x of [-6,0,6]){
    const b=face(terrace,x,-.83)
    b.box(0,6.67,-.58,1.46,1.49,1.18,lime)
    opening(b,0,6.68,1.12,1.06,2,0,oak)
    b.box(0,7.48,-.41,1.76,.19,1.57,tile,0,0,.22)
  }
  boundary([[-1081.4,9526.7],[-1063.4,9516.3],[-1045.4,9505.8],[-1040.8,9502.1]],.76)
}

// The lower courses of these sheds stand in the cut.
function banksideShed(a,b,A,B,d,h){
  const f=run(a,b,A,B)
  masonry(f,0,h/2-2.65,-d/2,f.w,h+5.3,d,stone)
  f.block(0,-d/2,f.w,d)
  pitch(f,0,h,-d/2,f.w,d,d*.38,tile,stone)
  f.box(0,h*.4,.042,3.18,h*.87,.18,oak)
  for(const k of sides){
    f.beam(0,.1,.17,k*1.47,h*.78,.17,.11,'#866546')
    opening(f,k*f.w*.36,h*.61,.84,1.11,2,1,trim)
  }
}

// Behind the millpond. Compare the dormers, boarded sack hoist and
// stone bridge on the 1908 Abbey Mill card. Factory roof pitches and
// machinery housings inferred from the OS yards and riverside view.
function factories(g){
  const f=run(-1022.7,9495.45,-1033.6,9501.32)
  shell(f,21.44,6.42,3.77,stone,tile)
  const side=face(f,f.w/2,-10.72,pi/2)
  for(let j=0;j<6;j++){
    const x=j*3.59-8.94
    opening(side,x,2.05,1.67,1.48,4,2,trim)
    opening(side,x,5.29,.88,.74,2,0,oak)
    if(j%2===0){
      const dormer=face(side,x,-.42)
      dormer.box(0,7.05,-.76,1.67,1.41,1.71,stone)
      opening(face(dormer,0,.12),0,7.08,1.09,.98,2,0,oak)
      pitch(face(dormer,0,-.82,pi/2),0,7.77,0,1.89,1.77,.71,tile,stone)
    }
  }
  door(side,0,1.23,2.61,oak)
  side.box(7,7.21,.62,2.17,3.48,1.61,'#85684e')
  for(let j=0;j<13;j++)side.box(7,5.72+.25*j,1.46,2.18,.061,.079,'#624f40')
  pitch(face(side,7,.39,pi/2),0,8.98,0,2.34,2.41,.94,tile,oak)
  side.box(7,5.52,1.29,2.21,.21,1.24,oak)
  opening(face(side,0,1.48),7,8.21,.38,.41,1,0,oak)
  outbuilding(-1015.3,9523.9,-1008.3,9519.5,6.34,4.13)
  banksideShed(-1047.2,9528.7,-1030.14,9521.67,5.91,4.49)
  outbuilding(-1066,9543.8,-1047.4,9534.2,2.93)
  const shed=run(-1069.6,9549.2,-1044.5,9538.5)
  for(const i of sides){
    const bay=face(shed,-i*shed.w/4,0)
    bay.w=shed.w/2
    masonry(bay,0,.84,7,bay.w,11.7,14,brick,0,'brick')
    bay.block(0,7,bay.w,14)
    pitch(face(bay,0,7,pi/2),0,6.68,0,14,bay.w,3.45,slate,brick)
    for(const x of [-4.18,0,4.18])opening(face(bay,0,0,pi),x,3.62,1.96,3.37,3,3,trim)
    opening(face(bay,0,0,pi),0,7.88,1.23,1.33,2,1,trim)
  }
  shed.cyl(12.61,11.41,2.39,.76,1.23,23.69,red,12)
  shed.cyl(12.61,23.16,2.39,1.01,.89,.81,brick,12)
  outbuilding(-1041.3,9544.3,-1023.2,9539.9,9.45,4.21)
  outbuilding(-1080.8,9561.4,-1067.9,9554.3,4.16,3.62)
  parcel([[-1102,9553],[-1070,9542],[-1046,9531],[-1025,9556],[-1092,9567]],gravel)
  for(const p of [[-1106,9548,15],[-1098,9547,12],[-1093,9551,13],[-1086,9555,10]])broadleaf(g,...p)
}

// Abbey Close on both sides of Checker Walk. The buildings on the
// former brewery site are taken from the plan before the new theatre
// and service roads. Lost working elevations and yard uses inferred.
function close(){
  house(-1098.1,9429.2,-1088.1,9429.7,6.63,5.7,2.63,buff)
  outbuilding(-1091,9437.6,-1083.9,9449.8,5.97,4.74)
  house(-1083.9,9449.8,-1074.9,9465.8,9.52,5.71,3.46,stone,3)
  outbuilding(-1087.1,9444.3,-1097.1,9450.6,3.78,3.13)
  house(-1089.1,9463.8,-1079.8,9476.5,6.15,4.88,2.78,stone,2)
  outbuilding(-1088.5,9478.6,-1078.7,9497.6,4.96,3.36)
  house(-1078.9,9430.7,-1061.4,9461.8,5.62,5.37,3.03,stone,4)
  outbuilding(-1068.4,9437.7,-1059.6,9437.2,6.92,4.21)
  outbuilding(-1056.5,9459.4,-1048.9,9455.2,10.8,5.15)
  house(-1046.7,9431.9,-1058.9,9431.1,7.76,5.16,2.35,brick,2)
  outbuilding(-1048.9,9455.2,-1041.4,9451.2,13.47,5.29)
  outbuilding(-1045.6,9432.1,-1033.1,9453.2,4.83,3.61)
  outbuilding(-1029.4,9456.1,-1012.88,9446.69,4.91,3.67)
  house(-1010.8,9430.6,-1018.8,9431.4,13.44,5.31,3.29,stone)
  outbuilding(-994.6,9443.6,-979.3,9435.2,5.46,4.03)
  outbuilding(-973,9435.2,-966.7,9446.4,5.63,4.07)
  banksideShed(-957.7,9431.1,-950.4,9441.4,5.65,3.62)
  boundary([[-1101,9426.65],[-1096,9426.89],[-1088.6,9427.2]],1.42)
  boundary([[-1081.5,9429.9],[-1078.9,9430.7],[-1076.7,9434.2]],1.53)
  boundary([[-1056.3,9430.1],[-1033,9431]],1.46)
  boundary([[-1025.1,9431],[-1018.8,9431.4]],1.57)
  boundary([[-996,9451],[-971.2,9437.6]],1.35)
  boundary([[-1159,9414.7],[-1151,9412.5],[-1148.4,9411.5]],1.21)
}

// Abingdon Town Council, Old Abbey House. The limestone villa in
// Trendell's former grounds still had its low north range, garden bays
// and billiard room. The council purchase did not take place until 1923.
function abbeyHouse(){
  const f=run(-1113.6,9394.6,-1104.5,9415.6)
  const rear=shell(f,13.47,8.04,2.93,stone,slate,true)
  for(const x of [-8.78,-4.36,0,4.36,8.78]){
    for(const y of [2.06,5.84]){
      if(!x&&y===2.06)door(f,x,1.4,2.81,green)
      else{
        f.box(x,y,.024,1.74,2.33,.14,brick)
        sash(face(f,0,.091),x,y,1.34,1.99,3)
      }
      if(Math.abs(x)!==4.36)sash(rear,x,y,1.38,1.92,3)
    }
  }
  for(const k of sides){
    f.cyl(k*1.57,1.59,1.61,.17,.21,3.43,dress,10)
    f.box(k*1.57,3.18,1.61,.47,.21,.49,trim)
    stack(f,k*8.62,10.28,-6.78,4,brick)
    bay(rear,k*4.36,7.54,3.85)
    const e=face(f,k*f.w/2,-6.74,k*pi/2)
    for(const x of [-4,0,4])for(const y of [2.08,5.92])sash(e,x,y,1.24,1.81,3)
  }
  f.box(0,3.27,1.1,4.13,.31,2.23,ash)
  pediment(face(f,0,1.98),0,3.46,3.87,.79,trim)
  f.box(0,7.89,.048,f.w,.23,.4,dress)
  house(-1121.8,9378.1,-1113.6,9394.6,7.8,4.83,2.64,stone)
  outbuilding(-1113,9375.3,-1107,9389.5,5.41,3.62)
  boundary([[-1132.4,9403],[-1140.8,9381.7],[-1114.6,9371.1],[-1098.7,9366.3]],1.51)
  path([[-1115,9393.1],[-1112.8,9399.1],[-1110,9405.4],[-1108.4,9412.8],[-1123,9416.3],[-1132,9413.5]],2.7)
  path([[-1110,9405.4],[-1108.4,9404.5]],3.86)
}

// South bank of the millstream. Main range of the Cosener's House
// with its garden front, without the conference-centre additions.
function cosener(g){
  const f=run(-978.6,9500.5,-943.5,9477.2)
  const rear=shell(f,10.89,7.46,3.64,brick,clay)
  for(let i=-5;i<=5;i++)for(const b of [f,rear]){
    const x=i*3.79
    sash(b,x,5.43,1.31,1.77,3)
    if(i)sash(b,x,1.93,1.38,1.97,3)
    else door(b,0,1.49,2.86,green)
  }
  for(const k of sides){
    bay(f,k*10.94,3.42,4.17)
    stack(f,k*14.08,10.64,-5.54,4,brick)
    stack(f,k*6.04,10.64,-5.54,3,brick)
  }
  outbuilding(-994.4,9492.7,-984.8,9487.5,4.16,3.67)
  outbuilding(-939.1,9464.2,-932.6,9473.8,5.64)
  parcel([[-988,9508],[-925,9462],[-901,9516],[-962,9535]],lawn)
  path([[-958,9487],[-948,9503],[-936,9514],[-915,9518],[-912,9511],[-928,9477]],1.58)
  path([[-977,9498],[-964,9510],[-952,9529],[-936,9514]],1.38)
  for(const p of [[-958,9522,10],[-946,9513,9],[-926,9507,13],[-928,9482,13],[-921,9494,11],
    [-911,9506,15],[-968,9518,10],[-964,9501,8],[-943,9494,8],[-911,9519,7]])broadleaf(g,...p)
}

function grounds(g){
  // Circular walks, planted terraces, former abbey church pasture,
  // shrubberies along the floodplain and orchard parcels 120,121,124.
  // The OS indicates vegetation type. Individual trees are inferred.
  parcel([[-1140,9381],[-1080,9356],[-881,9264],[-866,9277],[-884,9293],
    [-862,9341],[-876,9373],[-1002,9420],[-1103,9417]],lawn)
  boundary([[-1097,9366],[-1094,9379],[-1084,9421],[-1037.5,9422.9],[-1000.1,9421.4]],1.24)
  boundary([[-1099,9286],[-1080,9361],[-1030,9338],[-950,9302],[-876,9265]],1.53)
  path([[-1102,9414],[-1085,9406],[-1067,9398],[-1061,9399],[-1043,9397],[-1010,9393],[-998,9397]],2.39)
  path([[-1094,9379],[-1071,9380],[-1042,9374],[-1010,9362],[-1002,9359],
    [-1008,9340],[-1002,9326]],1.52)
  oval(-1041,9374,20.81,20.75,0,gravel,.9)
  path([[-1053,9350],[-1041,9374],[-1033,9396]],1.87)
  path([[-1101,9368],[-1076,9359],[-1053,9350],[-1037,9342],[-1016,9333],[-994,9322],
    [-948,9302],[-917,9302],[-885,9294],[-872,9273]],2.15)
  path([[-1101,9368],[-1107,9329],[-1092,9335],[-1078,9324],[-1068,9318],
    [-1053,9322],[-1034,9323],[-1026,9338]],1.32)
  path([[-1009,9362],[-1005,9373],[-1013,9386],[-1003,9409],[-965,9396],
    [-909,9378],[-883,9371],[-856,9341],[-873,9327],[-883,9295]],1.61)
  for(let i=0;i<17;i++){
    const x=-1064+3.03*i,z=9408-i*.39
    const f=site(0,0,x,z,-.12)
    for(const k of sides)f.cyl(k*.73,.67,0,.037,.058,1.87,oak,6)
    f.box(0,1.51,0,1.82,.1,.13,oak)
    f.ball(0,1.52,0,1.04,.42,.49,'#607337')
  }
  for(const [x,z] of [[-1065,9397],[-1087,9372],[-1005,9392],[-971,9385],[-940,9375],[-907,9365],
    [-880,9359],[-871,9351],[-882,9322],[-888,9307],[-876,9276],[-945,9311],[-980,9328],
    [-1069,9320],[-1093,9349],[-1028,9354],[-1017,9350],[-1013,9373],[-981,9382]]){
    for(let j=0;j<4;j++)tree(g,x+5.84*Math.sin(j*1.76+x),z+5.3*Math.cos(j*1.76+x),
      10.9+4.45*Math.sin(j*2+x),0,j===2)
  }
  for(const p of [[-1119.3,9409.2,15],[-1082,9416,8],[-1061,9419,9],[-1010,9412,8],[-1023,9418,9],
    [-1003,9414,8],[-988,9415,13],[-956,9418,12],[-939,9398,11],[-951,9411,8]])broadleaf(g,...p)
  for(let i=0;i<16;i++)for(let j=0;j<6;j++){
    const x=-1095+i*12+j*3.4,z=9286-i*5.4+j*11.68
    if(z<9241&&x<-995||z>9319-.46*(x+1095)||x>-888)continue
    broadleaf(g,x,z,6.2+1.38*Math.sin(i+3*j),true)
  }
  // Trendell's stonework folly. No modern marking of the demolished
  // abbey church. Position and fragment heights are approximate.
  const ruin=site(0,0,-988,9376,-.27)
  for(const k of sides){
    masonry(ruin,k*1.88,1.43,0,.77,3.84,1.12,stone)
    ruin.obstacle(k*1.88,0,.78,1.12)
    ruin.cyl(k*1.54,1.39,.52,.17,.21,3.57,buff,8)
    ruin.box(k*1.49,3.23,.43,.62,.24,.71,dress)
    ruin.beam(k*1.65,3.28,0,k*1.13,4.26,0,.49,stone)
  }
  ruin.beam(-1.15,4.27,0,-.34,4.83,0,.45,stone)
}

export function abAbbey(g){
  gateway()
  nicolas()
  guildhall()
  bridgeStreet()
  police()
  oldGaol()
  millBridge()
  abbeyBuildings()
  factories(g)
  close()
  abbeyHouse()
  cosener(g)
  grounds(g)
}
