import {tree} from '../../landscape/trees.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {grid} from '../../survey/southRoads.js'
import {oval,parcel,path,lawn,gravel} from '../../landscape/cover.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {run,face,opening,door,trim,slate,pi,iron} from '../central/highSouthStone.js'
import {house,shell,sign,outbuilding,stone,brick,red,lime,tile,belt,boundary} from './oldHeadingtonFabric.js'
import {holyTrinity,nationalSchool} from './quarryChurch.js'

// Headington History, Introduction to the Quarries, four surviving
// pits on the 1900 plan. Restore the scarp in the former excavations
// filled or levelled before the EA survey. Positions from the hachures
// on the SP 5406/5506 join, working depths and spoil inferred.
const pits=[
  [4556,-731,20,25,-.42,4.7],[4428,-660,23,13,-.12,3.8],
  [4461,-568,30,10,.61,3.1],[4161,-677,31,17,.4,4.5],
  [4263,-164,27,23,.65,3.4]
]
export function gradeQuarries(){
  for(const [a,b,w,d,turn,depth] of pits){
    const c=Math.cos(turn),t=Math.sin(turn),r=Math.max(w,d)+5
    gradeTerrain(a-r,b-r,a+r,b+r,(x,z,h)=>{
      const [A,B]=grid(x,z),u=(A-a)*c+(B-b)*t,v=(B-b)*c-(A-a)*t
      const edge=Math.hypot(u/w,v/d)+.034*Math.sin(.48*u+.35*v)
      return h-depth*Math.max(0,Math.min(1,(1-edge)*3))
    })
  }
}

function quarryFloor(s){
  for(const [a,b,w,d,turn] of pits){
    oval(a,b,w,d,turn,{colour:'#a79871',height:.06})
    oval(a,b,w*.72,d*.65,turn,{colour:'#c1ae88',height:0,priority:1})
    for(let j=0;j<26;j++){
      const theta=j*2.398,f=.55+.24*Math.sin(j*19)
      const u=w*f*Math.cos(theta),v=d*f*Math.sin(theta)
      const x=a+u*Math.cos(turn)-v*Math.sin(turn),z=b+v*Math.cos(turn)+u*Math.sin(turn)
      s.level(x,z).box(x,.14,z,.61+.32*Math.sin(j),.54+.21*Math.cos(j*7),.72,j%2?stone:trim,theta,.2,.34)
    }
  }
  // OS recreation ground, allotments and quarry-side orchards. Plant
  // the inclined boundaries, keeping the long diagonal footpath open.
  parcel([[4135,-578],[4273,-537],[4295,-416],[4178,-288]],lawn)
  outbuilding(4203,-349,4194,-358,5,2.78)
  belt(s,[[4155,-644],[4192,-577],[4222,-507]],8.8,17)
  belt(s,[[4139,-411],[4181,-309],[4263,-386]],7,13)
  for(let j=0;j<6;j++)for(let i=0;i<5;i++){
    const x=4230+i*14+j*7,z=-705-i*9+j*12
    tree(s,x,z,5.7+Math.sin(i*2+j*6))
  }
  for(let i=0;i<13;i++){
    const x=3830+i*17,b=-702+i*7
    path([[x,b],[x+58,b+126]],1.24,{colour:'#82633a',height:.075})
  }
}

