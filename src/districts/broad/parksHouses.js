import {broadShopFronts} from '../../survey/castleSurvey.js'
import {face,run,gradedSill,groundLevel,sides,pi,stack} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {recessedEntrance,entranceDepth} from '../../architecture/entrance.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {sweep} from '../../architecture/geometry/surfaces.js'
import {carving} from '../../architecture/ornament/relief.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {stackHead} from '../../architecture/roofs/chimney.js'
import {streetDormer} from '../../architecture/roofs/streetDormer.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {wallCoping} from '../../architecture/masonry/terraceMasonry.js'

// 1905. Pantin, Oxoniensia II (1937), fig.29 and pp.197–8. Between the
// Coach & Horses and Trinity the west side was a separate row. Scale the
// divisions along the ruled baseline, including BOTH accesses beside
// the tall house. The OS north inset shows the library on this site.
// Bellamy POX0110766 (1900), right edge, and Minn pl.XV B. The pair of
// projecting windows is one storey high. The narrower oriel nearer the
// corner keeps going up. The attribution of bays to plots at this steep
// angle is uncertain. Theological college use of the tall house began
// in 1919 (Oxon Blue Plaques, Ripon Hall).
const cream=material('paint','#ded4bc'),putty=material('paint','#cec2a6')
const ash=material('ashlar','#c4b092'),pale=material('ashlar','#dbc8a6')
const red=material('brick','#965841'),rose=material('brick','#a26953')
const chalk=material('render','#d3c8b2'),wash=material('render','#c1b6a4')
const honey=material('render','#cab99d'),dark=material('wood','#543e31')
const iron=material('iron','#33332e'),brass=material('brass','#b38a4f')
const slate='#59585b',tile='#805344',green='#354539',blue='#374653'
const sill=profile(-.042).projection(.148).drip(.024,.007).projection(.018)
  .fillet(.071).weather(.148,.023).points
const cornice=profile(-.041).projection(.106).fillet(.032).ovolo(.048,.058)
  .fillet(.014).projection(.017).astragal(.009).fillet(.022).projection(.083)
  .drip(.036,.009).projection(.026).fillet(.069).projection(.015)
  .cymaRecta(.037,.056).fillet(.027).weather(.327,.041).points
const cap=profile(-.236).projection(.326).drip(.024,.008).projection(.021)
  .fillet(.062).weather(.371,.035).points
const surround=[[0,-.035],[0,.006],[.005,.012],[.012,.012],[.016,.009],[.021,.008],
  [.027,.008],[.036,.018],[.041,.02],[.048,.02],[.052,.017],[.054,-.035]]

