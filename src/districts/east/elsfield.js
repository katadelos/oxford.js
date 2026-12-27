import {site} from '../../core/site.js'
import {path,parcel,lawn,gravel,pasture} from '../../landscape/cover.js'
import {broadleaf,standard} from '../../landscape/trees.js'
import {run,face,iron,pi,sides,trim} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {estatePlanting} from '../north/blenheimWoods.js'
import {pennywellEdge} from './elsfieldLanes.js'
import {elsfieldRoads} from '../../survey/elsfield.js'
import {woodeatonRoads} from '../../survey/woodeaton.js'
import {elsfieldChurch} from './elsfieldChurch.js'
import {elsfieldEstate,elsfieldHouses} from './elsfieldEstate.js'

// OS 25-inch SP 539 100, 1904 interpretation. Follow the breaks in the
// garden walls rather than carrying a continuous hedge past the gateways.
// Stone finish, coping and height at the rising verges are inferred.
const stone='#bcae91'
function boundary(points,h=1.03){
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[A,B]=points[i]
    const n=Math.ceil(Math.hypot(A-a,B-b)/4.4)
    const at=j=>[a+(A-a)*j/n,b+(B-b)*j/n]
    for(let j=0;j<n;j++){
      const f=run(...at(j),...at(j+1))
      masonry(f,0,(h-.81)/2,0,f.w+.024,h+.81,.396,stone)
      f.box(0,h,0,f.w+.044,.157,.484,trim)
      f.obstacle(0,0,f.w,.397)
    }
  }
}

function entries(){
  boundary([[3029,-3468.1],[3029.1,-3490.2],[3086.8,-3483],[3081.1,-3451.6],
    [3031.3,-3464.6],[3029.2,-3465.5]])
  boundary([[3030,-3453],[3029,-3464],[3029.2,-3465.5]])
  boundary([[3030,-3446.4],[3024,-3421.6],[3068,-3407.6],[3087,-3414]],.87)
  boundary([[3018.5,-3494.1],[3020.9,-3485],[3019.2,-3460],[3017.1,-3435],[3012.5,-3412],[3001,-3383]],.93)
  boundary([[2994,-3376],[2992,-3371],[2986,-3371]],.76)
  boundary([[2984,-3345],[2975,-3321],[2964,-3325]],.83)
  boundary([[2967,-3307],[2965.9,-3304.4]],.89)
  boundary([[2962.5,-3277],[2958,-3265.3],[2934,-3266.6]],.83)
  boundary([[3027,-3496],[3012,-3520],[2994,-3552]],.78)
  boundary([[2983.8,-3579],[2980,-3601],[2977.6,-3611.4],[2982,-3611.9]],.92)
  boundary([[2965.8,-3596],[2961.9,-3603],[2962,-3619],[2966,-3640],[2970,-3661.1]],1.25)
  boundary([[2977,-3690.3],[2975,-3690.5],[2960.8,-3692.2]],1.24)
  boundary([[2986,-3691],[2984,-3668],[3008,-3665]],1.13)
  boundary([[2983,-3742],[2986,-3753],[2978.2,-3754]],1.04)
  boundary([[2974.1,-3754.5],[2970,-3755]],1.04)
  // Geograph 3932223, looking south. Two tiers of wall. Geograph
  // 2357526 (2011) shows timber leaves with iron crosses. Their
  // earlier pattern is uncertain. Leave both open for the walk.
  boundary([[3029.6,-3489],[3028.1,-3475],[3027.7,-3468.8]],.38)
  boundary([[3027.5,-3464.6],[3026,-3454]],.38)
  const gate=site(0,0,3029.16,-3466.86,-pi/2)
  for(const k of sides){
    const wood='#513629'
    gate.box(k*1.1,.38,0,.164,1.85,.19,wood)
    gate.cyl(k*1.1,1.35,0,.03,.12,.13,wood,4,0,0,pi/4)
    const leaf=face(gate,k,-.51,-k*pi/2)
    for(const x of [-.47,0,.47])leaf.box(x,.68,0,.074,1.03,.095,wood)
    for(const y of [.19,.67,1.17])leaf.box(0,y,0,1.02,.083,.091,wood)
    for(const x of [-.235,.235]){
      for(const t of sides)leaf.beam(x-.183,.427+t*.185,0,x+.183,.427-t*.185,0,.031,iron)
      leaf.box(x,.427,0,.03,.46,.036,iron)
      leaf.box(x,.427,0,.443,.033,.036,iron)
    }
    gate.obstacle(k*1.07,-.45,.236,1.19)
  }
  // Guide post marked G.P. at the Marston fork. Arm text and
  // dimensions are inferred, without unverified mileage.
  const post=site(0,0,2378,-2471)
  post.box(0,1.04,0,.168,3.6,.168,'#e3ddc4')
  post.obstacle(0,0,.17,.17)
  for(const [label,bearing,y] of [['ELSFIELD',-.52,2.31],['WOODEATON',-1.76,2.65],['MARSTON',2.49,1.98]]){
    const arm=face(post,0,0,-bearing)
    arm.box(.76,y,0,1.42,.26,.08,'#e3ddc4')
    arm.sign(label,.76,y,.045,1.28,.224,'#e3ddc4',iron)
    arm.sign(label,.76,y,-.045,1.28,.224,'#e3ddc4',iron,pi)
  }
}

