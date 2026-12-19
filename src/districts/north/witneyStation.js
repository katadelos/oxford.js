import {site} from '../../core/site.js'
import {gradeTerrain,heightAt} from '../../landscape/terrain.js'
import {grid,world} from '../../survey/southRoads.js'
import {path,gravel,parcel} from '../../landscape/cover.js'
import {run,face,pitch,pi,slate,brick,iron,trim,sides} from '../central/highSouthStone.js'
import {tree} from '../../landscape/trees.js'

// SP3508, East Gloucestershire Branch and original Witney terminus.
// Lens of Sutton 59141 (c.1912) catalogue describes the paired platforms.
// Museum of Thin Objects, Along the Fairford Branch, 9 April 2013:
// July 1956 view west and c.1960 goods office towards the shed. Use
// surviving signal box, timber canopy and clapboarding. Later coal bins
// omitted. Colours, equipment, heights and furniture are approximate.
const light='#e5dac2',brown='#5c3929',dark='#343737',glass='#415052'
const ox=-15415,oz=-2385,yaw=.114,base=14.75
const main=[[-16300,-2228],[-16180,-2279],[-16058,-2320],[-15928,-2357],
  [-15810,-2379],[-15680,-2392],[-15605,-2395],[-15512,-2393],[-15462,-2390.4],
  [-15435,-2387.3],[-15415,-2385],[-15319,-2374],[-15284,-2370],
  [-15184,-2358],[-15125,-2348],[-15077,-2333],[-15030,-2315],[-14967,-2287],
  [-14875,-2237],[-14735,-2150]]
const goods=[[-14924,-2264],[-14979,-2303],[-15022,-2342],[-15065,-2388],
  [-15119,-2450],[-15184,-2535],[-15257,-2620],[-15296,-2668]]
const siding=[[-15119,-2450],[-15164,-2494],[-15200,-2524],[-15264,-2607],[-15298,-2647]]
const spur=[[-15119,-2450],[-15156,-2476],[-15220,-2521],[-15250,-2560]]
// OS 25-inch, Curbridge 298–304, MP by 41, and Tower Hill 294.
// Single line to the western sheet edge. The level through the lost
// embankment is inferred from the EA 5 m DTM either side of the brooks.
const branch=[[-18100,-908],[-18000,-975],[-17911,-1038],[-17800,-1107],
  [-17700,-1172],[-17600,-1237],[-17500,-1312],[-17400,-1391],[-17300,-1482],
  [-17200,-1578],[-17100,-1668],[-17037,-1721],[-17000,-1751],[-16896,-1833],
  [-16800,-1905],[-16700,-1976],[-16600,-2043],[-16500,-2107],[-16400,-2168],main[0]]
