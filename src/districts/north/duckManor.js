import {dryWall} from './duckWalls.js'
import {run,face,pi,pitch,sides} from '../../architecture/range.js'
import {projection} from '../../architecture/stoneRange.js'
import {hoodMould} from '../../architecture/hood.js'
import {material} from '../../architecture/materials.js'
import {path,parcel,gravel} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'
import {villageRange,stack,light} from './duckRanges.js'
import {villageHedge as quickset} from './duckHedges.js'
import {beds,shrub} from './ducklington.js'

const stone='#beae94',honey='#b8a07c',trim='#dbcca9',slab='#787164',slate='#54595e'
const ivory='#e7dcc5',oak='#56402c',iron='#373633',green='#354e41'
const paint=material('paint',ivory),wall=material('rubble',stone)

function triplet(f,id,x,y,doors=false){
  if(doors)f.door({id,x,width:1.34,height:2.26,paired:true,paint:ivory,kind:'glazed'})
  else light(f,id,x,y,1.21,1.72,true,3)
  for(const k of sides)light(f,id+'-side'+k,x+k*1.069,y,.556,1.72,true,1)
}

function dormer(f,x){
  const d=face(f,x,-.41)
  const front=projection(f.model,'dormer-'+x,d,{width:1.55,depth:1.33,base:6.32,top:7.79,wall})
  pitch(face(d,0,-.665,pi/2),0,7.79,0,1.33,1.55,.79,slab,stone)
  light(front,'attic',0,7.06,.98,1.04)
  for(const j of sides)d.beam(0,8.6,.054,.83*j,7.76,.054,.107,ivory)
}

