import {bamptonEdges} from './bamptonEdges.js'
import {bamptonChurch} from './bamptonChurch.js'
import {bamptonMarket} from './bamptonMarket.js'
import {arch,door,face,opening,run,sides,slate,stack,trim} from '../central/highSouthStone.js'
import {boundary,brick,buff,gable,house,lime,outbuilding,sash,shell,sign,stone,tile} from '../east/oldHeadingtonFabric.js'
import {tree} from '../../landscape/trees.js'
import {gravel,lawn,parcel,path} from '../../landscape/cover.js'

export const bamptonViews=[
  ['Bampton',-19504,3300,224,7],
  ['Bampton Town Hall',-19544,3336,51,6],
  ['Talbot Inn, Bampton',-19525,3326,205,5],
  ['Bampton High Street',-19322.5,3316,289,2],
  ['Bampton Bridge Street',-19709,3480,252,8],
  ['Bampton Mill Green',-19753,3567,143,4],
  ['Bampton Broad Street',-19593,3171,169,3],
  ['Bampton Church Green',-19685,3245,324,7],
  ["St Mary's, Bampton",-19696,3205,311,18]
]

// OS SP3103, Broad Street and Church Street. Keep the narrowing at
// the inn and the open green to the north. Heights follow the EA DSM,
// distribution of doors and windows on secondary ranges inferred.
function broadStreet(s){
  parcel([[-19610,3091],[-19623,3094],[-19621,3157],[-19612,3195],
    [-19606,3228],[-19591,3231],[-19597,3181]],lawn)
  // West ranges stepped behind the green.
  house(-19626.9,3101.7,-19630.1,3089.4,17.32,5.8,3.29,stone)
  house(-19620,3120,-19626.9,3101.7,5.67,5.14,3.01,stone,3)
  house(-19615,3148,-19618.6,3124.3,6.18,5.34,3.19,buff,3)
  house(-19612,3163,-19614.9,3148,16.41,6.12,3.44,buff,1,'villa')
  house(-19607.1,3185.5,-19612,3163,7.42,5.33,3.23,stone,3)
  house(-19604.7,3198.2,-19607.1,3185.5,9.43,5.22,3.2)
  house(-19603.4,3206.7,-19604.7,3198.2,8.7,5.75,3.16,lime)
  house(-19599.8,3233.2,-19601.4,3213.4,12.88,5.84,3.17,stone,3)
  outbuilding(-19623,3213.6,-19607.4,3213,3.79)
  outbuilding(-19657,3131,-19641,3130,3.51)
  for(const [a,b] of [[-19612,3095],[-19612,3128],[-19605,3166],[-19600,3193]])tree(s,a,b,10.2)
  // East ranges.
  house(-19594,3083.4,-19598.6,3099.9,8.83,5.14,3.36)
  house(-19598.75,3102.5,-19597.8,3119.3,6.25,5.63,2.97,stone,3)
  house(-19597.8,3119.3,-19595,3139.6,6.58,4.94,2.74,buff,4)
  outbuilding(-19590,3150,-19584.1,3149,6.06)
  house(-19591.3,3155.6,-19590.1,3160.8,11.45,5.08,2.44,buff)
  house(-19589.9,3161.2,-19586.5,3175.5,9.04,5.19,2.84,stone,3)
  house(-19586.5,3175.5,-19585,3186,6.16,4.53,3.71,stone,1,'thatch')
  house(-19585,3186,-19582.7,3199,10.09,6.23,3.48,buff,1,'villa')
  house(-19582.7,3199,-19581.3,3207.4,9.43,5,3.04,stone)
  house(-19580.6,3210.2,-19578.7,3225.7,6.35,5.65,2.84,stone,2)
  outbuilding(-19561,3151,-19574,3153,4.14)
  outbuilding(-19544,3080,-19541,3092,5.09)
  outbuilding(-19546,3209,-19543,3218,5.41)
  boundary([[-19578,3208],[-19541,3198],[-19548,3151],[-19562,3120]],1.68)
  boundary([[-19595,3141],[-19593,3153]],1.38)
  path([[-19587,3201],[-19609,3205],[-19644,3211]],1.52)
  path([[-19622,3155],[-19603,3150]],1.26)
}

