import {casements} from '../../core/sash.js'
import {tree,broadleaf,standard} from '../../landscape/trees.js'
import {hedge} from './duckWest.js'
import {path,parcel,lawn,gravel,clay} from '../../landscape/cover.js'
import {run,face,door,opening,stack,sash,arch,pi,trim,slate,oak,iron,sides} from '../../architecture/range.js'
import {barn,boundary,house,inn,range,dormer,rubble,lime,stoneSlate,thatch,tile,brick} from './wolvercotHouses.js'

// Burleigh End, c.1910. NLS 25-inch SP4214 plots 268–277. Both inns
// are labelled, the post office is on the near side of the George.
// Hanborough Parish Appraisal pp.9–10 also records both inn names in
// 1775. Sign painting, glazing, garden entrances and lesser houses are
// interpretations. EA 1 m DSM/DTM gives ridges about 7.5 m at the Bell,
// 7–8 m at the school. Use the sheet for position, not the listing pins.
const green='#324d45'

function casement(f,x,y,w=1.43,n=3){
  casements(f.box,x,y,0,w,1.23,'#394349',lime,trim,n,3,1,f.cut?.(x,y,w,1.23))
  f.box(x,y+.709,.021,w+.26,.159,.168,oak)
}

// The timber braces, iron straps and colour of the boarded doors
// are inferred from their use in the courts.
function yardDoors(f,x,y,w,h){
  const wood='#74604a'
  for(const k of sides){
    f.box(x+k*(w/2+.09),y,.04,.19,h+.26,.23,oak)
    for(let j=0;j<6;j++)f.box(x+k*(j+.5)*w/12,y,.068,w/12-.009,h,.116,wood)
    for(const v of [-.36,.36]){
      f.box(x+k*w*.249,y+v*h,.156,w*.495,.107,.082,oak)
      f.box(x+k*w*.419,y+v*h,.211,w*.2,.053,.026,iron)
    }
    f.beam(x+k*w*.456,y-.35*h,.152,x+k*.06,y+.35*h,.152,.092,oak)
  }
  f.box(x,y+h/2+.11,.1,w+.55,.23,.26,oak)
}

// Two distinct narrow ranges behind the Bell on SP4214. Their long
// elevations face into the court. The long barn across the milestone
// fronts the manor homestead. Loading hatch and air slits are inferred.
function bellYard(g){
  const wing=range(-8471.5,-7777.7,-8466.6,-7759.2,5.07,4.42,2.57)
  const end=face(wing,wing.w/2,-2.54,pi/2)
  opening(end,0,3.52,1.29,1.3,2,2)
  opening(end,0,1.47,1.61,1.34,3,2)
  door(wing,3.21,1.07,2.18,green)
  for(const x of [-1.05,6.72]){
    casement(wing,x,1.51)
    casement(wing,x,3.56,1.19,2)
  }
  for(const x of [-7.62,-4.56])yardDoors(wing,x,1.16,2.47,2.82)
  stack(wing,1.37,6.72,-2.53,3,brick)
  stack(wing,8.51,6.68,-2.53,2,rubble)
  const loft=barn(-8476.9,-7743,-8488.2,-7740.1,6.15,3.7,stoneSlate)
  const west=face(loft,loft.w/2,-3.07,pi/2)
  yardDoors(west,0,3.55,1.49,1.92)
  west.box(0,4.93,.73,.19,.22,1.71,oak)
  west.beam(0,4.62,0,0,4.93,1.16,.12,oak)
  west.cyl(0,4.53,1.35,.024,.024,.66,iron,7)
  for(const k of sides)for(const x of [1.38,1.96])west.box(x*k,2.18,.032,.128,.61,.079,iron)
  parcel([[-8484,-7755],[-8487,-7769],[-8471,-7774],[-8467,-7760]],gravel)
  path([[-8480,-7752],[-8479,-7765]],3.04)
  // The west boundary turns in behind the Bell. Leave the yard mouth
  // open, with one mature tree in the back plot and lower orchard trees.
  hedge([[-8524,-7759],[-8528,-7770],[-8493,-7783],[-8489,-7777]],1.33)
  hedge([[-8462,-7785],[-8446,-7789],[-8441,-7797]],1.08)
  broadleaf(g,-8485,-7766,9.6,true)
  broadleaf(g,-8456,-7776,10.7,true)
  for(const [a,b] of [[-8520,-7760],[-8513,-7767],[-8506,-7766],[-8496,-7771],[-8502,-7775]])
    standard(g,a,b,5.4+Math.cos(a),'orchard',{spread:.47})
}