// SP3507 dotted carriage loop and west corner. POX0121042 and
// POX0121043 (1937, west) fix the porch side relative to the dormers.
// POX0191370 shows the French doors below the right dormer. NHLE
// 1052426 distinguishes them from the later central replacement light.
export function rectory(){
  const details={source:'OS SP3507, NHLE 1052426, POX0121042, POX0121043 and POX0191370',
    inferred:'Interior roof valleys, rear bay and stable divisions, original left sash',gableEnds:[1]}
  const f=villageRange('rectory',[-15092.3,-978.99,-15104.66,-971.38],5.35,6.06,2.84,slab,details)
  const X=f.w/2
  for(const k of sides){
    const x=k*3.52
    triplet(f.front,'upper-'+k,x,4.73)
    triplet(f.front,'garden-'+k,x,1.555,k>0)
    dormer(f,x)
  }
  f.box(0,2.45,.054,1.59,.186,.172,oak)
  stack(f,0,8.9,-2.67,true)
  const offset=z=>[...f.point(-X,z),...f.point(X,z)]
  villageRange('rectory-middle',offset(-5.35),3.26,6.02,1.54,slab,details)
  const rear=villageRange('rectory-rear',offset(-8.61),5.39,5.98,2.44,slab,details)
  stack(rear,-1.18,8.42,-2.69,true)
  for(const x of [-4.73,0,4.73]){
    light(rear.back,'upper-'+x,x,4.58,1.14,1.63,true)
    if(x<0)triplet(rear.back,'garden',x,1.55)
    if(x===0)light(rear.back,'centre',0,1.55,1.14,1.63,true)
  }
  rear.back.bay({id:'stone-bay',x:4.73,y:1.58,width:3.16,frontWidth:2.32,
    height:1.74,projection:.91,joinery:'square',base:0,top:2.69,surround:trim})
  const side=rear.gables[1]
  side.opening({id:'stair',x:1.08,y:3.58,width:1.37,height:3.89,kind:'fan',lights:3,rows:7,trim:paint})
  hoodMould(side,{x:1.08,spring:4.84,radius:.77,rise:.77,colour:trim})
  side.door({id:'porch',x:-1.07,width:1.17,height:2.37,paint:green})
  const porch=face(side,-1.07,0)
  pitch(face(porch,0,1.03,pi/2),0,2.26,0,2.06,2.51,1.54,slab,oak,[1])
  porch.box(0,.05,1,2.58,.14,2.19,stone)
  for(const k of sides){
    const x=k*1.07
    porch.box(x,1.17,1.89,.158,2.34,.155,oak)
    porch.box(x,.23,1.89,.31,.44,.31,trim)
    porch.beam(x,1.64,1.89,x,2.25,1.33,.106,oak)
    porch.beam(x,1.64,1.89,k*.51,2.25,1.89,.106,oak)
    porch.beam(k*1.36,2.2,2.144,0,3.87,2.144,.158,oak)
    porch.obstacle(x,1.89,.31,.31)
  }
  porch.box(0,3.43,2.15,.106,1.36,.12,oak)
  // The lower wing continues the north-east gable towards the stables.
  const wing=villageRange('rectory-wing',[-15089.1,-973.79,-15083.51,-978.51],4.81,5.24,2.19,slab,details)
  for(const x of [-2.44,0,2.44]){
    light(wing.front,'upper-'+x,x,4.08,1.01,1.47,true)
    light(wing.back,'upper-'+x,-x,4.08,1.01,1.47,true)
    if(x)light(wing.front,'lower-'+x,x,1.52,1.01,1.47,true)
  }
  wing.front.door({id:'yard',width:.97,height:2.04,paint:oak})
  stack(wing,3.01,7.43,-2.41)
  // The short projection north of the wing on SP3507 is taken as
  // the outshut in NHLE 1052426. Window size and lean-to pitch inferred.
  const lean=face(wing.back,.42,1.81)
  const end=projection(wing.model,'outshut',lean,{width:4.31,depth:1.81,base:-.61,top:2.54,wall})
  end.block(0,-.905,4.31,1.81)
  end.box(0,2.91,-.84,4.56,.152,2.18,slab,0,0,.38)
  for(const k of sides){
    end.box(k*2.055,2.472,-.942,.2,.78,1.79,wall,0,0,.38)
    light(end,'sash-'+k,k*1.07,1.38,.92,1.17,true)
  }
  const stable=villageRange('rectory-stables',[-15083.51,-978.51,-15068.8,-985.83],4.8,3.26,2.01,slab,details)
  for(const x of [-6.2,0,6.2]){
    stable.front.door({id:'stable-'+x,x,width:2.46,height:2.41,paired:true,kind:'boarded',paint:oak})
    hoodMould(stable.front,{x,spring:2.53,radius:1.34,rise:.32,colour:honey})
  }
  for(const x of [-3.1,3.1])stable.front.opening({id:'light-'+x,x,y:1.67,width:1.24,
    height:1.41,kind:'segmental',rise:.21,lights:2,bars:0,trim:paint})
  // Continue the drive from the lane around the grass island.
  path([[-15113,-964],[-15112,-966.6],[-15109.6,-968],[-15106.6,-967.6],
    [-15103.7,-965.7],porch.survey(0,4.2),[-15101.4,-958.4],[-15103,-955.9],
    [-15106.3,-955.1],[-15109.9,-956.3],[-15112.4,-959.2],[-15113,-962],[-15113,-964]],2.34)
  path([porch.survey(0,4.2),porch.survey(0,.13)],1.44)
}