function churchStreet(){
  house(-19684.5,3238.7,-19663,3237.4,8.21,5.54,3.39,stone,3)
  house(-19662,3237,-19650,3236.7,8.3,5.68,3.16,buff)
  house(-19685,3208,-19681,3230,5.26,4.81,2.87,stone,3)
  house(-19670,3206,-19645,3203,8.61,6.62,3.33,buff,1,'villa')
  outbuilding(-19641,3169,-19637,3195,5)
  outbuilding(-19621,3234,-19614.7,3234,10)
  boundary([[-19647,3236],[-19619,3234],[-19619,3210],[-19644,3211]],1.49)
  boundary([[-19686,3207],[-19686,3199],[-19683,3199]],1.38)
  house(-19670,3252,-19684,3253.3,6.18,4.86,3.21,stone,3)
  house(-19639,3245.75,-19661,3248.3,6.91,5.38,2.81,buff,3)
  outbuilding(-19673.1,3277,-19665,3273,4.12)
  outbuilding(-19668,3265.1,-19678,3268,3.42)
  // Smithy with wide timber gates, beside the turn into Cheapside.
  outbuilding(-19605.3,3244.7,-19623.3,3245.5,5.77,3.92,2.44)
  const smithy=run(-19595.2,3244.3,-19605.3,3244.7)
  shell(smithy,5.76,3.75,2.79,stone,slate)
  for(const k of sides){
    smithy.box(k*.97,1.33,.055,1.93,3.26,.19,'#584438')
    smithy.beam(0,.13,.17,k*1.89,2.84,.17,.14,'#916a4b')
    opening(smithy,k*3.47,2.27,1.34,1.14,3)
  }
  stack(smithy,4.38,6.61,-2.53,2,brick)
  house(-19585.4,3258.5,-19590.8,3248.8,8.04,5.06,2.89)
  house(-19576.7,3263.3,-19584.9,3267.3,7.99,5.74,3.16,buff)
  house(-19565.4,3270,-19569.7,3262.5,6.82,5.22,2.93)
  house(-19554.3,3275.2,-19560.8,3267.4,10.24,5.1,3.03)
  outbuilding(-19561,3280,-19587,3290,3.48)
  // Inn on the splayed corner. Archive's Broad Street and the Plough.
  const plough=run(-19576.1,3229.2,-19567,3235.4)
  shell(plough,8.52,5.71,2.97,buff,tile)
  for(const x of [-3.71,0,3.71]){
    sash(plough,x,4.38,1.27,1.52)
    if(x)sash(plough,x,1.48,1.49,1.51)
    else door(plough,x,1.14,2.42)
  }
  sign(plough,'THE PLOUGH',4.37,2.96)
  for(const k of sides)stack(plough,4.88*k,8.32,-4.36,3,buff)
  outbuilding(-19563.1,3228.7,-19551.3,3220,5)
  house(-19549,3249.6,-19538,3255.6,6.71,5.59,2.73,stone,2)
  house(-19538,3255.6,-19528,3260.8,12.4,5.83,3.36)
  house(-19527.6,3261.1,-19508,3266.5,5.05,5.32,2.75,stone,3)
  house(-19501,3269,-19487,3269,9.13,5.77,3.19,stone)
  outbuilding(-19537,3248,-19523,3228,4.97)
  outbuilding(-19520,3243,-19505,3251,4.17)
}

function lavender(){
  // Lavender Square and the east side of the long tenements.
  // The Lamb and the elm on its doorstep were lost to a garage.
  house(-19469.7,3248,-19472.4,3267,6.7,5.46,3.19,stone,2)
  house(-19454,3236.7,-19466,3246.7,6.12,5.32,3.27,stone,2)
  house(-19445,3199,-19445.7,3228.5,5.93,5.09,3.08,stone,3)
  house(-19436.7,3165,-19444,3188,7.13,5.01,3.41,stone,3)
  house(-19416,3105.3,-19432.4,3108.5,7.66,6.16,2.91,buff,1,'villa')
  house(-19509,3221,-19494.4,3217,6,5.08,2.86)
  house(-19478,3214,-19477,3231,7.81,5.37,3.13,buff)
  outbuilding(-19456,3199,-19456,3181,7.64)
  outbuilding(-19466,3084,-19462,3106,5.14)
  outbuilding(-19481,3137,-19466,3135,5.12)
  outbuilding(-19425,3250,-19425,3236,6.48)
  outbuilding(-19401,3248,-19400,3215,6.79)
  boundary([[-19487,3202],[-19457,3204],[-19458,3230],[-19464,3233]],1.75)
  boundary([[-19442,3254],[-19405,3259]],1.42)
}

function school(){
  // Church Lane. South of the cottages the OS shows two cross-wings
  // and a schoolroom facing the lane across the playground.
  house(-19675.5,3287,-19684.5,3272,5.44,4.77,3.05,stone,2)
  house(-19665,3303.4,-19675.5,3287,11.5,6.7,3.24,buff,1,'villa')
  house(-19656.98,3325.6,-19665,3304.1,6.06,5.18,2.96,stone,3)
  house(-19654.6,3347.7,-19656.81,3327.2,8.17,5.27,3.05,stone,3)
  house(-19651.3,3369.4,-19654.6,3347.7,4.11,4.95,2.82,buff,2)
  house(-19664.1,3288,-19658.6,3296,7.32,4.99,2.87)
  house(-19657,3305,-19653,3314.8,7.79,5.19,3.17)
  house(-19650.5,3317.4,-19647,3333,6.84,5.44,3.18,stone,2)
  outbuilding(-19635,3299,-19631,3329,5.42)
  outbuilding(-19623,3299,-19619,3332,5.34)
  outbuilding(-19642,3334,-19640,3344,3.85)
  outbuilding(-19630,3350,-19646,3354,4.61)
  const room=run(-19680.9,3394.2,-19685.2,3377)
  shell(room,8.61,4.76,3.42,stone,slate)
  for(const x of [-7,-3.5,0,3.5,7])opening(room,x,2.59,2.38,2.87,3,2)
  for(const k of sides){
    const end=face(room,6.91*k,k>0?6.82:5.13)
    end.w=7.72
    shell(end,k>0?6.82:5.13,4.31,3.04,buff,slate)
    gable(end,0,7.54,4.3,3.07,buff,5.87)
    opening(end,0,2.61,4.47,3.06,5,2)
    arch(end,0,4.49,.54,.56,.14,.145,trim)
    opening(end,0,4.17,.81,.73,1)
  }
  parcel([[-19695,3377],[-19653,3367],[-19647,3394],[-19690,3404]],gravel)
  path([[-19676,3386],[-19647,3380]],2.51)
  boundary([[-19668,3370],[-19652,3366],[-19650,3378]],1.3)
  boundary([[-19649,3382],[-19648,3393],[-19682,3402]],1.46)
}

export function bampton(s){
  bamptonChurch(s)
  bamptonMarket()
  broadStreet(s)
  churchStreet()
  lavender()
  school()
  bamptonEdges(s)
}
