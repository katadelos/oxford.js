import {site} from '../../core/site.js'
import {run,face,opening,door,pi,sides,trim,slate} from '../../architecture/range.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {masonry} from '../../architecture/materials.js'
import {house,outbuilding,belt,boundary,sign,shell,stone,buff,lime,brick} from '../east/oldHeadingtonFabric.js'
import {path,parcel,lawn} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'

// St James, Aston, after Drinkwater's work of 1885–89. NHLE 1052435,
// SP 34223 03062. OS 25-inch plot 110 fixes the angle of the nave and
// the school. Spire height, dressings and stone slate colour inferred.
function stJames(s){
  const nave=run(-16794.8,3452.8,-16779.9,3446.6)
  const rear=shell(nave,8,6.8,3.97,stone,slate)
  for(const f of [nave,rear]){
    for(const x of [-6,-2,2,6])lancet(f,x,1.94,1.29,3.6,1,.92)
    for(const x of [-7.93,-4,0,4,7.93]){
      f.box(x,2.32,.18,.62,5.93,.63,buff)
      f.box(x,5.37,.18,.71,.23,.78,trim,0,0,.39)
    }
  }
  const cross=run(-16777.7,3451.1,-16770.1,3448)
  const back=shell(cross,19.3,6.88,3.86,buff,slate)
  for(const f of [cross,back]){
    door(f,0,1.51,2.36)
    f.cyl(0,4.9,.03,.98,.98,.32,trim,16,0,pi/2)
    f.cyl(0,4.9,.16,.76,.76,.15,stone,16,0,pi/2)
    for(const x of [-2.45,2.45])lancet(f,x,1.73,.99,3.6,1,.84)
  }
  const east=run(-16769.4,3441.6,-16764.4,3439.6)
  shell(east,6.65,5.81,3.22,stone,slate)
  lancet(face(east,east.w/2,-3.32,pi/2),0,1.17,3.37,4.49,3,1.36)
  const tower=site(0,0,-16798.68,3450.12,-.389)
  tower.block(0,0,5.3,5.3)
  masonry(tower,0,5.53,0,5.3,13.85,5.3,stone)
  for(const y of [.53,6.68,11.86,12.46])tower.box(0,y,0,5.65,.24,5.65,trim)
  for(let j=0;j<4;j++){
    const f=face(tower,0,0,j*pi/2)
    const outer=face(f,0,2.65)
    if(j===3)door(outer,0,1.91,3.16)
    else lancet(outer,0,1.64,1.11,3.3,1,.82)
    lancet(outer,0,7.66,1.55,3.54,2,.44,true)
    for(const k of sides)f.box(k*2.43,5.5,2.45,.65,13.42,.64,buff)
    f.gable(0,16.98,1.92,.25,1.04,1.41,trim,pi/2)
    lancet(face(f,0,1.99),0,15.38,.84,1.75,1,.37,true)
  }
  tower.cyl(0,19.21,0,.09,2.77,13.47,buff,8,0,0,pi/8)
  tower.cyl(0,26.19,0,.057,.09,1.46,'#4e4740',7)
  tower.box(0,26.54,0,.89,.097,.1,'#4e4740')
  parcel([[-16814,3430],[-16766,3410],[-16747,3443],[-16798,3463]],lawn)
  path([[-16795,3466],[-16796,3460],[-16803,3455],[-16802,3451]],1.67)
  boundary([[-16797,3464],[-16813,3430],[-16767,3410]],1.17)
  boundary([[-16792,3462],[-16750,3444]],1.17)
  belt(s,[[-16806,3433],[-16772,3419]],11,17)
  for(const p of [[-16796,3436,10],[-16759,3441,8],[-16781,3453,11]])tree(s,...p)
  const school=run(-16740,3439,-16731,3435)
  shell(school,24.2,4.57,3.27,buff,slate)
  for(const x of [-2,0,2])opening(school,x,2.36,1.31,2.62,3)
  const side=face(school,-4.92,-12,-pi/2)
  for(const x of [-8,-4,0,4,8])opening(side,x,2.42,1.56,2.38,3)
}