function mould(f,x,y,w,points,c=ash,z=0){
  course(f,reliefColour(c),[[x-w/2,y,z],[x+w/2,y,z]],points,{range:380})
}
function sash(f,id,x,y,w,h,lights=3,rows=4,paint=cream){
  f.opening({id,x,y,width:w,height:h,kind:'sash',lights,rows,trim:paint,sill:false})
  const b=y-h/2,t=y+h/2,l=x-w/2,r=x+w/2
  mould(f,x,b-.094,w+.183,sill)
  // The box lining returns round the head but dies against the nose
  // of the cill. The staff bead is fixed just inside the reveal.
  sweep(f,reliefColour(paint),[[l,b,0],[l,t,0],[r,t,0],[r,b,0]],
    surround,{closed:true,caps:true,up:[0,0,1],range:185})
  const g=carving(f,{colour:paint,range:90})
  for(const u of [l+.01,r-.01]){
    g.tube([[u,b+.017,-.011],[u,t,-.011]],.006)
    for(const v of [b+.063,t-.063])g.tint(iron).oval(u+(u<x?-.037:.037),v,.011,.004,.004,.002)
  }
}
function guard(f,x,b,w){
  const g=carving(f,{x,y:b,colour:iron,range:185})
  for(const y of [.032,.301]){
    g.block(0,y,.196,w+.021,.025,.027,.003)
    for(const k of sides){
      const u=k*w/2
      g.block(u,y,-.005,.023,.024,.212,.003)
      g.block(u,y,0,.057,.061,.01,.004)
      for(const j of sides)g.oval(u+j*.019,y,.013,.004,.004,.003)
    }
  }
  const n=Math.round(w/.142)
  for(let i=0;i<=n;i++){
    const u=w*(i/n-.5)
    g.block(u,.166,.201,.014,.276,.014,.002)
    if(i<n)g.tube(Array.from({length:16},(_,j)=>[u+w/(2*n)+.06*Math.sin(j*pi/8),
      .168+.122*Math.cos(j*pi/8),.211]),.006,{loop:true})
  }
}
function doorway(f,x,wall,paint,options={}){
  const {width=.997,fan=.435,setback=.319,height=2.143,rise=.182,hood=false}=options
  const span=width+.277,step=gradedSill(f,x,span,rise),head=step+height+fan
  recessedEntrance(f,{id:'lobby',x,width:span,wall,setback,
    threshold:{material:ash,thickness:.276,projection:.202},
    door:{id:'door',width,sill:step,height,paint,trim:cream.tint,fanlight:'square',fanHeight:fan},
    head:{bearing:.154,projection:.059,height:.173,material:pale}})
  const treads=Math.max(1,Math.round(rise/.152))
  for(let i=0;i<treads;i++){
    const z=.206+i*.273
    mould(f,x,step-i*rise/treads,span+.106+i*.173,[[-.295,-.264],[.047,-.264],
      [.047,-.044],[.053,-.042],[.058,-.035],[.058,-.011],[.053,-.007],
      [.01,-.005],[-.298,0]],ash,z)
  }
  if(hood){
    const half=span/2+.178
    course(f,reliefColour(pale),[[-half+x,head+.097,0],[-half+x,head+.097,.253],
      [half+x,head+.097,.253],[half+x,head+.097,0]],cornice,{range:640})
    f.box(x,head+.33,.228,span+.457,.171,.453,pale)
    for(const k of sides){
      const u=x+k*(span/2+.087)
      f.box(u,head-.021,.143,.152,.218,.326,ash)
      const q=carving(face(f,u-.056,0,pi/2),{colour:pale})
      q.slab([[0,head-.367],[-.107,head-.367],[-.115,head-.273],[-.181,head-.186],
        [-.376,head-.103],[-.389,head+.108],[0,head+.108]],0,.112,.008)
    }
  }
  // Brass push with two screws and a bell wire returning under the
  // fanlight. Small iron scraper in the end of the bottom tread.
  const u=x+span/2+.082,y=step+1.16
  const g=carving(f,{colour:brass,range:90})
  g.block(u,y,-.009,.058,.121,.024,.005)
  for(const k of sides)g.tint(iron).oval(u,y+k*.045,.017,.004,.004,.003)
  g.oval(u,y,.022,.022,.023,.012)
  g.tint('#e2d5ba').oval(u,y,.033,.013,.013,.013)
  g.tube([[u,y+.061,.006],[u,head-.096,.006],[u,head-.069,-.005]],.004)
  const a=g.tint(iron),v=step-(treads-1)*rise/treads,z=.146+(treads-1)*.273
  const toe=x-span/2+.125
  for(const k of sides){
    a.block(toe+k*.106,v+.063,z,.019,.157,.023,.002)
    a.block(toe+k*.106,v,z-.011,.043,.011,.048,.003)
  }
  a.block(toe,v+.133,z,.229,.031,.009,.002)
}
function pipes(f,h,x){
  eavesGutter(f,f.w,h-.02)
  fallPipe(f,x,h-.02,groundLevel(f,x,.22))
}
function parapet(f,h,height,wall){
  f.box(0,h+height/2,-.106,f.w,height,.233,wall)
  mould(f,0,h-.329,f.w,cornice,pale)
  mould(f,0,h+height,f.w,cap)
}
function spec(id,from,to,depth,eaves,rise,wall,cover=slate){
  return {id:'parks-road/'+id,period:1905,from,to,depth,eaves,wall,frontDepth:entranceDepth(.426),
    roof:{rise,cover},source:'Pantin (1937) fig.29, pl.XV B and pp.197–8. POX0110766 (1900). OS north, Trinity corner.',
    inferred:'Party line registration, association of the oblique bays to houses, storey heights, joins behind the parapets, projecting work, colours, rear lights and plots beyond the tall house.'}
}
function yard(f,levels,axes,entry){
  for(const [i,x] of axes.entries())for(const [j,y] of levels.entries()){
    if(!j&&i===entry)f.door({id:'yard',x,kind:'boarded',paint:dark.tint,width:.918,
      height:2.024,sill:gradedSill(f,x,.918,.13)})
    else f.opening({id:'room-'+i+'-'+j,x,y,width:1.031,height:j===levels.length-1?1.263:1.539,
      kind:'sash',trim:putty,lights:2,rows:3})
  }
}
function vent(f,x,w){
  const y=groundLevel(f,x)+.377
  const g=carving(f,{x,y,colour:iron,range:185})
  g.block(0,0,.026,w,.263,.023)
  for(let i=-3;i<=3;i++)g.block(i*w/8,0,.047,.014,.257,.019,.003)
  for(const k of sides)g.block(0,k*.13,.042,w+.052,.024,.032,.003)
}
// No. 2 shares the oblique back wall of the public house. Keep the
// suspended bay in front of its own shallow canopy as in Bellamy.
function nearPair(at,party){
  const two=spec('2',at(0),at(4.381),8.705,9.488,1.983,chalk)
  const {front:a,rear}=mitredRange({...two,leftBoundary:party,rightSlope:0})
  doorway(a,.993,chalk,green,{width:.921,height:2.096,fan:.384,setback:.228})
  sash(a,'lower',-.918,1.657,1.351,1.826,2,3)
  vent(a,-.918,.729)
  a.bay({id:'oriel',x:-.267,width:2.471,frontWidth:1.423,projection:.473,base:2.904,
    top:9.15,brackets:true,lights:1,columns:2,rows:2,returnColumns:1,
    tiers:[{y:4.283,height:1.895},{y:7.62,height:1.814}],courses:[5.579,6.343],
    aperture:1.214,returnAperture:.389,trim:cream.tint,surround:chalk})
  for(const y of [2.777,9.216])mould(a,0,y,a.w,cap,pale)
  pipes(a,two.eaves,-a.w/2+.177)
  yard(rear,[1.654,4.373,7.284],[-1.102,1.115],0)
  stack(a,.992,11.231,-4.352,3,red)

  const three=spec('3',at(4.381),at(9.492),8.705,8.947,2.376,wash)
  const {front:b,rear:c}=streetRange(three)
  doorway(b,-1.488,wash,dark.tint,{setback:.243,width:.943})
  sash(b,'lower',.832,1.727,1.759,1.868,3,3)
  for(const x of [-1.28,1.263]){
    sash(b,'room-'+x,x,4.432,1.261,1.795,2,3)
    sash(b,'attic-'+x,x,7.404,1.224,1.586,2,3)
  }
  mould(b,0,2.998,b.w,cap,pale)
  parapet(b,three.eaves,.386,wash)
  yard(c,[1.573,4.344,7.279],[-1.144,1.214],1)
  pipes(c,three.eaves,c.w/2-.192)
  stack(b,-.858,11.241,-4.352,3,red)
}

