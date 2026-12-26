import {Color} from 'three'
import {run,face,pitch,pi,sides,slate,groundLevel,gradedSill,wall} from '../../architecture/range.js'
import {gableFace} from '../../architecture/gable.js'
import {facingDepth} from '../../core/facade.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {gothicOrder} from '../../architecture/gothic/orders.js'
import {openingContour,wallOpening} from '../../architecture/masonry/deepOpening.js'
import {portals} from '../../architecture/portal.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {yardGate} from '../../architecture/yardGate.js'
import {tree} from '../../landscape/trees.js'
import {path,parcel,lawn} from '../../landscape/cover.js'

const rubble='#bdac8e',ash='#cdb997',trim='#dfcdab',iron='#343535',oak='#503326'
// Local stone slates per WODC Witney & Cogges CAA §8.3.2.
const stoneSlates='#847866'
const stone=material('rubble',rubble),dress=new Color(ash)
const site={period:1905,wall:stone,source:'OS SP3610 plot 92. Taunt 1883, POX0118765 (S), POX0118766 (SE)',
  inferred:'West and north lights, porch depth, bell mechanism, glazing and grave positions'}

// Ferrey, 1849. Taunt from the corner of the green resolves five
// separate pointed heads at the east end. Their sills continue the
// chancel string. The last nave bay is a wider, divided light.
function lancet(order,f,id,x,sill,width,height,rise,design={}){
  order.window(f,{id,x,sill,width,height,rise,design,stone:ash,trim,
    pitch:.214,jamb:.087,mullion:.12,glass:'#445052'})
  order.label(f,{x,spring:sill+height-rise,width:width+.117,rise:rise+.067,drop:.078,stops:false})
}

function cross(f,y){
  f.box(0,y+.337,0,.106,.86,.133,trim)
  f.box(0,y+.527,0,.534,.115,.136,trim)
  f.cyl(0,y+.053,0,.111,.233,.196,ash,8)
}

// Open to the sky through each face. The small spire stands over
// the ridge, slightly in from the west coped verge (POX0118765).
function bellcote(nave){
  const base=12.23,top=14.18
  const bell=face(nave,-nave.w/2+.71,-4.565)
  bell.box(0,11.91,0,1.43,1.09,1.42,stone)
  bell.box(0,base,0,1.56,.183,1.56,trim)
  for(let j=0;j<4;j++){
    const f=face(face(bell,0,0,j*pi/2),0,.687)
    const cut=openingContour({width:.844,sill:base+.096,head:top-.13,rise:.57,pointed:true})
    wallOpening(f,{width:1.37,base,top,depth:.202,layers:[{depth:0,cut},{depth:.202,cut}],
      front:dress,back:dress,lining:dress})
  }
  bell.box(0,top,0,1.53,.162,1.53,trim)
  bell.cyl(0,15.18,0,.031,1.069,1.96,slate,8,0,0,pi/8)
  bell.box(0,16.35,0,.068,.65,.068,iron)
  bell.box(0,16.5,0,.387,.061,.064,iron)
  bell.box(0,13.52,0,.78,.139,.16,oak)
  bell.cyl(0,13.347,0,.073,.073,.31,iron,8)
  revolve(bell,new Color('#826540'),[[12.677,.352],[12.695,.4],[12.761,.386],
    [12.82,.309],[12.947,.252],[13.149,.224],[13.211,.183],[13.227,.037]],
    {steps:16,creases:[1,2,6],range:760})
  bell.cyl(0,12.91,0,.037,.037,.65,iron,8)
  bell.ball(0,12.64,0,.066,.092,.066,iron)
}

function southPorch(nave,doorX){
  const s=face(nave,doorX,3.07),width=3.9,depth=3.07,eaves=3.53
  const roof={rise:2.19,cover:stoneSlates}
  const model=building(s,{...site,id:'witney/trinity-porch',width,depth,eaves,roof})
  const front=model.elevation('front',s,{base:-.72,top:eaves})
  const cut=openingContour({width:1.97,sill:-.72,head:3.25,rise:1.19,pointed:true})
  const throat=openingContour({width:1.78,sill:-.72,head:3.11,rise:1.09,pointed:true})
  wallOpening(front,{id:'outer-arch',width,base:-.72,top:eaves,depth:.395,
    layers:[{depth:0,cut},{depth:.115,cut:throat},{depth:.395,cut:throat}],front:dress,back:dress})
  for(const k of sides){
    s.box(k*1.714,1.34,-1.728,.474,4.38,2.681,stone)
    s.block(k*1.714,-depth/2,.474,depth)
    s.obstacle(k*1.417,-.19,1.06,.39)
    s.box(k*1.586,.36,-1.81,.62,.2,2.52,ash)
    s.beam(k*2.04,eaves,.055,0,eaves+roof.rise+.089,.055,.167,trim)
  }
  s.box(0,eaves-.048,-depth/2,width,.127,depth,oak)
  pitch(face(s,0,-depth/2,pi/2),0,eaves,0,depth,width,roof.rise,stoneSlates,stone)
  const sill=gradedSill(nave,doorX,1.61)
  nave.door({id:'south-door',x:doorX,width:1.61,height:2.46,paint:oak,sill,kind:'boarded',paired:true})
  path([s.survey(0,1.54),s.survey(0,-2.79)],1.64)
  return s
}

