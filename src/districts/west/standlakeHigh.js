import {run,face,pitch,arch,stack,opening,door,sides,pi,trim,iron} from '../central/highSouthStone.js'
import {house,outbuilding,shell,sign,sash,belt,boundary,stone,buff,brick,tile,lime,reed,bay,gable} from '../east/oldHeadingtonFabric.js'
import {hedge} from '../north/duckWest.js'
import {parcel,lawn,path} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'

const oak='#4c3a2d'

function studwork(f,w){
  f.box(0,3.24,.05,w,4.54,.13,lime)
  for(const y of [.93,2.97,5.49])f.box(0,y,.14,w,.19,.19,oak)
  const n=Math.round(w/.41)
  for(let j=0;j<=n;j++)f.box(w*(j/n-.5),3.24,.14,.123,4.51,.15,oak)
}

function canted(f,x){
  const b=face(f,x,.02)
  b.box(0,.13,.45,1.94,1.62,1.04,stone)
  b.box(0,1.69,.46,1.68,1.77,1.02,lime)
  b.box(0,2.7,.48,2.06,.24,1.16,tile)
  const front=face(b,0,.96)
  sash(front,0,1.68,1.54,1.73,2)
  for(const k of sides){
    const flank=face(b,k*1.16,.49,k*1.02)
    flank.box(0,.14,-.16,1.1,1.62,.41,stone)
    flank.box(0,2.7,-.1,1.22,.24,.59,tile)
    sash(flank,0,1.69,.82,1.72,1)
  }
  b.obstacle(0,.49,2.93,1.02)
}

// NHLE 1367889, No. 41. The Yate house with its nineteenth-century
// tripartite sashes. OS SP 396 030 parcel 101 and EA 1 m DSM ridge
// at 8 m. Door, stud spacing and colour of limewash are inferred.
function manor(){
  const f=run(-11299.1,3416.8,-11314.2,3430.7)
  const rear=shell(f,7.43,5.66,2.64,stone,tile)
  const hall=face(f,-7.15,0)
  studwork(hall,5.95)
  opening(face(hall,0,.24),0,1.91,2.24,1.34,3)
  hall.box(0,4.53,.29,2.41,1.37,.11,'#847564')
  for(let i=-2;i<=2;i++)hall.box(.54*i,4.53,.37,.108,1.46,.15,oak)
  const porch=face(f,-2.63,2.31)
  porch.w=3.25
  shell(porch,2.36,5.61,.22,stone,tile)
  gable(porch,0,3.26,5.49,1.51,lime,3.94)
  studwork(porch,3.22)
  door(face(porch,0,.23),0,1.42,2.35,oak)
  opening(face(porch,0,.24),0,4.17,2.19,1.57,4)
  for(const k of sides){
    const flank=face(porch,k*1.64,-1.15,k*pi/2)
    studwork(flank,2.24)
    opening(face(flank,0,.24),0,4.18,1.74,1.47,4)
    porch.beam(k*1.63,5.55,.27,0,7.02,.27,.19,oak)
    for(let i=0;i<2;i++){
      const x=k*(i+.5)*.54
      for(const j of sides)porch.beam(x+j*.24,4.74,.47,x,4.97,.47,.075,trim)
    }
  }
  gable(f,7.46,5.36,5.63,2.31,stone,4.58)
  for(const x of [1.61,7.31]){
    canted(f,x)
    sash(f,x,4.31,2.41,1.58,3)
  }
  for(const x of [-8,-3,1.24,6.72])sash(rear,x,4.35,1.26,1.41)
  stack(f,-9.46,7.89,-3.71,3,brick)
  stack(f,9.37,7.9,-3.71,4,stone)
  house(-11298,3435,-11302,3439,8.57,4.81,2.42)
  outbuilding(-11272,3431,-11278,3424,3.64)
  const barn=run(-11340,3452,-11356,3467)
  shell(barn,4.86,3.43,2.73,stone,reed)
  for(let i=0;i<29;i++)barn.box(i*.307-5.65,2.09,.063,.286,2.43,.16,'#5d4c3a')
  boundary([[-11315,3430],[-11327,3441],[-11340,3452]],1.72)
  boundary([[-11301,3417],[-11295,3410],[-11288,3403]],1.36)
  path([[-11314,3413],porch.point(0,0)],2.33)
}

