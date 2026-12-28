import {backCourts} from './burfordCourts.js'
import {Color} from 'three'
import {material} from '../../architecture/materials.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {rubbleCorners} from '../../architecture/masonry/rubble.js'
import {mouldings} from '../../architecture/nearby.js'
import {gableFace} from '../../architecture/gable.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {archPath,section} from '../../architecture/profiles.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {cuspedHead,roundel} from '../../architecture/gothic/tracery.js'
import {facingDepth} from '../../core/facade.js'
import {placed} from '../../core/placement.js'
import {house,light,entry} from './burfordPlots.js'
import {run,face,arch,pi,sides,trim,iron,oak,slate,groundLevel,gradedSill} from '../../architecture/range.js'
import {stoneRoof,honey,ashlar,rubble,green} from './burfordStone.js'
import {hedge} from './duckWest.js'
import {tree,broadleaf,standard} from '../../landscape/trees.js'
import {path,parcel,lawn,pasture,gravel} from '../../landscape/cover.js'

const serviceWall=material('rubble',rubble),weathered=material('weatheredAshlar',honey)
const lead=new Color('#706e67')
// SP2511. Two long workshops enter the houses either side of the
// narrow opening in the west frontage. Set their starting corners on
// the actual rear walls. The 133.7 mm/m skew of the larger one puts
// its far eaves over 700 mm ahead of a square joint. Both abut below
// the house plate. Infer the yard uses and the lower slate coverings.
function attachedRange(rear,id,x,l,w,d,h,r){
  const yaw=Math.atan(l)-pi/2
  const frame=face(rear,x+w*Math.cos(yaw)/2,-w*Math.sin(yaw)/2,yaw)
  frame.w=w
  const room=mitredRange({id:'burford/yard/'+id,period:1913,depth:d,eaves:h,leftSlope:l,
    wall:serviceWall,roof:{rise:r,cover:slate},source:'OS 25-inch SP2511, west of the High Street green',
    inferred:'Eaves, roof pitches, uses, openings, grade and flashing'},frame)
  const spread=d*Math.hypot(1,l)
  rear.abut(face(rear,x+spread/2,0),{width:spread,base:-1.42,top:h})
  const flashing=mouldings(rear,380)
  for(const k of sides){
    const roll=(edge,bottom,high)=>{
      const u=x+spread*(.5+k*(edge?.5:0))
      return [u,(edge?h:h+r)+high,bottom]
    }
    for(const [a,b] of [[[.021,.14],[.021,.022]],[[.021,.022],[.196,.018]]])
      flashing(lead,roll(false,...a),roll(true,...a),roll(true,...b),roll(false,...b))
  }
  for(const plane of [room.front,room.rear]){
    const u=(plane===room.front?1:-1)*(plane.w/2-.206)
    eavesGutter(plane,plane.w,h-.065)
    fallPipe(plane,u,h-.065,groundLevel(plane,u))
  }
  return room
}

function serviceDoor(f,x,width,id,height,cart=false){
  const sill=gradedSill(f,x,width,.051)
  f.door({id,x,width,height,sill,paint:oak,trim:oak,kind:'boarded',paired:cart})
  const top=sill+height,wood=material('wood',oak)
  f.box(x,top+.112,.026,width+.394,.199,.222,wood)
  f.box(x,sill-.162,.024,width+.381,.308,.552,weathered)
  for(const k of sides){
    const u=x+k*(width/2+.041)
    f.box(u,sill+height/2,-.019,.099,height,.204,wood)
    f.box(u,sill+.089,-.011,.163,.26,.259,weathered)
  }
}

function houseDrain(rear,h,x){
  eavesGutter(rear,rear.w,h-.067)
  fallPipe(rear,x,h-.067,groundLevel(rear,x))
}

