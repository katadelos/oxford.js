import {tree} from '../../landscape/trees.js'
import {parcel,path,lawn,gravel} from '../../landscape/cover.js'
import {run,face,opening,door,trim,slate,pi,sides,iron,stack} from '../central/highSouthStone.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {house,sash,shell,sign,gable,boundary,belt,brick,red,stone,buff,green,outbuilding} from './oldHeadingtonFabric.js'

// New Headington c.1911. SP 5406, OS 25-inch. Headington History,
// Highfield Estate, New High Street and Windmill Road census returns.
// The southern revision includes the later military hospital. Retain
// the separate Wingfield buildings but leave the hospital field open.
// Rows are measured runs. Door pairings, garden gates, back elevations
// and finishes use the surviving brick and slate houses as a guide.
function terraces(s,ranges){
  for(const [a,b,A,B,n,d,h,c,style] of ranges){
    // Step longer terraces at party walls as the road climbs.
    if(n>5){
      const m=2*Math.floor((n+2)/4),x=a+(A-a)*m/n,z=b+(B-b)*m/n
      terraces(s,[[a,b,x,z,m,d,h,c,style],[x,z,A,B,n-m,d,h,c,style]])
      continue
    }
    const f=house(a,b,A,B,d,h,d*.341,c,n,style)
    const w=f.w/n,bays=Math.max(2,Math.round(w/3.23))
    // Boundary piers flank each gate. Recess the path and the gardens
    // from the flags, including the deep returns beside the bays.
    const setback=style==='bay'?3.3:1.6
    parcel([f.point(-f.w/2,0),f.point(-f.w/2,setback),f.point(f.w/2,setback),f.point(f.w/2,0)],lawn)
    for(let i=0;i<n;i++){
      const x=(i+.5)*w-f.w/2,side=i%2?-1:1,gap=x+(bays===2?side*w/4:0)
      path([f.point(gap,.04),f.point(gap,setback+.3)],1.04)
      for(const k of sides){
        const p=gap+.67*k
        f.box(p,.21,setback,.31,1.58,.31,c)
        f.box(p,1.04,setback,.41,.13,.41,trim)
        const end=x+k*w/2,length=Math.abs(end-p)
        if(length>.25){
          f.box((end+p)/2,.05,setback,length,1.2,.23,c)
          f.box((end+p)/2,.68,setback,length,.09,.31,trim)
        }
        f.obstacle((end+p)/2,setback,length+.28,.31)
      }
      if(i%3===1){
        const [x,z]=f.point(gap,-d-6)
        tree(s,x,z,5.71+Math.sin(a+i))
      }
    }
  }
}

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
  boundary([[3429,-323],[3430,-316]],.61,true)
  boundary([[3431,-312],[3432,-304],[3411,-300]],.61,true)
  tree(s,3421,-305,7.8)
  tree(s,3447,-333,8.9)
  path([[3424,-314],[3435,-316]],2.26)
  terraces(s,[
    [3389,-468,3387,-479,2,8.5,5.6,brick],[3416,-485,3421,-458,4,8.4,5.48,red],
    [3410,-397,3409,-405,1,10.4,5.88,brick,'bay'],
    [3427,-409,3429,-399,2,8.8,5.03,stone],[3431,-391,3433,-383,1,9,5.7,brick,'bay'],
    [3423,-340,3420,-359,3,8.64,5.37,brick],[3424,-324,3422,-338,2,7.7,4.96,stone],
    [3439,-340,3444,-305,6,7.8,5.49,red],
    [3434,-273,3430,-292,4,6,4.91,stone],[3439,-246,3434,-271,5,6.38,5.21,brick],
    [3447,-204,3440,-243,8,6.19,5.02,brick],[3449,-191,3447,-202,2,7.3,5.5,red],
    [3458,-229,3466,-181,8,7.05,5.27,brick],[3456,-134,3451,-164,6,7.8,5.47,red],
    [3471,-296,3450,-292,3,6,4.54,stone],
    [3552,-321,3520,-311,6,7.6,5.26,brick],[3518,-311,3493,-304,4,6.3,4.99,stone],
    [3591,-334,3571,-327,3,7.9,5.43,brick],
    [3514,-264,3563,-276,9,6,4.92,brick],[3550,-261,3525,-254,4,5.8,4.92,stone],
    [3539,-202,3515,-195,5,6,5.07,brick],[3581,-214,3563,-209,3,7.1,5.05,red],
    [3512,-161,3503,-190,5,7.4,5.23,brick],[3546,-156,3587,-165,8,6.48,5.08,stone]
  ])
  // Earlier village rooms in Church Street and the Mission Room.
  const room=run(3482,-260,3480,-267)
  shell(room,25,4.15,2.5,red,slate)
  lancet(room,0,1.03,2.55,2.97,3,1.04)
  const mission=run(3518,-214,3533,-218)
  shell(mission,6.4,3.93,2.31,brick,slate)
  for(const x of [-5,-1,2.9])opening(mission,x,2,2.1,2.29,3,1)
  door(mission,6,1.05,2.19)
  house(3460,-243,3469,-245,7.9,5.03,2.8,stone)
  house(3506,-230,3509,-218,6.5,4.95,2.41,brick,2)
  house(3588,-243,3593,-230,8.6,5.31,2.87,brick,2)
  for(const [x,z] of [[3408,-432],[3427,-454],[3443,-368],[3465,-282],[3508,-274],[3556,-298],
    [3541,-229],[3598,-200],[3497,-161],[3475,-204],[3455,-101]])tree(s,x,z,7.6)
}

