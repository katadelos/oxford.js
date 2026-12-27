import {Color} from 'three'
import {run,face,gradedSill,groundLevel,pi,sides} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {gableFace} from '../../architecture/gable.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {mouldings} from '../../architecture/nearby.js'
import {gutter} from '../../architecture/roofs/rainwater.js'
import {path,parcel,oval,clay,gravel} from '../../landscape/cover.js'
import {shrub,broadleaf,standard} from '../../landscape/trees.js'
import {wall,gate} from './newbridgeBanks.js'

// 1900. OS 25-inch SP4001, south-bank farm, parcels 1, 2, 5 and 12.
// The lane divides the house L from a very thin three-sided block.
// The latter faces the yard here; uses, bays, walls vs rails, garden
// planting and heights are choices. Avoid assigning a farmer or stock.
const source='OS 25-inch SP4001, south bank of New Bridge'
const stone=material('rubble','#baa886'),brick=material('brick','#94593f'),cream=material('paint','#ded1b5')
const flags='#817766',tile='#854c3a',oak='#63492e',iron='#3e382f',paint='#535039'
const trample={colour:'#98815d',height:.016,priority:19}
const kitchen={colour:'#76553b',height:.018,priority:17}
const inferred='Building uses, heights, roof covering, doors, fenestration and fittings.'
function window(f,id,x,y,w,h,n=2){
  f.opening({id,kind:'casement',x,y,width:w,height:h,lights:n,rows:3,trim:cream})
  f.box(x,y+h/2+.082,.026,w+.314,.16,.136,oak)
}
function door(f,id,x,w=.997,h=1.986){
  const sill=gradedSill(f,x,w)
  f.door({id,x,width:w,height:h,sill,kind:'boarded',paired:w>1.51,paint,trim:cream})
  f.box(x,sill-.167,.147,w+.312,.318,.342,stone)
  f.box(x,sill+h+.091,.021,w+.34,.182,.162,oak)
  for(const y of [sill+.171,sill+h-.212])for(const k of w>1.51?sides:[-1])
    f.box(x+k*w*.313,y,.013,w*.341,.061,.043,iron)
}
function house(){
  const f=run(-10880.91,5308.94,-10881.32,5293.68),d=6.37,eaves=4.85,rise=3.025
  const main=streetRange({id:'newbridge/farm-house',period:1900,source,inferred,
    depth:d,eaves,wall:stone,roof:{rise,cover:flags},gableEnds:sides},f,
    (g,{width})=>roofPlanes(g,{wings:[
      {width:width+.25,depth:d+.282,z:-d/2,y:eaves-.069,rise:rise+.21},
      {x:5.473,width:10.7,depth:4.35,z:-10.11,y:3.197,rise:1.946,yaw:pi/2}
    ],thickness:.134,colour:flags}))
  const {front,rear,ends}=main
  for(const [i,x] of [-5.55,-2.695,.424,3.286,5.762].entries()){
    if(i===2)door(front,'door',x,1.126,2.124)
    else window(front,'ground-'+i,x,1.368,1.479,1.264,3)
    window(front,'upper-'+i,x,3.69,i===2?.867:1.223,1.233)
  }
  for(const x of [-5.58,-2.82,.763])for(const y of [1.372,3.656])window(rear,'garden-'+x+'-'+y,-x,y,1.244,1.183)
  for(const k of sides){
    window(ends[k],'loft',0,5.864,.84,.994)
    if(k<0)window(ends[k],'return',1.416,1.357,1.086,1.185)
    const x=k*5.057
    f.box(x,7.256,-3.185,1.101,3.549,.612,brick)
    for(const y of [8.813,9.024])f.box(x,y,-3.185,1.203,.116,.753,brick)
    for(const j of [-1,0,1])f.cyl(x+j*.324,9.341,-3.185,.112,.133,.55,'#a66d49',9)
    f.flue(x,9.628,-3.185)
  }
  gutter(f,{path:[[-f.w/2,eaves-.123,.072],[f.w/2,eaves-.187,.072]]})
  const back=face(f,5.473,-d-4.49,pi)
  // The service range dies into the long slope. Carry the same
  // return around the narrow rear door, leaving the lane face plain.
  const side=face(f,3.433,-d-4.49,-pi/2)
  const model=building(side,{id:'newbridge/farm-back',period:1900,source,inferred,
    width:8.98,depth:4.08,eaves:3.24,base:-1.21,wall:stone,roof:{rise:1.82,cover:flags}})
  side.block(0,-2.04,8.98,4.08)
  const kitchen=model.elevation('garden',side,{skin:true})
  model.elevation('lane',face(side,0,-4.08,pi),{skin:true})
  door(kitchen,'kitchen',-2.538)
  window(kitchen,'wash',1.07,1.424,1.255,1.18)
  const end=face(back,0,4.49)
  gableFace(end,{width:4.08,base:-1.21,eaves:3.24,rise:1.82,wall:stone})
  const loft=model.elevation('west',end,{width:4.08,top:5.06})
  window(loft,'vent',0,3.686,.767,.69)
}

