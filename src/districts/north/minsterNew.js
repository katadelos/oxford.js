import {placed} from '../../core/placement.js'
import {broadleaf} from '../../landscape/trees.js'
import {path,parcel,pasture,gravel} from '../../landscape/cover.js'
import {face,run,pi,sides,pitch,gradedSill,stack,iron} from '../../architecture/range.js'
import {workroomLight} from '../../architecture/workroom.js'
import {building} from '../../architecture/building.js'
import {gableFace} from '../../architecture/gable.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {archPath} from '../../architecture/profiles.js'
import {piercedTracery,roundel} from '../../architecture/gothic/tracery.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {boundary} from './ducklington.js'
import {hedge} from './duckWest.js'
import {chartist} from './charterville.js'

const ash=material('rubble','#bdad92'),dress=material('ashlar','#d2c2a5')
const trim=material('paint','#d5c9ae'),slab='#7a766b',oak='#56402e',slate='#53575a'

function fieldWall(points,h=.98){
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[u,v]=points[i],n=Math.ceil(Math.hypot(u-a,v-b)/5.1)
    boundary(Array.from({length:n+1},(_,j)=>[a+(u-a)*j/n,b+(v-b)*j/n]),h)
  }
}

function orchard(g,corners,trees){
  parcel(corners,pasture)
  for(const [x,z] of trees)broadleaf(g,x,z,4.76+Math.sin(x+z)*1.19,true)
}

// OHCT, Minster Lovell Methodist Church, 523563389_98698402c4_o.
// Stepped triplet with three almond-shaped piercings in the gable.
// In the side window a single circle lies across the two heads.
// The iron ties mark the horizontal divisions of the glazing.
function light(f,id,x,large=false){
  const width=large?2.369:1.569,height=large?4.719:2.952,sill=large?2.168:1.787
  const rise=large?1.709:1.223,spring=height-rise,holes=[]
  const cut=mouth=>holes.push({mouth,maxBevel:.021})
  const count=large?3:2,step=(width-.119)/count,r=(step-.102)/2
  for(let i=0;i<count;i++){
    const u=(i-(count-1)/2)*step
    const tip=large?(i===1?3.654:3.367):2.093
    cut([[u-r,.093],...archPath(u,tip-.514,r,.514,true,12),[u+r,.093]])
    for(const y of large?[1.024,2.025,2.969]:[.909,1.794])
      f.box(x+u,sill+y,-.104,2*r,.031,.031,iron)
  }
  if(large){
    for(const [u,v,r,h] of [[-.446,3.751,.21,.291],[.446,3.751,.21,.291],[0,4.063,.213,.298]]){
      const upper=archPath(u,v,r,h,true,10)
      cut([...upper,...upper.slice(1,-1).reverse().map(([a,b])=>[a,2*v-b])])
    }
  }else cut(roundel(0,2.407,.236))
  f.opening({id,kind:'tracery',x,y:sill+height/2,width,height,lights:count,bars:0,rise},(_,wall)=>{
    piercedTracery(placed(f,x,0,0,sill),{width,height,holes,rise,spring},
      {wall,stone:'#c4b79e',trim:'#cfbfa3',glass:'#3e4c55',pitch:0})
  })
  f.box(x,sill-.051,.044,width+.221,.133,.198,dress)
}