// The Black Horse, NHLE 1283381. The 1673 inn, square bays added
// late C19 and the taller extension.
function horse(){
  const f=run(-11558.8,3654.6,-11568.3,3662.6)
  shell(f,6.22,3.62,2.58,stone,tile)
  door(f,0,1.16,2.18)
  sign(f,'BLACK HORSE',3.41,2.94)
  for(const k of sides){
    bay(f,k*3.27,2.57,2.37)
    const dormer=face(f,k*3.27,.08)
    dormer.box(0,3.96,-.55,1.66,1.31,1.11,stone)
    pitch(face(dormer,0,-.55,pi/2),0,4.57,0,1.47,1.78,.78,tile,stone)
    opening(dormer,0,3.98,1.16,.95,2)
    stack(f,5.7*k,5.91,-3.11,2,brick)
  }
  const addition=face(f,f.w/2+1.92,-.05)
  addition.w=3.82
  shell(addition,6.18,5.21,1.99,stone,tile)
  sash(addition,0,4.16,1.24,1.29)
  sash(addition,0,1.51,1.29,1.43)
  house(-11554,3672,-11560,3666,5.49,4.78,2.22)
  outbuilding(-11561,3676,-11567,3670,4.14)
  outbuilding(-11552,3687,-11562,3679,4.56)
  house(-11536,3705,-11549,3692,5.31,3.95,2.42,stone,2,'thatch')
  // The Limes, 87 High Street. VCH XIII, Standlake, introduction.
  // Access past the Black Horse, with the 11 m roof on the DSM
  // behind the Poplar Cottage lettering. Elevation facing the drive.
  const f87=run(-11534,3708,-11537,3717)
  shell(f87,12.72,8.29,2.89,buff,tile,true)
  for(const x of [-3,0,3]){
    for(const y of [4.38,7.06])sash(f87,x,y,1.24,1.55)
    if(x)sash(f87,x,1.52,1.28,1.62)
  }
  door(f87,0,1.34,2.19)
  arch(f87,0,2.22,.77,.53)
  f87.box(0,2.96,.47,2.33,.2,1.14,trim)
  for(const k of sides){
    stack(f87,k*2.93,10.14,-6.36,3,brick)
    const wing=face(f87,k*f87.w/2,-6.36,k*pi/2)
    for(const x of [-3.5,0,3.5])for(const y of [1.52,4.38,7.06])sash(wing,x,y,1.24,1.52)
  }
  path([[-11610,3678],[-11596,3688],[-11554,3707],f87.point(0,1)],2.94)
  hedge([[-11524,3725],[-11564,3709],[-11598,3695]])
}

// Lincoln Farmhouse (NHLE 1053154). Four bays, timber entry porch
// and a gabled cross wing with render over the framing.
function lincoln(){
  const f=run(-11502.6,3612,-11521.1,3627.2)
  shell(f,6.04,5.25,2.51,stone,tile)
  const right=face(f,8.89,.08)
  right.box(0,3.95,.06,5.75,2.59,.18,lime)
  gable(right,0,5.8,5.24,2.45,lime,6.98)
  for(const x of [-9.14,-3.27,2.88,8.88]){
    const b=face(f,x,x>7?.26:0)
    opening(b,0,4.08,1.25,1.31,2)
    if(x===-3.27){
      door(b,0,1.15,2.27)
      opening(face(b,0,.2),0,1.74,.82,.73,2)
      for(const k of sides)b.box(k*.99,1.23,1.02,.16,2.62,.16,oak)
      pitch(face(b,0,.49,pi/2),0,2.56,0,1.56,2.37,.73,tile,stone)
    }else sash(b,0,1.47,1.41,1.52)
  }
  stack(f,-11.03,7.35,-3,2,stone)
  stack(f,2,7.33,-3,2,stone)
  f.box(12.11,3.11,-3.86,1.29,7.95,1.73,stone)
  stack(f,12.11,6.79,-3.86,3,stone)
  f.obstacle(12.11,-3.86,1.29,1.73)
  house(-11509,3638,-11515,3632,5.4,3.66,2.65,stone,1,'thatch')
  outbuilding(-11489,3641,-11502,3626,5.15)
  outbuilding(-11481,3635,-11488,3642,4.44)
  outbuilding(-11483,3614,-11493,3600,4.46)
  outbuilding(-11476,3583,-11488,3593,4.35)
  boundary([[-11502,3612],[-11498,3609],[-11491,3603]],1.49)
}

