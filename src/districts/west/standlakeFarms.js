import {range,light,taproom,stool,straw,washed,red,rubble,dress,boards,cottage,carts,shed} from './standlakeFabric.js'
import {stack,sides,slate,iron,pitch,face,pi} from '../../architecture/range.js'
import {crossGable} from '../../architecture/gable.js'
import {belt} from '../east/oldHeadingtonFabric.js'
import {boundary,gate,pier} from './standlakeWalls.js'
import {villageHedge as hedge} from '../north/duckHedges.js'
import {path,parcel,gravel,clay,lawn} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'

// 1910. POX0200454 (band, c.1907) and POX0200485 (carrier,
// c.1900) show the two rises in the thatch, three timber lintels
// and the plain limewashed face. The OS court on plot 241 fixes the
// return and stable. The GP in the road is a guide post.
function goldenBalls(s,id){
  const f=range(id,[-12620.5,2901.5,-12617.8,2890.4],6.18,3.79,3.19,washed,straw,{
    source:'OS SP3803 plot 241, POX0200454, POX0200485',
    inferred:'Court aspect, room and lean-to depths, painted finishes',
    eyes:[[.14,1.36],[3.31,1.36]],room:{x:.57,width:1.16,top:2.59}})
  light(f.front,'left',-1.96,1.49,1.82,1.21,3)
  light(f.front,'right',3.26,1.49,1.83,1.21,3)
  for(const [i,x] of [[1,.14],[2,3.31]]){
    light(f.front,'chamber-'+i,x,3.18,1.36,.77,3)
    light(f.rear,'back-'+i,-x,1.34,1.34,1.08,2)
  }
  for(const x of [-3.51,4.31])stack(f,x,6.39,-3.09,2,red)
  taproom(f,.57)
  parcel([[-12622,2903],[-12618,2889],[-12606,2893],[-12598,2890],
    [-12598,2905],[-12615,2906]],gravel)
  shed('standlake/bright/12606.8-2906_4',[-12606.8,2906.4,-12615.3,2904.7],4.83)
  shed('standlake/bright/12621.3-2905_3',[-12621.3,2905.3,-12632,2902.8],4.45)
  // The early C20 rebuilding has no firm year here. Retain the
  // photographic form of c.1907 rather than projecting the later pub back.
  shed('standlake/inn-backs',[-12627,2899,-12630,2898],3.64,2.52)
  cottage('standlake/248',[-12514,2706,-12510,2696],4.52,4.37,2.17)
  shed('standlake/248-yard',[-12512,2723,-12503,2727],4.12,2.67)
  boundary([[-12514,2706],[-12520,2724],[-12515,2725]],.91)
  path([[-12521,2712],[-12507,2717],[-12501,2701]],2.6,clay)
  cottage('standlake/bright/12587-2899',[-12587,2899,-12574,2904],5.92,3.98,2.63,rubble,1,straw)
  cottage('standlake/bright/12590-2871',[-12590,2871,-12581,2875],4.37,4.31,2.06,dress)
  cottage('standlake/bright/12606-2855',[-12606,2855,-12603,2849],11.87,4.93,2.72)
  shed('standlake/bright/12617-2845',[-12617,2845,-12633,2838],4.91)
  // The short northern range on 245 is set across the back of
  // the fold, leaving the opening at its right-hand end.
  carts('standlake/245-fold',[-12625,2838,-12606,2844],4.77,3.22)
  shed('standlake/245-west',[-12657.3,2824.2,-12655.1,2812.4],4.2,2.96)
  cottage('standlake/245-east',[-12604,2848,-12594,2852],5,4.54,2.37)
  parcel([[-12632,2852],[-12625,2839],[-12603,2847],[-12609,2857]],clay)
  path([[-12592,2860],[-12609,2853],[-12623,2848]],2.74,clay)
  shed('standlake/bright/12644-2849',[-12644,2849,-12630,2853],3.97)
  shed('standlake/bright/12642-2858',[-12642,2858,-12621,2862],4.22)
  cottage('standlake/bright/12659-2859',[-12659,2859,-12647,2863],5.44,4.09,2.61,rubble,1,straw)
  shed('standlake/bright/12657-2818',[-12657,2818,-12639,2824],5.17)
  // Florey's farmhouse. POX0157954 (c.1892) shows courses and
  // mullioned lights over the wall. POX0412282 (1987–89) confirms
  // two front gables and lower southern light. Omit later road work.
  const farm=range('standlake/floreys',[-12527,2837,-12521,2823],6.51,5.03,3.29)
  for(const [i,x] of [[0,-4.89],[1,-.21],[2,4.83]]){
    if(i!==2)crossGable(farm.front,'gable-'+i,{x,width:4.33,eaves:5.03,rise:2.82,depth:3.04,wall:rubble,cover:'#807969'})
    for(const j of [0,1]){
      const y=j?4.02:1.48,u=i===2?1.16:i===1&&!j?2.33:1.76
      light(farm.front,'stone-'+i+'-'+j,x,y,u,1.17,i===1&&!j?4:3,'square',dress)
      farm.box(x,y+.78,.136,u+.53,.102,.167,dress)
      for(const k of sides)farm.box(x+k*(u/2+.19),y+.68,.136,.108,.27,.154,dress)
    }
  }
  const porch=face(farm,-2.56,1.32)
  farm.front.door({id:'house',x:-2.56,width:1.12,height:2.18,paint:boards})
  for(const k of sides)porch.box(.88*k,1.09,-.67,.23,2.77,1.36,rubble)
  pitch(face(porch,0,-.64,pi/2),0,2.48,0,1.39,2.02,.95,'#787264',rubble)
  for(const x of [-6.67,2.62])stack(farm,x,7.94,-3.25,2,red)
  parcel([[-12562,2826],[-12549,2795],[-12524,2803],[-12538,2835]],lawn)
  boundary([[-12565,2825],[-12538,2835],[-12532,2819],[-12522,2822]],.92)
  path([[-12531,2842],farm.point(-2.56,0)],1.39)
  shed('standlake/bright/12531-2802',[-12531,2802,-12505,2811],4.18)
  path([[-12600,2868],[-12619,2859],[-12625,2849]],3.1,clay)
  hedge([[-12632,2871],[-12655,2952],[-12630,2969]])
  path([[-12599,2887],[-12609,2878],[-12639,2873],[-12697,2857]],2.23)
  for(let i=0;i<4;i++)belt(s,[[-12664+8*i,2872],[-12680+8*i,2925]],5.81,11.8)
}