// Suggested uses of the outer bays. Set the light cart down on its
// shafts, one wheel inside each upright. Leave the two middle bays open.
function shelter(g){
  const f=face(g,18.69,-1.814,-.074),hub=groundLevel(f,0,0)+.643
  const timber='#8b6d47',rim='#523d2a'
  f.box(0,hub,0,2.034,.173,.192,oak)
  for(const k of sides){
    const x=k*.92
    f.cyl(x,hub,0,.145,.166,.354,oak,12,pi/2)
    f.cyl(k*1.108,hub,0,.077,.077,.066,iron,10,pi/2)
    const point=(t,r)=>[x,hub+r*Math.sin(t),r*Math.cos(t)]
    for(let j=0;j<16;j++){
      const a=pi*j/8,b=a+pi/8
      f.beam(...point(a,.593),...point(b,.593),.084,rim)
      f.beam(...point(a,.632),...point(b,.632),.04,iron)
      if(j%2===0)f.beam(...point(a,.125),...point(a,.59),.063,timber)
    }
    f.beam(k*.53,hub+.146,1.115,k*.395,groundLevel(f,k*.395,3.42)+.045,3.42,.107,oak)
    for(const z of [-1.17,0,1.07])f.box(k*.733,hub+.487,z,.094,.794,.086,oak)
  }
  f.box(0,hub+.173,-.042,1.442,.148,2.383,timber)
  for(let j=0;j<3;j++){
    const h=hub+.342+.19*j
    for(const k of sides){
      f.box(k*.668,h,-.046,.062,.183,2.4,j===1?timber:oak)
      f.box(0,h,k*1.104-.044,1.285,.183,.063,timber)
    }
  }
  f.obstacle(0,-.042,2.185,2.409)
  f.obstacle(0,2.26,1.1,2.284)
  const rack=face(g,8.26,-3.708),base=groundLevel(rack,0,0)
  for(let j=0;j<4;j++){
    const z=j*.233
    for(const k of sides)rack.beam(k*1.238,base,z+.298,k*1.238,base+1.37,z,.087,oak)
    for(let i=0;i<5;i++)rack.box(0,base+.166+i*.268,z+.309-i*.058,2.622,.113,.067,timber,0,0,-.21)
    rack.beam(-1.198,base+.143,z+.221,1.198,base+1.228,z-.013,.086,oak)
  }
  rack.obstacle(0,.489,2.63,1.127)
  parcel([[6.4,-3.96],[20.54,-3.96],[20.54,1.04],[6.4,1.04]].map(([x,z])=>g.survey(x,z)),trample)
  for(const k of sides)path([f.survey(k*.92,0),f.survey(k*.92,5.2),g.survey(16.01+k*.92,9.18)],.307,
    {colour:'#826944',height:0,priority:21})
}