// NHLE 1367931. Lower late C18 addition to the west, central ridge
// stack, keyed window and late C19 canted bay at the eastern end.
function bell(){
  const f=range(-8504.1,-7752.2,-8493,-7755.3,6.19,4.87,2.57)
  for(const x of [-3.93,-.36,3.36])casement(f,x,3.83)
  for(const x of [-3.24,.24,3.79])opening(f.back,x,1.46,1.23,1.2,2)
  door(f,.67,1.04,2.31,green)
  opening(f,-2.82,1.4,1.72,1.3,3,2)
  arch(f,-2.82,2.1,.98,.27,.1,.19)
  f.box(-2.82,2.36,.16,.25,.32,.25,trim)
  const bay=face(f,3.51,.92)
  for(const k of sides){
    const wing=face(bay,k*1.02,-.45,k*.96)
    wing.box(0,.91,-.077,1.13,3.19,.18,rubble)
    opening(wing,0,1.44,.81,1.34,2,2)
  }
  bay.box(0,.92,-.44,1.44,3.31,.93,rubble)
  bay.obstacle(0,-.45,2.32,.99)
  opening(bay,0,1.44,1.42,1.34,3,2)
  bay.box(0,2.62,-.48,2.86,.16,1.25,slate,0,0,.24)
  bay.box(0,2.36,-.44,2.77,.148,1.16,trim)
  for(const k of sides){
    bay.box(k*.74,1.53,.079,.102,1.71,.14,green)
    f.cyl(k*5.59,2.33,.15,.053,.053,4.66,iron,8)
    f.box(k*5.59,4.65,.15,.24,.21,.23,iron)
  }
  // The listing distinguishes a brick-finished stone east stack.
  for(const y of [8.14,8.31,8.48,8.65])f.box(4.86,y,-3.09,1.01,.158,.77,brick)
  const lamp=face(f,-.36,.63)
  f.beam(-.36,2.86,.03,-.36,2.86,.67,.049,iron)
  lamp.box(0,2.61,0,.24,.34,.22,'#e5d7aa')
  for(const k of sides)lamp.box(0,2.61+k*.183,0,.31,.055,.29,iron)
  for(const k of sides)for(const t of sides)lamp.box(k*.117,2.61,t*.109,.027,.331,.027,iron)
  stack(f,-4.59,7.1,-3.09,3,brick)
  stack(f,4.86,7.32,-3.09,2,rubble)
  const west=range(-8510.5,-7750.5,-8504.1,-7752.2,5.39,4.54,2.53)
  door(west,-1.79,.93,2.17)
  casement(west,1.22,1.49)
  casement(west,.25,3.55)
  inn(f,'THE BELL',2.87)
  barn(-8493,-7755.3,-8488.4,-7756.7,3.72,2.8,stoneSlate)
  parcel([[-8510,-7745],[-8486,-7751],[-8488,-7757],[-8511,-7751]],gravel)
}