// Standlake Road, OS SP3507 by parcel 137. NHLE 1368256: classical
// entrance faces the yard, with the service wing at its right. The
// casement proportions pre-dating the C20 refit are uncertain.
export function manor(g){
  const f=villageRange('manor',[-15101.57,-1038.38,-15086.22,-1053.59],5.13,5.21,2.91,slab,
    {source:'OS SP3507 parcel 137, NHLE 1368256',gableEnds:[-1,1],
      inferred:'Casement proportions, porch sizes, internal divisions'})
  for(const x of [-8.22,-3.71,2.81,7.91]){
    light(f.front,'upper-'+x,x,4.08,1.22,1.51)
    if(x<5)light(f.front,'lower-'+x,x,1.51,1.31,1.49)
    for(const y of [1.54,4.06]){
      if(x>1)triplet(f.back,'sash-'+x+'-'+y,-x,y)
      else light(f.back,'sash-'+x+'-'+y,-x,y,1.019,1.54,true)
    }
  }
  for(const k of sides){
    const X=f.w/2
    for(let j=0;j<16;j++){
      const w=j%2?.51:.317
      for(const z of [-4.76,-.358])f.box(k*(X-w/2),.166+j*.321,z,w+.037,.304,.774,trim)
    }
    stack(f,k*(X-.57),8.12,-2.56)
    light(f.gables[k],'attic',0,6.14,.69,1.03)
  }
  stack(f,-2.02,8.12,-2.56)
  const porch=face(f,-.31,0)
  f.front.door({id:'yard',x:-.31,width:1.13,height:2.23,paint:green})
  for(const k of sides){
    const x=k*.965
    porch.box(x,1.24,.111,.169,2.48,.221,ivory)
    porch.cyl(x,1.24,1.17,.081,.131,2.16,ivory,12)
    for(const y of [.263,2.312])porch.box(x,y,1.17,.321,.218,.317,trim)
    porch.obstacle(x,1.17,.31,.31)
  }
  porch.box(0,.064,.673,2.49,.179,1.57,stone)
  porch.box(0,2.473,.666,2.343,.241,1.377,ivory)
  porch.box(0,2.654,.701,2.517,.134,1.554,trim)
  porch.box(0,2.741,.689,2.584,.059,1.601,slate)
  f.back.door({id:'street',width:1.08,height:2.14,paint:oak})
  f.back.box(0,2.413,.439,1.837,.172,.896,trim)
  for(const k of sides)f.back.beam(.669*k,1.89,.067,.669*k,2.39,.749,.098,oak)
  const service=villageRange('manor-service',[...f.point(6.53,0),...f.point(6.53,12.79)],
    f.w/2-6.53,2.953,1.99,slab,{gableEnds:[1]})
  for(const x of [-4.88,1.58,4.88])light(service.front,'yard-'+x,x,1.41)
  service.front.door({id:'kitchen',x:-1.57,width:.97,height:2.03,paint:oak,kind:'boarded'})
  light(service.gables[1],'end',0,1.48)
  stack(service,5.78,4.94,-2.14)
  parcel([f.point(-16,0),f.point(6.53,0),f.point(6.53,12.79),f.point(-17,13.55)],gravel)
  path([[-15110,-1041],[-15105,-1036],f.point(-.31,3),f.point(-.31,0)],1.87)
  quickset([f.point(-9.3,15.16),f.point(6.17,15.16)],1.02)
  beds(...f.point(-11.84,12.97),...f.point(2.88,12.97),3)
  broadleaf(g,...f.point(-15.23,9.7),6.61,true)

  // Simms, POX0191358 (Antona 2901, undated): paired cart doors
  // under a broad lintel and a short light to their right. NHLE 1183394
  // dates the sashes to the late C19 but the pedestrian door to C20.
  // Ducklington Village Hall, History: parish room conversion 1920–30.
  const hall=villageRange('manor-barn',[-15111.93,-1035.25,-15123.84,-1023.04],6.71,4.09,3.51,slab,
    {source:'OS SP3507, NHLE 1183394, POX0191358',inferred:'Cart width, glazing and rear bay width'})
  for(const x of [-6.17,3.53,6.3]){
    const height=x===3.53?1.42:1.94
    hall.front.opening({id:'sash-'+x,x,y:2.11,width:1.18,height,kind:'sash',lights:1,rows:2,trim:paint})
    hall.box(x,2.219+height/2,.049,1.65,.198,.191,oak)
    for(const k of sides)hall.box(x+k*.541,2.031,-.022,.063,.341,.061,ivory)
  }
  hall.front.door({id:'cart',width:3.84,height:3.21,sill:.04,paired:true,kind:'boarded',paint:oak,trim:oak})
  hall.box(0,3.42,.086,4.39,.29,.331,oak)
  for(const k of sides)for(const y of [.44,2.83])hall.box(k*1.43,y,.015,.98,.08,.054,iron)
  const out=villageRange('barn-return',[...hall.point(3.26,-9.45),...hall.point(-3.68,-9.45)],
    2.74,4.09,1.44,slab)
  out.front.door({id:'cart',width:2.99,height:3.02,paired:true,kind:'boarded',paint:oak})
  for(const y of [.41,2.682])out.box(0,y,.019,2.98,.083,.069,iron)
  out.box(0,3.216,.079,3.41,.244,.226,honey)
  path([hall.point(0,0),hall.point(0,3.28)],3.65)
}

