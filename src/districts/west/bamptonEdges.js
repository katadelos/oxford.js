import {arch,door,face,iron,opening,pi,run,sides,slate,stack,trim} from '../central/highSouthStone.js'
import {belt,boundary,brick,buff,gable,green,house,lime,outbuilding,sash,shell,sign,stone,tile} from '../east/oldHeadingtonFabric.js'
import {gravel,lawn,parcel,path} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'

// OS 25-inch SP3103 and SP3003. The ponds, mill channels and the
// lesser brook at Fisher's Bridge are indicated in the ground cover.
// Keep the graded road between parapets, with no surface water on top.
const brook={colour:'#526454',height:0,priority:14}
function parapets(a,b,A,B){
  const f=run(a,b,A,B)
  for(const k of sides){
    const wall=face(f,0,3.59*k,k<0?pi:0)
    boundary([f.point(-f.w/2,k*3.59),f.point(f.w/2,k*3.59)],.96)
    for(const j of sides){
      wall.box(j*f.w/2,.32,0,.73,1.83,.69,stone)
      wall.box(j*f.w/2,1.29,0,.86,.14,.79,buff)
    }
  }
}

function bridgeStreet(s){
  // Bampton Community Archive 2023.4255, early C20 Morris dancers at
  // the Elephant and Castle. 2023.4849, Bridge Street looking towards
  // the bend. Windows, inn signs and rails on the far side inferred.
  house(-19557.6,3379.8,-19565.7,3397.2,7.26,5.12,2.78,stone,3)
  house(-19565.9,3398.16,-19569,3409.6,6.59,4.84,2.69,buff,2)
  outbuilding(-19552,3379,-19543,3394,6.22,3.86)
  outbuilding(-19529.7,3415,-19536,3386,3.67)
  house(-19576,3349,-19560,3347,6.27,4.59,2.91,buff,2)
  outbuilding(-19586,3368,-19605,3373,3.62)
  const shoe=house(-19597.8,3388,-19581.6,3378,7.18,5.53,2.72)
  sign(shoe,'HORSESHOE',4.81,2.87)
  house(-19611,3411,-19593.2,3397.4,8.13,5.18,2.62,stone,3)
  house(-19632,3426.1,-19614,3415.3,8.67,5.31,2.74,buff,2)
  outbuilding(-19634,3389,-19622,3385,3.62)
  house(-19574,3417.4,-19605.1,3431.7,7.62,4.98,2.87,stone,6)
  house(-19608,3433.2,-19616,3438.1,6.93,5.16,3.67,stone,1,'thatch')
  outbuilding(-19568,3426,-19554,3419,4.42)
  house(-19619,3441.1,-19634.4,3449.5,9.48,5.18,2.83,buff,2)
  house(-19642,3453.7,-19667.8,3460.3,6.16,4.86,3.39,stone,4)
  outbuilding(-19633,3465,-19612,3461,4.67)
  outbuilding(-19650,3491,-19613,3497,7.94,3.83)
  outbuilding(-19608,3486,-19594,3484,4.13)
  house(-19688.1,3473.7,-19712.2,3489,6.24,4.34,3.54,stone,4,'thatch')
  outbuilding(-19700,3500,-19694,3490,3.87)
  // The inn opposite the end of Church Lane adjoins the chapel.
  const wheat=house(-19668.31,3449.2,-19652,3437.67,8.3,5.52,2.81,stone,2)
  sign(wheat,'WHEAT SHEAF',5.48,2.79)
  house(-19675,3453.3,-19668.31,3449.2,7.19,4.53,3.41,buff,1,'thatch')
  const chapel=run(-19685.5,3458.9,-19677.8,3454.8)
  shell(chapel,14.81,5.73,3.27,stone,slate)
  gable(chapel,0,8.45,5.63,3.41,buff,7.48)
  door(chapel,0,1.79,2.41,green)
  for(const k of sides){
    opening(chapel,k*2.41,2.94,1.46,3.36,2,3)
    arch(chapel,k*2.41,4.61,.8,.81)
    const side=face(chapel,chapel.w/2*k,-7.4,pi*k/2)
    for(const x of [-4.73,0,4.73])opening(side,x,2.94,1.73,3.36,3,3)
  }
  chapel.cyl(0,5.69,.27,.71,.71,.07,iron,12,0,pi/2)
  chapel.cyl(0,5.69,.316,.56,.56,.08,trim,12,0,pi/2)
  house(-19647,3427,-19648,3413,5.46,5.06,3.1,stone,2)
  house(-19666,3418.7,-19654.5,3415.1,5.45,5.03,2.89,stone,3)
  outbuilding(-19675,3407,-19673,3418,5.64)
  outbuilding(-19670,3425,-19677,3427,7.36)
  house(-19717,3478.2,-19706,3471.3,7.21,4.74,3.31,stone,2)
  outbuilding(-19702,3456,-19714,3460,4.42)
  // The upper pair in the photograph are set just under the eaves.
  const inn=run(-19737,3493.8,-19724.7,3484.1)
  shell(inn,8.07,8.17,2.84,stone,tile)
  for(const k of sides){
    for(const y of [4.38,7.05])sash(inn,k*3.61,y,1.19,1.47)
    sash(inn,k*3.61,1.47,1.38,1.57)
    stack(inn,k*6.79,10.34,-4.06,4,brick)
  }
  door(inn,1.46,1.17,2.36,green)
  sign(inn,'ELEPHANT & CASTLE',5.78,2.87,1.4)
  house(-19748,3503.3,-19737.4,3494.2,6.35,5.32,2.98,buff,2)
  outbuilding(-19740,3483,-19731,3476,6.48)
  boundary([[-19719,3479],[-19721,3464],[-19722,3450]],1.53)
  boundary([[-19694,3463],[-19691,3428],[-19678,3424]],1.39)
  path([[-19673,3444],[-19675,3438],[-19675,3400]],1.57)
  tree(s,-19720,3477,12)
  tree(s,-19695,3464,10.6)
}

