import {run,face,pi,sides,groundLevel} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {gableFace} from '../../architecture/gable.js'
import {roofPlanes,roofWing,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {roofLight} from '../../architecture/roofs/leadwork.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {stackBearing} from '../../architecture/roofs/chimney.js'
import {pitchSection,covering,verge,ridgeCap} from '../../architecture/roofs/cover.js'
import {material} from '../../architecture/materials.js'
import {dormer} from '../../architecture/roofs/assembly.js'
import {parcel,path,gravel,lawn,clay} from '../../landscape/cover.js'
import {pad,room,range,light,glazed,entry,store,stone,dress,chimney,slab,timber,green,village} from './asthallFabric.js'
import {wall,gate} from './asthallWalls.js'

// Packer's paired casements, heads of thin voussoirs and low paving
// against the front (POX0179827, 0179861, 1910–40). Placement on
// individual cottage fronts is inferred. Unlettered street faces.
export function cottages(id,line,d,h,r,bays,doors,options={}){
  const {front,rear,ends,model}=range(id,line,d,h,r,options)
  const w=front.w/bays
  for(let i=0;i<bays;i++){
    const x=w*(i+.5-bays/2)
    if(doors.includes(i))entry(front,'door'+i,x,1.01,2.01,false,i?green:timber,options.arch)
    else light(front,'lower'+i,x,1.42,Math.min(1.4,w*.61),1.27,2,3,'casement',options.arch)
    if(!doors.includes(i)||i===1)
      light(front,'chamber'+i,x,h-.91,Math.min(1.23,w*.59),1.16,2,3)
    const u=-x
    if(doors.includes(i))entry(rear,'back'+i,u,.96,1.97)
    else if(!options.link||i>0)light(rear,'yard'+i,u,1.51,1.124,1.04)
    if(i%2===0)light(rear,'upper'+i,u,h-1.04,1.02,1.1)
  }
  if(ends[-1])light(ends[-1],'attic',0,h+.5,.74,.83,2,2)
  const n=Math.max(1,doors.length)
  for(let i=0;i<=n;i++){
    const u=(front.w-1.3)*(i/n-.5)
    chimney(front,u,h+r,-d/2,i===0?1:2)
  }
  if(options.link)options.link(rear,model)
  for(const plane of [front,rear]){
    eavesGutter(plane,front.w,h-.089)
    const x=-front.w/2+.229
    fallPipe(plane,x,h-.089,groundLevel(plane,x))
  }
  return front
}

// Two short, narrow lights with their long axis down the slope in
// Packer POX0179861. Treat as an analogue, not a positive identification
// of this pair. The lead curbs and bars follow the same pitch as the cut.
function roofPair(f,{width,depth,eaves,rise,colour}){
  const {fall,thickness,reach}=pitchSection(depth,rise),cover=covering(colour)
  const z=-depth/2,run=depth/2+reach,y=eaves+rise+thickness/2
  const wing={width:width+.12,depth:run*2,z,y:y-run*fall,rise:run*fall}
  const bearing=roofWing(wing)[1]
  const openings=[-width*.237,width*.262].map(x=>roofLight(f,{bearing,
    plan:roofFootprint({x,z:-1.51,width:.482,depth:.693}),bars:1,upstand:.061}))
  roofPlanes(f,{wings:[wing],openings,colour:cover,thickness,seams:()=>false})
  for(const side of sides)for(const k of sides)verge(f,side*width/2,eaves,z,depth/2,rise,k,side,cover)
  ridgeCap(f,0,y,z,width+.17,fall,cover)
  stackBearing(f,0,y,z,width,depth,fall)
}

// SP2811, immediately west of parcel 65. The straight store turns off
// the back wall at an angle. Close the trapezoid between them, leaving
// the other half of the yard free. A small scullery is conjectural.
function brookLink(f,model){
  const a=2.389,b=f.w/2,low=2.37,high=2.717
  const end=x=>3.784-.555*x,depth=end(a)
  const plate=material('wood','#614d38'),lead=material('lead','#73716a')
  const wall=model.elevation('scullery',face(f,a,depth/2,-pi/2),
    {skin:true,width:depth,base:-.89,top:low})
  entry(wall,'door',.114,.867,1.934,false,timber)
  f.footprintPolygon([[a,0],[b,0],[b,end(b)],[a,depth]])
  f.obstacle(a+.129,depth/2,.258,depth)
  f.obstacle(b-.124,end(b)/2,.248,end(b))
  f.box(b-.114,(high-.77)/2,end(b)/2,.228,high+.77,end(b)+.13,stone)
  for(const [x,y] of [[a+.096,low],[b-.136,high]])
    f.box(x,y-.114,end(x)/2,.192,.204,end(x)+.116,plate)
  roofPlanes(f,{faces:[[[a-.133,low,-.017],[b+.073,high,-.017],
    [b+.073,high,end(b)+.016],[a-.133,low,end(a)+.089]]],colour:lead,thickness:.106})
  f.beam(a-.133,low+.024,.029,b+.073,high+.024,.029,.134,lead)
  f.beam(a-.133,low+.024,end(a)+.076,b+.073,high+.024,end(b)-.015,.134,lead)
  eavesGutter(wall,depth,low-.054)
  fallPipe(wall,-depth/2+.27,low-.054,groundLevel(wall,-depth/2+.27))
}

function hood(f,x,y,w){
  f.box(x,y,.059,w,.102,.244,dress)
  for(const k of sides)f.box(x+k*(w-.099)/2,y-.116,.054,.098,.279,.224,dress)
}

// The garden front has two differently sized cross gables. The east
// one returns on the flank. Packer 16 shows the stacks rising past the
// kneelers, with a plain middle bay between the transomed pairs.
export function vicarage(){
  const source='OS SP2811 57. POX0179739, POX0179783, Packer 1910–40'
  const f=run(-22260,-4853.68,-22240.44,-4846.18)
  const w=f.w,d=8.26,h=5.65,r=3.84
  const wings=[{width:w+.22,depth:d+.16,z:-d/2,y:h,rise:r}]
  const model=building(f,{id:'asthall/vicarage',period:1908,width:w,depth:d,eaves:h,wall:stone,
    base:-1.71,roof:{cover:slab,rise:r},source,inferred:'Depth of breaks, flank and service windows estimated'})
  f.box(0,(h-1.71)/2,-d/2,w-.34,h+1.71,d-.33,stone)
  f.block(0,-d/2,w,d)
  const front=model.elevation('front',f,{skin:true})
  const rear=model.elevation('rear',face(f,0,-d,pi),{skin:true})
  const ends={}
  for(const k of sides){
    const g=face(f,k*w/2,-d/2,k*pi/2)
    gableFace(g,{width:d,base:-1.71,eaves:h,rise:r,wall:stone})
    ends[k]=model.elevation(k<0?'west':'east',g,{width:d,top:h+r})
  }
  const axes=[[-6.68,5.07,3.44],[.07,0,0],[6.57,6.34,3.75]]
  function mullions(g,id,x,y,width){
    g.opening({id,x,y,width,height:1.95,kind:'square',lights:2,rows:5,bars:1,trim:dress})
    g.box(x,y+.309,.044,width+.19,.119,.157,dress)
    hood(g,x,y+1.115,width+.53)
  }
  for(const [x,b,rise] of axes){
    if(!b){
      for(const y of [1.71,4.43])mullions(front,'light'+y,x,y,1.36)
      continue
    }
    const out=x<0?.83:1.19
    const g=face(f,x,out)
    gableFace(g,{width:b,base:-1.71,eaves:h,rise,wall:stone})
    const wing=model.elevation(x<0?'garden-west':'garden-east',g,{width:b,top:h+rise})
    g.box(0,(h-1.71)/2,-(out+.16)/2,b,h+1.71,out-.16,stone)
    g.obstacle(0,-out/2,b,out)
    for(const k of sides)g.beam(0,h+rise+.06,.045,k*(b/2+.136),h-.09,.045,.205,dress)
    wings.push({x,z:out-3.01,y:h,width:6.34,depth:b+.19,rise,yaw:pi/2})
    for(const y of [1.71,5.34])mullions(wing,'light'+y,0,y,2.05)
  }
  for(const y of [1.73,4.47])mullions(ends[1],'side'+y,0,y,1.79)
  for(const x of [-7.1,-3.75,.2,4.68,8.09]){
    if(x===.2)entry(rear,'lane',x,1.26,2.27)
    else light(rear,'rear'+x,x,1.52,1.33,1.46)
    light(rear,'rooms'+x,x,4.42,1.31,1.44)
  }
  roofPlanes(f,{wings,colour:slab,thickness:.134})
  for(const x of [-8.88,-2.6,8.98]){
    f.box(x,7.51,-2.69,.951,5.87,.844,stone)
    for(const y of [8.98,10.16,10.35,10.57])f.box(x,y,-2.69,1.14,.119,1.03,dress)
    f.flue(x,10.63,-2.69)
  }
  const service=range('asthall/vicarage/service',[-22236.51,-4838.2,-22250.94,-4843.73],6.62,4.91,2.86,{source})
  entry(service.front,'garden',-.37)
  for(const k of sides){
    for(const y of [1.53,3.98])light(service.front,'room'+k+y,4.25*k,y,1.51,1.39,3)
    light(service.ends[k],'return',.68,3.86,1.18,1.39)
  }
  store('asthall/vicarage/coach',[-22254.21,-4867.06,-22262.21,-4870.06],4.1,3.18,2.03,source,slab,true)
  store('asthall/vicarage/wash',[-22262.4,-4872,-22260.2,-4877.2],3.27,2.64,1.58)
  parcel([[-22282,-4831],[-22220,-4812],[-22211,-4847],[-22243,-4869],[-22262,-4879]],lawn)
  path([[-22281,-4849],[-22274,-4848],[-22267,-4851],[-22264,-4858],[-22259.7,-4863.59],
    [-22256.3,-4862.75],[-22252.8,-4861.2],[-22246,-4860],[-22241,-4856],[-22230,-4851],[-22229,-4842],[-22234,-4838],
    [-22252,-4844],[-22267,-4851]],2.48)
}

// OS SP2811 Three Horseshoes, adjoining plot 66. Street View Apr 2025
// (-22149.5,-4831.7 and -22130.46,-4826.22) fixes the surviving pairs,
// hood stops, gable slits and offset entry. The refurbished frontage
// and extended garden bar do not establish the 1908 signs or furnishing.
export function horseshoes(){
  const source='OS SP2811 Three Horseshoes, plot 66. Google Street View April 2025, two sides'
  const f=run(-22152.72,-4839.02,-22132.54,-4831.35)
  const d=6.81,h=5.24,r=3.38
  pad(f,d,f.datum)
  const {front,rear,ends}=room('asthall/three-horseshoes',f,d,h,r,source,
    'Deduced original extent. Dormer date, old tap room and service yard fittings uncertain',
    {ceiling:2.78,roof:g=>{
      const opening=dormer(g,{x:-7.83,z:-.236,y:5.49,pitch:r/(d/2),opening:1.37,lift:1.09,headRise:0})
      roofPlanes(g,{wings:[{z:-d/2,width:g.w+.22,depth:d+.18,y:h-.05,rise:r+.09}],
        openings:[opening],colour:slab,thickness:.122})
    }})
  function pair(g,id,x,y,w){
    glazed(g,id,x,y,w,1.23,2,y+.37,'#afa488')
    g.box(x,y,-.012,.121,1.27,.186,dress)
    for(const k of sides)g.box(x+k*(w/2+.053),y,.004,.121,1.39,.193,dress)
    hood(g,x,y+.754,w+.52)
  }
  const door=-2.57
  for(const x of [-7.83,-5.18,1.17,4.52,8.14])pair(front,'tap'+x,x,1.487,1.42)
  for(const x of [-7.83,door,1.17,4.52,8.14])pair(front,'upper'+x,x,4.272,1.32)
  entry(front,'entrance',door,1.32,2.18,'right',timber)
  hood(front,door,2.5,1.91)
  for(const k of sides)front.beam(door+k*.61,2.11,.057,door+k*.61,2.38,.61,.081,timber)
  front.box(door,2.426,.36,1.82,.129,.786,timber,0,0,.081)
  for(const x of [-1.06,.46])glazed(ends[1],'slit'+x,x,4.14,.427,1.17,1,4.39)
  glazed(ends[1],'bench',.65,1.55,.77,1.12,2,1.81)
  for(const x of [-7,-3.21,.44,4.6,8.01]){
    if(x===-7)entry(rear,'yard',x,1.17,2.01,'left')
    else glazed(rear,'service'+x,x,1.56,1.21,1.11,2,1.8)
    light(rear,'chamber'+x,x,4.13,1.31,1.32)
  }
  for(const x of [-9.81,-1.15,6.58])chimney(f,x,h+r,-d/2,2)
  for(const x of [-6.2,-1.31,3.68,8.14])f.box(x,2.57,-d/2,.196,.25,d-.62,timber)
  for(const x of [-7.1,1.61,5.12]){
    f.box(x,.794,-2.06,1.56,.086,.871,timber)
    for(const k of sides){
      f.box(x+.62*k,.424,-2.06,.137,.716,.71,timber)
      f.box(x,.469,-2.06+k*.72,1.66,.083,.29,timber)
      for(const j of sides)f.box(x+.649*j,.253,-2.06+k*.72,.088,.43,.234,timber)
    }
    f.obstacle(x,-2.06,1.62,1.69)
  }
  f.box(-4.38,.572,-4.8,6.32,1.07,.536,timber)
  f.box(-4.38,1.125,-4.8,6.47,.117,.736,'#3c3027')
  f.obstacle(-4.38,-4.8,6.48,.69)
  path([f.survey(-f.w/2,1.04),f.survey(f.w/2,1.04)],2.23,gravel)
  path([f.survey(door,5.6),f.survey(door,0)],1.71)
  path([rear.survey(-7,0),[-22128.52,-4844],[-22128,-4830]],2.02)
  // A barn, short stores and stable range on three sides of the
  // open cart yard. Keep a working strip down the side of the inn.
  store('asthall/inn/west',[-22156.72,-4840.51,-22152.72,-4839.02],4.22,2.82,1.76)
  store('asthall/inn/byre',[-22157.36,-4852.67,-22149.44,-4852.54],5.81,3.51,2.12,village,slab,true)
  store('asthall/inn/stalls',[-22154.01,-4864.9,-22161.02,-4864.41],3.07,2.74,1.58)
  store('asthall/inn/barn',[-22136.07,-4865.31,-22128.98,-4865.87],4.91,3.16,2.27,village,slab,true)
  store('asthall/inn/trap',[-22138.95,-4844.91,-22139.32,-4849.71],4.15,2.78,1.36)
  store('asthall/inn/loose-box',[-22116.9,-4878.55,-22101,-4877.37],3.16,2.54,1.68)
  parcel([[-22131,-4831],[-22126,-4831],[-22125,-4864],[-22147,-4864],[-22146,-4846],[-22131,-4840]],gravel)
  parcel([[-22154,-4851],[-22154,-4865],[-22139,-4865],[-22139,-4849]],clay)
  wall([[-22125.42,-4831],[-22125.18,-4841.84],[-22125.42,-4869.64]],.97,true)
  wall([[-22153,-4844],[-22155,-4850]],1.13)
  gate([-22132,-4847],[-22126,-4847],{height:1.16})
}

export function laneHouses(){
  // Two unequal ranges look down the fork. Packer 6 (POX0179827)
  // has a single high light facing the junction, and two stepped
  // doorways along the slope. Keep the narrow drain crossing clear.
  const side=cottages('asthall/fork',[-22122.26,-4830.87,-22101.21,-4841.03],5.71,4.95,2.73,8,[1,5],
    {source:village+', Packer POX0179827 as local analogue'})
  path([side.survey(-10.3,.72),side.survey(10.43,.72)],1.52)
  store('asthall/fork/wash',[-22115.79,-4843.51,-22116.2,-4852.34],5.09,2.94,1.68)
  store('asthall/fork/shed',[-22114.8,-4860.1,-22123.47,-4859.6],6.94,2.63,1.79)
  cottages('asthall/east-close',[-22097,-4877,-22086,-4876],7.35,4.71,2.49,3,[1])
  path([[-22102,-4842],[-22098,-4856],[-22098,-4876],[-22091,-4876]],1.88)
  cottages('asthall/bridge-end',[-22054.62,-4850.24,-22065.11,-4846.16],8.21,4.51,2.86,3,[1])
  store('asthall/bridge-shed',[-22054.37,-4839.72,-22061.62,-4837.05],3.14,2.71,1.89)
  cottages('asthall/bridge-pair',[-22041.47,-4855.77,-22051.19,-4851.89],5.33,4.63,2.53,4,[0,3])
  store('asthall/bridge-store',[-22035.69,-4858.18,-22041.47,-4855.77],5.21,2.68,1.32)
  cottages('asthall/lower-cottages',[-22143.24,-4813.55,-22159.78,-4812.01],5.91,4.51,2.62,6,[1,4])
  cottages('asthall/cross',[-22116.68,-4821.12,-22136.7,-4804.6],5.94,4.72,2.61,7,[2,5])
  store('asthall/cross/byre',[-22126.81,-4800.67,-22121.38,-4793.28],5.9,2.85,1.92)
  cottages('asthall/avenue',[-22154,-4773.3,-22145.91,-4782.41],6.23,4.58,2.8,4,[1])
  store('asthall/avenue/wash',[-22158.81,-4769.35,-22155.28,-4773.1],3.31,2.31,1.14)
  cottages('asthall/letter-box',[-22195.78,-4854.73,-22186.3,-4850.84],6.79,4.51,2.42,3,[1])
  cottages('asthall/yard',[-22200.51,-4836.69,-22198.52,-4844.89],6.02,4.65,2.69,3,[1])
  cottages('asthall/garden',[-22191.19,-4828.81,-22203.8,-4831.97],4.41,4.37,2.67,4,[1])
  store('asthall/garden/store',[-22199.4,-4814.78,-22194.08,-4814.59],4.65,2.36,1.61)
  store('asthall/garden/shed',[-22189.36,-4814.76,-22185.11,-4813.69],3.29,2.31,1.28)
  path([[-22195,-4849],[-22197,-4836],[-22188,-4834],[-22190,-4813]],1.88)
  cottages('asthall/brook',[-22233.78,-4893.91,-22239.54,-4885.97],6.27,4.47,2.44,4,[1,3],
    {link:brookLink,roof:roofPair,arch:true,source:village+', Packer POX0179861 as local analogue'})
  store('asthall/brook/store',[-22228.47,-4884.46,-22214.56,-4882.8],5.56,3.16,1.98)
  store('asthall/brook/byre',[-22212.19,-4859.21,-22209.12,-4857.58],3.55,2.53,1.43)
  store('asthall/brook/shed',[-22262.49,-4908.7,-22260.28,-4912.61],4.96,2.6,1.54)
  store('asthall/brook/lean-to',[-22260.48,-4926.58,-22256.88,-4925.14],3.21,2.15,1.12)
  path([[-22225,-4862],[-22221,-4871],[-22228,-4877],[-22236,-4882]],1.56)
  // POX0179772 and 0179872 show a low stone-roofed group against
  // the north wall. Boat aperture inferred on the side facing the cut.
  const boat=range('asthall/boat-house',[-22282.2,-4938.21,-22288.91,-4942.78],3.77,2.44,1.46,
    {source:village+', Packer POX0179772 and 0179872'})
  entry(boat.front,'slip',0,2.27,2.02,false,timber)
  light(boat.ends[1],'high',0,1.48,1.39,.8,3,2)
  store('asthall/water-house',[-22260.11,-4913.17,-22257.3,-4920.52],3.39,2.67,1.64)
  path([[-22261,-4895],[-22255,-4907],[-22257,-4916]],1.78)
}