export function laneBack(front,floor,rear){
  entry(rear,'yard',-3.651,.903,oak,'boarded',1.963)
  light(rear,'kitchen',3.969,2.026,1.013,.936,'c')
  light(rear,'loft-0',-3.692,3.255,1.017,1.137,'c')
  light(rear,'loft-1',3.933,3.479,.944,.98,'c')
  houseDrain(rear,4.41,-4.663)
  const h=2.952,w=8.965,d=5.34
  const room=attachedRange(rear,'25924.35-5498.93',-2.289,.133697,w,d,h,1.157)
  const f=room.front
  serviceDoor(f,2.741-w/2,1.096,'yard',1.915)
  light(f,'work',6.329-w/2,2.017,1.168,.971,'c')
  // A continuous roof at the level of the kitchen would leave less
  // than headroom at the upper end. Step up near the middle of the
  // mapped range. No change to the slope of the lane or floor outside.
  const cart=placed(f,w,0,0,groundLevel(f,w))
  cart.w=w
  const shed=mitredRange({id:'burford/yard/lane-cart',period:1913,depth:d,eaves:3.171,
    wall:serviceWall,roof:{rise:1.838,cover:stoneRoof},leftSlope:0,
    source:'OS 25-inch SP2511',inferred:'Roof break over the climbing yard and cart door'},cart)
  serviceDoor(shed.front,.625,2.67,'cart',2.328,true)
  light(shed.front,'work',-2.723,1.461,1.198,1.091,'c')
  for(const p of [shed.front,shed.rear]){
    eavesGutter(p,w,3.101)
    const u=p===shed.front?w/2-.211:.211-w/2
    fallPipe(p,u,3.101,groundLevel(p,u))
  }
  const saddle=material('lead','#706e67')
  for(const z of [-d,0])f.beam(w/2-.041,h+.035,z,w/2-.041,h+1.198,-d/2,.122,saddle)
  // Two small cells across the dark end, shown divided on SP2511.
  // The outboard end is left blind towards the orchard.
  const store=placed(f,1.5*w+3.059,0,0,groundLevel(f,1.5*w+3.059))
  store.w=6.118
  const out=mitredRange({id:'burford/yard/lane-stores',period:1913,depth:d,eaves:2.374,
    wall:serviceWall,roof:{rise:1.336,cover:stoneRoof},leftSlope:0,
    source:'OS 25-inch SP2511, divided end of west range',inferred:'Use, slight change of height and doors'},store)
  rubbleCorners(out,serviceWall,2.374)
  for(const [i,u] of [-1.977,1.279].entries())serviceDoor(out.front,u,1.012,'store-'+i,1.864)
  out.front.box(-.435,2.169,.026,1.046,.119,.168,oak)
  out.front.aperture({x:-.435,width:.714,base:1.846,top:2.11,part:'air'})
  out.front.part('air',{kind:'vent',x:-.435,y:1.978,width:.714,height:.264})
  for(const y of [1.919,2.041])out.front.box(-.435,y,-.036,.714,.028,.171,oak,0,0,.691)
  for(const k of sides){
    const edge=k*d/2,mid=face(store,-3.059,-d/2)
    mid.beam(.048,2.414,edge,.048,3.758,0,.125,saddle)
  }
  const a=f.survey(-w/2,.13),b=out.front.survey(out.front.w/2,.13)
  parcel([a,b,out.front.survey(out.front.w/2,2.086),f.survey(-w/2,2.224)],gravel)
}

export function gapBack(front,floor,rear){
  entry(rear,'yard',-2.443,.878,oak,'boarded',1.934)
  light(rear,'loft-0',-2.31,3.397,1.016,1.096,'c')
  houseDrain(rear,4.58,2.931)
  const room=attachedRange(rear,'25928.65-5482.49',-1.617,-.008361,10.595,3.96,3.319,.998)
  rubbleCorners(room,serviceWall,3.319)
  serviceDoor(room.front,-2.911,1.117,'entry',1.97)
  light(room.front,'kitchen',.173,2.071,1.095,1.051,'c')
  serviceDoor(room.front,3.486,.981,'wash',1.891)
  light(room.ends[1],'hay',0,3.375,.821,.781,'c')
}

// Ridge ends, width, eaves, rise in the OS frame. Reduce the loft
// openings on the short stores. Keep blind backs on the party boundary.
function wing(a,b,A,B,d,h=3.07,r=1.97,cover=stoneRoof){
  const q=d/(2*Math.hypot(A-a,B-b)),x=(B-b)*q,z=(a-A)*q
  const f=run(x-a,z-b,x-A,z-B),w=f.w,high=h>4.37
  const id='yard/'+a+'-'+b
  const ground=[],upper=[]
  if(a===25970)ground.push(['g',w/2+.828,2.714,2.464])
  else if(high){
    const x=w*.243
    ground.push(['l',x,.906,1.931],['c',w*.716,1.084,undefined,1.138])
    upper.push(['c',x,1.018,h-1.039,1.109],['c',w*.716,1.067,h-1.039,1.109])
    if(w>11){
      ground.push(['m',w*.459,1.475,undefined,1.153])
      upper.push(['c',w*.454,1.158,h-1.039,1.113])
    }
    if(w>18){
      ground.push(['c',2.034,1.181],['l',w-1.682,1.131,1.968])
      upper.push(['c',1.671,1.049,h-1.032,1.069],['c',w-1.938,1.065,h-1.013,1.114])
    }
  }else if(w>9.46){
    ground.push(['g',2.219,2.67,2.278],['c',w*.592,1.176,undefined,1.082],['l',w-1.252,1.119,1.902])
    if(w>16.71)ground.push(['c',w*.324,1.103,undefined,1.099])
  }else ground.push(['l',1.286,1.116,1.979],['c',w-1.412,.962,undefined,.967])
  const {front}=house(f,id,d,h,r,rubble,ground,upper,{cover,rear:false,paint:oak,
    stacks:high&&w>7.81?[[w-1.182,2,1.074]]:[],pipe:w>14?.181:undefined,
    source:'OS 25-inch rear wings, EA ridge profiles'})
  return front
}