const lines=[branch,main,goods,siding,spur]
function railLevel(x,z){
  if(x< -17037)return 16.9+(x+17037)*.00312
  if(x< -16896)return 16.9+(x+17037)*.25/141
  if(x< -16300)return 17.15+(x+16896)*(base+800*.0014-17.15)/596
  return base+Math.max(0,-z-2450)*.008+Math.max(0,-x-15500)*.0014
}
export function gradeWitneyStation(){
  for(const line of lines)for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[X,Z]=line[i],dx=X-x,dz=Z-z
    const width=line===main&&x>=-15462&&x< -15284?17:5
    const pad=width+9
    gradeTerrain(Math.min(x,X)-pad,Math.min(z,Z)-pad,Math.max(x,X)+pad,Math.max(z,Z)+pad,(u,v,h)=>{
      const [a,b]=grid(u,v)
      const t=Math.min(1,Math.max(0,((a-x)*dx+(b-z)*dz)/(dx*dx+dz*dz)))
      const d=Math.hypot(a-x-t*dx,b-z-t*dz)
      if(d>pad||Math.abs(a+15058)<11||Math.abs(a+14870)<10||
        Math.abs(a+15618-.42*(b+2394))<7)return h
      if(line===branch&&(Math.abs(a+17911-.18*(b+1038))<4||Math.abs(a+16896-.95*(b+1833))<5))return h
      return h+(railLevel(a,b)-h)*Math.min(1,(pad-d)/9)
    })
  }
  gradeTerrain(crossA-62,crossB-55,crossA+90,crossB+78,(X,Z,h)=>{
    const [a,b]=grid(X,Z),u=a-crossA,v=b-crossB
    const x=u*tc+v*ts,z=v*tc-u*ts
    if(x< -60||x>100||Math.abs(x)<7)return h
    const weight=Math.min(1,(Math.abs(x)-7)/6,Math.max(0,(12-Math.abs(z))/9))
    return h+weight*Math.max(0,curbridgeCrown(x)-.22-h)
  })
}
function track(line){
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[A,B]=line[i]
    const f=run(a,b,A,B),h=railLevel(a,b)-f.height,H=railLevel(A,B)-f.height
    const slope=Math.atan2(H-h,f.w),mid=(h+H)/2
    f.box(0,mid-.12,0,f.w+.22,.43,3.3,'#80776a',0,slope)
    const n=Math.round(f.w/.84)
    for(let j=0;j<n;j++){
      const t=(j+.5)/n
      f.box((t-.5)*f.w,h+(H-h)*t+.11,0,.249,.118,2.58,'#524337')
    }
    for(const k of sides){
      f.box(0,mid+.22,k*.75,f.w+.04,.136,.085,'#594f48',0,slope)
      f.box(0,mid+.29,k*.75,f.w+.04,.026,.091,'#afa99e',0,slope)
    }
  }
}
function window(f,x,y,w,h,n=3){
  f.box(x,y,.04,w,h,.085,glass)
  for(let i=0;i<=n;i++)f.box(x+w*(i/n-.5),y,.1,.048,h+.11,.08,light)
  for(const k of [-1,0,1])f.box(x,y+k*h/2,.106,w+.11,.056,.085,light)
}
function timber(f,w,h,d,roof){
  f.box(0,h/2-.41,-d/2,w,h+.82,d,light)
  f.block(0,-d/2,w,d)
  for(let y=.23;y<h;y+=.192)f.box(0,y,-d/2,w+.04,.019,d+.035,'#b7aa8f')
  pitch(f,0,h,-d/2,w+.2,d+.25,roof,slate,light)
  for(const k of sides)f.box(k*(w/2-.05),h/2,.046,.134,h,.114,brown)
}
function platforms(){
  const f=site(0,0,ox,oz,yaw),y=base-f.height
  for(const k of sides){
    const width=k===1?4.2:6.05
    f.box(47,y+.49,k*(3.72+width/2),95,1.28,width,'#705244')
    f.box(47,y+1.13,k*(3.72+width/2),95,.13,width,'#948877')
    for(let x=0;x<95;x++)f.box(x,y+1.21,k*3.91,.987,.11,.57,trim)
    for(const x of [7,46,83]){
      f.cyl(x,y+2.94,k*6,.042,.082,3.58,iron,8)
      f.cyl(x,y+4.92,k*6,.274,.159,.43,'#f0dfb8',4)
      f.cyl(x,y+5.21,k*6,.048,.39,.19,dark,4)
    }
    const board=face(f,74,k*7,k>0?pi:0)
    for(const j of sides)board.box(j*2.21,y+2.32,0,.15,2.42,.15,light)
    board.sign('W I T N E Y',0,y+3.15,.089,5.12,.83,dark,light)
    for(const x of [54,62]){
      f.box(x,y+1.68,k*6.32,3.14,.11,.5,brown)
      for(const j of sides)f.box(x+j*1.17,y+1.47,k*6.32,.14,.48,.45,iron)
      for(let j=0;j<3;j++)f.box(x,y+1.91+j*.15,k*6.56,3.14,.119,.08,brown)
    }
  }
  const hall=face(f,15,-8.62)
  hall.box(0,y+.67,-2.71,18.9,1.19,5.8,brick)
  hall.box(0,y+3.08,-2.71,18.72,3.84,5.42,'#c5b08a')
  hall.block(0,-2.71,18.72,5.42)
  pitch(hall,0,y+5,-2.71,18.83,5.64,1.78,slate,trim)
  for(const x of [-7,-2,6]){
    hall.box(x,y+6.14,-2.65,.8,3.13,.71,brick)
    hall.box(x,y+7.68,-2.65,.96,.2,.86,brick)
  }
  for(let i=-4;i<=4;i++){
    if(i%3===0)hall.box(i*2,y+2.46,.075,1.32,2.55,.159,brown)
    else window(hall,i*2,y+3.04,1.29,1.68)
    window(face(hall,0,-5.42,pi),i*2,y+3.04,1.21,1.67)
  }
  hall.box(0,y+4.59,2.21,20.37,.2,4.84,slate)
  hall.box(0,y+4.39,4.6,20.41,.46,.13,light)
  for(let i=-56;i<=56;i++)hall.box(i*.18,y+4.13,4.6,.128,.21,.136,light)
  for(const x of [-9,-3,3,9]){
    hall.cyl(x,y+2.86,3.55,.068,.098,3.4,brown,10)
    for(const j of sides)hall.beam(x,y+3.43,3.55,x+j*1.15,y+4.54,3.55,.111,brown)
  }
  hall.sign('WITNEY',0,y+4.42,4.69,3.2,.49,brown,light)
  const box=face(f,34,-6.34)
  box.box(0,y+2.32,-1.84,7.84,2.39,3.68,brick)
  box.block(0,-1.84,7.84,3.68)
  box.box(0,y+4.67,-1.84,7.98,2.47,3.76,light)
  pitch(box,0,y+5.92,-1.84,8.25,4.11,1.18,slate,light)
  window(box,0,y+4.76,7.59,1.81,13)
  for(const k of sides)window(face(box,k*4,-1.84,k*pi/2),0,y+4.76,3.52,1.8,6)
  box.sign('WITNEY',0,y+3.12,.09,2.23,.37,brown,light)
  const shelter=face(f,20,7.5,pi)
  shelter.box(0,y+2.96,-.27,7.31,3.6,.53,light)
  shelter.box(0,y+4.71,1.36,7.62,.18,3.71,slate)
  for(const k of sides)shelter.box(k*3.56,y+2.96,1.19,.15,3.6,3.28,light)
  shelter.obstacle(0,-.25,7.3,.55)
  f.cyl(30,y+3.03,6.33,.145,.229,3.7,dark,12)
  f.cyl(30,y+4.55,5.18,.106,.106,2.43,dark,12,0,pi/2)
  f.cyl(30,y+4.12,4,.126,.127,.96,dark,12)
}

