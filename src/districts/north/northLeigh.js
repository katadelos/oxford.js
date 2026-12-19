import {tree} from '../../landscape/trees.js'
import {run,face,pitch,opening,stack,arch,pi,trim,lead,slate,oak,iron,door} from '../central/highSouthStone.js'
import {house,inn,dormer,range,barn,boundary,rubble,lime,stoneSlate,thatch} from './wolvercotHouses.js'

// NHLE 1283519, SP 3865 1292. Mills Archive, North Leigh tower mill:
// four common sails, shown furled. Cap profile and stock length estimated.
function windmill(a,b){
  const f=run(a+2,b-2,a-2,b+2)
  f.cyl(0,3.3,0,2.65,3.6,9.2,rubble,24)
  f.block(0,0,5.8,5.8)
  f.cyl(0,7.94,0,2.91,2.91,.34,oak,24)
  f.cyl(0,9.39,0,.11,3,2.65,slate,24)
  for(let i=0;i<4;i++){
    const side=face(f,0,0,i*pi/2)
    if(i%2===0)door(face(side,0,3.39),0,1.37,2.12,oak)
    const window=face(side,0,3.02)
    window.box(0,4.62,0,.81,1.19,.24,iron)
    window.box(0,4.62,.14,.045,1.18,.05,trim)
    window.box(0,4.62,.14,.79,.05,.05,trim)
    window.box(0,5.29,.02,1.16,.14,.25,oak)
    const t=.54+i*pi/2,c=Math.cos(t),s=Math.sin(t)
    const point=(u,v)=>[u*c-v*s,8.8+u*s+v*c,3.37]
    f.beam(...point(0,0),...point(8,0),.22,oak)
    for(const v of [-.31,1.07])f.beam(...point(2,v),...point(8,v),.078,oak)
    for(let j=0;j<=14;j++)f.beam(...point(2+j*6/14,-.37),...point(2+j*6/14,1.14),.065,'#aa926d')
  }
  f.cyl(0,8.8,2,.32,.32,3.31,iron,12,0,pi/2)
}

// St Mary's, NHLE 1283536, after Street's 1864 restoration, before
// the 1954 organ chamber. Heights and tracery are interpretive.
function lights(f,x,y,w,h,n=2,rise=0){
  f.box(x,y+h/2,.042,w,h,.12,'#384043')
  if(rise){
    f.gable(x,y+h,.04,.12,rise,w,'#384043',pi/2)
    arch(f,x,y+h,w/2+.07,rise,.13,.16)
  }else f.box(x,y+h,.13,w+.49,.16,.26,trim)
  for(let i=0;i<=n;i++)f.box(x+w*(i/n-.5),y+h/2,.12,i&&i<n?.087:.16,h,.18,trim)
  f.box(x,y,.11,w+.37,.16,.25,trim)
  f.box(x,y+h*.63,.118,w,.05,.045,lead)
}

function tower(f){
  f.box(0,6.45,0,5.6,15.9,5.6,rubble)
  f.block(0,0,5.6,5.6)
  for(let i=0;i<4;i++){
    const s=face(face(f,0,0,i*pi/2),0,2.8)
    for(const x of [-2.55,2.55]){
      for(let j=0;j<32;j++)s.box(x,j*.45,.02,j%2?.4:.53,.42,.1,trim)
      s.box(x,14.02,.28,.24,.25,.78,lead)
    }
    for(const y of [9.85,14.15])s.box(0,y,.05,5.85,.24,.32,trim)
    for(let j=-2;j<=2;j++)s.box(j*1.17,14.76,-.08,.71,.86,.49,rubble)
    for(const k of [-1,1]){
      lights(s,k*.48,11.27,.82,1.36,1,.42)
      for(let j=0;j<5;j++)s.box(k*.48,11.41+j*.26,.12,.73,.095,.26,'#9c927c',0,0,.34)
    }
    if(i===0)lights(s,0,7,.42,1.4,1,.33)
    if(i===3){
      lights(s,0,2.46,1.76,2.39,2,1.1)
      for(const k of [-1,1])s.beam(k*2.67,5.21,.09,0,8.28,.09,.2,trim)
    }
  }
}

