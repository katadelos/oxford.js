import {run,stack,opening,door,sides,slate} from '../central/highSouthStone.js'
import {house,outbuilding,shell,sign,sash,belt,boundary,stone,buff,brick,tile,reed} from '../east/oldHeadingtonFabric.js'
import {hedge} from '../north/duckWest.js'
import {path,parcel,gravel} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'

// OS 25-inch SP 38 03. Golden Balls at the pump opposite the
// Hardwick road. Former inn elevation and farm glazing inferred.
function goldenBalls(s){
  const f=run(-12606.6,2908.9,-12604.5,2900.3)
  shell(f,12.06,4.82,3.15,stone,tile)
  for(const k of sides){
    opening(f,k*2.81,1.39,1.59,1.22,3)
    opening(f,k*2.81,3.83,1.32,1.06,2)
    stack(f,3.71*k,7.31,-6.02,2,brick)
  }
  door(f,0,1.13,2.17)
  sign(f,'GOLDEN BALLS',3.47,2.81)
  house(-12618,2890,-12625,2900,6.61,4.77,2.92)
  outbuilding(-12618,2909,-12634,2905,4.43)
  house(-12587,2899,-12574,2904,5.92,3.98,2.63,stone,1,'thatch')
  house(-12590,2871,-12581,2875,4.37,4.31,2.06,buff)
  house(-12606,2855,-12603,2849,11.87,4.93,2.72)
  outbuilding(-12617,2845,-12633,2838,4.91)
  outbuilding(-12644,2849,-12630,2853,3.97)
  outbuilding(-12642,2858,-12621,2862,4.22)
  house(-12659,2859,-12647,2863,5.44,4.09,2.61,stone,1,'thatch')
  outbuilding(-12657,2818,-12639,2824,5.17)
  house(-12527,2837,-12521,2823,6.51,5.03,2.53)
  outbuilding(-12531,2802,-12505,2811,4.18)
  boundary([[-12662,2864],[-12603,2871]],1.03)
  hedge([[-12632,2871],[-12655,2952],[-12630,2969]])
  path([[-12599,2887],[-12609,2878],[-12639,2873],[-12697,2857]],2.23)
  for(let i=0;i<4;i++)belt(s,[[-12664+8*i,2872],[-12680+8*i,2925]],5.81,11.8)
}

// Malthouse Farm, its long south-east range and the large yards
// to either side of the Aston road. Keep the yards open to the lane.
function malthouse(s){
  house(-12654,2946,-12662,2969,4.74,4.09,2.16,buff,2,'thatch')
  outbuilding(-12631,2972,-12647,2962,5.68)
  house(-12639,2998,-12659,2985,5.83,4.81,2.59,stone,3)
  outbuilding(-12653,2999,-12666,2990,6.33)
  house(-12671,3052,-12666,3043,9.6,5.29,2.64,stone)
  outbuilding(-12695,3040,-12706,3027,4.62)
  outbuilding(-12717,3069,-12709,3039,4.89)
  outbuilding(-12728,3088,-12719,3076,6.06)
  outbuilding(-12706,3075,-12694,3085,6.04)
  house(-12739,3099,-12725,3110,6.48,4.26,2.76,buff,2)
  house(-12636,3036,-12644,3051,5.52,5.32,2.07,stone,2)
  outbuilding(-12625,3043,-12631,3067,5.21)
  outbuilding(-12608,3059,-12602,3049,4.43)
  outbuilding(-12627,3088,-12632,3098,6.89)
  house(-12685,3112,-12674,3105,5.46,4.52,2.58)
  outbuilding(-12656,3109,-12669,3093,5.97)
  house(-12654,3118,-12659,3132,7.24,5.18,3.07)
  outbuilding(-12640,3129,-12651,3153,5.72,4.13)
  outbuilding(-12651,3155,-12661,3178,5.51,3.68)
  outbuilding(-12660,3183,-12679,3174,5.92)
  const barn=run(-12655,3158,-12647,3143)
  shell(barn,5.91,3.68,2.68,stone,reed)
  path([[-12685,3084],[-12672,3096],[-12662,3115],[-12673,3136],[-12666,3141]],3.13)
  hedge([[-12706,3053],[-12717,3078],[-12737,3092]])
  hedge([[-12648,2984],[-12672,2965],[-12717,2944]])
  hedge([[-12695,3166],[-12665,3189],[-12612,3089]])
  for(let i=0;i<5;i++)belt(s,[[-12581+i*19,2936+i*5],[-12608+i*19,2988+i*6]],6.7,12.6)
  belt(s,[[-12714,2949],[-12691,2969],[-12697,3011]],12.1,14)
}