function millGreen(s){
  // A stream from the Deanery passes Mill Bridge, the meadow, terrace
  // and College Farm. Roads and cottages line three sides of the green.
  path([[-19951,3148],[-19922,3211],[-19904,3295],[-19902,3340],
    [-19843,3369],[-19809,3446],[-19798,3476],[-19751,3507],[-19746,3516]],5.43,brook)
  path([[-19942,3315],[-19916,3400],[-19877,3473],[-19840,3470],[-19799,3549]],2.3,brook)
  path([[-19794,3556],[-19775,3565],[-19740,3601],[-19713,3637]],2.6,brook)
  path([[-19739,3523],[-19730,3552],[-19687,3600],[-19651,3603]],1.9,brook)
  parapets(-19749.8,3513.5,-19735.7,3499.8)
  parapets(-19805,3556.1,-19791,3549)
  house(-19728,3528,-19722,3538,5.46,4.98,3.14,stone,2)
  house(-19713,3551,-19697,3571.1,6.51,4.28,3.59,buff,4,'thatch')
  parcel([[-19781,3553],[-19768,3556],[-19719,3610],[-19725,3630],
    [-19756,3597],[-19774,3575]],lawn)
  const row=house(-19711,3583,-19725.5,3610,5.37,4.93,2.21,stone,6)
  for(let j=0;j<5;j++)row.box((j-2)*row.w/6,1.03,.132,.15,2.12,.39,buff)
  house(-19735,3623,-19744,3616,5.83,5.07,2.59,buff,2)
  house(-19755,3589,-19769,3574,6,4.56,3.11,stone,3)
  outbuilding(-19780,3571,-19770,3569,4.2)
  path([[-19703,3586],[-19732,3619],[-19747,3636],[-19848,3710]],2.19)
  belt(s,[[-19771,3564],[-19750,3581],[-19742,3609]],9.37,14)
  belt(s,[[-19789,3595],[-19831,3651],[-19800,3671],[-19773,3625]],7.41,12)
  house(-19849.8,3579.27,-19876,3585,6,5.31,2.83,stone,4)
  outbuilding(-19819,3571,-19841,3576.84,5.27)
  outbuilding(-19903,3567,-19914,3542,4.38)
  house(-19939,3572,-19927,3570.4,5.17,4.69,3.11,stone,2)
  // College Farm and Weald Manor. OS SP311028, principal ranges and
  // orchard closes. Exact barn doors and service wings interpretive.
  house(-19869,3629,-19877,3615,8.26,5.62,3.09,buff)
  outbuilding(-19854,3620,-19834,3610,5.21)
  outbuilding(-19825,3615,-19816,3628,3.04)
  outbuilding(-19833,3632,-19841,3615,7.77,4.46)
  outbuilding(-19846,3628,-19864,3637,5.38)
  outbuilding(-19869,3641,-19862,3660,4.64)
  outbuilding(-19842,3646,-19823,3636,6.14)
  outbuilding(-19846,3667,-19830,3683,5.13)
  house(-19840.2,3691,-19845,3672,5.21,4.78,3.16,buff,3)
  house(-19838,3693,-19810,3684,6.13,4.89,2.56,stone,5)
  house(-19832,3712,-19837,3698,7.13,5.14,2.74)
  house(-19831,3740,-19822,3730,5.31,4.97,2.76)
  house(-19789,3753,-19763,3738.2,5.22,5.07,2.71,stone,5)
  outbuilding(-19785,3688,-19765,3669,7.12)
  outbuilding(-19712,3703,-19719,3693,7.51)
  outbuilding(-19800,3706,-19790,3719,7.36)
  outbuilding(-19796,3788,-19786,3801,5.55)
  outbuilding(-19829,3769,-19817,3776,5.62)
  house(-19835,3813,-19829,3798,6.25,4.91,2.71,stone,3)
  outbuilding(-19831,3816,-19813,3822,5.87)
  parcel([[-19868,3639],[-19836,3620],[-19821,3637],[-19857,3658]],gravel)
  path([[-19883,3635],[-19858,3639],[-19843,3644]],3.49)
  const manor=house(-19898,3652,-19902,3631,14.84,6.91,3.43,buff,1,'villa')
  gable(manor,0,4.03,6.97,1.94,buff)
  path([[-19892,3617],[-19899,3623],[-19904,3624],[-19909,3632]],2.77)
  boundary([[-19997,3612],[-19966,3609],[-19942,3604],[-19905,3598]],1.31)
  boundary([[-19880,3641],[-19846,3701],[-19840,3719]],1.24)
  belt(s,[[-19975,3619],[-19972,3657],[-19945,3669],[-19917,3666]],11.71)
  belt(s,[[-19892,3662],[-19859,3716]],10.47)
  belt(s,[[-19920,3589],[-19963,3594],[-20035,3605]],9.69,16)
}