// Station Road's western fork climbs over the loop throat. Model the
// approach separately so the railway remains level beneath the girders.
const turn=1.94,c=Math.cos(turn),s=Math.sin(turn)
function deck(x){
  if(Math.abs(x)<=8)return 20.51
  const end=Math.sign(x)*75
  const ground=heightAt(...world(-15429+end*c,-2386.6+end*s))+.04
  return 20.51+(ground-20.51)*(Math.abs(x)-8)/67
}
// BM 285.6 ft (87.05 m OD) assumed on parapet. The OS hachures
// taper faster to the north-west. Infer girder span, bond and fences.
const crossA=-17037,crossB=-1721,angle=Math.atan(.83),tc=Math.cos(angle),ts=Math.sin(angle)
function curbridgeCrown(x){
  // The hosted terrain is streamed. Sample both bridges' landings
  // when the fine survey is available near the crossing.
  const top=22.08,end=x<0?-60:100
  if(Math.abs(x)<=7)return top
  const ground=heightAt(...world(crossA+tc*end,crossB+ts*end))+.04
  return top+(ground-top)*(Math.abs(x)-7)/(Math.abs(end)-7)
}
function curbridgeBridge(){
  const f=site(0,0,crossA,crossB,angle),top=curbridgeCrown(0)-f.height
  for(let j=-60;j<100;j++){
    const x=j+.5,y=curbridgeCrown(x)-f.height,r=Math.atan(curbridgeCrown(j+1)-curbridgeCrown(j))
    f.box(x,y-.16,0,1.025,.32,7.4,'#ad997a',0,r)
    for(const k of sides){
      if(Math.abs(x)<12){
        f.box(x,y+.34,k*3.5,1.025,1.14,.42,brick,0,r)
        f.box(x,y+.99,k*3.5,1.03,.16,.54,trim,0,r)
      }else{
        if(j%2===0)f.box(j,curbridgeCrown(j)-f.height+.32,k*3.55,.15,1.43,.15,'#635238')
        for(const dy of [.45,.87])f.box(x,y+dy,k*3.55,1.025,.11,.08,'#806848',0,r)
      }
    }
  }
  for(const k of sides){
    f.box(0,top-.39,k*3.54,14,.59,.26,iron)
    f.box(k*7.87,top-3.54,0,2.49,6.4,7.31,brick)
    f.box(k*7.87,top-.76,0,2.72,.24,7.54,trim)
    f.obstacle(20,k*3.55,160,.29)
  }
  // Short spans at the two OS water crossings. Opening sizes inferred.
  for(const [a,b,r,w] of [[-17911,-1038,-.58,10],[-16896,-1833,-.65,9]]){
    const pier=site(0,0,a,b,r),h=railLevel(a,b)-pier.height
    pier.box(0,h-.18,0,w,.36,3.8,dark)
    for(const k of sides){
      pier.box(k*(w/2-.6),h-2.21,0,1.3,3.73,4.44,brick)
      pier.box(k*(w/2-.6),h-.47,0,1.48,.21,4.61,trim)
      pier.box(0,h-.06,k*1.86,w,.57,.21,iron)
    }
  }
}
export function stationDeck(a,b){
  if(a< -16940){
    const u=a-crossA,v=b-crossB,x=u*tc+v*ts
    if(x>=-60&&x<=100&&Math.abs(v*tc-u*ts)<=3.7)return curbridgeCrown(x)
    return null
  }
  if(a>ox-3&&a<ox+99&&Math.abs(b-oz)<24){
    const along=(a-ox)*Math.cos(yaw)+(b-oz)*Math.sin(yaw)
    const across=(b-oz)*Math.cos(yaw)-(a-ox)*Math.sin(yaw)
    if(along>-.5&&along<94.5&&Math.abs(across)>=3.72&&across>=-9.77&&across<=7.92)return base+1.2
  }
  const u=a+15429,v=b+2386.6
  if(Math.abs(u)>35||Math.abs(v)>78)return null
  const x=c*u+s*v
  if(Math.abs(x)>75||Math.abs(c*v-s*u)>4.56)return null
  return deck(x)
}
function roadBridge(){
  const f=site(0,0,-15429,-2386.6,turn)
  for(let j=-75;j<75;j++){
    const x=j+.5,y=deck(x)-f.height,r=Math.atan(deck(j+1)-deck(j))
    const depth=Math.abs(x)>8?7:.63
    f.box(x,y-depth/2-.11,0,1.015,depth,9.26,brick)
    f.box(x,y-.103,0,1.026,.206,9.31,'#aa977d',0,r)
    for(const k of sides){
      f.box(x,y+.51,k*4.41,1.017,1.18,.41,brick)
      f.box(x,y+1.14,k*4.41,1.026,.162,.54,trim,0,r)
    }
  }
  for(const k of sides){
    f.box(0,deck(0)-f.height-.47,k*4.59,17,.87,.21,dark)
    f.obstacle(0,4.41*k,150,.45)
    for(let i=-8;i<=8;i++)f.box(i,deck(0)-f.height-.47,k*4.73,.073,.92,.087,iron)
  }
  const river=run(-15082,-2334.5,-15037,-2317.7)
  for(const k of sides){
    river.box(0,base-river.height-.31,k*1.78,river.w,.86,.34,dark)
    for(let i=-23;i<=23;i+=2)river.box(i,base-river.height-.28,k*1.99,.12,.91,.15,iron)
  }
}