function church(f){
  // Use one level throughout, with x measured east from the tower.
  tower(f)
  function bay(x,z,w,d,h,r,roof=lead,yaw=0){
    const s=face(f,x,z,yaw)
    s.block(0,0,w,d)
    s.box(0,h/2-1,0,w,h+2,d,rubble)
    pitch(s,0,h,0,w,d,r,roof,rubble)
    return face(s,0,d/2)
  }
  bay(10,0,14.6,6.3,7.16,1.48)
  const south=bay(9,4.8,16,3.55,4.75,.72)
  for(const x of [1,6])lights(south,x,1.45,1.46,2.14)
  bay(5,8.1,3.4,3.8,3.14,1.63,stoneSlate,pi/2)
  const entry=face(f,5,9.8)
  entry.box(0,1.01,.04,1.69,2.1,.14,oak)
  entry.ball(0,2,.05,.85,.82,.09,oak)
  arch(entry,0,2,.92,.9,.16,.19)
  for(const x of [-.92,.92])entry.box(x,1,.15,.19,2,.21,trim)
  bay(8,-4.8,14,3.55,4.91,.84)
  const chancel=bay(22,0,9.5,6.12,5.3,2.78,stoneSlate)
  lights(chancel,0,1.65,1.42,1.87,2,.87)
  lights(face(f,26.75,0,pi/2),0,1.6,2.85,2.95,3,1.4)
  bay(18,-5.83,7,5.58,5.61,2.32,stoneSlate)
  for(const k of [-1,1]){
    lights(face(f,18,-8.62,pi),k*1.63,1.36,1.86,2.6,3,1)
    for(let j=0;j<3;j++)f.box(18+k*3.2,.52+1.59*j,-8.62,.65,1.65,1.74-j*.45,trim)
  }
  lights(face(f,21.5,-5.83,pi/2),0,1.35,2.62,2.7,3,1.2)
  bay(9.5,-8.75,10,4.8,5.33,.81)
  const north=face(f,9.5,-11.15,pi)
  for(const x of [-3.68,-1.23,1.23,3.68]){
    lights(north,x,1.24,1.32,2.42,2,.7)
    north.box(x,4.56,.14,1.92,.16,.34,trim)
  }
  const west=face(f,4.5,-8.76,-pi/2)
  door(west,0,1.35,2.25)
  arch(west,0,2.25,.78,.77)
  west.cyl(0,4,.08,.53,.53,.17,trim,18,0,pi/2)
  west.cyl(0,4,.16,.41,.41,.13,iron,18,0,pi/2)
}

// NHLE 1052972, vicarage rebuilt c.1726. Five cross windows, projecting
// hood and end stacks. Entrance and dormer spacing inferred.
function vicarage(){
  const f=range(-12265,-7104,-12261,-7121,7.6,6.1,3.33)
  range(-12263,-7121,-12278,-7125,6,5.46,2.7)
  for(let i=-2;i<=2;i++){
    const x=i*3.26
    if(i)opening(f,x,1.62,1.55,1.92,2,1)
    opening(f,x,4.57,1.44,1.76,2,1)
    if(i%2===0)dormer(f,x,6.1,stoneSlate)
  }
  door(f,0,1.17,2.57)
  f.box(0,2.96,.42,2.27,.16,1.08,trim)
  f.box(0,3.22,.07,f.w+.13,.15,.19,trim)
  for(const k of [-1,1]){
    f.beam(.86*k,2.53,.04,.86*k,2.89,.77,.16,trim)
    stack(f,k*7.99,9.45,-3.8,3,rubble)
  }
}