// NHLE 1052999. The five bays include the old centre door. Keep the
// lateral rear chimney, omit the modern porch and east extension.
function george(){
  const f=range(-8378.3,-7788,-8357,-7791.2,5.8,4.84,2.57)
  for(const x of [-8.5,-4.24,0,4.24,8.5]){
    casement(f,x,3.84,Math.abs(x)>8?1.57:1.15,Math.abs(x)>8?3:2)
    if(!x)door(f,x,1.2,2.3,'#522f25')
    else casement(f,x,1.39,1.61)
    if(x> -7)opening(f.back,x,1.44,1.13,1.21,2,1)
  }
  stack(f,-9.93,7.09,-2.9,2,rubble)
  f.box(6.24,2.71,-6.02,1.54,6.67,1.26,rubble)
  stack(f,6.24,6.73,-6.02,2,brick)
  f.obstacle(6.24,-6.08,1.57,1.31)
  inn(f,'GEORGE & DRAGON',2.87)
  barn(-8386,-7787,-8378.3,-7788,6.88,3.01,stoneSlate)
  barn(-8346,-7798,-8346,-7816,5.58,3.67)
  barn(-8340.4,-7812,-8320,-7813,4.35,3.04,stoneSlate)
  parcel([[-8384,-7780],[-8340,-7790],[-8340,-7812],[-8355,-7810],[-8355,-7790],[-8384,-7786]],gravel)
  const post=range(-8409.3,-7780.6,-8398,-7782.3,7.06,5.3,2.37,rubble,slate)
  for(const x of [-3.67,0,3.67])sash(post,x,4.15,1.25,1.49)
  door(post,-.71,1.01,2.32,green)
  opening(post,-3.52,1.46,2.61,1.61,3,2,green)
  opening(post,2.64,1.46,3.55,1.61,4,2,green)
  post.sign('POST OFFICE',0,2.75,.144,10.59,.64,green,'#efe1ba')
  for(const x of [-5.08,-2.02,.55,4.74]){
    post.box(x,1.39,.15,.191,2.62,.33,green)
    for(const y of [.3,2.34])post.box(x,y,.17,.31,.22,.42,green)
  }
  for(const y of [2.42,3.12])post.box(0,y,.19,10.84,.092,.51,green)
  for(const [x,w] of [[-3.54,2.96],[2.65,3.97]]){
    post.box(x,.26,.149,w,.66,.24,green)
    for(const k of sides)post.box(x+k*w*.239,.29,.29,w*.43,.35,.067,'#425f50')
  }
  post.box(-1.83,1.19,.17,.47,.75,.2,'#982f22')
  post.box(-1.83,1.39,.3,.36,.085,.11,iron)
  post.box(-1.83,1.09,.286,.26,.24,.03,trim)
  for(const k of sides)stack(post,k*4.85,7.44,-3.53,2,brick)
}

// NHLE 1052961. Three-bay late C17 house with gabled dormers,
// transomed upper lights and west cross-wing. Front foldyard, ball-
// capped gate pier, lower west ranges and facing detached barn.
function manor(g){
  const f=range(-8497,-7695,-8513.4,-7689.2,7.4,5.94,3.41)
  for(const x of [-5.4,0,5.4]){
    casement(f,x,4.48,1.39,2)
    if(x)casement(f,x,1.62,2.08,4)
    else door(f,x,1.31,2.42)
    dormer(f,x,5.91,stoneSlate)
    opening(f.back,x,4.55,1.31,1.52,2)
  }
  for(const k of sides)stack(f,k*7.38,8.91,-3.7,3,rubble)
  const wing=range(-8500.8,-7711.6,-8494.1,-7692.1,7.31,5.74,3.63)
  for(const x of [-6.82,0,6.83]){
    casement(wing,x,1.61)
    casement(wing,x,4.43)
    casement(wing.back,x,4.43,1.28,2)
  }
  for(const k of sides)stack(wing,k*9.24,9.15,-3.64,2,rubble)
  const end=face(wing,-wing.w/2,-3.65,-pi/2)
  casement(end,0,4.52,2.14,4)
  casement(end,0,1.57,2.14,4)
  house(-8452.7,-7712.6,-8456.8,-7730.3,5.63,1,4.2)
  barn(-8458.4,-7707.9,-8472.4,-7702.9,5.34,3.91,stoneSlate)
  barn(-8482.9,-7713.2,-8476.3,-7694.8,4.8,3.53,stoneSlate)
  boundary([[-8504.4,-7710.1],[-8507.7,-7722.4],[-8525.4,-7716.6],[-8520.5,-7701]],1.35)
  const pier=run(-8507,-7722.3,-8505.8,-7722.7)
  pier.box(0,.98,0,.64,2.76,.64,stoneSlate)
  for(const y of [.45,2.18,2.36])pier.box(0,y,0,.82,.16,.82,trim)
  pier.ball(0,2.79,0,.34,.34,.34,rubble)
  pier.obstacle(0,0,.68,.68)
  parcel([[-8524,-7716],[-8521,-7701],[-8503,-7707],[-8508,-7722]],lawn)
  // Open apron on the OS around the milestone. Keep the entrance to
  // the foldyard and the gate into the orchard clear of masonry.
  boundary([[-8494,-7736],[-8500,-7734.3]])
  boundary([[-8507,-7732],[-8528,-7725],[-8541,-7721]])
  boundary([[-8544,-7720],[-8577,-7708],[-8567,-7683],[-8533,-7695]])
  const marker=run(-8490.8,-7739.1,-8491.5,-7738.9)
  marker.box(0,.3,0,.64,1.37,.38,trim)
  marker.gable(0,.98,0,.38,.16,.64,trim,pi/2)
  marker.sign('WOODSTOCK 3',0,.78,.204,.57,.113,trim,iron)
  marker.sign('WITNEY 5',0,.58,.204,.54,.117,trim,iron)
  marker.obstacle(0,0,.65,.4)
  path([[-8505,-7742],[-8503,-7725],[-8500,-7714]],3.1)
  for(const [x,z] of [[-8562,-7711],[-8550,-7701],[-8567,-7694],[-8539,-7705],
    [-8438,-7744],[-8436,-7750],[-8426,-7745],[-8425,-7751]])tree(g,x,z,9.1+z%3,-x,x> -8440)
}