// The oblique stack survives in Pantin's plan. Cut the lead apron on
// the same diagonal, just behind the line of the raised attic windows.
function oldHouse(at){
  const house=spec('4',at(9.492),at(15.607),8.488,8.586,2.866,honey,tile)
  const chimney={x:1.648,z:-3.47,width:1.334,depth:.736,yaw:pi/4}
  const {front:f,rear}=streetRange({...house,gableEnds:sides},undefined,
    (s,{width,depth,eaves,rise,colour})=>{
      const cut={plan:roofFootprint(chimney),apron:.162,upstand:.155}
      roofPlanes(s,{colour,openings:[cut],thickness:.127,wings:[
        {width,depth:depth+.22,y:eaves+.039,z:-depth/2,rise:rise+.074}]})
      const {x,z,yaw,width:w,depth:d}=chimney
      const flue=face(s,x,z,yaw),h=eaves+rise
      flue.box(0,h-.42,0,w,2.836,d,red)
      stackHead(flue,0,h,0,3,red)
      flue.flue(0,h+2.07,0)
    })
  doorway(f,1.345,honey,green,{rise:.283,width:1.068,setback:.422})
  sash(f,'lower',-1.183,1.663,1.938,1.865)
  vent(f,-1.183,.681)
  for(const [j,x] of [-1.506,1.376].entries()){
    sash(f,'first-'+j,x,4.475,1.202,1.718,2,2)
    sash(f,'attic-'+j,x,7.054,1.155,1.391,2,2)
    guard(f,x,3.572,1.266)
    guard(f,x,6.319,1.233)
  }
  mould(f,0,2.988,f.w,cap)
  parapet(f,house.eaves,.425,honey)
  yard(rear,[1.623,4.382,7.144],[-1.341,1.353],1)
  pipes(rear,house.eaves,-rear.w/2+.18)

  // Detached, with an east–west ridge and a single large north
  // dormer (p.198). Its timber frame is under a coat of render.
  const cottage=spec('4/cottage',at(15.282,9.989),at(15.282,13.997),3.963,
    5.218,2.843,wash,tile)
  const dormer=streetDormer(0,cottage,{width:2.406,z:-.202,lights:3,maxHeight:1.086})
  cottage.roof.crossings=[dormer.wing]
  const back=streetRange({...cottage,gableEnds:sides})
  dormer.build(back.model,back.front,0)
  back.front.opening({id:'landing',x:-.731,y:3.94,width:1.071,height:1.298,
    kind:'casement',lights:2,rows:3,trim:putty})
  yard(back.rear,[1.545,3.993],[-.856,.947],0)
  for(const x of [-.842,.742])back.left.opening({id:'end-'+x,x,y:3.861,
    width:1.015,height:1.279,kind:'casement',lights:2,rows:3,trim:dark})
  pipes(back.front,5.218,1.81)
}