// Malthouse Farm, its long south-east range and the large yards
// to either side of the Aston road. Keep the yards open to the lane.
function malthouse(s){
  cottage('standlake/bright/12654-2946',[-12654,2946,-12662,2969],4.74,4.09,2.16,dress,2,straw)
  shed('standlake/bright/12631-2972',[-12631,2972,-12647,2962],5.68)
  cottage('standlake/bright/12639-2998',[-12639,2998,-12659,2985],5.83,4.81,2.59,rubble,3)
  shed('standlake/bright/12653-2999',[-12653,2999,-12666,2990],6.33)
  cottage('standlake/bright/12671-3052',[-12671,3052,-12666,3043],9.6,5.29,2.64,rubble)
  shed('standlake/bright/12695-3040',[-12695,3040,-12706,3027],4.62)
  carts('standlake/west-fold',[-12717,3069,-12709,3039],4.89,3.27)
  shed('standlake/bright/12728-3088',[-12728,3088,-12719,3076],6.06)
  shed('standlake/bright/12706-3075',[-12706,3075,-12694,3085],6.04)
  cottage('standlake/bright/12739-3099',[-12739,3099,-12725,3110],6.48,4.26,2.76,dress,2)
  cottage('standlake/bright/12636-3036',[-12636,3036,-12644,3051],5.52,5.32,2.07,rubble,2)
  shed('standlake/bright/12625-3043',[-12625,3043,-12631,3067],5.21)
  shed('standlake/bright/12608-3059',[-12608,3059,-12602,3049],4.43)
  shed('standlake/bright/12627-3088',[-12627,3088,-12632,3098],6.89)
  // The Gothic brick house in POX0200753 (1972–78) against the
  // OS gabled break at the head of the fold. Retain the tall stacks
  // and paired lights, omit the modern planted screen and hard drive.
  const malt=range('standlake/malthouse',[-12685,3112,-12674,3105],5.46,5.51,3.14,red,slate)
  malt.front.door({id:'entry',x:-1.17,width:1.09,height:2.26,paint:boards})
  for(const x of [-4.76,1.41,4.31])for(const y of [1.41,4.19])
    light(malt.front,'sash-'+x+'-'+y,x,y,1.34,1.59,2,'sash')
  for(const y of [1.49,4.22])light(malt.ends[1],'pair-'+y,0,y,1.86,1.57,2,'sash')
  for(const k of sides)stack(malt,5.62*k,8.54,-2.73,3,red)
  path([[-12685,3084],malt.point(-1.17,0)],1.78)
  shed('standlake/bright/12656-3109',[-12656,3109,-12669,3093],5.97)
  cottage('standlake/bright/12654-3118',[-12654,3118,-12659,3132],7.24,5.18,3.07)
  shed('standlake/bright/12640-3129',[-12640,3129,-12651,3153],5.72,4.13)
  shed('standlake/bright/12651-3155',[-12651,3155,-12661,3178],5.51,3.68)
  shed('standlake/bright/12660-3183',[-12660,3183,-12679,3174],5.92)
  // The plan shows the cart lodge and a second narrow barn
  // on the opposite side of a small rectangular close.
  carts('standlake/malthouse-lodge',[-12663,3172,-12655,3154],4.41,3.65)
  shed('standlake/malthouse-barn',[-12638,3159,-12629,3137],5.91,3.68,2.68,straw)
  boundary([[-12680,3178],[-12674,3164],[-12684,3144],[-12668,3134]],1.09)
  hedge([[-12714,3140],[-12719,3167],[-12695,3176]])
  for(const [a,b] of [[-12713,3129],[-12703,3136],[-12696,3148],[-12701,3159],[-12708,3164],[-12716,3149]])
    tree(s,a,b,5.61)
  parcel([[-12674,3113],[-12659,3115],[-12662,3133],[-12652,3140],[-12669,3172],[-12685,3164]],clay)
  parcel([[-12714,3069],[-12703,3037],[-12683,3053],[-12695,3078]],clay)
  path([[-12708,3105],[-12717,3087],[-12704,3060]],3.54,gravel)
  path([[-12685,3084],[-12672,3096],[-12662,3115],[-12673,3136],[-12666,3141]],3.13)
  hedge([[-12706,3053],[-12717,3078],[-12737,3092]])
  hedge([[-12648,2984],[-12672,2965],[-12717,2944]])
  hedge([[-12695,3166],[-12665,3189],[-12612,3089]])
  // OS plots 40 and 239. The division between them runs right
  // through the trees. Thin out the last rank against the road bend.
  hedge([[-12546,2929],[-12558,2975],[-12572,3005]],1.03)
  hedge([[-12599,2918],[-12610,2955],[-12622,2981]],.91)
  for(let i=0;i<3;i++)belt(s,[[-12589+i*17,2922+i*4],[-12622+i*17,3010+i*4]],5.8,16.1)
  for(let i=0;i<4;i++)belt(s,[[-12539+i*16,2936+i*5],[-12555+i*16,2974+i*5]],6.4,14.3)
  belt(s,[[-12714,2949],[-12691,2969],[-12697,3011]],12.1,14)
}