// OS school north of the former gravel pit. Open yard and rear block.
// Window groups and end gables are inferred.
function school(){
  const f=range(-8648.3,-7700.4,-8630,-7708.7,7.87,4.57,3.1,rubble,slate)
  for(const x of [-6.56,-2.14,2.27,6.63]){
    opening(f,x,2.34,2.18,2.87,3,4)
    opening(f.back,x,2.34,1.98,2.74,3,4)
  }
  for(const k of sides){
    const end=face(f,k*f.w/2,-3.94,k*pi/2)
    opening(end,0,3.19,2.82,3.64,4,5)
    for(const side of sides)end.beam(0,7.74,.12,side*4.08,4.56,.12,.16,trim)
    f.cyl(k*9.39,2.31,.15,.08,.08,4.7,iron,8)
  }
  const back=range(-8649,-7714.8,-8641,-7718.6,3.79,3.29,1.55,rubble,slate)
  door(back,-2.31,1.06,2.41,green)
  opening(back,1.31,1.66,1.53,1.87)
  boundary([[-8654,-7697],[-8662,-7714],[-8642,-7722]])
  boundary([[-8639,-7724],[-8625,-7730],[-8619,-7719]])
  parcel([[-8660,-7713],[-8625,-7728],[-8619,-7717],[-8653,-7698]],clay)
}

// Former cruck cottage at no. 76 (NHLE 1052963). Retain the paired
// plank doors and thatch. Roof openings approximate the swept dormers.
function ryles(){
  const f=range(-8834,-7624,-8849.3,-7618,6.16,3.08,3.79,rubble,thatch)
  for(const x of [-7,-1.32,2.53,7.2]){
    casement(f,x,1.41,x<0?1.51:1.07,x<0?3:2)
    dormer(f,x,3.04,thatch)
  }
  for(const x of [-4.21,4.8]){
    for(let i=-3;i<=3;i++)f.box(x+i*.139,1,.072,.133,2.36,.11,oak)
    for(const y of [.44,1.76])f.box(x-.18,y,.164,.56,.068,.057,iron)
    f.box(x,2.22,.043,1.52,.22,.18,oak)
  }
  for(const x of [-7.75,.24])stack(f,x,6.54,-3.08,2,brick)
  barn(-8831,-7625.2,-8834,-7624,3.92,2.66,tile)
}