function tallHouse(at){
  const house=spec('tall-house',at(15.607),at(28.568),14.17,12.655,2.31,chalk)
  const {front:f,rear}=streetRange({...house,gableEnds:sides})
  const bays=[-4.894,-2.343,.213,2.74,5.131]
  for(const [i,x] of bays.entries()){
    if(i===1){
      doorway(f,x,chalk,blue,{width:1.221,rise:.319,height:2.437,fan:.492,hood:true})
    }else{
      sash(f,'ground-'+i,x,1.958,1.337,2.191,2,3)
      vent(f,x,.887)
    }
    if(i===0||i===2){
      f.bay({id:'drawing-'+i,x,width:2.207,frontWidth:1.371,projection:.569,
        base:3.559,top:6.613,brackets:true,tiers:[{y:5.023,height:2.35}],
        lights:1,columns:2,returnColumns:1,rows:2,aperture:1.181,
        returnAperture:.437,courses:[3.669,6.529],surround:pale,trim:cream.tint})
    }else sash(f,'first-'+i,x,5.023,1.293,2.35)
    sash(f,'second-'+i,x,8.206,1.234,1.841)
    sash(f,'garret-'+i,x,11.411,.977,1.307,2,3,putty)
  }
  // Two different cornices. The heavy lower one turns the south
  // corner below a short top storey, visible above its neighbour.
  const main=profile(-.036).projection(.139).astragal(.013).fillet(.053)
    .ovolo(.051,.063).fillet(.031).projection(.189).drip(.031,.009)
    .projection(.036).fillet(.097).cymaRecta(.076,.087).fillet(.036).weather(.502,.047).points
  course(f,reliefColour(pale),[[-f.w/2,9.795,-house.depth],[-f.w/2,9.795,0],
    [f.w/2,9.795,0],[f.w/2,9.795,-house.depth]],main,{range:800})
  for(const y of [3.464,6.84])mould(f,0,y,f.w,cap,pale)
  parapet(f,house.eaves,.239,chalk)
  yard(rear,[1.817,5.022,8.243,11.446],[-4.729,-1.626,1.592,4.712],2)
  pipes(rear,house.eaves,-f.w/2+.162)
  for(const x of [-5.412,5.288])stack(f,x,14.85,-house.depth/2,4,red)
}