// OS SP 5506, north of the dogleg. Headington History, Green Road
// c.1905 postcard description and 1911 census (Green Edge Lane).
// The west plots were cleared for the 1957 bypass. No roadside
// development on the east. Recover roofs and bays by analogy.
function greenRoad(s){
  for(const r of [
    [4540,-851,4536,-859,7,4.4,2.75,stone],
    [4548,-837,4545,-845,6.5,5.2,2.4,brick],
    [4563,-813,4559,-821,5.6,4.5,2.4,stone],
    [4573,-784,4569,-794,8,5.1,2.68,red,2],
    [4610,-701,4606,-710,7.2,4.78,2.54,stone],
    [4625,-680,4621,-688,8.5,4.62,2.6,lime],
    [4633,-666,4628,-676,7,5.13,2.37,brick,2],
    [4657,-623,4649,-637,6,4.82,2.18,stone,3],
    [4662,-594,4657,-605,6.6,4.12,2.9,stone,2,'thatch'],
    [4667,-580,4663,-587,6.3,4.5,2.2,stone]
  ])house(...r)
  for(const r of [[4524,-817,4530,-805,5],[4592,-674,4582,-670,4],[4649,-605,4638,-602,4]])outbuilding(...r)
  belt(s,[[4546,-887],[4586,-800],[4619,-730],[4643,-676],[4682,-603],[4715,-549]],6.2,12)
  boundary([[4613,-694],[4589,-684],[4572,-678]],1.04)
  boundary([[4671,-575],[4658,-573],[4642,-562]],.9)
  // Beaumont Terrace, parallel to its garden wall.
  house(4582,-593,4610,-594,5.5,5.15,2.4,brick,5)
  house(4614,-595,4628,-598,6.2,4.9,2.34,stone,2)
  house(4599,-666,4580,-658,6.1,4.7,2.7,stone,3)
  house(4568,-656,4557,-652,4.5,4.34,2.5,lime,2)
  house(4543,-648,4528,-643,7,4.84,2.8,stone,2)
  house(4499,-630,4490,-626,7,4.25,2.15,stone)
  outbuilding(4554,-599,4571,-601,4.1)
  boundary([[4580,-599],[4575,-561],[4601,-562]],1.2)
  boundary([[4549,-648],[4568,-655],[4573,-638]],1.35)
  // Quarry High Street climbs past the old working and the smithy.
  for(const r of [
    [4403,-841,4405,-832,6.2,4.55,2.51],[4407,-827,4413,-804,6,4.95,2.4,stone,4],
    [4424,-754,4434,-732,9.8,5.35,3.55,brick,4],
    [4435,-730,4438.5,-723,8,5,3.1,lime],[4440,-719,4447,-706,9.1,5.26,3.42,brick,3],
    [4460,-683,4464,-677,6,4.17,2.38],[4444,-626,4455,-642,4.4,4.02,2.41,stone,3,'thatch'],
    [4430,-620,4440,-624,4.2,4.38,2.06,stone,2],
    [4392,-588,4413,-600,5.9,4.79,2.56,stone,4],
    [4355,-574,4374,-594,7.7,5.21,2.8,red,4],
    [4371,-562,4385,-570,6,4.66,2.44,lime,2],
    [4322,-598,4325,-584,7.8,5.15,2.82,brick,2],
    [4340,-490,4366,-530,7.4,5.14,2.55,brick,7]
  ])house(...r)
  house(4339,-550,4327,-550,4.84,4.68,2.41,stone,2)
  house(4326.9,-550,4310,-549.7,5.03,4.62,2.46,stone,3)
  house(4324,-562,4332,-562,7.3,5.13,3.11,brick)
  house(4336,-563,4344,-562,6.9,4.71,2.62,stone)
  house(4297,-552,4294,-564,5.7,4.56,2.4,lime,2)
  house(4351,-531,4364,-541,5.41,4.55,2.25,stone,3)
  boundary([[4307,-551],[4322,-535],[4348,-509]],1.04)
  boundary([[4329,-554],[4346,-554],[4371,-548]],.79)
  outbuilding(4487,-777,4505,-786,6.1)
  boundary([[4399,-782],[4427,-723],[4401,-701],[4378,-685]],1.23)
  boundary([[4445,-705],[4461,-676],[4482,-642]],1.38)
  belt(s,[[4512,-762],[4516,-725],[4530,-698]],9,11)
}

// Headington History, The Chequers (HE photograph CC73/00610,
// 1899 and account of the 1930 rebuild) and The Six Bells, 3 Beaumont
// Road. Retain the detached club room and short bar, the old P.O.
// and the triangular well court. Fascias and window patterns inferred.
function hollow(s){
  const inn=house(4478.6,-528.7,4460.1,-524.4,6.3,5.08,2.65,stone,2)
  sign(inn,'THE CHEQUERS',4.63,2.91)
  house(4476,-515,4468,-513,8,3.8,2.83,lime)
  house(4460,-500,4441,-490,4.1,4.15,2.42,stone,3)
  outbuilding(4439,-476,4421,-492,5.1)
  house(4465,-533,4445,-543,3.9,3.95,2.42,stone,3,'thatch')
  parcel([[4445,-535],[4476,-525],[4485,-510],[4465,-496],[4440,-512]],gravel)
  const bells=house(4601,-506,4601,-523,5.4,4.86,2.61,lime,2)
  sign(bells,'SIX BELLS',3.5,2.83)
  house(4595,-524,4580,-524,5,4.43,2.48,stone,3)
  outbuilding(4585,-510,4585,-518,4)
  outbuilding(4589,-507,4567,-504,3.8)
  const po=house(4557,-555,4565,-557.5,6.21,4.94,2.37,brick)
  sign(po,'POST OFFICE',4.04,2.77)
  po.box(-2.93,1.4,.17,.47,.71,.3,'#88372b')
  po.box(-2.93,1.56,.33,.34,.046,.02,iron)
  house(4517,-535,4517,-548,6.2,4.81,2.21,stone,2)
  house(4526,-545,4523,-558,4.55,4.07,2.95,stone,2,'thatch')
  house(4538,-495,4525,-516,5,4.94,2.27,stone,4)
  house(4539,-501,4556,-507,6.8,4.71,2.97,stone,3)
  house(4644,-499,4615,-483,4.9,4.64,2.34,stone,5)
  house(4604,-476,4585,-463,4.4,4.1,2.36,lime,3)
  // OS well court and the retaining walls along the lip of the pit.
  boundary([[4398,-565],[4424,-563],[4459,-550],[4479,-540]],.86)
  boundary([[4434,-548],[4440,-530],[4448,-515],[4454,-518]],1.16)
  boundary([[4461,-522],[4465,-518],[4479,-521]],.73)
  boundary([[4477,-483],[4462,-482],[4441,-472]],1.04)
  const well=run(4480,-516,4482,-516)
  well.cyl(0,.08,0,.91,1.02,1.06,stone,14)
  well.cyl(0,.66,0,1.04,1.04,.17,trim,14)
  well.cyl(0,.76,0,.73,.73,.04,iron,14)
  well.obstacle(0,0,1.86,1.86)
  path([[4467,-538],[4470,-529],[4476,-525],[4481,-516],[4489,-511]],2.64)
  belt(s,[[4430,-584],[4447,-569],[4475,-553]],7.6,10)
  for(const p of [[4406,-540,9.4],[4422,-537,7.3],[4487,-548,8.5],[4497,-513,7.9],[4484,-494,6.4]])tree(s,...p)
  boundary([[4520,-527],[4557,-542],[4591,-551]],.82)
  boundary([[4605,-514],[4613,-530],[4630,-551],[4644,-555]],1.2)
  for(const [x,z] of [[4431,-516],[4458,-513],[4545,-573],[4632,-536],[4661,-537],[4499,-572],[4470,-558]])tree(s,x,z,8.6)
}