// College Yard, NHLE 1266883 and Gretton VIII. Walk west through
// the pointed entry. The occupied return on the right kinks north
// and rises in three roofs. 4:4:2 over the court, divisions inferred.
function collegeYard(){
  const row=[
    [-25851.968,-5776.391,-25861.117,-5778.289,4.588,4.24,[1.223,3.39,5.841,8.084]],
    [-25861.117,-5778.289,-25871.911,-5781.771,4.297,4.635,[1.206,4.098,7.717,10.106]],
    [-25871.911,-5781.771,-25878.345,-5783.471,4.109,4.974,[1.857,4.841]]
  ]
  for(const [i,[a,b,A,B,d,h,axes]] of row.entries()){
    // Front faces the south side of the narrow lane.
    const f=run(A,B,a,b)
    const upper=axes.map(u=>['c',u,1.056,h-.953,1.129])
    const ground=i===0?[['c',1.261,1.014],['l',3.033,.968],['c',6.226,1.181],['c',8.111,1.097]]:
      i===1?[['l',1.043,.913],['c',3.023,1.086],['c',6.374,1.278],['l',8.29,.894],['c',10.091,1.016]]:
        [['c',1.611,1.137],['d',3.518,1.042],['c',5.163,1.142]]
    house(f,'college/'+[58,60,62][i],d,h,[2.153,2.471,2.471][i],rubble,ground,upper,
      {source:'NHLE 1266883, OS SP2512',paint:i===1?green:oak,rear:false,stacks:[[i?1.876:5.015,2,1.433]],pipe:.168})
  }
  path([[-25841.32,-5772.24],[-25844.575,-5772.883],[-25851.65,-5774.393],[-25861.18,-5776.35],
    [-25872.17,-5779.86],[-25878.48,-5781.51]],1.48)
}

// NHLE 1224106. The central door of No 115 leads to a court with
// overhanging galleries. The turret is square here, unlike Gretton XI.
function wysdomCourt(){
  const north=run(-25843.771,-5618.85,-25841.077,-5617.891)
  house(north,'wysdom/north',1.523,4.986,2.217,honey,[['l',1.499,1.015]],[['m',1.493,1.539]],
    {jet:.383,paint:oak,rear:false,source:'NHLE 1224106, EA DSM'})
  const south=run(-25842.73,-5614.613,-25845.971,-5615.737)
  house(south,'wysdom/south',3.228,5.319,2.47,rubble,[['l',1.113,.971],['c',2.481,1.061]],
    [['m',1.737,2.031]],{jet:.397,paint:oak,rear:false,source:'NHLE 1224106'})
  const cross=run(-25841.087,-5617.943,-25843.482,-5610.587)
  house(cross,'wysdom/east',4.286,5.261,2.171,honey,[['s',1.173,1.121],['d',3.337,1.037],['s',5.921,1.219]],
    [['s',1.351,1.194],['s',3.641,1.18],['s',6.016,1.16]],
    {hip:[1.796,1.601],stacks:[[2.437,2]],source:'NHLE 1224106'})
  const turret=run(-25845.52,-5615.69,-25843.973,-5615.152)
  house(turret,'wysdom/stair',1.816,6.509,1.173,ashlar,[],[],
    {hip:[.802,.802],rear:false,source:'NHLE 1224106',detail(f){
      f.opening({id:'stair-light',x:0,y:3.173,width:.939,height:3.37,kind:'segmental',rise:.192,lights:2,rows:8})
      f.box(0,4.928,.073,.178,.25,.212,trim)
    }})
  parcel([[-25844.3,-5619.2],[-25840.4,-5617.9],[-25841.9,-5613.8],[-25846.2,-5615.3]],gravel)
}