// OS SP3507, courts on either side of the footway behind the Bell.
// EA 1 m DSM less DTM shows a 0.7 m step in the western ridge.
// OSM 1349975117, 1354924678/79 and RSK 2486866 fig. 2 (2024)
// locate the surviving ends. Keep the older west spurs on the OS.
// The numbered subdivisions, individual lights and well gear are unknown.
function courtRange(id,ends,depth,h,rise,cover,exposed){
  const f=villageRange(id,ends,depth,h,rise,cover,{gableEnds:exposed,
    source:'OS SP3507, EA 1m DSM/DTM SP358076, RSK 2486866 fig. 2',
    inferred:'Divisions, roof detailing, joinery and use of lost ranges'})
  const quarter=f.w/4
  for(const k of sides){
    const x=k*quarter
    const door=x-k*1.08
    f.front.door({id:'door-'+k,x:door,width:.88,height:1.94,kind:'boarded',paint:k<0?green:oak})
    f.box(door,2.16,.057,1.23,.15,.21,oak)
    f.box(door,.04,.21,1.13,.14,.42,stone)
    light(f.front,'room-'+k,x+k*.63,1.42,1.35,1.14,false,3)
    light(f.back,'yard-'+k,-x,1.37,1.08,.96)
    if(h>3.35){
      const d=face(f,x+k*.63,-.28)
      const dorm=projection(f.model,'attic-'+k,d,{width:1.41,depth:1.35,base:h+.08,top:h+1.37,wall})
      pitch(face(d,0,-.675,pi/2),0,h+1.37,0,1.35,1.41,.59,cover,stone)
      light(dorm,'attic',0,h+.73,.91,.84)
    }
  }
  for(const k of exposed)light(f.gables[k],'gable',0,h+.37,.87,1.04)
  stack(f,0,h+rise,-depth/2,cover===slab)
  return f
}