// Windmill Road grew from 21 houses in 1901 to 104 by 1911. Preserve
// the gaps at East Road, Mattock's nursery and the southern school lane.
// Headington History, Windmill Road/Bateman Street (c.1914, pump on
// the west side), Headington Council School (opened in 1908).
function windmill(s){
  terraces(s,[
    [3570,-605,3583,-578,5,7.86,5.36,brick],
    [3590,-566,3597.5,-552,2,8.52,5.59,red,'bay'],
    [3579,-544,3566,-572,5,7.36,5.17,brick],
    [3595,-513,3581,-541,5,7.62,5.48,red,'bay'],
    [3616,-465,3597,-505,7,7.95,5.32,brick,'bay'],
    [3614,-510,3624,-487,4,8.77,5.53,brick],
    [3638,-418,3629,-438,3,8.5,5.61,red,'bay'],
    [3658,-369,3644,-405,6,7.77,5.27,brick],
    [3655.3,-427,3664,-406,4,8.24,5.45,brick,'bay'],
    [3684,-361,3700,-326,6,7.72,5.32,red],
    [3689,-304,3680,-321,3,8.23,5.52,brick],
    [3727,-264,3756,-204,10,8.02,5.19,brick],
    [3737,-205,3718,-243,6,8.8,5.65,red,'bay'],
    [3766,-188,3791,-137,9,7.97,5.52,brick,'bay'],
    [3793,-134,3811,-97,7,7.59,5.26,red],
    [3822,-74,3834,-48,5,8.29,5.54,brick],
    [3879,-112,3849,-101,5,8,5.12,red],
    [3665,-552,3644,-597,8,8.11,5.34,brick],[3660,-603,3669,-584,3,7.62,5.4,red],
    [3672,-579,3689,-539,7,7.95,5.35,brick],
    [3690,-497,3677,-524,5,7.89,5.39,brick],
    [3708,-483,3720,-457,4,7.88,5.61,red]
  ])
  house(3657,-339,3655,-345,9.5,5.44,2.42,brick)
  house(3711,-253,3705,-265,9,5.3,2.64,red,1,'villa')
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
  terraces(s,[
    [3335,-427,3333,-435,1,9,5.47,brick,'bay'],[3354,-369,3340,-412,7,8.5,5.59,brick,'bay'],
    [3351,-444,3358,-421,4,8.2,5.4,red],[3364,-379,3367,-369,2,7.9,5.29,stone],
    [3370,-306,3366,-325,3,8.52,5.32,brick],[3382,-325,3385,-306,3,9,5.54,red],
    [3383,-217,3374,-285,11,7.61,5.28,brick],
    [3389,-283,3396,-223,10,8.48,5.55,red],
    [3389,-102,3383,-151,8,8.19,5.49,brick,'bay'],
    [3406,-157,3415,-92,11,7.3,5.17,brick],
    [3404,12,3392,-82,15,7.88,5.28,red],[3419,-60,3428,-13,8,7.9,5.37,brick],
    [3324,85,3314,6,12,8.26,5.47,brick],
    [3344,52,3337,-30,13,7.35,5.3,red],
    [3357,-110,3362,-81,5,8.11,5.37,brick]
  ])
  for(const [a,b] of [[3348,-368],[3371,-331],[3384,-255],[3400,-217],[3390,-184],[3412,-94],
    [3407,-51],[3418,21],[3434,54],[3440,91]])tree(s,a,b,8.4)
  // The Old Road ridge. Keep the Long Stay hospital off the 1911 map.
  house(3141,-336,3158,-345,9.5,6.32,3.46,brick,1,'villa')
  house(3221,-272,3230,-256,7.4,5.62,2.76,stone,2)
  house(3081,-30,3079,-43,9.5,5.2,3.37,stone)
  outbuilding(3094,-32,3111,-34,6)
  for(const [a,b] of [[3168,91],[3194,91],[3219,92],[3244,94],[3322,100],[3410,112],[3464,125],[3510,125]]){
    house(a,b,a+14,b+1,10,6,3.16,brick,1,'villa')
    tree(s,a+5,b-18,9.4)
  }
  belt(s,[[3140,128],[3170,116],[3250,124],[3367,139],[3437,153]],11.21,13)
  // Wingfield Convalescent Home, 1872, red brick, Oxfordshire directory
  // p.129. Old Road south villas and Titup drawn from the OS boundaries.
  const home=house(3804,111,3838,111,9.6,6,3.35,red,1,'villa')
  gable(home,-12,7.4,6,3.7,brick)
  gable(home,12,7.4,6,3.7,brick)
  stack(home,10,8.84,-5,4,brick)
  house(3715,105,3739,105,8,4.86,3.33,brick,3)
  for(const a of [3468,3526,3572,3618,3661,3710,3752])house(a,166,a-15,166,10.8,6.16,3.41,brick,1,'villa')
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
}