// Bell and post office plots from the OS. Kelly’s, Standlake, p.321,
// gives William Johnson as sub-postmaster. Inn front and shop lights
// inferred, no conjectural proprietor's name on the signs.
function bell(){
  const f=run(-11210.5,3322.4,-11222.5,3334.4)
  shell(f,8.01,5.11,2.88,buff,tile)
  for(let i=-2;i<=2;i++){
    const x=i*3.34
    if(i===0)door(f,0,1.22,2.27)
    else opening(f,x,1.38,1.79,1.27,3)
    opening(f,x,4.06,1.33,1.16,2)
  }
  sign(f,'THE BELL',3.13,2.91)
  for(const k of sides)stack(f,k*7.9,7.47,-4,3,brick)
  outbuilding(-11196,3345,-11206,3335,4.17)
  outbuilding(-11194,3360,-11205,3349,3.82)
  outbuilding(-11198,3365,-11213,3350,4.11)
  const po=house(-11439,3554,-11446,3559,10.6,4.91,2.54,stone)
  sign(po,'POST OFFICE',3.36,2.89)
  po.box(-3.89,1.43,.18,.56,.89,.33,'#8f3424')
  po.box(-3.89,1.66,.36,.41,.062,.04,iron)
  outbuilding(-11434,3567,-11443,3575,5.67)
}