export function bellCloseHouses(){
  const split=[-15149.15,-1157.3]
  const west=courtRange('upper-court',[-15155.8,-1149.4,...split],5.45,3.09,2.03,slate,[])
  const top=courtRange('upper-court-north',[...split,-15142.5,-1165.2],5.45,3.51,2.4,slate,[1])
  // The offset by the well leaves a break before the lost southern group.
  const start=west.point(-west.w/2,0)
  const spur=villageRange('upper-court-spur',[...west.point(-west.w/2-4.35,0),...start],
    4.69,2.88,1.91,slate,{gableEnds:[-1]})
  spur.front.door({id:'yard',width:1.43,height:2.02,x:-.79,kind:'boarded',paint:oak})
  light(spur.front,'side',1.08,1.46,.88,.87)
  const south=courtRange('upper-court-south',[-15171.46,-1138.85,-15163.41,-1147.14],
    5.27,3.58,2.18,slab,[-1,1])
  dryWall([south.point(south.w/2,-.7),spur.point(-spur.w/2,-3.91)],.83)
  dryWall([top.point(top.w/2,0),[-15140.27,-1162.96]],.73)

  // Use the same rear face as the short thatched wing in duckSchool.
  // The lane narrows towards Church Street, leaving the doorsteps clear.
  const inn=run(-15160.31,-1133.95,-15149.2,-1124.14)
  const corner=z=>inn.point(-inn.w/2+1.7,-z)
  const east=courtRange('bell-row',[...corner(30),...corner(16.31)],5.47,3.53,2.37,slab,[-1])
  const lower=courtRange('bell-row-south',[...corner(16.31),...corner(6.15)],5.47,3.42,2.25,slab,[])
  dryWall([east.point(-east.w/2,-5.47),east.point(-east.w/2,-8.61),
    lower.point(1.78,-8.61)],.88)
  // Plot returns inferred from the stepped OS ranges. Set the gate
  // gaps opposite the doors. The two middle cottages share the well.
  const lane=run(-15162.7,-1134.2,-15134,-1162)
  const edge=(u,z=-1.8)=>lane.point(u-lane.w/2,z)
  dryWall([edge(1.76),edge(3.76)],.74)
  dryWall([south.point(0,0),edge(2.75)],.88)
  dryWall([edge(5.36),edge(11.52)],.74)
  dryWall([south.point(south.w/2,0),edge(8.52)],.88)
  dryWall([edge(13.71),edge(18.33)],.83)
  dryWall([start,edge(15.55)],.85)
  dryWall([edge(20.08),edge(21.32)],.83)
  dryWall([edge(23.09),edge(28.63)],.83)
  dryWall([split,edge(25.83)],.86)
  dryWall([edge(30.29),edge(31.62)],.73)
  dryWall([top.point(0,0),edge(30.96)],.84)
  dryWall([edge(33.31),edge(36.1),[-15140.27,-1162.96]],.73)

  // The thatched gable and upper eastern cottages themselves bound
  // the narrowest stretches. Only the lower pair have front gardens.
  dryWall([[-15160.96,-1133.49],[-15160.31,-1133.95]],.79)
  const verge=u=>edge(u,1.69)
  dryWall([corner(6.54),verge(8.18),verge(10.55)],.66)
  dryWall([verge(12.22),verge(13.51)],.66)
  dryWall([lower.point(0,0),verge(12.86)],.71)
  dryWall([verge(15.15),verge(17.93),corner(16.31)],.66)

  // Worn approaches from the gates to the doorsteps, with planting
  // on the sheltered sides of the plot returns. Garden use inferred.
  for(const [f,left,right] of [[south,1.01,4.56],[west,19.2,22.2],[top,29.46,32.46],
    [lower,14.33,11.39]]){
    for(const k of sides){
      const u=k<0?left:right
      path([edge(u,0),edge(u,f===lower?1.69:-1.8),f.point(k*(f.w/4-1.08),.17)],.92)
    }
  }
  path([edge(12.61,0),edge(12.61),spur.point(-.79,.14)],1.09)
  for(const [u,z,h,c] of [[2.06,-3.09,1.28,'#bc6458'],[3.5,-6.8,.99],
    [7.42,-2.72,1.46],[6.79,-3.37,.84,'#e1bd70'],[14.6,-2.59,.95],
    [16.72,-4.59,1.34,'#c46f76'],[24.7,-3.2,1.07],[26.8,-2.98,.91],
    [27.18,-3.71,1.26,'#ecdeb1'],[34.96,-5.06,1.39]]){
    shrub(lane,u-lane.w/2,z,h,c)
  }

  // W on the west of the alley. Infer a low stone curb and windlass.
  const well=run(-15151.49,-1151.33,-15150.45,-1152.37)
  well.cyl(0,.22,0,.61,.68,.96,stone,12)
  well.cyl(0,.744,0,.686,.686,.123,trim,12)
  well.cyl(0,.81,0,.488,.488,.025,'#342e29',12)
  for(const k of sides)well.box(k*.596,1.07,0,.121,1.27,.144,oak)
  well.cyl(0,1.5,0,.102,.102,1.49,oak,10,pi/2)
  well.box(.775,1.36,0,.044,.33,.048,iron)
  well.box(.872,1.21,0,.213,.048,.049,iron)
  well.obstacle(0,0,1.47,1.41)
}
