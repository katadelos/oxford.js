import {run,face,stack,opening,door,arch,pi,sides,iron} from '../central/highSouthStone.js'
import {house,outbuilding,shell,belt,boundary,stone,buff,brick,tile} from '../east/oldHeadingtonFabric.js'
import {path,parcel,lawn,clay} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'
import {hedge} from '../north/duckWest.js'
import {churchEnd} from './standlakeChurch.js'
import {standlakeHigh} from './standlakeHigh.js'
import {standlakeMills} from './standlakeWater.js'
import {brighthampton} from './standlakeFarms.js'
export {standlakeDeck} from './standlakeWater.js'

export const standlakeViews=[
  ['Standlake',-11243,3339,49,5],
  ['Standlake Manor',-11318,3416,113,6],
  ['St Giles, Standlake',-11262,2896,311,12],
  ['Church End, Standlake',-11161,3028,287,5],
  ['The Green, Standlake',-11129,3181,311,6],
  ['Black Horse, Standlake',-11574,3656,105,8],
  ['Rack End',-10883,3314,293,5],
  ['Church Mill, Standlake',-11355,2702,29,7],
  ['Broad Bridges',-10608,3551,71,4],
  ['Gaunt House',-10254,3281,308,6],
  ['Brighthampton',-12595,2905,282,5],
  ['Brighthampton Baptist Chapel',-12319,3087,74,6],
  ['Standlake from above',-11650,3840,39,-34,364]
]

// Gaunt House. NHLE 1048951, SP 40729 03234. Stone slated hips
// over an earlier H-plan. Original opening positions reconstructed
// in the altered right bay. The OS identifies a dry moat.
function gaunt(s){
  const f=run(-10276.8,3279.8,-10255.8,3264.1)
  const rear=shell(f,7.62,5.88,2.79,stone,tile,true)
  for(let i=-2;i<=2;i++){
    const x=i*5.17
    opening(f,x,4.39,2.06,1.46,3)
    if(i===1){
      door(f,x,1.43,2.38)
      arch(f,x,1.91,.87,.62)
      for(const y of [.47,1.98])f.box(x,y,.18,1.17,.082,.07,iron)
    }else opening(f,x,1.64,2.14,1.93,3,2)
    if(Math.abs(i)<2)opening(rear,-x,4.39,1.53,1.31,2)
  }
  for(const k of sides){
    const wing=face(f,k*9.8+3.16,-10.97,pi/2)
    wing.w=6.86
    shell(wing,6.32,5.81,2.46,stone,tile,true)
    const side=face(f,k*12.96,-7.12,k*pi/2)
    for(const x of [-4.64,0,4.64]){
      opening(side,x,1.49,1.75,1.77,3)
      opening(side,x,4.32,1.63,1.43,3)
    }
    stack(wing,0,8.12,-3.08,2,stone)
  }
  stack(f,-6.21,8.25,-3.81,3,stone)
  f.box(3.74,3.49,-7.86,1.82,8.11,1.37,stone)
  f.obstacle(3.74,-7.86,1.82,1.37)
  stack(f,3.74,7.49,-7.86,3,buff)
  f.cyl(0,9.07,-3.8,.16,.31,.96,buff,8)
  f.ball(0,9.66,-3.8,.19,.22,.21,buff)
  outbuilding(-10253,3244,-10224,3222,6.64,4.06)
  outbuilding(-10229,3213,-10262,3185,5.23,3.87)
  outbuilding(-10267,3207,-10261,3196,4.28)
  outbuilding(-10217,3251,-10234,3232,4.39)
  outbuilding(-10231,3269,-10215,3258,4.66)
  outbuilding(-10229,3292,-10236,3303,6.45)
  parcel([[-10321,3259],[-10285,3229],[-10251,3268],[-10287,3296]],lawn)
  path([[-10245,3284],[-10251,3278],f.point(5.17,0)],2.6)
  path([[-10289,3307],[-10368,3197],[-10355,3185],[-10307,3243],[-10274,3219]],4.62,clay)
  boundary([[-10296,3216],[-10246,3273],[-10242,3276]],1.41)
  belt(s,[[-10290,3287],[-10348,3214],[-10361,3198]],13.2,13.5)
  belt(s,[[-10238,3179],[-10188,3153],[-10176,3154]],11.2,15)
}

// Narrow groups along the upper bank above Rack End. Long gaps
// between yards on parcels 142, 143 and 144 are intentional.
function rackEnd(s){
  house(-11099,3181,-11088,3163,4.98,4.1,2.81,stone,2,'thatch')
  house(-11094,3185,-11086,3173,4.66,4.26,2.23)
  outbuilding(-11076,3177,-11063,3156,4.68)
  house(-11072,3199,-11064,3190,5.51,4.77,2.52)
  house(-11030,3227,-11024,3218,4.67,3.79,2.48,stone,1,'thatch')
  outbuilding(-10914,3290,-10894,3263,4.64)
  house(-10899,3295,-10872,3308,5.67,4.52,2.29,stone,4)
  outbuilding(-10888,3291,-10884,3284,4.51)
  house(-10861,3314,-10848,3322,5.26,3.94,2.61,stone,2,'thatch')
  house(-10824,3330,-10803,3342,5.12,4.85,2.61,buff,3)
  house(-10792,3352,-10773,3360,5.16,4.72,2.44,stone,2)
  outbuilding(-10773,3351,-10768,3337,3.89)
  outbuilding(-10766,3361,-10760,3348,4.05)
  outbuilding(-10787,3409,-10805,3401,4.22)
  house(-10746,3396,-10756,3391,4.91,3.92,2.62,stone,1,'thatch')
  house(-10719,3407,-10738,3397,5.08,4.61,2.37,brick,3)
  boundary([[-10802,3349],[-10828,3335]],1.14)
  hedge([[-11053,3211],[-10936,3275],[-10920,3285]])
  hedge([[-10810,3370],[-10834,3422],[-10754,3451]])
  hedge([[-10905,3314],[-10941,3363],[-10862,3402],[-10828,3354]])
  belt(s,[[-10814,3312],[-10748,3305],[-10690,3338]],9.8,16)
  belt(s,[[-11129,3133],[-11083,3137],[-11055,3116]],9.29,13)
  tree(s,-11022,3207,9.8)
  tree(s,-10749,3365,11.3)
  tree(s,-10701,3392,9.2)
}

export function standlake(s){
  churchEnd(s)
  standlakeHigh(s)
  standlakeMills(s)
  gaunt(s)
  rackEnd(s)
  brighthampton(s)
}