// Village centre to the Baptist chapel, recorded in Kelly's
// Oxfordshire, Standlake, p.321. Window spacing inferred.
function baptist(s){
  const c=run(-12312,3086,-12304,3081)
  shell(c,6.65,4.51,2.38,stone,slate)
  for(const k of sides)sash(c,k*2.78,2.24,1.21,2.87,2)
  door(c,0,1.29,2.39)
  c.box(0,3.44,.08,1.56,.65,.15,buff)
  boundary([[-12310,3092],[-12303,3088],[-12298,3098]],.83)
  boundary([[-12320,3074],[-12318,3078]],.83)
  path([[-12319,3087],c.point(0,0)],1.54)
  house(-12519,2915,-12507,2918,4.68,3.96,2.36,stone,1,'thatch')
  house(-12499,2921,-12469,2934,5.69,4.82,2.36,stone,4)
  outbuilding(-12490,2916,-12482,2898,5.51)
  outbuilding(-12472,2907,-12459,2917,4.78)
  house(-12454,2943,-12430,2956,6.72,4.92,2.63,stone,3)
  outbuilding(-12427,2947,-12419,2927,5.44)
  outbuilding(-12427,2919,-12405,2930,4.22)
  house(-12403,2977,-12394,2967,4.81,4.68,2.23,buff)
  outbuilding(-12383,2978,-12373,2968,3.99)
  outbuilding(-12372,2968,-12361,2978,4.01)
  house(-12345,3033,-12334,3023,4.67,4.48,2.67,stone,2)
  outbuilding(-12331,3018,-12345,3008,4.82)
  house(-12326,3040,-12315,3050,8.01,5.36,2.86)
  outbuilding(-12325,3036,-12299,3012,5.18)
  outbuilding(-12298,3018,-12280,3032,5.11)
  outbuilding(-12284,3039,-12296,3051,4.47)
  house(-12326,3088,-12346,3101,6.1,4.13,2.54,stone,3,'thatch')
  house(-12313,3124,-12322,3130,5.58,4.76,2.28)
  house(-12480,2997,-12472,3002,5.91,4.09,2.19)
  outbuilding(-12487,3041,-12467,3052,5.32)
  outbuilding(-12495,3085,-12496,3104,4.33)
  outbuilding(-12491,3108,-12482,3111,4.45)
  hedge([[-12314,3115],[-12356,3143],[-12375,3113]])
  hedge([[-12332,3075],[-12354,3091],[-12391,3121]])
  hedge([[-12439,2968],[-12479,3016],[-12484,3038]])
  tree(s,-12313,3074,9.41)
  tree(s,-12307,3092,7.91)
}

export function brighthampton(s){
  goldenBalls(s)
  malthouse(s)
  baptist(s)
  lowerRoad(s)
}

// VCH Oxfordshire XIII (1996), Standlake, introduction and economic
// history. Date both farms after the rebuilding of 1888–89, and keep
// the pre-1857 maltings off the site of Malthouse Farm. Positions of
// the two smithies from the OS, with hearth and open shed inferred.
function smithy(a,b,A,B){
  const f=run(a,b,A,B)
  shell(f,5.11,3.24,2.18,stone,tile)
  f.box(-1.23,1.26,.085,3.61,2.73,.21,'#322c25')
  f.box(-1.23,2.7,.09,3.89,.26,.29,'#5d422f')
  opening(f,2.42,1.72,1.45,1.2,3)
  stack(f,f.w/2-.69,5.21,-2.53,1,brick)
  for(const k of sides){
    f.box(-1.23+k*1.78,1.29,1.16,.18,2.91,.18,'#594632')
    f.obstacle(-1.23+k*1.78,1.16,.18,.18)
  }
  f.box(-1.23,2.84,.74,3.99,.19,1.84,slate,0,0,.16)
}