// The wing visible in the OHCT photograph is absent in 1905. West
// Oxfordshire Methodist Circuit, Our History, dates it June 1913.
// Keep the little porch on the lane side of OS enclosure 84.
function wesleyan(){
  const f=run(-19583.95,-4485.22,-19577.85,-4495.47)
  const d=6.592,h=5.33,r=4.035,w=f.w,base=-1.18
  const model=building(f,{id:'minster-lovell/new/wesleyan',period:1905,width:w,depth:d,wall:ash,
    base,eaves:h,source:'OS SP3110 plot 84, OHCT 523563389, West Oxfordshire Methodist Circuit',
    inferred:'Lateral porch, lights behind the 1913 room, boundary and cill levels'})
  f.box(0,(h+base)/2,-d/2,w-.32,h-base,d-.32,ash)
  f.block(0,-d/2,w,d)
  pitch(f,0,h,-d/2,w,d,r,slate,ash,[])
  const front=model.elevation('front',f,{skin:true})
  const lane=model.elevation('lane',face(f,0,-d,pi),{skin:true})
  for(const k of sides){
    const g=face(f,k*w/2,-d/2,k*pi/2)
    gableFace(g,{width:d,base,eaves:h,rise:r,wall:ash})
    const end=model.elevation(k>0?'north':'south',g,{width:d,top:h+r})
    if(k>0){
      light(end,'triplet',0,true)
      end.box(0,h+r+.325,.045,.103,.621,.144,dress)
      end.box(0,h+r+.416,.045,.373,.106,.159,dress)
      end.box(0,h+r+.062,.045,.34,.134,.274,dress)
    }else end.box(0,h+r+.065,0,.369,.226,.35,dress)
    for(const j of sides){
      end.beam(0,h+r+.055,.025,j*(d/2+.066),h,.025,.211,dress)
      end.box(j*(d/2+.017),h,.024,.242,.144,.286,dress)
    }
    front.cyl(k*(w/2-.24),h/2-.245,.11,.054,.054,h+.438,iron,8)
  }
  for(const [i,x] of [-3.627,0,3.627].entries()){
    light(front,'east-'+i,x)
    if(i!==2)light(lane,'west-'+i,-x)
  }
  const entry=face(lane,-3.708,1.497)
  const door=model.elevation('porch',entry,{width:2.002,top:2.956,skin:true})
  door.box(0,.888,-.829,door.w,4.136,1.338,ash)
  door.block(0,-.7485,door.w,1.497)
  pitch(face(door,0,-.7485,pi/2),0,2.956,0,1.497,door.w,.921,slate,ash,[-1])
  const level=gradedSill(door,0,1.477,.117)
  historicDoor(door,{id:'door',width:1.269,sill:level,height:2.5,rise:.732,paired:true,
    hardware:'strap',trim:dress.tint,paint:'#564536'})
  door.box(0,level-.184,.215,1.659,.339,.612,dress)
  path([door.survey(0,.193),door.survey(0,3.244),[-19580.8,-4511.7]],1.474)
  fieldWall([[-19592.3,-4484.1],[-19574.86,-4480.92],[-19576.24,-4513]],.776)
}

function range(name,from,to,depth,eaves,rise,cover=slab,source='OS 25 inch SP3010 B.H., Smy.'){
  return streetRange({id:'minster-lovell/new/'+name,from,to,depth,eaves,
    period:1905,wall:ash,roof:{rise,cover},gableEnds:sides,source,
    inferred:'Building use beyond OS labels, envelope heights and fenestration'})
}

