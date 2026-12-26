import {dryWall} from './duckWalls.js'
import {Color} from 'three'
import {run,face,pi,pitch,sides,gradedSill} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {projection,streetRange} from '../../architecture/stoneRange.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {archPath,section} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {perimeter} from '../../architecture/geometry/perimeter.js'
import {retain} from '../../core/placement.js'
import {hoodMould} from '../../architecture/hood.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {column} from '../../architecture/classical/orders.js'
import {material} from '../../architecture/materials.js'
import {path,parcel,gravel} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'
import {ivy} from '../../landscape/shoots.js'
import {villageRange,stack,light} from './duckRanges.js'
import {villageHedge as quickset} from './duckHedges.js'
import {beds,shrub} from './ducklington.js'

const stone='#beae94',honey='#b8a07c',trim='#dbcca9',slab='#787164',slate='#54595e'
const ivory='#e7dcc5',oak='#56402c',iron='#373633',green='#354e41'
const paint=material('paint',ivory),wall=material('rubble',stone)

function triplet(f,id,x,y,doors=false){
  const width=doors?1.19:1.08,side=.382,height=1.76,head=y+height/2
  if(doors){
    const sill=gradedSill(f,x,width)
    f.door({id,x,width,height:head-sill,sill,paired:true,paint:ivory,kind:'glazed'})
  }else f.opening({id,kind:'sash',x,y,width,height,lights:3,rows:4,trim:paint})
  for(const k of sides)f.opening({id:id+'-side'+k,kind:'sash',x:x+k*((width+side)/2+.10),
    y,width:side,height,lights:1,rows:4,trim:paint})
  f.box(x,head+.091,.031,width+2*side+.54,.177,.149,oak)
}

function sixPane(f,id,x,y){
  f.opening({id,x,y,width:1.131,height:1.591,kind:'sash',lights:3,rows:2,trim:paint})
  f.box(x,y+.89,.03,1.447,.174,.137,oak)
}

// POX0121042 (1910-20), POX0121043 (1937, west) and Simms POX0191370:
// one gable over the garden wing, then a single long eaves line over
// the porch and stair. The triple depth of NHLE 1052426 is in plan.
// Share one face across the two later ranges, and hip the roof over it.
function rectoryHouse(details){
  const f=run(-15092.3,-978.99,-15104.66,-971.38),width=f.w,X=width/2
  const spec={...details,wall,period:1913,width,base:-1.42}
  const dormers=[-3.52,3.52]
  const {model,front}=streetRange({...spec,id:'ducklington/rectory',depth:5.35,eaves:6.06,
    roof:{rise:2.84,cover:slab},gableEnds:[-1,1]},f,()=>{
      const openings=[]
      for(const [x,z,y] of [[0,-2.675,8.9],[1.64,-9.675,8.653]]){
        openings.push({plan:roofFootprint({x,z,width:.981,depth:.754}),apron:.099})
        stack(f,x,y,z,true)
      }
      const wings=[{width:width+.18,depth:5.54,y:6.06,z:-2.675,rise:2.84},
        {width:width+.24,depth:8.884,y:6.04,z:-9.675,rise:2.613,hip:[2.78,2.89]}]
      for(const x of dormers)wings.push({x,y:7.769,z:-1.341,width:2.101,
        depth:1.783,rise:.663,hip:[.722,0],yaw:pi/2})
      roofPlanes(f,{wings,openings,colour:slab,thickness:.112})
    })
  for(const x of dormers){
    const k=Math.sign(x)
    triplet(front,'upper-'+k,x,4.73)
    triplet(front,'garden-'+k,x,1.555,k>0)
    const d=face(f,x,-.41)
    const attic=projection(model,'dormer-'+x,d,{width:1.55,depth:1.33,base:6.32,top:7.79,wall})
    light(attic,'attic',0,7.06,.98,1.04)
    d.box(0,7.748,.054,1.746,.115,.155,honey)
  }
  // Simms shows the French doors below the right dormer, with no
  // sign of the C20 insertion in the central blocked lobby doorway.
  f.box(0,2.45,.054,1.59,.186,.172,oak)
  ivy(front,[[-5.83,3.14,.031,1.03,2.54],[-2.29,2.96,.038,.94,2.59],
    [-.27,3.12,.045,1.97,2.65],[1.81,3.2,.035,.62,2.59],[5.77,3.25,.066,.82,2.76],
    [-3.46,3.064,.062,2.85,.404],[3.49,3.121,.05,2.69,.431]])
  let middle,rear
  for(const [name,z,depth] of [['rectory-middle',-5.35,3.26],['rectory-rear',-8.61,5.39]]){
    const g=face(f,0,z),end=name==='rectory-rear',d=end?depth-.16:depth
    const m=building(g,{...spec,id:'ducklington/'+name,depth,eaves:6.04})
    g.box(-.08,2.31,-d/2,width-.16,7.46,d,wall)
    g.block(0,-depth/2,width,depth)
    if(end)rear=m
    else middle=m
  }
  const back=rear.elevation('rear',face(f,0,-14,pi),{skin:true})
  const side=rear.elevation('right-gable',face(f,X,-9.595,pi/2),{width:8.49,skin:true})
  const belt=perimeter([side,back],{closed:false})
  belt.moulding({y:5.86,colour:iron,profile:[[-.01,0],[.1,-.03],[.172,.03],[.172,.104],[0,.104]]})
  belt.moulding({y:.11,colour:wall,profile:[[-.01,-.26],[.06,-.26],[.06,.146],[-.01,.179]]})
  for(const x of [-4.73,0,4.73]){
    sixPane(back,'upper-'+x,x,4.58)
    if(x<0)triplet(back,'garden',x,1.55)
    if(x===0)sixPane(back,'centre',0,1.55)
  }
  back.bay({id:'stone-bay',x:4.73,y:1.58,width:3.16,frontWidth:2.32,
    height:1.74,projection:.91,joinery:'square',base:0,top:2.69,surround:trim})
  return {side,middle}
}