export function burleighEnd(g){
  gardens(g)
  stationApproach(g)
  wesleyanNeighbours()
  ryles()
  school()
  bell()
  bellYard(g)
  george()
  manor(g)
  // NHLE 1052960 Old Farmhouse, three units with a C19 projection.
  const old=range(-8021,-7786.2,-8036.6,-7785.3,6.98,4.65,2.69)
  for(const x of [-4.65,4.54])for(const y of [1.54,3.69])casement(old,x,y,x<0?1.15:1.62,x<0?2:3)
  door(old,1.03,1.04,2.13)
  stack(old,-6.99,7.31,-3.49,2,rubble)
  stack(old,-.71,7.18,-3.49,3,brick)
  house(-8040,-7782,-8045,-7782,5,1,3.95,lime)
  barn(-8012,-7756,-8036,-7755,5.24,3.2)
  barn(-8038,-7758,-8038,-7777,4,2.91)
  // OS 25-inch rows east from the school, with breaks for yards.
  house(-8610,-7727,-8597,-7732,7.91,1,4.84)
  house(-8612.9,-7734.7,-8607,-7737,5,1,4.5,lime)
  house(-8582,-7729,-8566.7,-7732.3,6.97,2,5.21,rubble,slate)
  house(-8557,-7734.8,-8553.1,-7736,6.15,1,4.38)
  house(-8553.1,-7736,-8530,-7741.6,4.61,4,4.81)
  house(-8530,-7741.6,-8524.5,-7743.1,14.57,1,5.42,rubble,slate)
  house(-8522,-7746,-8510.8,-7750,6.04,2,4.37,lime)
  house(-8445.7,-7766.5,-8432.6,-7770.8,5.26,2,4.42)
  house(-8432.6,-7770.8,-8428.2,-7772,6.62,1,5.18,rubble,slate)
  house(-8396.8,-7782.6,-8386.1,-7785.8,5.84,2,4.45)
  house(-8380,-7760,-8390,-7758,5.71,1,4.95)
  house(-8343.9,-7755.9,-8360,-7750.5,4.93,2,4.58,lime)
  house(-8349,-7768.8,-8354.4,-7767,11.84,1,4.42)
  house(-8318,-7777.8,-8330,-7775.2,5.75,2,4.76)
  house(-8255,-7788,-8286,-7783.8,4.54,5,4.28)
  house(-8241,-7826,-8236,-7828,15.8,1,4.18)
  house(-8214,-7826,-8204,-7826,5.72,1,4.56,lime)
  house(-8207,-7859,-8187,-7851,6.41,2,4.83)
  house(-8184,-7824,-8174,-7834,6.32,2,4.75)
  house(-8164,-7831,-8145,-7818,6,2,4.76)
  for(const line of [
    [[-8611,-7726],[-8615,-7740],[-8588,-7752]],
    [[-8597,-7722],[-8593,-7723],[-8596,-7736]],
    [[-8559,-7733],[-8564,-7754],[-8535,-7765],[-8528,-7758]],
    [[-8526,-7743.6],[-8522,-7744.9]],[[-8484,-7754],[-8490,-7776],[-8470,-7781]],
    [[-8459,-7763],[-8447,-7767],[-8450,-7776]],
    [[-8426,-7774],[-8412,-7778],[-8418,-7804],[-8390,-7809]],
    [[-8443,-7750],[-8430,-7753],[-8422,-7734]],
    [[-8420,-7757],[-8394,-7765],[-8389,-7743]],
    [[-8380,-7768],[-8359,-7774]],[[-8344,-7778],[-8321,-7783]]
  ])boundary(line,.98)
  for(const args of [[-8595,-7738,-8570,-7750,3.46],[-8531,-7746,-8536,-7763,4.19],
    [-8487,-7771,-8471.8,-7775.2,5.14],[-8442,-7773,-8446,-7788,4.72],[-8392,-7803,-8416,-7798,3.39],
    [-8202,-7845,-8191,-7832,5.98],[-8179,-7857,-8164,-7874,7]])barn(...args)
}

function wesleyanNeighbours(){
  house(-9075.4,-7619,-9085,-7619.4,5.94,1,4.47)
  house(-9039.7,-7622.1,-9049.2,-7620.5,5.37,1,4.62)
  house(-9037.1,-7650.3,-9012.6,-7657.1,8.9,4,5.32,brick,slate)
  house(-9007.7,-7658.2,-9000,-7660.4,6.57,1,4.92)
  house(-8920,-7661.8,-8906,-7663.8,6.31,2,4.69)
  house(-8906,-7663.8,-8901,-7664,12.87,1,4.48,lime)
  barn(-8899,-7675,-8885,-7675,7.25,3.61)
  house(-9045,-7612.3,-9062,-7608.5,6.3,2,4.52)
  // Four detached houses on open allotment plots facing the Parish Hall.
  house(-8810,-7654,-8798,-7656,8.45,2,5.61,brick,slate)
  house(-8778,-7660,-8769.4,-7662.6,7.64,1,5.52,rubble,slate)
  house(-8753,-7667,-8744,-7669.8,8.31,1,5.22,lime,slate)
  house(-8732,-7673,-8722.4,-7675.2,10.06,1,5.67,brick,slate)
  house(-8706.4,-7679.7,-8697,-7682,8.47,1,4.89)
  house(-8672,-7692,-8663,-7696.1,8.19,1,5.09,brick,slate)
  const hall=range(-8766.4,-7644,-8780,-7640,6.79,4.91,2.59,rubble,slate)
  for(const x of [-5.04,-1.63,1.66,5.14])opening(hall,x,2.38,1.55,2.76,3,4)
  door(face(hall,hall.w/2,-3.4,pi/2),0,1.56,2.58,green)
  barn(-8748,-7650,-8766,-7644,4.66,3.36)
  barn(-8747,-7645,-8743,-7628,4.17,3.24)
  for(const line of [
    [[-8973,-7652],[-8947,-7654],[-8947,-7671],[-8919,-7678]],
    [[-8815,-7649],[-8819,-7686],[-8799,-7686],[-8794,-7653]],
    [[-8791,-7651],[-8798,-7686],[-8786,-7687],[-8778,-7654.3]],
    [[-8760,-7660],[-8766,-7691],[-8749,-7695],[-8739,-7665]],
    [[-8706,-7675.4],[-8717,-7705]],[[-8698,-7678.3],[-8678,-7687]]
  ])boundary(line,.76)
}