// Price's Almshouses, 202, 204, 206. NHLE 1225058, dated 1912.
// Three projections, four pairs of diagonal flues. The two smaller
// entries sit back between the central porch and transomed end bays.
const wall=material('rubble',rubble),dress=new Color(trim)
function porchDoor(f,centre){
  const top=entry(f,'door',0,1.055,oak,'boarded',2.237)
  const arc=archPath(0,top-.372,.532,.372,true,9)
  const draw=mouldings(f),trace=stoneTrace(draw)
  for(const k of sides){
    const edge=k<0?arc.slice(0,10):arc.slice(9)
    trace.plane(dress,.042,[...edge,[k*.532,top+.001]])
  }
  const base=top-2.237
  section([[-.532,base],...arc,[.532,base]],[[0,-.03],[0,.028],[.033,.056],
    [.067,.056],[.09,.098],[.168,.098],[.173,-.018]],(...p)=>draw(dress,...p))
  // Long tapering straps, with two short leaves curled back onto the planks.
  const ironwork=new Color(iron)
  for(const y of [base+.437,base+1.647]){
    const strap=[[-.496,y+.056],[.132,y+.022],[.209,y],[.132,y-.022],[-.496,y-.056]]
    trace.plane(ironwork,.024,strap)
    trace.bevel(ironwork,strap,.024,strap,-.021)
    for(const k of sides){
      trace.plane(ironwork,.025,[[.147,y],[.239,y+k*.111],[.302,y+k*.108],[.236,y+k*.052],[.202,y]])
      f.ball(.294,y+k*.108,.018,.038,.032,.029,iron)
    }
    for(const x of [-.416,-.18,.066])f.ball(x,y,.026,.018,.017,.019,iron)
  }
  if(centre)f.sign('PRICES ALMSHOUSES 1912',0,top+.251,.024,1.758,.13,trim,oak)
}
function prices(){
  const f=run(-25935.28,-5322.71,-25936.93,-5344.14)
  const d=7.37,h=3.27,r=3.56
  const {front,rear}=house(f,'prices',d,h,r,rubble,[],[],{
    source:'NHLE 1225058, SP2506111834, 1912',rear:false,roof:pricesRoof})
  function pricesRoof(f,model){
    const wings=[{z:-d/2,width:f.w+.076,depth:d+.171,y:h,rise:r}],openings=[]
    for(const k of sides)f.gable(k*(f.w/2-.116),h,-d/2,.213,r,d,wall)
    function projection(x,w,z,rise,id){
      const plane=face(f,x,z),half=w/2
      plane.w=w
      plane.box(0,(h-1.14)/2,-(z+facingDepth)/2,w,h+1.14,z-facingDepth,wall)
      plane.block(0,-z/2,w,z)
      gableFace(plane,{width:w,base:-1.14,eaves:h,rise,wall})
      const g=model.elevation(id,plane,{width:w,base:-1.14,top:h+rise})
      const depth=z+.114+d/2
      wings.push({x,z:z+.114-depth/2,y:h,width:depth,depth:w+.081,rise,yaw:pi/2})
      for(const k of sides){
        plane.beam(k*half,h+.038,.029,0,h+rise+.109,.029,.182,trim)
        plane.box(k*(half-.06),h-.058,.017,.338,.267,.473,ashlar)
        plane.box(k*(half-.06),h+.081,.017,.399,.084,.498,trim)
      }
      plane.box(0,h+rise+.121,0,.243,.324,.25,ashlar)
      plane.ball(0,h+rise+.397,0,.142,.168,.142,trim)
      return g
    }
    for(const k of sides){
      const end=projection(k*8.03,5.27,1.59,2.979,'bay-'+k)
      light(end,'transom',0,1.877,2.808,1.703,'M')
      for(const a of [1.87,6.22]){
        const x=k*a,z=-d/2
        openings.push({plan:roofFootprint({x,z,width:1.623,depth:.844})})
        f.box(x,6.271,z,1.623,1.911,.844,wall)
        f.box(x,6.852,z,1.741,.117,.954,trim)
        f.box(x,7.224,z,1.773,.122,.992,trim)
        for(const j of sides){
          const u=x+j*.397
          f.box(u,7.771,z,.501,1.131,.501,honey,pi/4)
          f.box(u,8.331,z,.589,.163,.589,trim,pi/4)
          for(const dir of sides)f.box(u,7.035,z+dir*.428,.163,.163,.056,trim,0,pi/4)
          f.flue(u,8.421,z)
        }
      }
    }
    porchDoor(projection(0,2.973,1.723,1.761,'porch'),true)
    roofPlanes(f,{wings,openings,colour:stoneRoof,thickness:.096})
  }
  for(const k of sides){
    // The side entries lie in the recess, under the main pitch.
    light(front,'side-'+k,k*2.906,1.724,1.54,1.52,'m')
    const pane=front.elevation('setback-'+k,face(front,k*4.596,.313),{width:1.566,base:-1.02,top:2.988,wall,skin:true})
    pane.box(0,.984,-.235,1.566,4.008,.164,wall)
    pane.box(0,3.034,-.123,1.698,.153,.516,ashlar)
    porchDoor(pane,false)
  }
  for(const [i,x] of [-8.03,-2.97,0,2.97,8.03].entries())light(rear,'garden-'+i,x,1.821,i%2?1.157:1.632,1.355,'m')
  for(const x of [-4.596,0,4.596])path([f.point(x,x?.12:1.72),f.point(x,9.44)],1.21)
  parcel([[-25955,-5365],[-25926,-5363],[-25922,-5310],[-25952,-5311]],lawn)
  hedge([[-25952,-5310],[-25956,-5367],[-25926,-5362]])
  for(const [a,b] of [[-10.7,-5.51],[-3.83,-1.32],[1.34,3.8],[5.44,10.75]])hedge([f.point(a,8.611),f.point(b,8.611)],.819)
}