// The arch above the timber props is open in POX0121042.
// Keep the porch on the garden side of the tall stair window.
function rectoryPorch({side,middle}){
  const stair=-1.152,door=-3.356,sill=gradedSill(side,door,1.17,.108)
  side.opening({id:'stair',x:stair,y:3.429,width:1.274,height:3.473,kind:'fan',lights:3,rows:6,trim:paint})
  hoodMould(side,{x:stair,spring:4.529,radius:.721,rise:.721,colour:trim})
  side.door({id:'porch',x:door,width:1.17,height:2.37,sill,paint:green})
  const porch=face(side,door,0),g=retain(porch,'rectory-porch')
  pitch(face(porch,0,1.051,pi/2),0,2.26,0,2.102,2.51,1.54,slab,oak,[])
  g.box(0,sill-.162,1,2.58,.297,2.19,stone)
  for(const k of sides){
    const x=k*1.07
    g.box(x,1.17,1.89,.158,2.34,.155,oak)
    g.box(x,.23,1.89,.31,.44,.31,trim)
    g.box(x,2.261,1,.187,.132,2.18,oak)
    g.beam(x,1.64,1.89,x,2.25,1.33,.106,oak)
    g.beam(k*1.36,2.2,2.144,0,3.87,2.144,.158,oak)
    g.beam(k*.73,2.543,2.057,0,3.035,2.057,.073,oak)
    porch.obstacle(x,1.89,.31,.31)
  }
  const end=middle.elevation('right-gable',face(porch,0,1.89),{width:2.51,base:sill,top:3.95})
  end.part('timber-arch',{kind:'passage',x:0,y:(2.758+sill)/2,width:1.982,height:2.758-sill})
  const draw=mouldings(end),painted=new Color(oak)
  section(archPath(0,2.04,1.052,.718,true),[[0,-.07],[0,.2],[.112,.21],[.112,-.07],[0,-.07]],
    (...q)=>draw(painted,...q))
  end.box(0,3.319,.191,.098,1.096,.128,oak)
  end.ball(0,2.796,.219,.113,.149,.112,oak)
  // Horizontal rails and ivy in Simms's winter view.
  for(const [a,b] of [[-9.611,-4.697],[-.454,4.195]]){
    for(let j=1;j<=7;j++)side.box((a+b)/2,.48*j,.042,b-a,.039,.05,'#6a5942')
    for(const k of [.13,.56,.91])side.box(a+(b-a)*k,1.748,.011,.042,3.41,.044,oak)
  }
  ivy(side,[[-8.36,4.23,.043,1.23,1.72],[-6.652,5.24,.06,1.311,.691],
    [.47,3.231,.048,.614,2.427],[1.618,1.723,.052,.962,1.344],
    [3.964,4.42,.037,.532,1.46]])
  return porch
}