// Lower Crescent, SP3111. Opposing pairs at the head of the lane.
// The Laurels (NHLE 1200461) has a verandah opposite 77a. At the
// fork the open porch of 1053469 looks SE towards the other path.
// The yard of 70 extends much farther back than the original plan.
function lowerCrescent(){
  const plots=[
    [-19895.55,-4631.62,-1.798,0,[-19871,-4622],[-19877.3,-4635.9]],
    [-19821.52,-4655.64,1.275,1,[-19882,-4650],[-19854,-4642.7]],
    [-19900.88,-4692.18,-1.055,1,[-19891,-4686],[-19890.33,-4694.74]],
    [-19845.39,-4708.62,.824,3,[-19891,-4686],[-19866.81,-4690.45]]
  ]
  for(const [j,[a,b,angle,type,start,bend]] of plots.entries()){
    const f=chartist(a,b,angle,type,j+76,'turnpike-'+(j+9))
    path([start,bend,f.point(0,j===0?2.19:1.31)],1.84)
    const length=[12.56,22.43,7.93,18.54][j]
    parcel([f.point(-6.4,1.14),f.point(-6.4,length),f.point(6.4,length),f.point(6.4,1.14)],
      {colour:'#83914c',height:.084})
    if(j===0||j===3)for(const k of sides){
      const a=f.point(k*2.2,3.49),b=f.point(k*2.2,length)
      path([a,b],1.441,{colour:'#8a714f',height:.094,priority:4})
      hedge([f.point(k*5.56,2.53),f.point(k*5.56,length)],.711)
    }
  }
  const source='OS 25-inch SP3111 plots 66, 70 and 77e. Roofs and yard uses estimated'
  const byre=range('lower-byre',[-19912.42,-4645.06],[-19906.01,-4647.14],7.15,2.59,2.32,slab,source)
  service(byre.front,'cart',1.16,2.512,2.21)
  service(byre.front,'stall',-1.72,1.071,2.016)
  byre.ends[-1].opening({id:'loft',x:-.56,y:3.071,width:.869,height:1.01,kind:'fixed',lights:2,rows:2,trim})
  const row=range('lower-stalls',[-19920.62,-4711.63],[-19905.99,-4703.32],4.46,2.387,1.66,slab,source)
  for(const [x,w] of [[-5.981,1.248],[-2.414,1.17],[.912,1.081],[4.732,2.46]])
    service(row.front,'stall-'+x,x,w,1.977)
  for(const x of [-4.012,2.446])
    row.front.opening({id:'air-'+x,x,y:1.58,width:.711,height:.536,lights:2,rows:1,kind:'fixed',trim})
  const pen=range('lower-pen',[-19918.38,-4699.69],[-19921.76,-4693.6],3.66,2.154,1.232,slate,source)
  service(pen.front,'gate',.128,1.498,1.746)
  const orchardStore=range('lower-orchard',[-19864.62,-4588.52],[-19864.5,-4582.89],3.48,2.32,1.39,slate,source)
  service(orchardStore.front,'fruit',-.61,1.62,1.945)
  fieldWall([[-19923.09,-4701.19],[-19920.62,-4711.63]])
  fieldWall([[-19907.97,-4622.63],[-19912.55,-4640.35],[-19898.81,-4643.5]])
  hedge([[-19890.81,-4671.94],[-19886.01,-4650.8],[-19882.61,-4641.29]],.96)
  hedge([[-19876.53,-4628.17],[-19873.53,-4620.45],[-19863.21,-4589.43],
    [-19868.6,-4588.45],[-19868.94,-4568.3]],1.19)
}

function service(p,id,x,width,head){
  const sill=gradedSill(p,x,width)
  p.door({id,x,width,sill,height:head-sill,kind:'boarded',paired:width>1.43,paint:oak,trim:'#78644f'})
  p.box(x,head+.099,.021,width+.249,.193,.16,oak)
}

// Two different plans at the west approach. The B.H. has its own
// curved drive and detached service court. No evidence for lettering.
function beerhouse(){
  const {front,rear,ends}=range('beerhouse',[-20018.48,-4455.44],[-20008.71,-4459.95],7.71,4.99,2.86)
  const sill=gradedSill(front,.57,1.402,.093)
  front.door({id:'door',x:.57,width:1.122,height:2.149,sill,paint:'#4d5446',trim:trim.tint})
  front.box(.57,sill-.19,.254,1.417,.352,.674,dress)
  front.box(.57,2.494,.281,1.757,.126,.865,slab,0,0,.11)
  for(const k of sides){
    front.beam(.57+k*.643,2.076,.053,.57+k*.643,2.429,.591,.092,oak)
    stack(front,k*4.67,7.801,-3.855,2,dress)
    ends[k].opening({id:'attic',kind:'casement',x:0,y:5.886,width:.761,height:.986,lights:2,rows:2,trim})
    front.opening({id:'bar-'+k,x:k<0?-2.53:2.953,y:1.535,width:k<0?1.859:1.395,
      height:1.456,kind:'casement',lights:k<0?3:2,rows:3,trim})
    rear.opening({id:'cell-'+k,x:k*2.789,y:1.61,width:.964,height:.952,kind:'casement',lights:2,rows:2,trim})
  }
  for(const [i,x] of [-2.893,.496,3.168].entries()){
    front.opening({id:'room-'+i,x,y:3.978,kind:'sash',width:1.086,height:1.374,lights:3,rows:4,trim})
    rear.opening({id:'rear-'+i,x:-x,y:3.993,kind:'casement',width:.955,height:.956,lights:2,rows:2,trim})
  }
  service(rear,'back',.516,.921,2.077)
  const court=range('beerhouse-stable',[-20025.35,-4464.69],[-20010.94,-4471.68],4.25,2.684,1.953,slate)
  for(const x of [-5.46,-2.938,.057])service(court.front,'stall-'+x,x,1.168,2.099)
  service(court.front,'dray',4.688,2.875,2.367)
  path([front.survey(.57,.59),[-20012.76,-4453.8],[-20017.8,-4451.2],[-20023,-4441.9],[-20029,-4424.8]],2.812)
  path([[-20020.58,-4446.5],[-20021.67,-4457.8],[-20023.02,-4465]],1.925)
  fieldWall([[-20026,-4437],[-20018.6,-4455.86]],.89)
  fieldWall([[-20007.6,-4461.6],[-19994,-4458.89],[-19982,-4457.62]],.89)
}