function hillHouse(){
  // Hill House, OS BM 437.0. NHLE 1053283. Five-bay farmhouse
  // before the twentieth-century square bay and hotel conversion.
  const f=run(-25949.41,-5214.08,-25930.42,-5213.63)
  const axes=[-2,-1,0,1,2].map(i=>f.w/2+i*3.667)
  const {front}=house(f,'hill-house',6.13,8.81,2.69,rubble,
    axes.map((u,i)=>i===2?['d',u,1.188,2.575]:['s',u,1.316,1.787,1.802]),
    [4.909,7.49].flatMap(y=>axes.map(u=>['s',u,1.316,y,y>7?1.427:1.802])),
    {source:'NHLE 1053283, OS SP2411 BM 437.0',end:1,verge:-1,paint:green,cover:slate,
      stacks:[[.721,3,1.636],[f.w-.721,3,1.591]],returnFace(g){
        light(g,'triple',0,1.791,3.238,1.791,'m')
        light(g,'garret',0,9.681,.978,1.158,'c')
      }})
  for(let i=-2;i<=2;i++){
    const x=i*3.667
    for(const y of [1.787,4.909,7.49]){
      const top=y+(y>7?.713:.901)
      front.box(x,top+.056,.063,1.578,.145,.177,ashlar)
      for(const k of sides)front.box(x+k*.708,y,.045,.109,y>7?1.452:1.832,.126,ashlar)
      f.box(x,y+(y>7?.859:1.036),.132,.227,.323,.264,trim)
    }
  }
  for(const k of sides){
    for(let j=0;j<12;j++)f.box(k*9.274,j*.759+.198,.045,.441,.39,.166,ashlar)
  }
  wing(25945.7,5224.48,25930.39,5224.3,7.67,6.03,3.2,slate)
  wing(25933.41,5228.4,25933.62,5240.11,5.37,5.51,2.16)
  wing(25956.06,5218.47,25949.83,5218.43,4.34,4.91,2.39)
  wing(25954.68,5221.02,25954.35,5234.3,4.41,4.06,2.34)
  parcel([[-25956,-5242],[-25923,-5241],[-25926,-5206],[-25953,-5207]],lawn)
  path([[-25939,-5200],[-25939,-5218]],3.89)
  path([[-25915,-5230],[-25926,-5227],[-25928,-5210],[-25939,-5210]],2.41)
  for(const p of [
    [25980.5,5210.99,25964.76,5209.17,4.27],[25990.18,5214.09,25989.9,5237.42,5.37],
    [25986.98,5234.47,25972.68,5234.19,6.42],[25968.67,5211.92,25968.43,5237.85,5.78],
    [25985.48,5240.78,25986.18,5257.12,4.19],[25908.29,5297.73,25907.96,5283.86,5.02,4.63],
    [25904.84,5296.43,25899.71,5296.51,4.83],[25949.36,5303.45,25925.04,5301.1,4.31],
    [25957.18,5380.51,25925.2,5381.05,3.48],[25947.13,5415.75,25927.69,5414.29,4.9]
  ])wing(...p)
  hedge([[-25958,-5212],[-25960,-5290],[-25957,-5310]])
}