// Only frontage groups along the through roads in these intermediate
// villages. OS 25-inch, Aston cross BM 231.4, Duckend, Cote allotments
// and Hardwick mill green. Cottages, shop openings and barns approximate.
export function aston(s){
  stJames(s)
  const plinth=site(0,0,-16956.5,3469.4)
  for(const [y,w] of [[.09,2.16],[.3,1.71],[.52,1.19]])plinth.box(0,y,0,w,.23,w,stone)
  plinth.cyl(0,1.58,0,.19,.32,1.99,buff,8)
  plinth.obstacle(0,0,2.14,2.14)
  const inn=house(-16959.7,3484,-16976.2,3483,7.4,5.42,2.87,buff)
  sign(inn,'RED LION',4.49)
  house(-16959,3464,-16978,3463,6.4,5.39,2.65,stone,2)
  house(-16913,3470,-16893,3472,7.21,5.28,3.22,stone,2)
  house(-16910,3439,-16909,3449,5.3,4.62,2.4,lime)
  house(-16929,3443,-16929,3462,6,4.59,2.6,stone,3)
  house(-16930,3428,-16930,3439,5.7,4.4,2.2,brick)
  house(-17021,3464,-17002,3463,5.19,4.73,2.17,stone,3)
  house(-17044,3468,-17028,3467,5.6,4.52,2.44,lime,2)
  house(-17048,3486,-17064,3488,7.14,5.14,2.88,stone,2)
  house(-17111,3477,-17079,3474,6.15,5,2.6,buff,4)
  house(-17155,3461,-17143,3471,6.5,4.9,2.77,stone,2)
  house(-17172,3491,-17161,3498,5.36,3.62,3.04,stone,2,'thatch')
  outbuilding(-17165,3504,-17177,3495,5.01)
  house(-17181,3529,-17203,3541,6.94,4.97,2.92,stone,3)
  house(-17230,3552,-17241,3559,7,5.1,2.77,brick)
  house(-16897,3541,-16912,3525,6.34,4.93,2.6,stone,3)
  house(-16891,3527,-16873,3548,5.48,4.61,2.5,buff,4)
  house(-16860,3541,-16849,3553,6.35,4.96,2.52,brick,2)
  house(-16841,3564,-16825,3581,5,3.82,2.95,stone,3,'thatch')
  outbuilding(-16833,3507,-16807,3497,6.6)
  outbuilding(-16809,3525,-16826,3534,7.3)
  belt(s,[[-17108,3460],[-17054,3449]],8,11)
  belt(s,[[-16992,3518],[-17008,3576]],11)
  belt(s,[[-16847,3467],[-16821,3458]],10)
  house(-16909,3154,-16909,3137,6.18,4.72,2.52,stone,2)
  outbuilding(-16893,3136,-16869,3124,8.12)
  outbuilding(-16853,3118,-16844,3138,6.5)
  house(-15868,3308,-15845,3304,6.17,4.8,2.65,stone,3)
  house(-15924,3296,-15907,3293,5.6,4.49,2.39,brick,2)
  house(-15864,3402,-15864,3423,6,4.56,2.78,stone,3)
  house(-15845,3423,-15845,3405,6.32,4.91,2.94,stone,2)
  house(-15851,3493,-15839,3522,5.6,4.34,2.73,buff,4)
  house(-15844,3550,-15825,3544,7.41,5.67,3.22,stone)
  outbuilding(-15880,3577,-15853,3569,7.42)
  outbuilding(-15808,3640,-15818,3615,8.7)
  belt(s,[[-15983,3302],[-15952,3301]],9,11)
  belt(s,[[-15803,3637],[-15743,3759]],8,16)
  belt(s,[[-15675,3266],[-15513,3283]],9,25)
}

export function hardwick(s){
  house(-13123,443,-13143,436,5.5,4.37,2.79,buff,3)
  house(-13111,441,-13085,448,5.78,4.68,2.49,stone,4)
  house(-13074,450,-13048,453,5.3,4.54,2.52,brick,4)
  house(-13092,463,-13105,461,6.15,4.33,2.5,stone,2)
  house(-13047,471,-13071,472,5.5,4.49,2.68,buff,3)
  house(-13010,464,-13037,470,5.21,4.43,2.61,stone,4)
  house(-12991,444,-12971,448,5.31,4.59,2.54,brick,3)
  house(-12957,452,-12926,469,5.33,4.51,2.37,buff,5)
  house(-12935,482,-12959,469,5.3,3.89,2.6,stone,3,'thatch')
  house(-12911,502,-12929,488,6.35,4.62,2.38,stone,2)
  belt(s,[[-13080,425],[-13034,432],[-12988,431]],8)
  belt(s,[[-12961,430],[-12911,453]],10)
  belt(s,[[-12997,477],[-12971,484]],7)
  house(-12910,757,-12926,765,7.89,5,2.74,stone)
  outbuilding(-12920,733,-12889,717,8.72)
  outbuilding(-12887,744,-12896,725,8.21)
  path([[-12901,498],[-12928,547],[-12937,670],[-12948,730],[-12921,741]],3)
  belt(s,[[-13699,-31],[-13625,49],[-13592,148],[-13565,269]],11,17)
  belt(s,[[-13814,-216],[-13765,-154],[-13688,-78]],14,13)
}