// The little detached smithy on the turnout, not the cottage beyond
// it. Keep an open earth floor, projecting hood, hearth and anvil.
// Scale to the isolated square on the survey, carpentry inferred.
function forge(){
  const f=run(-19937.96,-4474.38,-19932.89,-4476.54),w=f.w,d=5.37,h=2.79
  const model=building(f,{id:'minster-lovell/new/forge',period:1905,width:w,depth:d,eaves:h,wall:ash,
    source:'OS 25 inch SP3010, Smy.',inferred:'Position within smithy plot, hearth, ironwork and timber doors'})
  f.footprint(0,-d/2,w,d)
  const front=model.elevation('front',f)
  front.part('cart',{kind:'passage',x:0,y:1.195,width:2.74,height:2.39})
  for(const k of sides){
    f.box(k*(w/2-.174),.888,-d/2,.348,3.804,d,ash)
    f.obstacle(k*(w/2-.174),-d/2,.348,d)
    const x=k*(w+2.74)/4
    f.box(x,.888,-.201,(w-2.74)/2,3.804,.402,ash)
    f.obstacle(x,-.201,(w-2.74)/2,.402)
    f.box(k*2.025,1.162,.077,1.294,2.344,.108,oak)
    for(const y of [.313,2.079])f.box(k*2.025,y,.139,1.247,.076,.031,iron)
    f.beam(k*1.478,.349,.139,k*2.559,2.007,.139,.089,'#81634a')
  }
  f.box(0,2.523,-.201,2.74,.534,.402,ash)
  f.box(0,2.344,-.153,3.181,.234,.553,oak)
  const back=model.elevation('rear',face(f,0,-d,pi),{skin:true,base:-1.034})
  back.opening({id:'work-light',kind:'fixed',x:-1.248,y:1.663,width:1.151,height:.915,
    lights:4,rows:3,trim:material('iron',iron)},item=>{
    workroomLight(back,item)
    for(let j=-1;j<=1;j++)back.box(item.x+j*item.width/4,item.y,-.153,.033,item.height,.037,iron)
  })
  back.obstacle(0,-.123,w,.246)
  pitch(f,0,h,-d/2,w,d,1.987,slab,ash)
  for(const z of [-1.217,-3.776])f.box(0,2.69,z,w,.193,.17,oak)
  const brick=material('brick','#885b49')
  f.box(-1.237,.227,-4.347,1.785,1.22,1.58,brick)
  f.box(-1.237,.845,-4.347,1.903,.111,1.679,iron)
  f.obstacle(-1.237,-4.347,1.89,1.68)
  f.box(-1.237,2.023,-4.371,1.964,.167,1.63,iron)
  f.cyl(-1.237,2.416,-4.371,.482,1.053,.792,iron,4,0,0,pi/4)
  f.box(-1.237,3.76,-4.371,.71,2.486,.721,brick)
  f.box(-1.237,4.997,-4.371,.849,.19,.857,brick)
  f.flue(-1.237,5.09,-4.371)
  f.cyl(-.933,.185,-2.007,.298,.345,.704,oak,10)
  f.box(-.933,.61,-2.007,.429,.146,.287,iron)
  f.box(-.933,.777,-2.007,.598,.205,.227,iron)
  f.cyl(-.5,.79,-2.007,.109,.023,.333,iron,8,pi/2)
  f.obstacle(-.873,-2.007,.731,.603)
  parcel([f.point(-2.19,-4.997),f.point(2.19,-4.997),f.point(2.19,4.328),f.point(-2.19,4.328)],gravel)
  path([f.point(0,1.46),[-19933.14,-4470.96]],2.881)
}