export function rectory(){
  const details={source:'OS SP3507, NHLE 1052426, POX0121042, POX0121043 and POX0191370',
    inferred:'Hip depths, entrance offset, rear bay, stable divisions and original left sash'}
  const porch=rectoryPorch(rectoryHouse(details))
  // The lower wing continues the north-east gable towards the stables.
  const wing=villageRange('rectory-wing',[-15089.1,-973.79,-15083.51,-978.51],4.81,5.24,2.19,slab,{...details,gableEnds:[1]})
  for(const x of [-2.44,0,2.44]){
    sixPane(wing.front,'upper-'+x,x,4.08)
    sixPane(wing.back,'upper-'+x,-x,4.08)
    if(x)sixPane(wing.front,'lower-'+x,x,1.52)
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
  // NHLE 1052426: both doors and lights turn under segmental heads.
  // Keep the far end for hay loading above the stable floor.
  const stable=villageRange('rectory-stables',[-15083.51,-978.51,-15068.8,-985.83],4.8,3.26,2.01,slab,
    {...details,gableEnds:[1]})
  for(const x of [-6.2,0,6.2]){
    const sill=gradedSill(stable.front,x,2.46,.046)
    historicDoor(stable.front,{id:'stable-'+x,x,width:2.46,height:2.768,sill,paired:true,
      head:'segmental',rise:.337,paint:oak,trim:honey,profile:[[-.018,-.105],[-.018,.017],[.041,.061],[.18,.061],[.18,-.013]]})
    stable.front.box(x,sill-.108,.075,2.532,.216,.386,stone)
    stable.back.opening({id:'vent-'+x,x,y:2.242,width:.531,height:.59,kind:'fixed',lights:2,rows:2,trim:paint})
  }
  historicDoor(stable.gables[1],{id:'loft',width:1.249,height:1.451,sill:2.79,paint:oak,head:'square',trim:oak})
  stable.gables[1].box(0,2.73,.046,1.604,.137,.278,honey)
  for(const x of [-3.1,3.1])stable.front.opening({id:'light-'+x,x,y:1.67,width:1.24,
    height:1.41,kind:'segmental',rise:.21,lights:2,bars:0,trim:paint})
  // SP3507 dotted carriage loop. Keep the west entrance and the
  // grass island clear of the porch.
  path([[-15113,-964],[-15112,-966.6],[-15109.6,-968],[-15106.6,-967.6],
    [-15105.3,-965.9],porch.survey(0,4.2),[-15102.87,-960.46],[-15101.4,-958.4],[-15103,-955.9],
    [-15106.3,-955.1],[-15109.9,-956.3],[-15112.4,-959.2],[-15113,-962],[-15113,-964]],2.34)
  path([porch.survey(0,4.2),porch.survey(0,.13)],1.44)
  // Infer a service path through the break at the end of the orchard
  // hedge, skirting the garden beds to reach the stable aprons.
  path([[-15101.4,-958.4],[-15099,-958.68],[-15096.25,-957.37],[-15088,-959],
    [-15083.7,-962.62],[-15071.45,-969.5],[-15069,-974],[-15069.2,-980],stable.point(6.32,2.37)],1.12)
  parcel([stable.point(-7.9,0),stable.point(8.06,0),stable.point(8.06,3.56),stable.point(-7.9,3.56)],gravel)
}

// The two roof planes at the kitchen end die against the upper wall.
// Use one datum for the service return, the stack feet and the lead
// against the abutment. NHLE 1368256: no C20 garage on the other end.
function manorRange(){
  const f=run(-15101.57,-1038.38,-15086.22,-1053.59)
  const X=f.w/2,depth=X-6.53,half=12.79/2
  const details={period:1913,source:'OS SP3507 parcel 137, NHLE 1368256',wall,
    inferred:'Casement proportions and axes before refitting, porch order and service lights'}
  const openings=(xs,z)=>xs.map(x=>({plan:roofFootprint({x,z,width:.98,depth:.75}),apron:.08}))
  const house=streetRange({...details,id:'ducklington/manor',eaves:5.21,depth:5.13,
    roof:{rise:2.91,cover:slab},gableEnds:[-1,1]},f,g=>{
    roofPlanes(g,{colour:slab,thickness:.129,
      wings:[{width:f.w+.22,y:5.21,z:-2.565,depth:5.37,rise:2.91}],
      openings:openings([.57-X,-2.02,X-.57],-2.565)})
  })
  f.front=house.front
  f.back=house.rear
  f.gables=house.ends
  const s=face(f,6.53,half,-pi/2)
  s.w=2*half
  const service=streetRange({...details,id:'ducklington/manor-service',eaves:2.953,depth,
    roof:{rise:1.99,cover:slab},gableEnds:[1]},s,g=>{
    const d=depth+.23,y=2.953
    roofPlanes(g,{wings:[{x:.048,width:2*half+.128,y,z:-depth/2,depth:d,rise:1.99}],
      colour:slab,thickness:.12,openings:openings([5.78],-depth/2)})
    for(const k of sides)g.beam(-half+.073,y+.042,-depth/2+k*d/2,-half+.073,y+2.067,-depth/2,.154,slate)
  })
  for(const side of [house.front,house.rear,service.front,service.rear]){
    side.course({y:.11,height:.34,depth:.11,material:wall})
    const h=side===house.front||side===house.rear?5.21:2.953
    side.box(0,h-.11,.121,side.w+.12,.11,.123,iron)
  }
  // Two small high lights and the end stack are inferred.
  for(const x of [-4.88,1.58,4.88])light(service.front,'yard-'+x,x,1.41)
  const sill=gradedSill(service.front,-1.57,.97)
  service.front.door({id:'kitchen',x:-1.57,width:.97,height:2.03,sill,paint:oak,kind:'boarded'})
  service.front.box(-1.57,sill+2.146,.045,1.341,.173,.174,oak)
  service.front.box(-1.57,sill-.113,.174,1.234,.215,.514,stone)
  light(service.ends[1],'end',0,1.48)
  for(const x of [-3.84,3.27])light(service.rear,'pantry-'+x,x,1.753,.897,.738)
  stack(s,5.78,4.943,-depth/2)
  return f
}

function classicalPorch(f){
  const x=-.31,sill=gradedSill(f.front,x,1.13,.131),p=face(f,x,0)
  f.front.door({id:'yard',x,width:1.13,height:2.23,sill,paint:green})
  p.box(0,sill-.133,.673,2.49,.26,1.57,stone)
  const bearing=sill+2.32
  for(const k of sides){
    const u=k*.958
    p.box(u,sill+1.16,.111,.177,2.32,.221,ivory)
    p.box(u,sill+.076,1.153,.324,.158,.33,honey)
    column(p,{x:u,y:sill+.155,z:1.153,radius:.101,height:bearing-sill-.155,
      order:'tuscan',colour:ivory,trim:ivory})
    p.obstacle(u,1.153,.324,.33)
  }
  p.box(0,bearing+.094,.667,2.292,.188,1.379,ivory)
  p.box(0,bearing+.219,.7,2.41,.072,1.479,ivory)
  p.box(0,bearing+.298,.723,2.517,.094,1.548,trim)
  p.box(0,bearing+.36,.734,2.548,.043,1.587,slate)
}

// Standlake Road, OS SP3507 by parcel 137. NHLE 1368256: classical
// entrance faces the yard, with the service wing at its right. The
// casement proportions pre-dating the C20 refit are uncertain.
export function manor(g){
  const f=manorRange()
  for(const x of [-8.22,-3.71,2.81,7.91]){
    // Keep the survey ID. Only three ground lights are exposed. The
    // fourth upper light must clear the service ridge, so place it on
    // the court side of the junction rather than over the kitchen.
    light(f.front,'upper-'+x,x>5?5.327:x,4.08,1.22,1.51)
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
  classicalPorch(f)
  const sill=gradedSill(f.back,0,1.08)
  f.back.door({id:'street',width:1.08,height:2.14,sill,paint:oak})
  f.back.box(0,sill+2.31,.439,1.837,.172,.896,trim)
  f.back.box(0,sill+2.422,.493,1.966,.065,1.01,slate)
  f.back.box(0,sill-.117,.181,1.425,.228,.57,stone)
  for(const k of sides){
    const x=.717*k
    f.back.box(x,sill+1.936,.052,.138,.608,.118,oak)
    f.back.beam(x,sill+1.707,.067,x,sill+2.217,.748,.104,oak)
  }
  path([[-15102.8,-1050],[-15101.3,-1051.32],f.point(0,-7.14),f.point(0,-5.35)],1.124)
  parcel([f.point(-16,0),f.point(6.53,0),f.point(6.53,12.79),f.point(-17,13.55)],gravel)
  path([[-15110,-1041],[-15105,-1036],f.point(-.31,3),f.point(-.31,0)],1.87)
  quickset([f.point(-9.3,15.16),f.point(6.17,15.16)],1.02)
  beds(...f.point(-11.84,12.97),...f.point(2.88,12.97),3)
  broadleaf(g,...f.point(-15.23,9.7),6.61,true)

  // Simms, POX0191358 (Antona 2901, undated): paired cart doors
  // under a broad lintel and a short light to their right. NHLE 1183394
  // dates the sashes to the late C19 but the pedestrian door to C20.
  // Ducklington Village Hall, History: parish room conversion 1920–30.
  // NHLE 1183394 describes the rear midstrey as hipped. Its roof
  // crosses the wall plate and drains in two valleys on the long slope.
  const hall=run(-15111.93,-1035.25,-15123.84,-1023.04)
  const barn={source:'OS SP3507, NHLE 1183394, POX0191358',period:1913,eaves:4.09,
    wall,inferred:'Door widths, rear bay depth, hip pitch and yard surface'}
  hall.front=streetRange({...barn,id:'ducklington/manor-barn',depth:6.71,
    roof:{rise:3.51,cover:slab},gableEnds:[-1,1]},hall,g=>{
    roofPlanes(g,{colour:slab,thickness:.138,wings:[
      {y:4.09,z:-3.355,width:g.w+.21,depth:6.94,rise:3.51},
      {x:-.21,y:4.09,z:-6.47,width:6.23,depth:7.16,rise:3.16,hip:[0,2.805],yaw:pi/2}
    ]})
  }).front
  for(const x of [-6.17,3.53,6.3]){
    const height=x===3.53?1.42:1.94
    hall.front.opening({id:'sash-'+x,x,y:2.11,width:1.18,height,kind:'sash',lights:1,rows:2,trim:paint})
    hall.box(x,2.219+height/2,.049,1.65,.198,.191,oak)
    for(const k of sides)hall.box(x+k*.541,2.031,-.022,.063,.341,.061,ivory)
  }
  hall.front.door({id:'cart',width:3.84,height:3.21,sill:.04,paired:true,kind:'boarded',paint:oak,trim:oak})
  hall.box(0,3.42,.086,4.39,.29,.331,oak)
  for(const k of sides)for(const y of [.44,2.83])hall.box(k*1.43,y,.015,.98,.08,.054,iron)
  const out=face(hall,-.21,-9.45,pi)
  const returnModel=building(out,{...barn,id:'ducklington/barn-return',width:6.94,depth:2.74})
  out.block(0,-1.37,6.94,2.74)
  out.front=projection(returnModel,'front',out,{width:6.94,base:-1.42,top:4.09,depth:2.74,wall})
  out.front.door({id:'cart',width:2.99,height:3.02,paired:true,kind:'boarded',paint:oak})
  for(const y of [.41,2.682])out.box(0,y,.019,2.98,.083,.069,iron)
  out.box(0,3.216,.079,3.41,.244,.226,honey)
  path([hall.point(0,0),hall.point(0,3.28)],3.65)
  path([out.survey(0,.012),out.survey(0,4.14)],3.27)
  parcel([out.survey(-3.22,2.26),out.survey(3.33,1.09),out.survey(3.62,4.02),
    out.survey(-1.57,7.38),out.survey(-3.09,5.32)],gravel)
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