// SP4214, allotments 269 (behind Ryle's Cottage) and 276. Vary the
// colour and height of the drills. Bed widths, crops and toolsheds
// are inferred. The two plots of the old gravel pit stay open.
function gardens(g){
  const beds=[
    {colour:'#7b684c',height:0},{colour:'#788744',height:.23},
    {colour:'#63733a',height:.28},{colour:'#9b8c54',height:.12}
  ]
  parcel([[-8825,-7634],[-8796,-7637],[-8781,-7532],[-8793,-7525]],lawn)
  parcel([[-8249,-7791],[-8179,-7787],[-8176,-7764],[-8249,-7755]],lawn)
  for(let i=0;i<13;i++){
    const x=-8811+i*2.15,z=-7595-i*.34
    path([[x,z],[x+8,z+33]],1.53,beds[(i*3)%4])
    path([[x-4,z-23],[x-1,z-5]],1.51,beds[(i+1)%4])
  }
  for(let i=0;i<19;i++){
    const x=-8246+i*3.49,z=-7789+i*.28
    path([[x,z],[x+1.3,z+18]],2.26,beds[(i*3+1)%4])
  }
  path([[-8236,-7795],[-8235,-7764],[-8181,-7769]],1.29)
  path([[-8817,-7638],[-8811,-7596],[-8796,-7538]],1.35)
  for(const line of [
    [[-8830,-7633],[-8819,-7587],[-8794,-7523],[-8759,-7531],[-8771,-7626]],
    [[-8809,-7636],[-8796,-7637],[-8786,-7638]],
    [[-8741,-7619],[-8733,-7552],[-8758,-7544]],
    [[-8721,-7656],[-8695,-7664],[-8662,-7677]],
    [[-8652,-7683],[-8630,-7693],[-8597,-7707],[-8583,-7711]],
    [[-8802,-7686],[-8763,-7694],[-8738,-7700],[-8714,-7705],[-8689,-7714]],
    [[-8694,-7710],[-8685,-7687]],[[-8659,-7709],[-8650,-7699]],
    [[-8920,-7678],[-8940,-7675],[-8953,-7671],[-8962,-7671],[-8961,-7654]],
    [[-8850,-7660],[-8849,-7686],[-8821,-7686]],
    [[-8964,-7639],[-8885,-7647],[-8884,-7621]],
    [[-8380,-7766],[-8380,-7731],[-8368,-7693],[-8311,-7696],[-8309,-7742]],
    [[-8301,-7744],[-8295,-7747],[-8253,-7753]],
    [[-8248,-7754],[-8176,-7763],[-8180,-7784]],
    [[-8241,-7807],[-8252,-7839],[-8260,-7869]],
    [[-8216,-7806],[-8193,-7806],[-8181,-7811]],
    [[-8167,-7804],[-8157,-7803],[-8142,-7799],[-8137,-7826]]
  ])hedge(line,1.08)
  for(const [x,z] of [
    [-8819,-7628],[-8804,-7624],[-8788,-7620],[-8771,-7593],
    [-8783,-7556],[-8747,-7574],[-8734,-7558],[-8815,-7678],
    [-8799,-7672],[-8784,-7682],[-8768,-7676],[-8757,-7686],[-8737,-7684],
    [-8720,-7695],[-8690,-7701],[-8657,-7717],[-8679,-7696],[-8740,-7632],
    [-8953,-7660],[-8981,-7657],[-9014,-7674],[-8860,-7620],[-8889,-7626],
    [-8424,-7785],[-8415,-7794],[-8437,-7791],[-8367,-7806],[-8388,-7801],
    [-8359,-7761],[-8373,-7729],[-8365,-7716],[-8337,-7730],[-8311,-7741],
    [-8293,-7776],[-8298,-7750],[-8251,-7763],[-8145,-7811],[-8135,-7819]
  ])broadleaf(g,x,z,5.56+Math.sin(x)*1.18,true)
  // Orchard symbols on parcel 275 and the small stand at 272 south
  // of the manor. Keep the four conifers in plot 273 distinctive.
  for(const [x,z,h] of [[-8299,-7777,6],[-8296,-7744,6],[-8293,-7729,7],
    [-8306,-7709,6],[-8292,-7709,7]])standard(g,x,z,h,'orchard',{spread:.7})
  for(const [x,z,h] of [[-8453,-7653,8],[-8455,-7637,7],
    [-8439,-7639,8],[-8429,-7625,9],[-8443,-7623,9],[-8449,-7615,7]])
    broadleaf(g,x,z,h,true)
  for(const [x,z,h] of [[-8544,-7710,9],[-8523,-7718,11],[-8509,-7719,7.6],
    [-8472,-7723,10],[-8460,-7738,9],[-8435,-7724,9],[-8403,-7750,11.3],
    [-8369,-7759,8],[-8355,-7806,9],[-8320,-7804,11],[-8290,-7809,10.4],
    [-8692,-7658,8],[-8656,-7665,12],[-8629,-7671,11],[-8607,-7695,7],
    [-8765,-7671,7],[-8827,-7655,9],[-8853,-7671,8],[-8885,-7640,8.8],
    [-8898,-7636,9],[-8936,-7638,10],[-8960,-7625,9],[-8991,-7627,10]])
    broadleaf(g,x,z,h)
}