function farm(){
  // Bury Barns, SP2411 plot 167. NHLE 1367799: eight-bay
  // threshing barn with projecting gabled entries, stable and
  // dovecote. Exclude the later inn extensions. NHLE 1053284 for
  // the separate stone cart shed and reused tracery at the entry.
  const f=run(-25986.49,-5129.11,-25950.61,-5118.11)
  const h=5.03,d=8.797,r=4.31
  house(f,'bury/barn',d,h,r,rubble,[],[],{source:'NHLE 1367799, OS SP2411 plot 167',rear:false,
    roof(s){
      const len=d+13.81
      roofPlanes(s,{wings:[{width:s.w,depth:d+.24,z:-d/2,y:h,rise:r},
        {width:len,depth:6.37,z:-d/2,yaw:pi/2,y:h,rise:3.718}],colour:stoneRoof,thickness:.123})
      for(const k of sides){
        f.gable(k*(s.w/2-.13),h,-d/2,.249,r,d,wall)
        for(const j of sides)f.beam(k*s.w/2,h,-d/2+j*d/2,k*s.w/2,h+r+.15,-d/2,.226,trim)
        f.ball(k*s.w/2,h+r+.326,-d/2,.194,.233,.194,trim)
      }
    },detail(front,floor,rear,model){
      for(const side of [front,rear]){
        for(let i=0;i<8;i++){
          const x=(i-3.5)*f.w/8
          if(Math.abs(i-3.5)>1)side.opening({id:'vent-'+i,x,y:3.24,width:.232,height:1.327,kind:'fixed',lights:1,rows:1,trim:oak})
        }
        side.box(0,2.131,3.28,6.21,5.791,6.56,wall)
        side.block(0,3.36,6.21,6.72)
        const p=face(side,0,6.72)
        gableFace(p,{width:6.21,base:-.78,eaves:h,rise:3.718,wall})
        const g=model.elevation(side===front?'south':'north',p,{width:6.21,base:-.78,top:h+3.718})
        const head=entry(g,'double',0,4.229,oak,'boarded',4.403)
        g.box(0,head+.123,.056,4.753,.246,.339,oak)
        for(const k of sides){
          for(const y of [head-3.79,head-2.146,head-.535])
            g.box(k*1.303,y,.014,1.578,.096,.078,iron)
          g.beam(k*3.134,h,.119,0,h+3.822,.119,.191,trim)
          side.box(k*11.14,1.71,.23,.626,4.463,.56,honey)
        }
        g.ball(0,8.953,.103,.165,.238,.165,trim)
      }
    }})
  // The north stable's loft and the two dated fittings, NHLE 1367799.
  const stable=wing(25970,5138.57,25968.34,5144.96,8.14,5.523,3.09)
  arch(stable,.828,2.51,1.39,.349)
  for(const x of [-2.492,-1.148,2.687])light(stable,'loft-'+x,x,4.231,.867,1.153,'c')
  entry(stable,'wicket',-1.783,1.159,oak,'boarded',2.012)
  stable.door({id:'loading',x:.828,width:1.577,height:1.874,sill:3.118,paint:oak,kind:'boarded',paired:true})
  stable.sign('1850',-1.783,2.303,.108,.42,.19,ashlar,oak)
  stable.box(-3.047,2.47,.17,.098,5.98,.102,iron)
  stable.sign('1859',-3.047,5.117,.278,.356,.187,iron,trim)
  for(const p of [
    [25963.02,5141.63,25947.98,5136.53,5.37,4.63,2.44],[25954.62,5119.01,25957.2,5110.01,5.01],
    [25945.54,5105.88,25938.29,5133.88,4.97],[25945.05,5153.91,25926.86,5149.89,8.21,4.16,3.11],
    [25978.91,5155.72,25966.32,5153.72,5.66],[25980.8,5165.91,25984.45,5176.46,5.54],
    [25988.55,5192.86,25969.03,5187.12,5.64,4.59,2.34],[25968.53,5186.11,25949.8,5181.33,6.49],
    [26029.08,5143.69,26024.84,5157.37,5.72],[26021.91,5159.93,25987.4,5149.9,5.31],
    [25988.42,5146.59,25991.37,5137.98,5.91],[26035.67,5133.29,25997.43,5120.96,6.07],
    [26130.21,5232.41,26127.31,5239.29,5.62]
  ])wing(...p)
  const cart=run(-25941.18,-5098.67,-25950.29,-5101.39)
  house(cart,'bury/cart-shed',5.81,3.471,2.486,rubble,
    [['m',2.572,1.542,1.91,1.28],['m',6.936,1.542,1.91,1.28]],[],
    {source:'NHLE 1053284',cover:slate,verge:-1,end:1,rear:false,returnFace(g){
      entry(g,'cart',0,2.966,oak,'boarded',2.586)
      arch(g,0,2.427,1.527,.531)
      // Reset pieces in a blind panel. Fragment outlines and their
      // arrangement are conjectural. No glass or continuous window.
      g.aperture({x:0,width:2.311,base:3.204,top:4.578})
      g.part('spolia',{kind:'tracery',x:0,y:3.891,width:2.311,height:1.374})
      const trace=stoneTrace(mouldings(g,430))
      const holes=[roundel(.567,4.253,.245,4),roundel(-.532,4.179,.254,3)]
      for(const [x,y,rise] of [[-.766,3.629,.295],[-.025,3.798,.471],[.724,3.571,.337]])
        holes.push([[x-.271,3.279],...cuspedHead(x,y,.271,rise),[x+.271,3.279]])
      trace.plane(dress,.031,[[-1.156,3.204],[1.156,3.204],[1.156,4.578],[-1.156,4.578]],holes)
      for(const hole of holes){
        const back=insetContour(hole,.032)
        trace.bevel(new Color(honey),hole,.031,back,-.048)
        trace.bevel(new Color(ashlar),back,-.048,back,-.145)
        trace.plane(new Color('#786953'),-.145,back)
      }
    },detail(front,floor,rear){
      for(const k of sides)front.box(k*2.182,2.623,.121,.218,.247,.242,trim)
      entry(rear,'stable',-.311,1.953,oak,'boarded',2.202)
      arch(rear,-.311,2.161,1.07,.271)
    }})
  parcel([[-26039,-5164],[-25937,-5162],[-25941,-5104],[-26037,-5131]],gravel)
  path([[-25918,-5154],[-25927,-5142],[-25940,-5138],[-25948,-5164],[-25956,-5204]],3.94)
  hedge([[-26044,-5123],[-26019,-5203],[-26003,-5199]])
  hedge([[-25946,-5101],[-26044,-5123],[-26081,-5135]])
}

function highView(g){
  // Houses at the turn and conifer symbols in plot 71. Locations
  // within the mixed plantation and fruit varieties are conjectural.
  const home=run(-25682.88,-5041.55,-25692.2,-5045.08)
  house(home,'high-view',10.11,5.65,3.57,honey,
    [['s',2.142,1.31,1.573,1.679],['d',4.982,1.02,2.171],['s',7.822,1.31,1.573,1.679]],
    [2.142,4.982,7.822].map(u=>['s',u,1.24,4.443,1.472]),
    {paint:green,stacks:[[.864,2,1.172],[9.102,2,1.452]],source:'OS SP2511 plot 71'})
  wing(25690.21,5031.31,25692.62,5023.51,3.58)
  wing(25662.91,5033.2,25669.11,5013.61,6.65,4.51,2.83)
  wing(25654.13,5017.82,25645.66,5016.41,5.4)
  wing(25590.79,4896.01,25597.7,4893.34,6.21,4.92,2.48)
  parcel([[-25697,-5046],[-25645,-5028],[-25670,-4965],[-25722,-4967]],lawn)
  parcel([[-25628,-5017],[-25620,-5024],[-25546,-4998],[-25589,-4938]],pasture)
  hedge([[-25722,-4967],[-25697,-5046]])
  hedge([[-25689,-4991],[-25665,-5035]])
  for(const p of [[-25705,-4991],[-25687,-4987],[-25711,-4974],[-25694,-4968]])standard(g,...p,5.61,'orchard',{spread:.7})
  for(const [a,b] of [
    [25618,5014],[25612,5003],[25604,5013],[25623,5009],[25599,4996],
    [25597,5008],[25607,4989],[25584,5003],[25580,4987],[25572,4999],
    [25566,4992],[25559,4994],[25589,4977],[25587,4969],[25596,4961],
    [25602,4973],[25592,4954],[25588,4946],[25582,4961],[25577,4975]
  ])tree(g,-a,-b,9.31+2.78*Math.cos(a),1,true)
}