function churchEnd(g){
  church(run(-12281,-7152,-12275,-7153.5))
  vicarage()
  boundary([[-12229,-7152],[-12226,-7164],[-12228,-7171],[-12302,-7181],[-12311,-7134],[-12259,-7126],[-12258,-7139],[-12234,-7144]])
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){
    const x=-12300+3*j,z=-7174+7*i+j%2
    const f=run(x,z,x+.2,z+1)
    f.box(0,.36,0,.69,.97,.16,i%2?trim:rubble)
    f.ball(0,.84,0,.34,.21,.079,rubble)
    f.obstacle(0,0,.7,.2)
  }
  // School, beside OS plot 505. High paired lights and bellcote are conjectural.
  const school=range(-12220,-7195,-12204,-7186,6.9,4.3,3.33,rubble,slate)
  for(const x of [-6.7,-3.5,3.5,6.7])lights(school,x,1.07,1.85,2.46)
  door(school,0,1.22,2.68)
  for(const k of [-1,1])school.box(.49*k,8,-3.45,.19,1.44,.55,trim)
  pitch(school,0,8.7,-3.45,1.2,.83,.52,slate,trim)
  school.cyl(0,8.13,-3.45,.17,.35,.58,iron,10)
  house(-12229,-7187,-12223,-7198,6)
  barn(-12242,-7115,-12241,-7119,10)
  house(-12291,-7059,-12286,-7068,6)
  house(-12305,-7037,-12297,-7051,5,2)
  house(-12322,-7004,-12314,-7021,5,3,4.1,lime)
  house(-12308,-6990,-12316,-6979,5.3,2,3.5,rubble,thatch)
  house(-12322,-6975,-12331,-6961,5.2,2)
  inn(house(-12394,-6901,-12386,-6914,7,1,5.37),'HARCOURT ARMS',2.97)
  barn(-12405,-6919,-12388,-6910,5)
  house(-12415,-6892,-12409,-6903,6.6)
  house(-12369,-6880,-12358,-6875,6.2,2)
  barn(-12361,-6870,-12371,-6847,5.1)
  house(-12392,-6822,-12376,-6821,6)
  boundary([[-12407,-6850],[-12409,-6874],[-12425,-6881]])
  boundary([[-12390,-6832],[-12388,-6856],[-12388,-6875],[-12366,-6865]])
  for(const [x,z] of [[-12243,-7170],[-12277,-7174],[-12304,-7143],[-12285,-7136],[-12253,-7131],
    [-12244,-7104],[-12280,-7106],[-12234,-7163],[-12326,-7018],[-12300,-6982],[-12430,-6893],
    [-12407,-6842],[-12421,-6825],[-12411,-6708],[-12414,-6683],[-12422,-6666],[-12428,-6640]])
    tree(g,x,z,8+Math.abs(x%6),-z)
}