function trinityRoad(s){
  // Narrow parallel ranges down the hollow. Entrances break the
  // walls above the churchyard. The schoolyard is kept open to the lane.
  for(const r of [
    [4478,-473,4461,-463,5,4.27,2.43,stone,3],
    [4494,-432,4490,-445,4.9,4.38,2.37,stone,2],
    [4481,-400,4474,-420,5.1,4.3,2.22,lime,3],
    [4502,-430,4524,-433,4.91,4.14,2.67,stone,4,'thatch'],
    [4512,-424,4502,-422,5.45,4.37,2.44,stone,2],
    [4538,-430,4514,-425,4.5,4.26,2.4,stone,4],
    [4558,-452,4547,-448,6.4,4.76,2.83,stone,2],
    [4510,-395,4536,-400,4.73,4.57,2.16,lime,4],
    [4503,-380,4494,-386,4.2,3.92,2.6,stone,2,'thatch'],
    [4519,-374,4511,-382,4.1,4.4,2.2,stone,2],
    [4502,-347,4497,-359,5.4,4.53,2.71,stone,2],
    [4493,-351,4490,-362,5.2,4.04,2.8,stone,2,'thatch'],
    [4534,-343,4520,-360,5.05,4.29,2.67,stone,3],
    [4548,-352,4534,-366,5.03,4.29,2.57,lime,3],
    [4591,-379,4594,-386,6.3,4.25,2.61]
  ])house(...r)
  boundary([[4474,-425],[4461,-439],[4458,-444]],.91)
  boundary([[4501,-407.5],[4516,-409],[4537,-415]],1.08)
  boundary([[4549,-416],[4548,-378],[4527,-371]],1.25)
  belt(s,[[4505,-340],[4486,-334],[4467,-328]],10,10)
  // Quarry Farm, Vicarage and the pasture west of Trinity.
  house(4412,-376,4426,-380,6,5.12,2.74)
  outbuilding(4394,-373,4391,-381,6)
  outbuilding(4382,-393,4398,-396,5.4)
  house(4364,-418,4371,-410,7.1,4.35,3.07,stone,2)
  house(4372,-409,4381,-399,7.1,4.67,2.9,stone,2)
  house(4343,-229,4343,-247,10.8,5.82,3.94,brick,1,'villa')
  house(4342,-137,4342,-155,10.4,5.77,3.64,stone,1,'villa')
  belt(s,[[4336,-277],[4339,-188],[4344,-123]],9.6,13)
  // Wesleyan chapel and Sunday school on either side of the lane.
  house(4313,-455,4319,-466,5.32,4.67,2.22,stone,2)
  house(4297,-452,4306,-467,4.1,4.16,2.4,lime,3)
  house(4310,-419,4323,-421,7.69,5.47,2.88,brick,2)
  outbuilding(4354,-435,4366,-434,4.6)
  boundary([[4292,-450],[4314,-446]],.77)
  for(const [a,b,A,B,d] of [[4299,-430,4304,-438,12.3],[4347,-478,4339,-465,15.4]]){
    const f=run(a,b,A,B)
    shell(f,d,5.2,3.02,brick,slate)
    const end=face(f,f.w/2,-d/2,pi/2)
    for(let i=-1;i<=1;i++)lancet(end,3.17*i,1.57,1.53,3.1,2,1.12)
    door(f,0,1.3,2.58)
    for(const x of [-2.49,2.49])lancet(f,x,1.52,1.31,3.26,1,.98)
  }
}

export function quarry(s){
  holyTrinity(s)
  nationalSchool()
  greenRoad(s)
  hollow(s)
  trinityRoad(s)
  quarryFloor(s)
}