// The cross-range stops short of closing either long side of the
// fold. Set the ties on the posts, with the braces wholly behind
// the lintel line. Run the three roof planes through one intersection.
function fold(){
  const f=run(-10907.54,5267.78,-10874.65,5267.19),w=f.w,d=4.042,h=3.155,r=2.162
  const g=face(f,-w/2,0)
  const model=building(f,{id:'newbridge/fold',period:1900,width:w,depth:d,wall:stone,
    base:-1.294,eaves:h,source,inferred,roof:{rise:r,cover:flags}})
  f.footprint(0,-d/2,w,d)
  model.elevation('north',face(f,0,-d,pi),{skin:true})
  f.obstacle(0,.132-d,w,.264)
  const front=model.elevation('yard',f)
  for(const [x,X] of [[0,6.51],[20.44,w-3.866]]){
    g.box((x+X)/2,.967,-.162,X-x,4.37,.324,stone)
    g.obstacle((x+X)/2,-.162,X-x,.324)
  }
  g.box(13.465,h-.174,-.192,14.3,.304,.328,oak)
  for(let j=0;j<=4;j++){
    const x=6.51+3.4825*j
    g.box(x,.096,-.192,.419,1.012,.462,stone)
    g.box(x,1.714,-.192,.233,2.433,.219,oak)
    g.obstacle(x,-.192,.417,.416)
    for(const k of sides){
      if(j===0&&k<0||j===4&&k>0)continue
      g.beam(x,2.075,-.192,x+k*.827,h-.284,-.192,.138,oak)
    }
    g.box(x,h-.164,-d/2,.189,.206,d,oak)
    for(const k of sides)g.beam(x,h-.055,-d/2+k*d/2,x,h+r-.17,-d/2,.134,oak)
    if(j<4)front.part('bay-'+j,{kind:'passage',x:x+1.74125-w/2,y:1.416,width:3.067,height:2.832})
  }
  const wings=[{width:w+.299,z:-d/2,depth:d+.376,y:h-.049,rise:r+.195}]
  for(const k of sides){
    const length=k<0?6.664:18.971,depth=k<0?6.51:3.866
    const side=face(f,k*(w/2-depth),length/2,-k*pi/2)
    const host=building(side,{id:k<0?'newbridge/fold-west':'newbridge/fold-east',
      width:length,depth,eaves:h,wall:stone,base:-1.44,period:1900,source,inferred,roof:{rise:r,cover:flags}})
    const inner=host.elevation('yard',side,{skin:true})
    const outer=face(side,0,-depth,pi)
    host.elevation('field',outer,{skin:true})
    side.block(0,-depth/2,length,depth)
    const end=face(f,k*(w-depth)/2,length)
    gableFace(end,{width:depth,base:-1.44,eaves:h,rise:r,wall:stone})
    const south=host.elevation('end',end,{width:depth,top:h+r})
    window(south,'loft',0,3.702,.709,.723)
    const flank=face(f,k*w/2,-d/2,k*pi/2)
    gableFace(flank,{width:d,base:-1.26,eaves:h,rise:r,wall:stone})
    flank.obstacle(0,-.092,d,.181)
    wings.push({width:length+d/2+.159,depth:depth+.297,x:k*(w-depth)/2,z:(length-d/2+.159)/2,
      y:h+.009,rise:r+.142,yaw:pi/2,hip:[0,depth/2]})
    if(k<0){
      door(inner,'west',.39,2.316,2.384)
      window(inner,'vent',-2.311,1.982,.652,.615)
    }else{
      for(const [i,x] of [-6.964,-2.92,2.61,7.18].entries())door(inner,'stall-'+i,x,1.509,2.074)
      for(const x of [-4.91,.01,4.907])window(inner,'vent-'+x,x,1.922,.736,.63)
    }
  }
  roofPlanes(f,{wings,colour:flags,thickness:.153})
  shelter(g)
  // Shallow trough against the blank stone. No obstacle across the bays.
  const trough=face(g,24.08,.622)
  trough.box(0,.214,0,3.261,.486,.68,stone)
  for(const k of sides){
    trough.box(0,.541,k*.299,3.377,.193,.134,stone)
    trough.box(k*1.609,.541,0,.165,.193,.53,stone)
  }
  trough.box(0,.469,0,3.067,.025,.474,'#494c38')
  trough.obstacle(0,0,3.364,.751)
  const draw=mouldings(trough),stave=new Color('#9d7a44')
  for(let i=0;i<15;i++){
    const x=(i-7)*.194
    draw(stave,[x-.034,.694,-.354],[x+.034,.694,-.354],[x+.034,1.631,-.557],[x-.034,1.631,-.557])
  }
  trough.box(0,1.61,-.551,3.176,.122,.109,oak)
  trough.box(0,.706,-.348,3.176,.087,.1,oak)
}