// Keep the shallow angle of the last party wall against Trinity's
// garden. The gap between the two groups opens onto the rear court.
function byTrinity(at,length){
  const lane=spec('lane-house',at(28.568),at(37.239),9.87,9.732,2.324,wash)
  const {front:f,rear,right}=streetRange({...lane,gableEnds:[1]})
  doorway(f,2.723,wash,green,{hood:true,rise:.272})
  for(const [i,x] of [-2.884,-.128,2.716].entries()){
    if(i<2)sash(f,'ground-'+i,x,1.85,1.393,1.907)
    sash(f,'first-'+i,x,5.075,1.32,2.148)
    sash(f,'top-'+i,x,8.207,1.199,1.492)
  }
  parapet(f,lane.eaves,.361,wash)
  yard(rear,[1.745,4.897,8.03],[-2.828,.133,2.711],0)
  for(const [i,y] of [2.968,6.267,9.068].entries())sash(right,'stair-'+i,2.317,y,.882,1.218,2,3)
  pipes(rear,lane.eaves,-3.99)
  stack(f,.688,11.941,-4.935,4,rose)

  const south=spec('south-pair',at(42.441),at(47.826),11.322,8.198,2.975,rose)
  const {front:a,rear:b,left}=streetRange({...south,gableEnds:[-1]})
  doorway(a,-1.511,rose,blue)
  sash(a,'lower',.877,1.622,1.472,1.762)
  for(const x of [-1.27,1.374]){
    sash(a,'upper-'+x,x,4.369,1.171,1.723)
    sash(a,'top-'+x,x,6.998,1.121,1.224,3,3)
  }
  pipes(a,south.eaves,-2.512)
  yard(b,[1.685,4.395,6.993],[-1.254,1.387],1)
  yard(left,[1.631,4.387],[-3.714,-1.557],1)
  stack(a,1.508,11.443,-5.661,3,red)

  const north=spec('north-pair',at(47.826),at(length),11.322,8.871,2.442,honey)
  const {front:c,rear:d}=mitredRange({...north,leftSlope:0,rightBoundary:[436.26,-39.05]})
  doorway(c,-.263,honey,dark.tint,{hood:true,rise:.293,width:1.062})
  for(const [i,x] of [-2.613,-.263,2.448].entries()){
    if(i!==1)sash(c,'lower-'+i,x,1.743,1.281,1.872)
    sash(c,'room-'+i,x,4.742,i===1?.966:1.241,1.901)
    sash(c,'upper-'+i,x,7.404,i===1?.966:1.176,1.417)
  }
  mould(c,0,3.206,c.w,cap,pale)
  pipes(c,north.eaves,c.w/2-.183)
  yard(d,[1.683,4.633,7.422],[-3.289,-1.107,1.148,3.376],2)
  stack(c,-2.591,11.337,-5.661,3,red)

  // Pantin fig.29 shows a narrow access making a dog-leg behind
  // the tall house, and a wider one running back along the next wing.
  // The dividing line is read as a capped brick wall. Only the plan
  // of the outbuilding is known, its boarded ends are conjectural.
  const start=at(39.503,.123),stop=at(40.579,14.515)
  const wall=run(...start,...stop)
  wall.box(0,.622,0,wall.w,2.681,.227,red)
  wall.obstacle(0,0,wall.w,.227)
  wallCoping(wall,{length:wall.w,y:1.96,stone:ash})
  const q=spec('yard-wing',at(41.414,14.456),at(42.592,26.553),5.435,4.919,2.037,red,tile)
  const wing=streetRange({...q,gableEnds:sides})
  const doors=wing.left
  doors.door({id:'double',x:.207,width:2.032,height:2.454,sill:gradedSill(doors,.207,2.032),
    paint:green,trim:dark.tint,kind:'boarded',paired:true})
  doors.box(.207,2.674,.009,2.571,.157,.247,dark)
  for(const k of sides)doors.box(.207+k*1.247,1.242,0,.148,3.045,.263,ash)
  doors.opening({id:'loft',x:.207,y:4.127,width:1.314,height:1.146,
    kind:'casement',lights:2,rows:3,trim:putty})
  yard(wing.front,[1.547,3.907],[-4.485,-1.443,1.404,4.351],2)
  yard(wing.rear,[1.648,3.902],[-3.846,-.153,3.872],0)
  pipes(wing.front,q.eaves,5.611)
  stack(wing.front,-3.044,6.875,-q.depth/2,2,red)
}

export function parksHouses(){
  const p=broadShopFronts.at(-2),corner=broadShopFronts.at(-1)
  const pub=run(...p,...corner)
  const line=run(...pub.survey(pub.w/2,-7.18),521.6,-62)
  const at=(x,d=0)=>line.survey(x-line.w/2,-d)
  nearPair(at,pub.survey(-pub.w/2,-7.18))
  oldHouse(at)
  tallHouse(at)
  byTrinity(at,line.w)
}