function gardens(s){
  parcel([[3028,-3459],[3079,-3449],[3088,-3414],[3071,-3405],[3024,-3422]],lawn)
  parcel([[2962,-3694],[2958,-3662],[2970,-3660],[2960,-3601],[2898,-3605],[2838,-3651],
    [2851,-3717],[2886,-3717],[2937,-3697]],lawn)
  parcel([[2986,-3542],[3059,-3545],[3085,-3527],[3085,-3490],[3033,-3496]],pasture)
  parcel([[2942,-3433],[2976,-3456],[3017,-3432],[3002,-3382],[2952,-3398]],pasture)
  parcel([[2976,-3760],[2960,-3757],[2951,-3710],[2972,-3696]],gravel)
  parcel([[2970,-3520],[2983,-3527],[3002,-3508],[2979,-3486]],gravel)
  parcel([[3040,-3630],[3099,-3621],[3092,-3570],[3053,-3578],[3037,-3595]],gravel)
  parcel([[2937,-3307],[2956,-3304],[2952,-3284],[2954,-3267],[2932,-3268]],gravel)
  parcel([[3372,-4306],[3413,-4317],[3420,-4295],[3376,-4281]],gravel)
  for(const points of [
    [[2985,-3674],[2979,-3674],[2975,-3669]],
    [[2954,-3668],[2948,-3669],[2932,-3660],[2910,-3657]],
    [[2979,-3575],[2962,-3574],[2950,-3569]],
    [[2997,-3360],[2991,-3361],[2983,-3359]],
    [[3041,-3578],[3040,-3573],[3043,-3573]],
    [[3178,-4116],[3198,-4098],[3208,-4097]],
    [[3216,-4149],[3226,-4138],[3235,-4147]],
    [[3370,-4267],[3376,-4280],[3385,-4285]]
  ])path(points,1.53)
  // Sparse orchard symbols shown by the school, cliff edge, manor
  // yard and Home Farm. The individual trees are indicative.
  for(const [a,b] of [
    [2967,-3430],[2977,-3448],[2986,-3433],[2999,-3418],[2984,-3414],
    [2971,-3420],[2996,-3396],[2977,-3402],[2986,-3392],[2964,-3415],
    [3030,-3518],[3044,-3529],[3061,-3516],[3042,-3507],[3052,-3508],
    [2894,-3772],[2921,-3761],[2934,-3751],[2913,-3741],[2895,-3751]
  ])standard(s,a,b,4.9+Math.abs(Math.sin(a))*2,'orchard',{spread:.75})
  for(const [a,b,h] of [
    [3027,-3418,10],[3042,-3429,12],[3079,-3418,13],[3083,-3440,9],[3038,-3489,12],
    [3075,-3487,11],[3080,-3462,9],[3042,-3462,7],[3019,-3538,12],[3059,-3541,15],
    [2953,-3494,12],[2946,-3546,11],[2999,-3600,13],[3010,-3598,9],[3021,-3578,14],
    [3002,-3660,10],[2935,-3641,12],[2928,-3655,15],[2948,-3688,11],[2894,-3631,11],
    [2979,-3794,14],[3010,-3774,15],[3017,-3764,12],[2960,-3833,12],
    [3050,-3942,11],[3100,-3976,8],[3173,-4079,9],[3223,-4118,8],[3269,-4153,12],
    [3366,-4269,11],[3402,-4274,10],[3427,-4310,11],[2619,-3738,15],[2657,-3722,13],
    [2997,-3482,8],[2997,-3507,7],[2991,-3438,12],[3002,-3442,13],[2997,-3421,9],
    [3028,-3419,9],[3082,-3451,10],[3027,-3510,11],[2970,-3452,13],[2955,-3460,10],
    [2971,-3391,13],[2978,-3337,9],[2988,-3321,12],[3015,-3368,10],[3020,-3377,9],
    [2993,-3670,10],[2989,-3659,8],[2955,-3650,13],[2958,-3654,8],[2964,-3617,8],
    [3041,-3558,11],[3027,-3551,12],[3017,-3556,8],[3076,-3550,10],[3062,-3544,11],
    [3140,-4074,12],[3203,-4119,11],[3237,-4167,9],[3250,-4138,8],[3224,-4104,10],
    [2494,-3793,14],[2516,-3786,9],[2457,-3727,15],[2205,-3717,15],[2595,-3042,16]
  ])broadleaf(s,a,b,h,true)
}

// Each OS woodland is a separate compartment. The modern tree line
// is not used for the walks on the southern edge of Long Wood.
function woods(s){
  const planting=estatePlanting(s,[elsfieldRoads,woodeatonRoads])
  const {wood}=planting
  pennywellEdge(s,planting)
  wood([[2249,-4210],[2378,-4207],[2538,-4156],[2711,-4212],[2800,-4221],[2832,-4174],
    [2743,-4001],[2607,-4037],[2554,-4056],[2395,-4089],[2289,-4079]],18,13,23)
  wood([[2569,-3828],[2581,-3925],[2650,-3980],[2736,-3954],[2703,-3832]],14,12,19)
  wood([[2811,-4669],[3190,-4669],[3247,-4569],[3262,-4460],[3175,-4371],
    [3106,-4387],[3007,-4500],[2856,-4597],[2793,-4623]],20,15,24,.21)
  planting.finish()
}

export function elsfield(s){
  elsfieldChurch()
  elsfieldEstate()
  elsfieldHouses()
  entries()
  gardens(s)
  woods(s)
}