function outhouse(id,points,depth,eaves,rise){
  const f=run(...points)
  const {front,ends}=streetRange({id,depth,eaves,wall:stone,period:1900,source,inferred,
    gableEnds:sides,roof:{rise,cover:tile}},f)
  door(front,'entry',-f.w*.174,1.084,1.922)
  if(f.w>4)window(front,'yard',f.w*.261,1.436,.911,.787)
  ends[1].box(0,eaves+.168,.032,.373,.21,.086,iron)
}

// On the inset's south edge the little field building is divided in
// two. The broken west line is confined to the northern half. Interpret
// it as an open shelter against a closed store on the hedgerow.
function fieldHouse(scene){
  const f=run(-10279.67,5569.33,-10282.67,5585.33)
  const d=4.927,h=2.644,r=1.826,split=.764
  const model=building(f,{id:'newbridge/field-house',period:1900,width:f.w,depth:d,
    wall:stone,base:-1.134,eaves:h,roof:{rise:r,cover:tile},source,inferred})
  model.elevation('east',face(f,0,-d,pi),{skin:true})
  f.obstacle(0,.117-d,f.w,.234)
  f.footprint(0,-d/2,f.w,d)
  for(const k of sides){
    const end=face(f,k*f.w/2,-d/2,k*pi/2)
    gableFace(end,{width:d,base:-1.134,eaves:h,rise:r,wall:stone})
    const g=model.elevation(k<0?'north':'south',end,{width:d,top:h+r})
    if(k<0)window(g,'light',.854,1.841,.742,.612)
    end.obstacle(0,-.12,d,.24)
  }
  f.box(split,(h-1.134)/2,-d/2,.247,h+1.134,d,stone)
  f.obstacle(split,-d/2,.247,d)
  const w=f.w/2-split,west=face(f,split+w/2,0)
  const front=model.elevation('store',west,{width:w,skin:true})
  door(front,'store',-.836,2.132,2.174)
  window(front,'vent',2.31,1.802,.614,.58)
  west.obstacle(0,-.118,w,.236)
  const open=face(f,split-(f.w-w)/2,0)
  open.box(0,h-.128,-.147,f.w-w,.287,.254,oak)
  for(const k of [-1,0,1]){
    const x=k*((f.w-w)/2-.159)
    open.box(x,h/2-.144,-.147,.21,h,.214,oak)
    open.obstacle(x,-.147,.211,.216)
    open.box(x,h-.149,-d/2,.164,.184,d,oak)
    for(const side of sides)if(k*side<=0)
      open.beam(x,1.717,-.147,x+side*.714,h-.226,-.147,.126,oak)
  }
  roofPlanes(f,{wings:[{width:f.w+.285,depth:d+.33,z:-d/2,y:h-.053,rise:r+.125}],
    thickness:.144,colour:tile})
  path([open.survey(0,1.32),west.survey(0,1.32)],3.04,trample)
  // Keep the trough on the closed side of the entrance. The Vale
  // boundary trace continues in front of the open bays, so register
  // this end of the fold with the field planting pass too.
  const trough=run(-10284.31,5580.17,-10285.05,5583.12)
  const y=groundLevel(trough,0,0)
  trough.box(0,y+.162,0,trough.w,.529,.774,stone)
  for(const k of sides){
    trough.box(0,y+.506,k*.317,trough.w,.168,.144,stone)
    trough.box(k*(trough.w/2-.071),y+.506,0,.142,.168,.49,stone)
  }
  trough.box(0,y+.447,0,trough.w-.29,.036,.482,'#535345')
  scene.obstacle(...trough.survey(0,0),trough.w,.774,trough.yaw)
}