// Village centre to the Baptist chapel, recorded in Kelly's
// Oxfordshire, Standlake, p.321. Window spacing inferred.
function baptist(s){
  // The short OS range faces southwest. VCH XIII, Standlake,
  // nonconformity, chapel 1832 and gallery 1865. The gallery position,
  // plain ceiling, sash divisions, pews and rail are reconstructed.
  const c=range('standlake/baptist',[-12312,3081,-12307.5,3087],11.54,4.86,2.38,rubble,slate,
    {room:{width:1.31,height:2.35,top:4.57},source:'OS SP3803 BM 222.3, Kelly p.321, VCH XIII Nonconformity'})
  for(const k of sides){
    light(c.front,'tall-'+k,k*2.78,2.38,1.21,2.87,2,'sash')
    for(const u of [-3.61,0,3.61])light(c.ends[k],'side-'+u,u,2.38,1.21,2.87,2,'sash')
    light(c.rear,'back-'+k,k*2.61,2.92,1.14,1.83,2,'sash')
    for(let j=0;j<7;j++){
      const z=-1.59-j*1.12
      stool(c,2.09*k,z,2.43,.4)
      c.box(2.09*k,.61,z+.2,2.43,.62,.062,boards)
    }
    c.box(2.86*k,1.19,-9.19,.133,2.39,.133,boards)
    c.obstacle(2.86*k,-9.19,.133,.133)
  }
  c.box(0,2.44,-10.21,c.w-.73,.24,2.17,boards)
  c.box(0,2.88,-9.12,c.w-.73,.74,.109,'#947247')
  c.box(0,3.28,-9.12,c.w-.71,.09,.153,boards)
  c.box(0,.56,-9.43,1.31,1.16,.77,boards)
  c.obstacle(0,-9.43,1.31,.77)
  c.box(0,3.44,.08,1.56,.65,.15,dress)
  boundary([[-12310,3092],[-12296,3081],[-12287,3091]],.83)
  for(const p of [[-12314.6,3087],[-12313.4,3089.1]])pier(...p,1.13)
  boundary([[-12314.6,3087],[-12318,3081]],.83)
  boundary([[-12313.4,3089.1],[-12310,3092]],.83)
  path([[-12319,3087],[-12314,3088],c.point(0,1.72),c.point(0,0)],1.54)
  cottage('standlake/bright/12519-2915',[-12519,2915,-12507,2918],4.68,3.96,2.36,rubble,1,straw)
  cottage('standlake/bright/12499-2921',[-12499,2921,-12469,2934],5.69,4.82,2.36,rubble,4)
  shed('standlake/bright/12490-2916',[-12490,2916,-12482,2898],5.51)
  shed('standlake/bright/12472-2907',[-12472,2907,-12459,2917],4.78)
  cottage('standlake/bright/12454-2943',[-12454,2943,-12430,2956],6.72,4.92,2.63,rubble,3)
  shed('standlake/bright/12427-2947',[-12427,2947,-12419,2927],5.44)
  shed('standlake/bright/12427-2919',[-12427,2919,-12405,2930],4.22)
  cottage('standlake/bright/12403-2977',[-12403,2977,-12394,2967],4.81,4.68,2.23,dress)
  shed('standlake/bright/12383-2978',[-12383,2978,-12373,2968],3.99)
  shed('standlake/bright/12372-2968',[-12372,2968,-12361,2978],4.01)
  cottage('standlake/bright/12345-3033',[-12345,3033,-12334,3023],4.67,4.48,2.67,rubble,2)
  shed('standlake/bright/12331-3018',[-12331,3018,-12345,3008],4.82)
  cottage('standlake/bright/12326-3040',[-12326,3040,-12315,3050],8.01,5.36,2.86)
  shed('standlake/bright/12325-3036',[-12325,3036,-12299,3012],5.18)
  shed('standlake/bright/12298-3018',[-12298,3018,-12280,3032],5.11)
  shed('standlake/bright/12284-3039',[-12284,3039,-12296,3051],4.47)
  cottage('standlake/bright/12326-3088',[-12326,3088,-12346,3101],6.1,4.13,2.54,rubble,3,straw)
  cottage('standlake/bright/12313-3124',[-12313,3124,-12322,3130],5.58,4.76,2.28)
  cottage('standlake/bright/12480-2997',[-12480,2997,-12472,3002],5.91,4.09,2.19)
  shed('standlake/bright/12487-3041',[-12487,3041,-12467,3052],5.32)
  shed('standlake/bright/12495-3085',[-12495,3085,-12496,3104],4.33)
  shed('standlake/bright/12491-3108',[-12491,3108,-12482,3111],4.45)
  hedge([[-12314,3115],[-12356,3143],[-12375,3113]])
  hedge([[-12332,3075],[-12354,3091],[-12391,3121]])
  hedge([[-12439,2968],[-12479,3016],[-12484,3038]])
  tree(s,-12313,3074,9.41)
  tree(s,-12307,3092,7.91)
}