// The lancets pass the eaves. Keep both fascia boards between the
// gables so no boxed cornice crosses the glass at that level.
function churchRange(s,id,depth,eaves,rise,k){
  const base=-1.15,width=s.w,leaf=facingDepth
  const model=building(s,{...site,id:'witney/trinity-'+id,width,depth,eaves,base,
    roof:{rise,cover:stoneSlates}})
  s.block(0,-depth/2,width,depth)
  s.box(-k*leaf/2,(eaves+base)/2,-depth/2,width-leaf,eaves-base,depth-2*leaf,stone)
  const front=model.elevation('front',s,{skin:true})
  const rear=model.elevation('rear',face(s,0,-depth,pi),{skin:true})
  for(const f of [front,rear])f.box(0,eaves-.11,.067,width,.19,.275,ash)
  const plane=face(s,k*width/2,-depth/2,k*pi/2)
  gableFace(plane,{width:depth,base,eaves,rise,wall:stone})
  const end=model.elevation(k<0?'left-gable':'right-gable',plane,{width:depth,top:eaves+rise})
  pitch(s,0,eaves,-depth/2,width,depth,rise,stoneSlates,stone,[-k])
  return {front,rear,end}
}

export function trinity(g){
  const frame=run(-14993.61,-3999.37,-14973.86,-4006.28)
  const order=gothicOrder(frame,{stone:ash,trim,style:'earlyEnglish'})
  const {front:nave,rear,end:west}=churchRange(frame,'nave',9.13,6.92,5.29,-1)
  const choir=face(frame,frame.w/2+5.44,-.985)
  choir.w=10.88
  const chancel=churchRange(choir,'chancel',7.16,6.12,4.59,1),east=chancel.end
  function walls(f){
    const mitres=f===east?[1,1]:f===chancel.front?[0,1]:f===chancel.rear?[1,0]:[0,0]
    f.moulding({y:2.068,mitres,profile:[[0,-.075],[.123,-.075],[.177,-.029],[.177,.031],[0,.075]],colour:trim})
    f.moulding({y:.241,mitres,profile:[[0,-.179],[.141,-.179],[.141,.129],[0,.179]],colour:ash})
  }
  for(const f of [nave,rear]){
    const k=f===nave?1:-1
    for(const x of [-1.47,2.81])lancet(order,f,'single-'+x,x*k,2.143,.973,3.641,.811)
    if(k<0)lancet(order,f,'west',6.01,2.143,.973,3.641,.811)
    // Two lights and the little opening over the fork. The shape of
    // the eye above the heads is unclear beneath the creeper.
    lancet(order,f,'pair',7.41*k,2.143,1.656,4.143,1.11,
      {tiers:[{head:2.95,lights:[{rise:.57},{rise:.57}]},{roundel:{radius:.312,y:3.411}}]})
    order.buttresses(f,{axes:[-10.13,-3.54,.634,4.98,10.147].map(x=>k*x),base:-1.02,
      stages:[{top:2.21,width:.744,depth:.927},{top:4.729,width:.597,depth:.718},
        {top:5.776,width:.542,depth:.453,weather:.31}]})
    walls(f)
  }
  for(const f of [chancel.front,chancel.rear]){
    for(const x of [-2.22,1.64])lancet(order,f,'single-'+x,x,2.143,.868,3.078,.762)
    order.buttresses(f,{axes:[f===chancel.front?5.094:-5.094],base:-1.01,
      stages:[{top:2.21,width:.721,depth:.744},{top:4.721,width:.626,depth:.493,weather:.27}]})
    walls(f)
  }
  for(const i of [-2,-1,0,1,2])lancet(order,east,'east-'+(i+3),i*1.059,2.143,.853,
    [5.84,4.627,3.595][Math.abs(i)],.828)
  walls(east)
  for(const i of [-1,0,1])lancet(order,west,'west-'+(i+2),i*1.638,3.93,1.097,i?3.59:4.84,1.04)
  portals({stone:ash,trim})(west,{id:'west-door',width:1.68,height:3.232,spring:2.23,cut:true})
  for(const [f,h,H] of [[west,6.92,12.21],[east,6.12,10.71]]){
    for(const k of sides)f.beam(k*(f.w/2+.082),h,.043,0,H+.141,.043,.225,trim)
    if(f===east)cross(f,H+.124)
  }
  const high=face(nave,nave.w/2,-4.565,pi/2)
  for(const k of sides)high.beam(k*4.65,6.91,.026,0,12.37,.026,.247,trim)
  cross(high,12.32)
  const porch=southPorch(nave,-6.79)
  bellcote(nave)
  order.finish()
  // OS SP3610 parcel 92, angled corner following Narrow Hill.
  const grounds=[[-15000.7,-4025.7],[-14983.4,-4051.4],[-14959.3,-4036.5],
    [-14952.4,-4007.6],[-14966.4,-3969.7],[-14990.3,-3966.1],[-14997,-4000]]
  parcel(grounds,lawn)
  for(let i=0;i<grounds.length-1;i++)wall(...grounds[i],...grounds[i+1],1.04)
  yardGate(run(-14997,-4000,-14998.14,-4008.4),{clear:2.73,height:1.04,wall:rubble,cap:ash})
  wall(-14998.14,-4008.4,...grounds[0],1.04)
  path([[-15003,-4003.2],[-14997.57,-4004.2],[-14995.78,-4003.45]],2.13)
  path([[-14996.12,-4002.86],[-14994.16,-3995.18],porch.survey(0,1.54)],1.57)
  for(let j=0;j<4;j++)for(let i=0;i<5;i++){
    const x=i*3.31-6.52,z=j*4.21+5.1
    if(!i&&!j)continue
    const base=groundLevel(nave,x,z)
    nave.box(x,base+.42,z,.21,1.41,.73,ash)
    nave.box(x,base+.1,z,.52,.31,1.02,trim)
    if(i%2===j%2)nave.box(x,base+.93,z,.23,.16,1.03,ash)
  }
  for(const [x,z,h] of [[-14990,-4028,13],[-14976,-4032,16],[-14967,-4030,14],[-14963,-3982,12],[-14988,-3980,10]])tree(g,x,z,h,-x)
}
