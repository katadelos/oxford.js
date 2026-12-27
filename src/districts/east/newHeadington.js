import {mattock} from './headingtonFields.js'
import {highfieldHouses,oldRoadHouses} from './newHeadingtonHighfield.js'
import {newHighStreet,newHeadingtonLanes} from './newHeadingtonHighStreet.js'
import {windmillHouses} from './newHeadingtonWindmill.js'
import {tree} from '../../landscape/trees.js'
import {parcel,path,lawn,gravel} from '../../landscape/cover.js'
import {run,face,opening,door,slate,pi,sides,iron,stack} from '../../architecture/range.js'
import {railedWall} from './newHeadingtonPlots.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {house,shell,sign,gable,boundary,belt,brick,red,stone,buff,green,outbuilding} from './oldHeadingtonFabric.js'

// New Headington c.1911. SP 5406, OS 25-inch. Headington History,
// Highfield Estate, New High Street and Windmill Road census returns.
// The southern revision includes the later military hospital. Retain
// the separate Wingfield buildings but leave the hospital field open.

// Highfield entry, Oxfordshire directory p.129 (Leicester 51834).
// Five bays and west porch, before the later chancel. EA 1 m DSM/DTM
// SP544067 gives the height of the steep nave roof at about 14.8 m.
function allSaints(s){
  const f=run(3412,-188.5,3436,-192.7)
  shell(f,9.4,9.46,5.28,red,slate)
  for(const k of sides){
    const wall=face(f,0,k>0?0:-9.4,k>0?0:pi)
    const aisle=face(wall,0,3.57)
    aisle.w=24
    shell(aisle,3.59,4.62,1.9,red,slate)
    for(let j=0;j<5;j++){
      const x=(j-2)*4.8
      lancet(aisle,x,1.27,2,3,2,1.04)
      for(const side of sides)lancet(wall,x+side*.69,6.55,.91,2.29,1,.66)
    }
    for(let j=-2.5;j<=2.5;j++){
      const x=j*4.7
      aisle.box(x,1.75,.31,.69,5.12,.66,brick)
      aisle.box(x,4.33,.33,.79,.19,.78,buff,0,0,.28)
      aisle.obstacle(x,.31,.69,.66)
    }
  }
  const west=face(f,-12,-4.7,-pi/2)
  for(const j of [-1,0,1])lancet(west,2.13*j,5.44,1.63,j?4.39:6.47,1,1.22)
  const porch=face(west,0,3.14)
  porch.w=4.3
  shell(porch,3.14,3.43,1.7,red,slate)
  lancet(porch,0,.06,2.36,3.23,1,1.2)
  path([[3396,-194],[3404,-194],[3408,-193]],2.56)
  boundary([[3402,-190],[3404,-175],[3443,-181],[3439,-212]],.47,true)
  parcel([[3399,-209],[3440,-213],[3443,-181],[3404,-175]],lawn)
  tree(s,3406,-207,9.41)
  tree(s,3436,-186,8.6)
}

function village(s){
  // High Street, west side. The chapel predates the 1932 Lime Walk
  // church. Headington History, Methodist Chapel, pre-1906 card notes,
  // Jackson's Oxford Journal 17 Nov 1888. Western Sunday school inferred.
  const chapel=run(3425,-309,3423,-320)
  shell(chapel,18.49,5.93,3.24,brick,slate)
  gable(chapel,0,10.73,5.88,3.52,red,6)
  for(const k of sides)lancet(chapel,k*3.07,1.62,1.43,3.61,1,.96)
  door(chapel,0,1.38,2.47,green)
  lancet(chapel,0,3.54,2.24,3.55,2,1.21)
  const hall=run(3405,-312,3404,-319)
  shell(hall,9.8,3.96,2.21,brick,slate)
  railedWall([3427.69,-321.14],[3428.52,-316.19])
  railedWall([3429.08,-313.47],[3430.12,-306.39])
  tree(s,3421,-305,7.8)
  tree(s,3447,-333,8.9)
  path([[3424,-314],[3435,-316]],2.26)
  newHighStreet()
  newHeadingtonLanes()
  // Earlier village rooms in Church Street and the Mission Room.
  const room=run(3482,-260,3480,-267)
  shell(room,25,4.15,2.5,red,slate)
  lancet(room,0,1.03,2.55,2.97,3,1.04)
  const mission=run(3518,-214,3533,-218)
  shell(mission,6.4,3.93,2.31,brick,slate)
  for(const x of [-5,-1,2.9])opening(mission,x,2,2.1,2.29,3,1)
  door(mission,6,1.05,2.19)
  for(const [x,z] of [[3408,-432],[3427,-454],[3443,-368],[3508,-274],[3556,-298],
    [3541,-229],[3598,-200],[3497,-161],[3485,-204],[3455,-101]])tree(s,x,z,7.6)
}