export function brighthampton(s,inn){
  goldenBalls(s,inn)
  malthouse(s)
  baptist(s)
  lowerRoad(s)
}

// VCH Oxfordshire XIII (1996), Standlake, introduction and economic
// history. Date both farms after the rebuilding of 1888–89, and keep
// the pre-1857 maltings off the site of Malthouse Farm. Positions of
// the two smithies from the OS, with hearth and open shed inferred.
function smithy(id,a,b,A,B){
  const f=range(id,[a,b,A,B],5.11,3.24,2.18,rubble,slate,
    {room:{x:-1.23,width:3.46,open:2.53,top:3.03,apron:4}})
  light(f.front,'work',2.42,1.72,1.45,1.2,3)
  stack(f,f.w/2-.69,5.21,-2.53,1,red)
  f.box(2.22,.37,-3.91,2.98,.91,1.61,red)
  f.box(2.43,1.28,-4.27,2.34,.18,.72,iron)
  f.box(2.22,2.23,-3.97,2.84,.66,1.47,iron)
  f.obstacle(2.22,-3.91,2.98,1.61)
  f.cyl(.52,.37,-2.29,.3,.41,.75,boards,9)
  f.box(.52,.85,-2.29,.68,.23,.31,iron)
  f.obstacle(.52,-2.29,.7,.71)
  for(const k of sides){
    f.box(-1.23+k*1.78,1.29,1.16,.18,2.91,.18,'#594632')
    f.obstacle(-1.23+k*1.78,1.16,.18,.18)
  }
  f.box(-1.23,2.84,.74,3.99,.19,1.84,slate,0,0,.16)
}