export function upperPlots(g){
  yards(g)
  prices()
  hillHouse()
  farm()
  highView(g)
  for(const p of [[-25945,-5351,7],[-25939,-5319,5.1],[-25974,-5393,9.1],
    [-25954,-5281,11.2],[-25983,-5251,7.3],[-25951,-5251,8.4],
    [-25927,-5258,9.1],[-25928,-5243,7.3],[-25983,-5171,6.3],
    [-25992,-5176,7.6],[-26046,-5142,8.7],[-26021,-5120,7.2]])broadleaf(g,...p)
}

// Rear courts, SP2512. Gretton IV and VIII show daylight through both
// the George and College entries. The passages continue onto gravel,
// leaving room for the winding path between the opposing returns.
function yards(g){
  backCourts()
  collegeYard()
  wysdomCourt()
  for(const p of [
    // Vicarage stable block and the smithy plots.
    [25836.12,5931.75,25821.27,5928.89,4.21],
    [25833.15,5887.22,25847.22,5890.95,5.69,4.61,2.75],
    [25839.43,5871.42,25850.27,5874.18,4.16],[25850.61,5874.19,25860.87,5876.89,4.16],
    [25841.27,5862.24,25852.24,5864.76,4.24,4.43,2.34],
    [25846.87,5835.12,25860.91,5837.11,4.82],
    // Church Lane back gardens and cottages.
    [25806.74,5817.21,25788.15,5814.16,4.36,4.71,2.21],
    [25805.3,5806.21,25778.21,5801.82,5.81,4.79,2.64],
    [25810.93,5797.13,25785.37,5792.58,4.71],
    [25812.49,5790.13,25783.36,5784.09,4.31,4.63,2.45],
    [25814.72,5777.66,25800.32,5774.6,5.64],
    [25818.01,5765.28,25796.59,5760.21,5.86,4.728,2.43],
    [25818.61,5755.51,25767.04,5743.68,5.67],
    [25825.7,5730.94,25795.21,5722.38,4.63,4.58,2.18],
    [25826.24,5724.77,25778.71,5709.55,4.92,4.93,2.67],
    // The inn court and the yards above it.
    [25828.58,5710.11,25802.41,5701.29,6.02,5.22,2.46],
    [25831.38,5699.36,25814.17,5695.12,5.09,4.88,2.69],
    [25834.3,5695.11,25804.51,5686.92,4.09],
    [25835.86,5681.27,25830.86,5680.71,5.27,5.26,2.59],
    [25840.62,5637.16,25807.62,5624.95,5.86,5.08,2.31],
    [25853.71,5590.37,25830.14,5580.47,4.97],
    // College Yard and Old George Yard. NHLE 1266883, 1224561–2.
    [25846.36,5798.29,25855.2,5799.45,4.04],
    [25848.72,5793.12,25870.31,5797.06,4.42,4.83,2.62],
    [25856.39,5765.13,25870.73,5768.81,4.06],
    [25864.72,5742.27,25884.48,5749.8,5.17,4.78,2.37],
    [25864.12,5734.29,25882.77,5740.67,5.43],
    [25865.52,5722.06,25885.56,5729.86,6.13,5.01,2.65],
    [25868.03,5713.97,25890.11,5722.25,6.05,5.09,2.44],
    [25867.41,5701.16,25877.07,5703.39,4.42],
    [25868.93,5696.61,25879.52,5699.78,3.21],
    [25872.6,5688.05,25877.46,5689.63,4.22,4.66,2.47],
    [25877.12,5661.04,25895.65,5669.18,5.93,5.24,2.39],
    // Further divisions on SP2412 and SP2512. Keep the diagonal
    // backs behind the market separate from the Sheep Street folds.
    [25911.88,5620.88,25929.79,5628.6,4.63,3.31,1.88],
    [25916.09,5597.14,25930.49,5602.24,4.37,2.99,1.611],
    [25910.22,5590.13,25929.12,5595.91,4.19,3.123,1.674],
    [25922.17,5586.99,25936.13,5591.86,4.37],
    [25912.07,5561.61,25928.3,5565.48,4.81,3.481,2.262],
    [25886.33,5748.22,25901.11,5754.01,5.63,3.699,2.244],
    [25886.1,5739.08,25899.37,5744.41,4.37],
    [25891.48,5726.67,25905.08,5732.21,5.57,4.741,2.75],
    [25910.12,5727.52,25921.32,5731.81,4.83,4.919,2.432],
    [25886.69,5707.58,25898.45,5711.87,4.23],
    [25888.48,5694.28,25902.61,5697.13,4.36,4.381,2.096],
    [25787.65,5932.73,25776.44,5930.94,4.02],
    [25791.22,5894.53,25773.72,5891.17,4.23],
    [25791.92,5872.39,25779.39,5869.89,4.67,3.65,1.938],
    [25799.49,5826.69,25789.37,5825.33,4.77,4.728,2.277],
    [25830.12,5686.49,25817.48,5685.26,4.09],
    // Short returns either side of the market incline.
    [25878.19,5654.88,25891.21,5659.57,4.09],
    [25886.4,5625.34,25895.5,5629.77,4.82],
    [25891.15,5611.62,25911.71,5619.21,4.57,4.59,2.16],
    [25894.46,5602.46,25913.9,5609.07,5.31],
    [25898.52,5587.12,25909.83,5590.47,4.43],
    [25901.97,5580.07,25921.25,5586.64,4.04],
    // Swan Lane, the police yard and the upper cottages.
    [25860.21,5546.67,25845.11,5541.47,4.27],
    [25863.37,5553.5,25856.17,5550.74,4.52],
    [25871.42,5529.92,25853.59,5524.21,4.94,4.79,2.27],
    [25874.43,5514.71,25855.46,5508.35,4.57],
    [25874.89,5507.51,25866.05,5504.59,5.11],
    [25882.41,5485.13,25857.38,5477.07,4.79,4.52,2.19],
    [25885.92,5469.05,25862.27,5463.84,4.17],
    [25889.61,5450.19,25870.38,5444.75,4.76],
    [25906.27,5569.22,25926.83,5573.42,4.33],
    [25910.29,5554.67,25929.13,5560.41,4.74],[25929.32,5560.47,25939.13,5563.57,4.74],
    [25914.91,5543.74,25928.14,5547.33,4.32,4.65,2.54],
    [25916.18,5534.61,25936.78,5540.42,4.24],
    [25921.07,5514.71,25937.69,5518.78,4.33],
    [25931.19,5464.23,25940.33,5465.56,3.77],
    [25935.4,5438.61,25959.61,5441.28,4.39]
  ])wing(...p)
  for(const [p,w] of [
    [[[-25857.95,-5672.59],[-25864.73,-5674.31],[-25872.49,-5676.26],[-25878.2,-5675.25],
      [-25896.35,-5682.3],[-25919.47,-5694.54],[-25927.13,-5700.48]],2.29],
    [[[-25853.24,-5658.34],[-25846.4,-5656.85],[-25838.58,-5655.14],[-25832,-5656.92],[-25818,-5656]],2.71],
    [[[-25852,-5704.37],[-25860,-5705.14],[-25871,-5706.203],[-25878,-5708.06]],1.32],
    [[[-25817,-5910],[-25839,-5915]],3.21],
    [[[-25887,-5514.26],[-25884.26,-5513.65],[-25876.25,-5511.89],[-25865,-5508.16],[-25855,-5504.89]],1.91]
  ])path(p,w)
  // Long burgage strips. Gaps follow the return wings and the
  // little yards on the map. Fruit trees and planting conjectural.
  for(const [a,b,A,B,w] of [
    [25809,5798,25757,5788,8],[25809,5781,25766,5772,7.4],
    [25795,5769,25764,5763,6.7],[25804,5743,25761,5730,8.2],
    [25796,5717,25764,5706,7.68],[25796,5707,25753,5694,8.37],
    [25813,5636,25782,5624,6.31],[25827,5610,25782,5594,8.9],
    [25820,5592,25787,5579,7.91],[25832,5587,25808,5576.6,6.48],
    [25847,5544,25804,5531,9.2],[25857,5534,25802,5517,8.3],
    [25847,5514,25804,5500,8.7],[25853,5502,25801,5484,7.8],
    [25851,5489,25804,5473,7.9],[25852,5474,25803,5459,8.1],
    [25861,5453,25811,5438,7.44],[25943,5554,25976,5564,8.54],
    [25948,5526,25980,5534,9.19],[25948.6,5502.7,25987,5511,7.81],
    [25938,5490,25983,5497,8.11],[25946,5472,25984,5479,7.69],
    [25947,5462,25988,5468,6.26],[25945,5454,25987,5460,6.67]
  ]){
    parcel([[-a,-b],[-A,-B],[-A,-B+w],[-a,-b+w]],lawn)
    hedge([[-a,-b],[-A,-B]],.967)
    for(const t of [.194,.544,.843])standard(g,-a+(a-A)*t,-b+(b-B)*t+w*.47,4.62+.99*Math.cos(a+b*t),'orchard',{spread:.7})
  }
}