function brookStreet(s){
  // Manor House, walled burial ground and outlying farmstead ranges.
  const manor=run(-19729,3008.7,-19703,3009.1)
  shell(manor,17.81,6.63,3.37,stone,tile,true)
  for(const k of sides){
    const wing=face(manor,8.13*k,2.69)
    wing.w=6.93
    shell(wing,2.69,6.91,3.5,buff,tile)
    gable(wing,0,6.9,6.84,3.58,buff,6)
    for(const y of [1.74,4.98])opening(wing,0,y,3.77,1.94,5)
    for(const y of [1.74,4.98])sash(manor,k*3.06,y,1.47,1.74)
    stack(manor,7.37*k,10.07,-8.9,4,brick)
  }
  door(manor,0,1.27,2.6)
  outbuilding(-19685,2993,-19662,2997,5.66)
  house(-19625,2993,-19610,3000,9.51,5.29,2.71,buff)
  outbuilding(-19602,2980,-19623,2977,5.1)
  parcel([[-19787,2912],[-19735,2899],[-19721,2947],[-19771,2958]],lawn)
  boundary([[-19763,2960],[-19772,2961],[-19786,2911],[-19730,2899],[-19720,2948],[-19759,2959]],1.27)
  for(let i=0;i<6;i++)for(let j=0;j<5;j++){
    const stone=run(-19776+7.24*i+1.67*j,2918-1.33*i+6*j,-19775+7.24*i+1.67*j,2918-1.33*i+6*j)
    stone.box(0,.4,0,.73,1.43,.18,buff)
    stone.ball(0,1.09,0,.361,.22,.09,buff)
    stone.obstacle(0,0,.73,.18)
  }
  path([[-19758,2977],[-19761,2960],[-19767,2939]],1.81)
  belt(s,[[-19793,2913],[-19779,2959]],11.69)
  belt(s,[[-19686,3032],[-19645,3043],[-19618,3057]],12.71)
  belt(s,[[-19689,3081],[-19640,3054],[-19627,3010]],9.22)
  house(-19794,2987,-19783,2981,5.49,4.76,3.2,stone,2)
  house(-19842,3062,-19844,3040,7.32,5.53,3.21,buff,3)
  house(-19828,3052,-19825,3068,5.91,4.61,3.14,stone,3)
  house(-19831,3090,-19834,3079,5.16,5.02,2.51)
  house(-19814,3095,-19811,3115,6.41,5.18,3.01,stone,3)
  outbuilding(-19870,3037,-19840,3032,4.33)
  outbuilding(-19834,3132,-19841,3114,6.91)
  outbuilding(-19856,3123,-19847,3119,5.66)
  house(-19579,3031,-19581,3052.7,9.83,5.46,2.89,stone,3)
  house(-19581,3052.7,-19585,3068,5.86,4.96,2.98,buff,2)
  outbuilding(-19557,3032,-19532,3029,4.14)
  house(-19535,3029,-19532,3048,6.41,5.31,2.89,stone,2)
  outbuilding(-19510,3041,-19513,3020,6.31)
  house(-19490,3005,-19498,3008,12,5.38,2.64,buff)
  boundary([[-19714,3083],[-19730,3028],[-19732,2985],[-19745,2982]],1.61)
}