// OS 25-inch SP3813 plots 113, 152–154, 445 and 446. Inn names follow
// the plate. Heights, smaller plot divisions and domestic finishes inferred.
function village(g){
  inn(house(-12585,-6637,-12606,-6645,7,1,5.46),'WOODMAN INN',3.06)
  barn(-12607,-6640,-12613,-6625,5)
  barn(-12619,-6606,-12590,-6597,5)
  house(-12579,-6618,-12575,-6634,5,2,4.76,lime)
  house(-12543,-6611,-12562,-6620,6,3)
  house(-12563,-6661,-12547,-6652,6.4)
  barn(-12566,-6680,-12546,-6674,5.1)
  house(-12636,-6667,-12663,-6673,4.96,4,3.43,rubble,thatch)
  house(-12667,-6615,-12664,-6624,5)
  house(-12714,-6629,-12717,-6637,5)
  barn(-12688,-6571,-12685,-6560,6)
  house(-12509,-6624,-12483,-6613,5.7,3,4.78,lime,slate)
  house(-12472,-6599,-12461,-6592,6.2,2)
  house(-12457,-6613,-12438,-6604,5.6,2,3.76,rubble,thatch)
  barn(-12451,-6629,-12438,-6621,4.3)
  house(-12447,-6556,-12459,-6564,5.4,2)
  house(-12422,-6546,-12440,-6558,5.4,3,4.41)
  inn(house(-12389,-6526,-12376,-6516,7.3,1,5.2),'MASON’S ARMS',2.84)
  barn(-12380,-6537,-12368,-6530,5)
  house(-12405,-6424,-12407,-6440,7,2)
  barn(-12411,-6457,-12400,-6466,4.1)
  house(-12417,-6350,-12434,-6355,6.3,2,3.65,lime,thatch)
  house(-12534,-6422,-12554,-6434,6,2)
  barn(-12558,-6421,-12536,-6406,6)
  // Methodist chapel, west of plot 51.
  const chapel=range(-12314,-6531,-12313,-6556,8,5,3.19,rubble,slate)
  for(const x of [-9,-4.5,0,4.5,9])lights(chapel,x,1.34,1.53,2.29,2,.76)
  const front=face(chapel,-chapel.w/2,-4,-pi/2)
  door(front,0,1.24,2.68)
  lights(front,0,3.76,1.87,1.45,2,.84)
  boundary([[-12394,-6609],[-12412,-6616],[-12408,-6638]])
  boundary([[-12532,-6604],[-12567,-6626],[-12576,-6597],[-12585,-6600]])
  boundary([[-12608,-6653],[-12630,-6658],[-12655,-6634]])
  boundary([[-12418,-6583],[-12400,-6575],[-12365,-6552]])
  for(const [x,z] of [[-12646,-6614],[-12636,-6605],[-12624,-6619],[-12634,-6630],[-12650,-6602],[-12625,-6603],
    [-12618,-6611],[-12590,-6584],[-12531,-6629],[-12566,-6673],[-12444,-6596],[-12419,-6528],[-12307,-6547],
    [-12291,-6544],[-12272,-6552],[-12442,-6348],[-12564,-6410],[-12403,-6389]])tree(g,x,z,5+Math.abs(z%5),-x)
}

export function northLeigh(g){
  churchEnd(g)
  village(g)
  windmill(-12344.6,-6421.4)
  // NHLE 1052976, Gable and Windmill cottages. Omit later porches.
  house(-12347,-6490,-12329,-6484,5.6,2,3.39,rubble,thatch)
  barn(-12342,-6518,-12343,-6497,6.3)
  house(-12321,-6436,-12310,-6430,5.2)
  house(-12294,-6429,-12280,-6423,5.5,2)
  house(-12269,-6441,-12260,-6437,6.2)
  barn(-12251,-6451,-12244,-6477,4.8)
  house(-12235,-6455,-12233,-6479,6.2,3,4.84,lime)
  // NHLE 1199115, Ivy Cottage and Ivy Lodge. Exclude the regular
  // detached estate east of the farm whose date is uncertain.
  house(-12079,-6410,-12069,-6411,5.8,1,4.14,rubble,thatch)
  house(-12069,-6411,-12058,-6413,5.8,1)
  house(-12047,-6416,-12039,-6419,6)
  house(-12041,-6428,-12045,-6439,5.3)
  barn(-12025,-6377,-12019,-6361,5)
  house(-11765,-6459,-11771,-6473,6,2)
  barn(-11729,-6468,-11734,-6488,5.7)
  house(-11700,-6487,-11679,-6493,6,3,4.56,lime)
  house(-11678,-6493,-11661,-6499,6.2,2)
  house(-11600,-6444,-11607,-6456,5.5)
  barn(-11607,-6462,-11595,-6469,5.2)
  house(-12488,-5806,-12483,-5827,7.9,2,5.1)
  barn(-12493,-5829,-12521,-5834,6.4)
  barn(-12523,-5821,-12520,-5833,5)
  boundary([[-12487,-5802],[-12534,-5810],[-12526,-5840]])
  boundary([[-11765,-6453],[-11727,-6465],[-11731,-6482]])
  boundary([[-12301,-6442],[-12274,-6428],[-12279,-6417]])
  for(const [x,z] of [[-11755,-6472],[-11715,-6483],[-11639,-6507],[-11630,-6477],[-11609,-6477],
    [-12038,-6400],[-12053,-6444],[-12212,-6466],[-12244,-6431],[-12308,-6412],[-12315,-6475],
    [-12519,-5846],[-12540,-5821],[-12494,-5867]])tree(g,x,z,7+Math.abs(x%5),-z)
}