function lowerRoad(s){
  smithy(-12528,2913,-12519,2915)
  smithy(-12119,3357,-12126,3362)
  outbuilding(-12157,3341,-12164,3336,4.72)
  house(-12156,3328,-12137,3344,5.48,4.83,2.41,stone,2)
  outbuilding(-12152,3333,-12158,3347,4.42)
  outbuilding(-12136,3343,-12144,3355,3.92)
  // The two yard groups on the turn of the road at plots 118–121.
  house(-12034,3399,-12017,3405,4.75,4.56,2.42,buff,2)
  outbuilding(-12005,3419,-11992,3404,4.02)
  outbuilding(-11994,3407,-11982,3414,6.41)
  house(-11982,3447,-11965,3456,5.83,5.13,2.76)
  outbuilding(-11981,3441,-11970,3430,4.41)
  outbuilding(-11961,3419,-11936,3441,4.23)
  house(-12022,3436,-12029,3430,6.22,4.34,2.11)
  house(-11995,3453,-12004,3458,5.45,4.11,2.61,stone,1,'thatch')
  outbuilding(-11955,3485,-11970,3473,4.7)
  outbuilding(-11970,3489,-11984,3481,4.33)
  house(-11977,3509,-11993,3500,6.45,4.89,2.79)
  outbuilding(-11957,3512,-11949,3520,4.92)
  // Turn into the former common. The houses on Longwood Cottage
  // Row are varied in length and date, with a continuous yard behind.
  house(-11864,3516,-11855,3508,4.67,4.08,2.5,stone,1,'thatch')
  house(-11842,3529,-11818,3542,5.06,4.64,2.15,stone,3)
  outbuilding(-11850,3504,-11842,3509,3.81)
  house(-11850,3561,-11870,3572,5.83,4.2,2.37,stone,3)
  outbuilding(-11854,3576,-11846,3584,4.25)
  house(-11793,3559,-11783,3566,6.06,5.22,2.65)
  outbuilding(-11775,3556,-11749,3571,4.22)
  house(-11808,3639,-11795,3651,5.76,4.51,2.44,buff,2)
  outbuilding(-11789,3647,-11783,3655,4.42)
  house(-11737,3715,-11723,3730,4.82,4.07,2.52,stone,2,'thatch')
  house(-11733,3789,-11740,3800,4.9,4.18,2.42)
  house(-11736,3805,-11720,3824,5.41,4.55,2.18,stone,4)
  outbuilding(-11749,3819,-11766,3813,4.51)
  outbuilding(-11755,3783,-11763,3778,4.07)
  outbuilding(-11685,3753,-11661,3723,6.03,4.21)
  house(-11649,3768,-11665,3760,8.83,5.88,2.76,buff)
  outbuilding(-11648,3749,-11624,3769,5.62,4.13)
  outbuilding(-11622,3772,-11602,3786,5.23)
  outbuilding(-11666,3737,-11651,3748,4.95)
  house(-11566,3839,-11557,3844,6.23,4.57,2.36,stone)
  outbuilding(-11588,3831,-11578,3835,4.33)
  outbuilding(-11685,3655,-11697,3648,4.77)
  parcel([[-11685,3760],[-11676,3749],[-11640,3778],[-11653,3793]],gravel)
  path([[-11708,3736],[-11694,3746],[-11688,3761],[-11668,3768]],3.2)
  hedge([[-11796,3587],[-11788,3572],[-11755,3591]])
  hedge([[-11847,3575],[-11782,3663]])
  hedge([[-11716,3766],[-11747,3794]])
  hedge([[-11655,3810],[-11610,3835],[-11538,3876]])
  hedge([[-11922,3486],[-11861,3532],[-11854,3525]])
  belt(s,[[-11922,3540],[-11955,3522]],10,11)
  belt(s,[[-11680,3710],[-11667,3671]],10.2,13)
  belt(s,[[-11739,3761],[-11788,3776],[-11824,3785]],10.3,16)
  belt(s,[[-12175,3328],[-12291,3487]],11.2,24)
}