function eastEnd(s){
  // Upper end of High Street. Two Baptist chapels marked on SP3103.
  // Oxfordshire directory, Bampton p.19 gives the Particular Baptist
  // build date (1861). Elevations conjectural, plans follow the OS.
  const chapel=run(-19322,3349.7,-19334,3349.7)
  shell(chapel,6.07,4.72,2.67,stone,slate)
  for(const k of sides){
    opening(chapel,4.32*k,2.53,1.84,2.66,3,3)
    arch(chapel,4.32*k,3.89,.97,1.08)
  }
  door(chapel,0,1.42,2.56,green)
  house(-19332,3341,-19323.5,3341,6.16,5.1,2.59,buff)
  outbuilding(-19336,3375,-19336,3357,4.47)
  house(-19299,3338.6,-19308,3335,6.38,5.04,2.71)
  house(-19279,3343,-19299,3338.6,6.02,5.16,2.91,stone,4)
  // The Grange. The two wings, garden, lime walk, spring and drive
  // are shown on the village sheet. DSM resolves the deeper main roof.
  const grange=house(-19253,3344,-19278,3340,12.06,6.67,3.14,buff,1,'villa')
  for(const k of sides){
    const wing=face(grange,k*8.22,-18.34,pi)
    wing.w=7.83
    shell(wing,6.28,6.11,3.08,buff,slate,true)
    for(const x of sides)for(const y of [1.67,4.69])sash(wing,x*1.64,y,1.36,1.71)
  }
  outbuilding(-19275,3371,-19275,3387,5.18,4)
  outbuilding(-19293,3363,-19294,3350,4.21)
  parcel([[-19270,3355],[-19253,3358],[-19217,3350],[-19205,3391],[-19237,3403],[-19273,3387]],lawn)
  path([[-19212,3349],[-19237,3369],[-19257,3387],[-19269,3387],[-19271,3362]],2.67)
  path([[-19271,3387],[-19269,3402],[-19267,3442],[-19252,3458]],1.45)
  path([[-19296,3385],[-19274,3445],[-19268,3472],[-19256,3490]],1.83,brook)
  belt(s,[[-19279,3395],[-19250,3384],[-19214,3365]],10.77)
  belt(s,[[-19227,3383],[-19222,3422],[-19235,3458]],10.12)
  belt(s,[[-19276,3406],[-19271,3434]],8.71)
  house(-19259,3326,-19248,3329,9.82,5.32,3.21)
  outbuilding(-19252,3315,-19249,3305,5.61)
  house(-19234,3334,-19220.5,3335.2,13.1,5.56,3.09,buff,2)
  outbuilding(-19218,3306,-19196,3306,5.67)
  outbuilding(-19194,3312,-19194,3327,4.31)
  // Outer chapel at the junction of the track to the bridge.
  const east=run(-19135,3403.6,-19127,3393.4)
  shell(east,8.06,5.41,2.77,stone,slate)
  for(const x of [-4.54,-1.51,1.51,4.54]){
    if(x===-1.51)door(east,x,1.18,2.48)
    else opening(east,x,2.43,1.37,2.93,2,3)
    arch(east,x,3.91,.78,.76)
  }
  path([[-19141,3410],[-19131,3398]],2.09)
  boundary([[-19139,3405],[-19132,3396]],1.09)
  boundary([[-19128,3392],[-19128,3361],[-19098,3361]],1.13)
  house(-19161,3384,-19155,3377,6.62,5.32,2.7)
  outbuilding(-19157.6,3365,-19164.6,3371,4.28)
  house(-19122,3421,-19103,3439.5,8.35,5.08,2.77,stone,4)
  outbuilding(-19111,3419,-19100,3404,3.93)
  outbuilding(-19098,3420,-19088,3430,5.47)
  house(-19084,3465,-19077,3476,8.62,4.49,3.07,stone,2)
  house(-19102,3469.2,-19097,3478.3,5.4,4.71,2.99,stone,2)
  house(-19063,3526,-19077,3531,5.41,4.19,2.78,stone,3)
  outbuilding(-19066,3538,-19076,3548,4.24)
  outbuilding(-19032,3572,-19051,3572,5.58)
  house(-19041,3588,-19023,3587,4.63,4.88,2.84,stone,3)
  house(-18984,3608,-18959,3619,5.82,4.54,3.36,buff,4,'thatch')
  boundary([[-19207,3357],[-19172,3388],[-19143,3415]],1.59)
  belt(s,[[-19199,3369],[-19145,3423],[-19108,3481],[-19104,3525]],12,16)
  // Fisher's Bridge and the second branch of the brook.
  path([[-19244,3546],[-19167,3531],[-19118,3532],[-19088,3539],[-19058,3559],[-19038,3559]],4.21,brook)
  path([[-19030,3568],[-19012,3578],[-18948,3595],[-18865,3598]],4.43,brook)
  parapets(-19043.6,3550.7,-19031.3,3566.7)
}