// Next to BM 390.8, the narrow house on the western boundary of
// the smithy plot lacks both the Chartist projection and full court.
function westCottage(){
  const {front,rear,ends}=range('boundary-cottage',[-19975.43,-4472.35],[-19967.84,-4475.82],7.058,4.143,2.629)
  service(front,'door',-1.959,.964,1.992)
  for(const [id,x,y,lights] of [['hearth',1.32,1.32,3],['rear',-1.789,3.268,2],['chamber',1.541,3.268,2]])
    front.opening({id,x,y,kind:'casement',width:lights*.473,height:.958,lights,rows:3,trim})
  stack(front,-3.145,6.686,-3.527,2,dress)
  ends[1].opening({id:'gable',kind:'casement',x:-1.091,y:3.15,width:.997,height:.994,lights:2,rows:2,trim})
  service(rear,'door',1.646,.897,1.913)
  const shed=range('west-store',[-19979.98,-4480.36],[-19977.63,-4480.48],7.473,2.022,1.036,slate)
  service(shed.ends[1],'hay',-1.74,1.37,1.83)
  path([front.survey(-1.959,.205),[-19967.48,-4457.1]],1.418)
}

// The Old Turnpike. The National Land Company's school was south
// of it but the 1851 holdings continued north into parcels 66–78.
// Adams (1991), fig.2, compared with the OS 25-inch yard outlines.
// The smithy and B.H. occupy separate plots to the west.
export function newMinster(g){
  wesleyan()
  beerhouse()
  forge()
  westCottage()
  lowerCrescent()
  // Cottages fronting the turnpike and backing onto the side track.
  const plots=[
    [-19951,-4484.8,-.403,2],
    [-19911,-4527.82,-.382,-1],[-19886,-4515.8,-.359,2],[-19864,-4519.4,-.349,-2],
    [-19818.6,-4536.9,-.336,1],[-19768,-4550.2,-.315,1],[-19699,-4559.3,-.102,2],
  ]
  for(const [index,[x,z,angle,type]] of plots.entries()){
    const f=chartist(x,z,angle,type,index+69,'turnpike-'+(index+2))
    const d=[19,49,30,29,25,22,18][index]
    path([f.point(0,.89),f.point(0,d)],1.41)
    for(const k of sides)hedge([f.point(k*2,6),f.point(k*6.26,6)],.73)
  }
  for(const line of [
    [[-20029,-4439],[-20034,-4522],[-20038,-4680]],
    [[-19934,-4485],[-19946,-4516],[-19964,-4553]],
    [[-19922,-4540],[-19922,-4579],[-19928,-4631]],
    [[-19857,-4508],[-19859,-4554],[-19860,-4581]],
    [[-19799,-4532],[-19813,-4572],[-19819,-4590]],
    [[-19637,-4551],[-19670,-4597],[-19718,-4650]],
    [[-19501,-4524],[-19544,-4532],[-19587,-4541]],
    [[-19324,-4486],[-19302,-4492],[-19282,-4508],[-19266,-4554]]
  ])hedge(line,1.392)
  orchard(g,[[-19900,-4612],[-19867,-4621],[-19872,-4553],[-19899,-4545]],[
    [-19894,-4606],[-19883,-4611],[-19873,-4616],[-19889,-4595],[-19876,-4601],
    [-19896,-4584],[-19884,-4583],[-19893,-4571],[-19875,-4574],[-19889,-4558],[-19876,-4563]])
}