// Cottages, returns and detached sheds. Follow the individual bends
// and intervals on OS plots 72–76, 101–109 and 139. Glazing and
// thatch on the smaller ranges are representative.
export function standlakeHigh(s){
  horse()
  lincoln()
  manor()
  bell()
  // West side from the Green to the orchard land.
  house(-11164,3233,-11155,3213,5.55,4.2,2.51,stone,2)
  outbuilding(-11181,3216,-11171,3222,4.01)
  house(-11230,3315,-11214,3299,5.84,4.03,2.8,stone,2,'thatch')
  outbuilding(-11225,3300,-11233,3291,3.83)
  house(-11214,3299,-11202,3287,4.24,4.19,2.38)
  house(-11246,3331,-11238,3324,4.84,3.95,2.51,stone,1,'thatch')
  house(-11249,3298,-11240,3292,5.25,4.87,2.5,brick)
  outbuilding(-11261,3339,-11269,3332,4.42)
  house(-11291,3360,-11276,3345,6.3,3.78,2.73,stone,2,'thatch')
  outbuilding(-11345,3369,-11332,3356,4.47)
  outbuilding(-11302,3383,-11332,3356,6.28,3.91)
  outbuilding(-11312,3403,-11299,3390,4.6)
  house(-11364,3448,-11357,3434,5.82,4.08,2.45,stone,1,'thatch')
  house(-11400,3461,-11390,3450,5.67,4.9,2.81)
  house(-11419,3468,-11410,3479,4.7,4.52,2.17)
  outbuilding(-11429,3471,-11415,3457,5.11)
  outbuilding(-11436,3517,-11424,3506,3.62)
  house(-11457,3524,-11451,3519,8.85,4.87,2.41)
  house(-11478,3536,-11469,3529,6.05,3.97,2.57,buff,1,'thatch')
  house(-11582,3596,-11568,3588,5.72,4.55,2.39)
  house(-11562,3589,-11552,3582,5.3,4.12,2.72,stone,1,'thatch')
  outbuilding(-11558,3570,-11552,3579,4.72)
  outbuilding(-11549,3571,-11542,3581,4.01)
  // East side, including Lock’s Cottage (NHLE 1283422).
  house(-11109,3197,-11127,3216,5.05,4.62,2.46,stone,3)
  house(-11131,3215,-11136,3224,5.64,3.77,2.66,lime)
  outbuilding(-11136,3231,-11124,3240,3.81)
  house(-11147,3243,-11155,3251,6.63,4.74,2.68,stone)
  house(-11164,3272,-11171,3279,10.82,4.52,2.96,stone)
  outbuilding(-11148,3262,-11132,3276,4.33)
  outbuilding(-11158,3294,-11150,3289,3.96)
  outbuilding(-11153,3294,-11132,3314,5.46)
  outbuilding(-11146,3326,-11134,3316,4.25)
  const locks=run(-11188,3300,-11197,3310)
  shell(locks,6.27,3.44,2.59,stone,tile)
  door(locks,.43,1.02,2.12,oak)
  for(const k of sides){
    opening(locks,4.14*k,1.28,1.61,1.13,3)
    stack(locks,2.32*k,5.58,-3.14,2,stone)
  }
  gable(locks,-2.44,1.52,4.03,.7,stone,1.95)
  locks.box(-2.44,3.64,-.47,1.51,1.01,1.07,stone)
  opening(face(locks,0,.09),-2.44,3.67,1.03,.75,2)
  outbuilding(-11198,3325,-11191,3333,5.22)
  house(-11237,3349,-11248,3360,8.24,5.08,2.97)
  outbuilding(-11219,3371,-11233,3359,4.87)
  house(-11249,3362,-11260,3374,6.91,3.82,2.92,buff,2,'thatch')
  outbuilding(-11269,3380,-11280,3391,4.13)
  outbuilding(-11257,3397,-11265,3389,3.88)
  house(-11377,3495,-11384,3505,6.12,4.98,2.38)
  outbuilding(-11322,3468,-11329,3462,3.84)
  // Garden walls, pumps and orchards either side of High Street.
  boundary([[-11228,3331],[-11240,3343],[-11251,3354]],1.06)
  boundary([[-11361,3451],[-11370,3460],[-11391,3481]],1.18)
  boundary([[-11431,3547],[-11414,3530],[-11388,3502]],1.04)
  hedge([[-11331,3455],[-11274,3510],[-11205,3431]])
  hedge([[-11371,3423],[-11429,3368],[-11401,3342]])
  hedge([[-11529,3612],[-11539,3595],[-11544,3586]])
  for(const [a,b] of [[-11254,3398],[-11337,3377],[-11551,3669],[-11431,3570]]){
    const p=run(a-.6,b,a+.6,b)
    p.cyl(0,.49,0,.125,.16,1.64,'#394b42',8)
    p.cyl(0,1.34,0,.13,.19,.21,iron,7)
    p.beam(0,1.23,0,.62,.69,0,.066,iron)
    p.box(-.22,1.04,0,.38,.12,.12,iron)
    p.obstacle(0,0,.36,.36)
  }
  parcel([[-11418,3573],[-11348,3506],[-11260,3577],[-11366,3620]],lawn)
  for(let i=0;i<5;i++){
    belt(s,[[-11396+i*11,3570+i*9],[-11342+i*11,3518+i*9]],5.92,10.8)
    belt(s,[[-11336+i*14,3279+i*11],[-11388+i*14,3325+i*11]],6.27,12.6)
  }
  for(const line of [[[-11471,3421],[-11412,3378],[-11382,3352]],[[-11337,3473],[-11305,3498]],
    [[-11469,3604],[-11418,3675]],[[-11179,3355],[-11150,3386]],[[-11251,3306],[-11301,3266]]])belt(s,line,10.16,14)
  tree(s,-11313,3408,11.8)
  tree(s,-11298,3439,9.4)
}