function astonRoad(s){
  // Calais Farm, the pond, adjoining orchard strips and Beam Cottage.
  // The later sheet also shows a water tower near the gas works.
  // Its date is uncertain so this approach omits it.
  belt(s,[[-19182,3298],[-19177,3252],[-19114,3241]],8.01)
  belt(s,[[-19152,3289],[-19092,3259]],7.46)
  path([[-19170,3306],[-19167,3283],[-19105,3271],[-19109,3260]],8.33,brook)
  path([[-19027,3258],[-19033,3240],[-19042,3212]],3.46)
  house(-19035,3210,-19064,3215,7.86,5.93,3.34,buff,2)
  outbuilding(-19050,3241,-19056,3222,7.25,4.56)
  outbuilding(-19039,3222,-19031,3246,7.38,4.22)
  outbuilding(-19027,3267,-19035,3271,13.8)
  outbuilding(-19003,3258,-19018,3264,4.07)
  outbuilding(-19122,3320,-19121,3333,3.94)
  house(-18965,3227,-18943,3222,7.19,5.16,2.92,stone,3)
  house(-18943,3222,-18930,3220.4,5.53,4.61,3.31,buff,2,'thatch')
  outbuilding(-18950,3206,-18936,3205,4.77)
  house(-18868,3059,-18846,3054,5.77,4.51,3.41,stone,2)
  outbuilding(-18817,3244,-18802,3244,4.23)
  outbuilding(-18774,3230,-18788,3229,7.38,4.49)
  belt(s,[[-18876,3234],[-18895,3262],[-18903,3335]],8.84,17)
  belt(s,[[-18668,3212],[-18588,3215],[-18538,3232]],11.97,21)
  belt(s,[[-19084,3311],[-19073,3354],[-19078,3374]],9.89)
  boundary([[-19096,3297],[-19084,3290],[-19043,3269]],1.27)
  boundary([[-18972,3229],[-18970,3209],[-18962,3208]],1.09)
}

export function bamptonEdges(s){
  bridgeStreet(s)
  millGreen(s)
  brookStreet(s)
  eastEnd(s)
  astonRoad(s)
}