function depot(){
  parcel([[-15303,-2657],[-15288,-2666],[-15121,-2451],[-15205,-2440]],gravel)
  const office=run(-15268,-2614,-15262,-2607)
  timber(office,office.w,3.49,5.87,1.37)
  for(const k of sides){
    window(office,2.61*k,1.72,1.36,2.1,2)
    office.box(3.56*k,3.87,-2.92,.71,3.47,.65,brick)
    office.box(3.56*k,5.56,-2.92,.84,.27,.79,brick)
  }
  office.box(0,1.27,.082,1.25,2.66,.13,brown)
  office.sign('WITNEY GOODS DEPOT',0,3.05,.131,5.28,.52,brown,light)
  const shed=run(-15202,-2528,-15188,-2514)
  timber(shed,shed.w,5.11,11.35,2.67)
  for(const k of sides){
    const end=face(shed,k*shed.w/2,-5.68,k*pi/2)
    end.box(0,2.21,.05,3.8,4.62,.15,dark)
    end.cyl(0,6.17,.1,.45,.45,.12,dark,14,0,pi/2)
    for(const j of sides)end.box(j*2.88,2.24,.18,1.96,4.52,.15,brown)
    shed.box(k*4.7,2.35,.081,3.39,4.67,.18,brown)
    shed.box(k*4.7,1.04,.86,4.89,.27,1.94,'#78604a')
  }
  const weigh=run(-15236,-2523,-15233,-2517)
  timber(weigh,weigh.w,2.82,3.63,1.19)
  window(weigh,1,1.69,2.3,1.27)
  weigh.box(-1.66,1,.08,1.11,2.31,.16,brown)
  // Cattle dock on the north-west stub, low timber loading pens.
  const pens=run(-15301,-2648,-15292,-2636)
  pens.box(0,.42,0,15,1.23,6.5,brick)
  pens.box(0,1.06,0,15.21,.15,6.58,trim)
  pens.block(0,0,15,6.5)
  for(const k of sides){
    for(let i=-7;i<=7;i+=2)pens.box(i,1.73,3*k,.16,1.51,.16,brown)
    for(const h of [1.42,1.85,2.29])pens.box(0,h,3*k,14.2,.122,.085,brown)
  }
  for(const i of [-7,0,7])for(const h of [1.42,1.85,2.29])pens.box(i,h,0,.1,.122,6,brown)
  for(const [a,b] of [[-15227,-2534],[-15231,-2542],[-15219,-2518]]){
    const wagon=site(0,0,a,b,.925)
    wagon.box(0,.89,0,5.92,.29,2.39,brown)
    for(const k of sides){
      for(const j of sides)wagon.cyl(1.69*k,.53,j*1.03,.479,.479,.144,iron,14,0,pi/2)
      for(let i=0;i<5;i++){
        wagon.box(0,1.14+.19*i,k*1.14,5.86,.176,.119,'#635247')
        wagon.box(2.89*k,1.14+.19*i,0,.11,.176,2.26,'#635247')
      }
      for(let i=-2;i<=2;i++)wagon.box(i*1.33,1.52,k*1.21,.097,1.12,.052,iron)
    }
    wagon.obstacle(0,0,5.95,2.41)
  }
}