// Hanborough Parish Appraisal, p.10, undated view west from the
// railway bridge. Projecting crowns over the dip at the old farmhouse,
// wall to the south, open post and rail fencing opposite. SP4214
// parcel 228a is the wedge of orchard between road and cutting.
function stationApproach(g){
  for(const line of [
    [[-7981,-7790],[-8020,-7790],[-8037,-7789]],
    [[-8047,-7787],[-8059,-7786],[-8076,-7785],[-8099,-7783]],
    [[-8120,-7783],[-8153,-7785],[-8174,-7788]]
  ])boundary(line,.84)
  for(const [a,b,A,B] of [[-7981,-7804,-8043,-7802],[-8043,-7802,-8087,-7799],
    [-8091,-7799,-8115,-7797],[-8115,-7797,-8136,-7798]]){
    const count=Math.ceil(Math.hypot(A-a,B-b)/3.4)
    const point=i=>[a+(A-a)*i/count,b+(B-b)*i/count]
    for(let i=0;i<count;i++){
      const f=run(...point(i),...point(i+1))
      f.box(-f.w/2,.28,0,.14,1.64,.14,oak)
      for(const y of [.56,.99])f.box(0,y,0,f.w+.04,.114,.083,'#826e4d')
      f.obstacle(0,0,f.w,.16)
    }
  }
  for(const [x,z,h] of [[-7996,-7782,12],[-8003,-7785,15],[-8016,-7780,10],
    [-8049,-7815,13],[-8075,-7816,15],[-8053,-7777,8],[-8080,-7779,13],
    [-8102,-7781,11],[-8126,-7810,13],[-8145,-7774,10],[-8152,-7780,9],
    [-8199,-7817,10],[-8238,-7814,9],[-8253,-7812,12]])broadleaf(g,x,z,h,true)
  for(const [x,z] of [[-8058,-7825],[-8045,-7838],[-8033,-7842],[-8027,-7858],
    [-8051,-7857],[-8060,-7848],[-8068,-7873],[-8054,-7879],[-8042,-7887],
    [-8029,-7881],[-8011,-7887],[-7999,-7873],[-8015,-7865],[-8050,-7897],
    [-8049,-7913],[-8038,-7903],[-8021,-7901]])standard(g,x,z,5.98+Math.sin(z),'orchard',{spread:.7})
  hedge([[-8075,-7878],[-8055,-7819],[-7987,-7867]],1.17)
}