export function farm(scene){
  fold()
  house()
  fieldHouse(scene)
  outhouse('newbridge/farm-store',[-10903.46,5302.36,-10903.49,5297.14],6.358,2.48,1.741)
  outhouse('newbridge/paddock',[-10765.78,5300.46,-10760.96,5301.22],3.58,2.391,1.123)
  wall([[-10907.54,5274.44],[-10907.09,5282.33],[-10905.14,5293.67],[-10897.63,5293.67]],1.147)
  wall([[-10897.63,5293.67],[-10897.63,5300.16],[-10896.11,5300.16]],.948)
  wall([[-10896.11,5300.16],[-10890.1,5300.16],[-10890.1,5311.68],[-10892.63,5311.68],
    [-10892.63,5332.19],[-10872.68,5332.19],[-10872.99,5301.49],[-10875.63,5294.14]],.846)
  wall([[-10907.09,5282.33],[-10932.99,5282.58],[-10932.99,5303.45]],.941)
  gate([-10873.65,5287.45],[-10873.96,5291.98],true)
  wall([[-10881.32,5293.68],[-10879.36,5293.84]],.846)
  gate([-10876.71,5294.05],[-10879.36,5293.84])
  wall([[-10876.71,5294.05],[-10875.63,5294.14]],.846)
  parcel([[-10907,5273],[-10901,5268],[-10879,5267],[-10874,5288],
    [-10877,5293],[-10904,5293]],trample)
  path([[-10867,5289.7],[-10885,5289.6],[-10894,5284],[-10895,5271]],3.641,gravel)
  path([[-10894,5284],[-10882,5276]],2.917,clay)
  path([[-10871,5290],[-10867,5297],[-10865,5308],[-10865,5330],
    [-10869,5338],[-10878,5340],[-10938,5340]],3.17,trample)
  path([[-10886,5289.6],[-10878,5292.48],[-10877.51,5298.46],[-10880.75,5301.05]],1.569,gravel)
  oval(-10896,5281,4.5,2.97,-.35,{colour:'#856c51',height:0,priority:21})
  for(const [a,b,h] of [[-10926,5276,9.1],[-10922,5296,8.61],[-10923,5316,11.53],[-10897,5329,8.261]])
    broadleaf(scene,a,b,h,true)
  for(const [a,b,h] of [[-10888,5318,4.6],[-10882,5318,4.3],[-10876,5318,4.02],
    [-10888,5327,4.1],[-10882,5327,4.5],[-10876,5327,4.18]])standard(scene,a,b,h,'orchard',{spread:.8})
  for(let i=0;i<4;i++)path([[-10902+i*1.66,5306],[-10901.64+i*1.66,5321]],1.16,kitchen)
  for(const p of [[-10906,5305,1.61],[-10909,5307,1.47],[-10896,5311,1.12]])shrub(scene,...p)
}

// Small detached service sheds on the inn plots. The two east of
// May Bush stand on their own wedge of bank, clear of the landing.
export function innSheds(scene){
  outhouse('newbridge/rose-wash',[-10611.76,5075.42,-10607.41,5074.59],3.57,2.451,1.273)
  outhouse('newbridge/rose-store',[-10624.18,5056.66,-10620.99,5056.37],3.28,2.349,1.237)
  // Low pile beside the wash-house in POX0063971. The dark ends
  // suggest billets. Its contents and the shed depth remain uncertain.
  const stack=run(-10612.67,5078.15,-10608.95,5078.88)
  for(let j=0;j<4;j++)for(let i=0;i<10-j;i++){
    const x=(i-(9-j)/2)*.331,z=.094*Math.sin(i*4+j)
    stack.cyl(x,groundLevel(stack,x,z)+.148+.254*j,z,.17,.146,1.236,
      i%3===1?'#756346':'#58442f',7,0,pi/2)
  }
  stack.obstacle(0,0,3.46,1.41)
  shrub(scene,-10623.92,5080.96,1.573)
  outhouse('newbridge/may-store',[-10634.83,5126.67,-10635.19,5132.84],3.9,2.926,1.693)
  outhouse('newbridge/may-shed',[-10630.52,5132.77,-10627.36,5132.98],4.337,2.223,1.126)
  path([[-10638,5134.12],[-10632,5135.16],[-10628.32,5133.02]],1.837,gravel)
}