// Windmill Road grew from 21 houses in 1901 to 104 by 1911. Preserve
// the gaps at East Road, Mattock's nursery and the southern school lane.
// Headington History, Windmill Road/Bateman Street (c.1914, pump on
// the west side), Headington Council School (opened in 1908).
function windmill(s){
  windmillHouses()
  const school=run(3830,-237,3853,-247)
  shell(school,13,4.11,3.92,red,slate)
  for(let j=-2;j<=2;j++){
    opening(school,j*4.67,2.31,3.04,2.91,4,2)
    if(j%2===0)gable(school,j*4.67,4.48,4.13,2.41,brick,4.7)
  }
  for(const [a,b] of [[3827,-251],[3851,-262]]){
    const end=run(a,b,a-4,b-9)
    shell(end,6,3.91,2.19,brick,slate)
    door(end,0,1.31,2.27)
  }
  parcel([[3804,-237],[3822,-244],[3844,-269],[3861,-241],[3815,-218]],gravel)
  boundary([[3818,-227],[3829,-232]],1.07,true)
  const pump=run(3662,-371,3663,-371.5)
  pump.cyl(0,.78,0,.14,.18,1.95,iron,10)
  pump.cyl(0,1.82,0,.035,.25,.29,iron,10)
  pump.box(0,1.22,.22,.084,.08,.44,iron)
  pump.beam(0,1.65,0,.6,1.09,0,.055,iron)
  pump.obstacle(0,0,.35,.45)
  belt(s,[[3639,-289],[3660,-229],[3694,-169]],6.6,10)
  // Mattock's nursery glasshouses, plot 263. Glass colour inferred.
  for(const [a,b] of [[3575,-117],[3589,-120],[3603,-123]]){
    const glass=run(a,b,a+11,b-2)
    shell(glass,15,2.21,1.92,buff,'#798985')
    for(let i=-5;i<=5;i++)glass.box(i,1.3,.05,.89,1.64,.09,'#697a78')
  }
}

function highfield(s){
  allSaints(s)
  highfieldHouses()
  for(const [a,b] of [[3348,-368],[3371,-331],[3384,-255],[3400,-217],[3390,-184],[3412,-94],
    [3407,-51],[3418,21],[3434,54],[3440,91]])tree(s,a,b,8.4)
  // The Old Road ridge. Keep the Long Stay hospital off the 1911 map.
  house(3141,-336,3158,-345,9.5,6.32,3.46,brick,1,'villa')
  house(3221,-272,3230,-256,7.4,5.62,2.76,stone,2)
  house(3081,-30,3079,-43,9.5,5.2,3.37,stone)
  outbuilding(3094,-32,3111,-34,6)
  oldRoadHouses()
  for(const [a,b] of [[3169,73],[3219,73],[3272,76],[3305,71],[3414,91],[3466,95]])tree(s,a,b,9.4)
  belt(s,[[3140,128],[3170,116],[3250,124],[3367,139],[3437,153]],11.21,13)
  // Wingfield Convalescent Home, 1872, red brick, Oxfordshire directory
  // p.129. Old Road south villas and Titup drawn from the OS boundaries.
  const home=house(3804,111,3838,111,9.6,6,3.35,red,1,'villa')
  gable(home,-12,7.4,6,3.7,brick)
  gable(home,12,7.4,6,3.7,brick)
  stack(home,10,8.84,-5,4,brick)
  house(3715,105,3739,105,8,4.86,3.33,brick,3)
  for(const a of [4080,4111,4143,4175,4211,4241])house(a,115-(a-4080)*.055,a+11,114.4-(a-4080)*.055,8.33,5.36,2.82,brick,2)
  const crown=house(4196,136,4175,137,9.3,5.24,3,stone,2)
  sign(crown,'CROWN & THISTLE',5.89)
  outbuilding(4183,155,4201,153,6.3)
  belt(s,[[3767,119],[3789,124],[3851,123],[3886,118]],9.7,12)
}

export function newHeadington(s){
  village(s)
  windmill(s)
  highfield(s)
  mattock(s)
}