function lowerRoad(s){
  smithy('standlake/forge',-12528,2913,-12519,2915)
  smithy('standlake/downs-forge',-12119,3357,-12126,3362)
  shed('standlake/bright/12157-3341',[-12157,3341,-12164,3336],4.72)
  cottage('standlake/bright/12156-3328',[-12156,3328,-12137,3344],5.48,4.83,2.41,rubble,2)
  shed('standlake/bright/12152-3333',[-12152,3333,-12158,3347],4.42)
  shed('standlake/bright/12136-3343',[-12136,3343,-12144,3355],3.92)
  // The long range standing back on the east side of the staggered crossing.
  cottage('standlake/crossing',[-12156,3258,-12173.5,3279.5],4.64,4.22,2.21,rubble,2)
  path([[-12178.75,3281.75],[-12172,3274],[-12157,3255]],2.1)
  // The two yard groups on the turn of the road at plots 118–121.
  cottage('standlake/bright/12034-3399',[-12034,3399,-12017,3405],4.75,4.56,2.42,dress,2)
  shed('standlake/bright/12005-3419',[-12005,3419,-11992,3404],4.02)
  shed('standlake/bright/11994-3407',[-11994,3407,-11982,3414],6.41)
  cottage('standlake/bright/11982-3447',[-11982,3447,-11965,3456],5.83,5.13,2.76)
  shed('standlake/bright/11981-3441',[-11976.1,3442.3,-11965.2,3430.6],4.41)
  shed('standlake/bright/11961-3419',[-11957,3418,-11936,3441],4.23)
  cottage('standlake/bright/12022-3436',[-12022,3436,-12029,3430],6.22,4.34,2.11)
  cottage('standlake/bright/11995-3453',[-11995,3453,-12004,3458],5.45,4.11,2.61,rubble,1,straw)
  shed('standlake/bright/11955-3485',[-11955,3485,-11970,3473],4.7)
  shed('standlake/bright/11970-3489',[-11970,3489,-11984,3481],4.33)
  cottage('standlake/bright/11977-3509',[-11977,3509,-11993,3500],6.45,4.89,2.79)
  shed('standlake/bright/11957-3512',[-11957,3512,-11949,3520],4.92)
  // Turn into the former common. The houses on Longwood Cottage
  // Row are varied in length and date, with a continuous yard behind.
  cottage('standlake/bright/11864-3516',[-11864,3516,-11855,3508],4.67,4.08,2.5,rubble,1,straw)
  cottage('standlake/bright/11842-3529',[-11842,3529,-11818,3542],5.06,4.64,2.15,rubble,3)
  shed('standlake/bright/11850-3504',[-11850,3504,-11842,3509],3.81)
  cottage('standlake/bright/11850-3561',[-11850,3561,-11870,3572],5.83,4.2,2.37,rubble,3)
  shed('standlake/bright/11854-3576',[-11854,3576,-11846,3584],4.25)
  cottage('standlake/bright/11793-3559',[-11793,3559,-11783,3566],6.06,5.22,2.65)
  shed('standlake/bright/11775-3556',[-11775,3556,-11749,3571],4.22)
  cottage('standlake/bright/11808-3639',[-11808,3639,-11795,3651],5.76,4.51,2.44,dress,2)
  shed('standlake/bright/11789-3647',[-11789,3647,-11783,3655],4.42)
  cottage('standlake/bright/11737-3715',[-11737,3715,-11723,3730],4.82,4.07,2.52,rubble,2,straw)
  cottage('standlake/bright/11733-3789',[-11733,3789,-11740,3800],4.9,4.18,2.42)
  cottage('standlake/bright/11736-3805',[-11736,3805,-11720,3824],5.41,4.55,2.18,rubble,4)
  shed('standlake/bright/11749-3819',[-11749,3819,-11766,3813],4.51)
  shed('standlake/bright/11755-3783',[-11755,3783,-11763,3778],4.07)
  carts('standlake/manor-farm',[-11685,3753,-11661,3723],6.03,4.21)
  cottage('standlake/bright/11649-3768',[-11649,3768,-11665,3760],8.83,5.88,2.76,dress)
  shed('standlake/bright/11648-3749',[-11648,3749,-11624,3769],5.62,4.13)
  shed('standlake/bright/11622-3772',[-11622,3772,-11602,3786],5.23)
  shed('standlake/bright/11666-3737',[-11666,3737,-11651,3748],4.95)
  cottage('standlake/bright/11566-3839',[-11566,3839,-11557,3844],6.23,4.57,2.36,rubble)
  shed('standlake/bright/11588-3831',[-11588,3831,-11578,3835],4.33)
  shed('standlake/bright/11685-3655',[-11685,3655,-11697,3648],4.77)
  parcel([[-11685,3760],[-11676,3749],[-11640,3778],[-11653,3793]],gravel)
  path([[-11708,3736],[-11694,3746],[-11688,3761],[-11668,3768]],3.2)
  path([[-11840,3562],[-11835,3548],[-11826,3535]],1.35)
  path([[-11991,3451],[-11981,3467],[-11977,3491],[-11968,3508]],3.1,clay)
  path([[-12019,3431],[-12007,3411],[-11993,3394]],2.14)
  parcel([[-12024,3421],[-12014,3407],[-11996,3392],[-11991,3401],[-12009,3428]],clay)
  parcel([[-11978,3472],[-11965,3482],[-11973,3498],[-11989,3490]],clay)
  boundary([[-11986,3443],[-12000,3435],[-11993,3423]],1.03)
  boundary([[-11841,3552],[-11834,3541],[-11842,3535]],.98)
  boundary([[-11819,3541],[-11828,3559]],.98)
  boundary([[-11800,3584],[-11782,3566]],1.16)
  boundary([[-12152,3333],[-12161,3327],[-12169,3336]],1.01)
  gate([-11665,3782],[-11662,3785],-1,true)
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