export function witneyStation(g){
  // OS XXXI.12. The single line spans Emma's Dike on the skew.
  // Infer short girders and masonry seats from the bank separation.
  const crossing=site(0,0,-15618,-2394.48,-.04)
  const y=railLevel(-15618,-2394.48)-crossing.height
  crossing.box(0,y-.36,0,15.5,.43,3.87,dark)
  for(const k of sides){
    crossing.box(k*6.42,y-1.54,0,2.82,2.31,5.58,brick)
    crossing.box(k*6.42,y-.65,0,3.05,.25,5.82,trim)
    crossing.box(0,y-.06,k*1.86,15.4,.91,.15,iron)
    for(const h of [-.48,.41])crossing.box(0,y+h,k*1.86,15.56,.1,.31,dark)
  }
  const fork=main.slice(0,8),join=main.slice(12)
  track(branch)
  curbridgeBridge()
  track(fork)
  for(const k of sides)track([fork.at(-1),[-15465,-2390.7+1.94*k],[-15415,-2385+1.94*k],
    [-15319,-2374+1.94*k],join[0]])
  track(join)
  for(const line of [goods,siding,spur])track(line)
  platforms()
  roadBridge()
  depot()
  path([[-15305,-2513],[-15349,-2488],[-15384,-2467],[-15400,-2432],[-15403,-2406],[-15381,-2402]],5.3)
  for(let i=0;i<16;i++)tree(g,-15404+i*2.24+Math.sin(i)*2,-2670+12*i,8+3*Math.sin(i*1.32),i)
}
