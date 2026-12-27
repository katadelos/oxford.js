import {highStreet} from './bamptonHigh.js'
import {bamptonEdges} from './bamptonEdges.js'
import {bamptonChurch} from './bamptonChurch.js'
import {bamptonMarket} from './bamptonMarket.js'
import {sides,slate,stack,trim} from '../../architecture/range.js'
import {boundary} from '../east/oldHeadingtonFabric.js'
import {ashlar,rubble,honey,brick,wash,green,blue,umber,tile,reed,plot,light,entry,
  atticRoof,cottages,yard,board,rail} from './bamptonFabric.js'
import {nationalSchool} from './bamptonSchool.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {current} from '../../landscape/v2/season.js'
import {gravel,lawn,parcel,path,oval} from '../../landscape/cover.js'

// OS 1899 second edition (BCA 2022.3831), POX0117380 and BCA
// 2023.4850 c.1904. The cart is on the turf. Young trees on that
// central strip, older elms at the north end. Keep the south end
// stagger and the little paths across the grass.
function broadStreet(s){
  const source='OS 1899 BCA 2022.3831, BCA 2023.4850 c.1904 and POX0117380'
  parcel([[-19611,3088],[-19624,3093],[-19618,3142],[-19610,3188],
    [-19603,3229],[-19592,3230],[-19599,3175]],lawn)
  path([[-19625,3086],[-19617,3126],[-19610,3161],[-19602,3206],[-19598,3237]],2.53)
  // The three ranges around a pump court. The long outer barn lies
  // almost north/south behind a narrower range facing the green.
  yard('broad/pump-barn',[-19644,3120,-19649,3097],6.65,4.58,3.1,[-4,2.87,8.63])
  yard('broad/pump-north',[-19648.7,3097,-19630.3,3096],6.52,3.74,2.72,[3.39,-5.61])
  yard('broad/pump-east',[-19625,3120,-19630.3,3096],5.18,3.65,2.62,[-4.6,3,9.47])
  parcel([[-19648,3097],[-19631,3096],[-19625,3122],[-19643,3122]],gravel)
  path([[-19637,3113],[-19634,3122],[-19618,3122],[-19603,3121]],2.75)
  cottages('broad/railings',[-19616,3141.5,-19619,3124.4],6.58,5.24,3.15,[5.3,-5.1,-6.97],honey,tile,
    {source,roof:atticRoof([-5.94,.31,5.78]),paint:green})
  yard('broad/kitchen-outshot',[-19633.7,3145,-19621.8,3144],4.11,3.09,1.56,[0,4.11],honey)
  const villa=cottages('broad/stone-villa',[-19612.6,3164,-19615,3148],8.41,6.12,3.44,[16],ashlar,slate,{source,hip:3.76,blind:[0]})
  for(const k of sides)rail(villa,k<0?-8:.91,k<0?-.91:8,1.66)
  yard('broad/villa-wing',[-19628.64,3159.34,-19622.87,3158.44],8,4.43,2.55,[0],rubble,{stall:true})
  cottages('broad/green-end',[-19608.47,3186,-19612.6,3164],6.46,5.33,3.23,[7.29,8.13,-7.12],rubble,tile,
    {source,sash:true,roof:atticRoof([-7,.55,7.34]),stacks:[-9.54,3.22,9.7]})
  cottages('broad/middle',[-19605.1,3198.5,-19607.1,3190.5],9.43,5.22,3.2,[-8],honey,tile,{source})
  cottages('broad/porch',[-19603.4,3206.7,-19605.1,3198.5],8.7,5.75,3.16,[8],wash,slate,{hood:true})
  const south=cottages('broad/green-south',[-19599.8,3233.2,-19601.4,3213.4],9.28,5.84,3.17,[10.3,-9.55],rubble,tile,
    {source,sash:true,roof:atticRoof([-4.75,4.8]),stacks:[-8.8,.45,9.01]})
  rail(south,-3.48,3.44,1.53)
  yard('broad/porch-barn',[-19617,3218,-19610,3217.4],4.63)
  yard('broad/south-outshot',[-19614,3230,-19609,3229.43],4.25,3.64)
  // Taunt POX0117378 (1914) shows the high canopy over the north
  // entrance. POX0117380 is catalogued 1910–20. Use its rough tongue
  // of grass and worn crossings, with younger standards for 1905.
  plantStand(s,[
    [-19612,3096,13.2],[-19612,3113,12.6],[-19609,3134,10.7],[-19605,3150,11.4],
    [-19604,3161,4.8],[-19602,3173,4.1],[-19600,3185,4.5],
    [-19598,3196,4.2],[-19596,3206,3.9],[-19594,3220,4.1]
  ].map(([a,b,height],i)=>({species:'elm',a,b,height,seed:315041+i*7793})))
  const rough={colour:'#828845',height:.22*current.growth,priority:1}
  parcel([[-19607,3160],[-19602,3162],[-19599,3177],[-19595,3196],
    [-19595,3205],[-19600,3204],[-19604,3181]],rough)
  oval(-19596,3220,3.4,7.7,-.13,rough)
  path([[-19600,3215],[-19593,3213],[-19589,3212]],1.06,{colour:'#a5986e',height:.018,priority:15})
  // East. Close-set sash boxes, a blank end wall, two lower
  // casements by the nearer group of children in POX0117380.
  cottages('broad/north-turn',[-19594,3083.4,-19598.4,3098.8],8.1,5.14,3.36,[7.22,-8.8],honey,tile,{ends:[-1]})
  cottages('broad/east-north',[-19598.75,3102.5,-19597.8,3119.3],6.25,5.63,2.97,[5.74,-5.14,-6.1],rubble,slate,
    {source,next:[-19595,3139.6],blind:[1]})
  cottages('broad/east-four',[-19597.8,3119.3,-19595,3139.6],7.58,5.34,2.74,[5.22,-4.64,4.92,-5.71],honey,slate,
    {source,previous:[-19598.75,3102.5],stacks:[-9.3,-.14,9]})
  yard('broad/east-return',[-19591,3113,-19578,3110],3.57,2.96,1.67,[-2.39,3.74])
  yard('broad/covered-cart',[-19590,3150,-19584.1,3149],6.06)
  cottages('broad/east-low',[-19591.3,3155.6,-19590.1,3160.8],10.45,4.82,2.44,[5.4],honey,tile,{source})
  cottages('broad/east-three',[-19589.9,3161.2,-19586.5,3175.5],6.04,5.19,2.84,[-5,4.53,-5.18],rubble,slate,
    {source,next:[-19585,3186]})
  cottages('broad/brow',[-19586.5,3175.5,-19585,3186],6.16,4.23,3.71,[10],rubble,reed,
    {source,previous:[-19589.9,3161.2],next:[-19582.7,3199]})
  cottages('broad/tall-pair',[-19585,3186,-19582.7,3199],9.09,6.23,3.48,[6.4,-6.85],ashlar,slate,
    {source,previous:[-19586.5,3175.5],next:[-19581.3,3207.4],blind:[1]})
  cottages('broad/end-house',[-19582.7,3199,-19581.3,3207.4],7.43,5,3.04,[8],rubble,tile,{previous:[-19585,3186]})
  cottages('broad/plough-pair',[-19580.6,3211.8,-19578.7,3225.7],6.35,5.65,2.84,[6.15,-8.13],rubble,slate,{source})
  yard('broad/back-stalls',[-19562,3151,-19574,3153],4.14,2.81,1.54,[0,4.3],rubble,{stall:true})
  yard('broad/back-barn',[-19544,3080,-19541,3092],5.09)
  yard('broad/long-gardens',[-19557,3184,-19565,3186],4.05,2.81,1.43,[-1.5],honey,{stall:true})
  yard('broad/plough-outbuilding',[-19546,3209,-19543,3218],5.41)
  for(const [a,b,A,B] of [[-19589,3099,-19562,3095],[-19590,3118,-19559,3113],[-19587,3140,-19552,3133],
    [-19582,3173,-19545,3164],[-19576,3188,-19544,3178],[-19574,3207,-19541,3198]])boundary([[a,b],[A,B]],1.39)
  boundary([[-19541,3198],[-19548,3151],[-19562,3095]],1.68)
  boundary([[-19594,3141],[-19592,3153]],1.38)
  path([[-19581,3209],[-19600,3209],[-19644,3211]],1.52)
  path([[-19612,3155],[-19592,3150]],1.26)
}

// BCA 2023.4970, 2022.3438. A garden wall, not another frontage,
// turns into Church Street from the green. Keep the opening to the
// stone house well away from that blind corner.
function churchStreet(){
  cottages('church/north-row',[-19673.4,3238.7,-19655.9,3238.1],8.21,5.54,3.39,[6.5,-5.45,5.58],rubble,tile,
    {blind:[0],roof:atticRoof([-5.44,5.8])})
  cottages('church/north-end',[-19651.8,3237.5,-19641,3237.2],8.3,5.68,3.16,[11],honey,tile,{sash:true})
  cottages('church/view',[-19685,3211,-19683,3225],5.26,4.81,2.87,[6.85,-7.19],rubble,tile)
  cottages('church/court',[-19679,3201,-19666.5,3203],8.61,6.62,3.33,[12],ashlar,slate,{hip:3.9})
  yard('church/court-return',[-19687,3201,-19679,3201],6.6,4.26)
  yard('church/north-yard',[-19641,3169,-19637,3195],5,3.23,2.28,[-6.15,2.31,8.12])
  yard('church/wall-store',[-19643,3218,-19627,3216.9],4.69,3.14,1.93,[-3.16,5.31])
  boundary([[-19641,3236],[-19619,3234],[-19619,3210],[-19644,3211]],1.89)
  boundary([[-19686,3211],[-19686,3202],[-19683,3202]],1.78)
  boundary([[-19685,3225],[-19683.7,3236.6],[-19682,3238.8],[-19677,3238.8]],2.01)
  path([[-19675,3245],[-19675,3228],[-19664,3211]],1.89)
  cottages('church/south-row',[-19665,3249.5,-19684.1,3251.1],6.18,4.86,3.21,[-6.3,5.4,-5.46,6.58],rubble,tile,
    {stacks:[-10.98,-.4,9.88],ends:[1]})
  cottages('church/south-pair',[-19639,3245.75,-19661,3248.3],6.91,5.38,2.81,[11.12,11.04],honey,slate)
  yard('church/cowhouse',[-19673.1,3277,-19665,3273],4.12)
  yard('church/south-stalls',[-19669,3262.6,-19678,3264.7],3.42,2.92,1.51,[2.52,-3.42])
  yard('church/smithy',[-19595.2,3244.3,-19605.3,3244.7],5.76,3.75,2.79,[0],rubble,{cover:slate})
  yard('church/forge-stores',[-19605.3,3244.7,-19623.3,3245.5],5.77,3.92,2.44,[4.45,-3.8,-7.1])
  const smith=plot('church/forge-end',[-19590,3244,-19595.2,3244.3],8.2,4.81,2.65,rubble,tile,{ends:[-1]})
  light(smith.front,'bench',0,2.16,1.96,1.29,'fixed',4,3)
  light(smith.ends[-1],'loft',1.74,3.89,1.16,1.11,'casement',2,3)
  stack(smith.front,1.67,7.6,-4.1,2,brick.tint)
  cottages('church/corner',[-19585.4,3258.5,-19590,3252.2],7.14,5.06,2.89,[-8],wash,tile)
  cottages('church/splay',[-19576.7,3263.3,-19584.9,3267.3],7.99,5.74,3.16,[9],honey,tile)
  cottages('church/cheapside',[-19565.4,3270,-19569.7,3262.5],6.82,5.22,2.93,[8],rubble,tile,{ends:[1]})
  cottages('church/post-turn',[-19554.3,3275.2,-19560.8,3267.4],10.24,5.1,3.03,[10],honey,slate)
  yard('church/post-stalls',[-19561,3280,-19587,3290],3.48,3.31,1.68,[3.7,-7.91,9.14])
  // The Plough is on the splay in OS 1899. BCA 2023.4748 and
  // 2023.4806 show the short sign bracket and steep paired roofline.
  const inn=cottages('broad/plough',[-19576.1,3229.2,-19565,3237.4],8.52,5.71,2.97,[13],honey,tile,
    {ends:[-1],sash:true,source:'BCA 2023.4748/4806, OS 1899 BCA 2022.3831'})
  inn.sign('THE PLOUGH',0,3.05,.106,4.4,.49,green,trim)
  board(inn,-2.64,3.86,'PLOUGH')
  yard('broad/plough-stable',[-19563.1,3228.7,-19551.3,3220],5,3.73,2.05,[2.51,-4.1])
  path([[-19562,3248],[-19558,3237],[-19555,3227]],2.83)
  cottages('cheapside/lane',[-19549,3249.6,-19538,3255.6],6.71,5.59,2.73,[6.13,-6.38],rubble,tile,{next:[-19528,3260.8]})
  cottages('cheapside/north',[-19538,3255.6,-19528,3260.8],10.4,5.83,3.36,[11],honey,tile,{previous:[-19549,3249.6]})
  const row=cottages('cheapside/attics',[-19527.6,3261.1,-19508,3266.5],5.05,5.32,2.75,[6.87,-6.33,-7.24],rubble,tile,
    {roof:atticRoof([-6.99,0,6.71]),source:'BCA 2023.6117 and OS 1899. Precise trade boundaries uncertain.'})
  rail(row,-4.69,2.61,1.18)
  yard('cheapside/barn',[-19537,3248,-19523,3228],4.97,3.36,2.06,[0,-9,7])
  yard('cheapside/back-house',[-19520,3243,-19505,3251],4.17,3.09,1.91,[4.29,-5.16])
}

function lavender(s){
  // BCA 2023.6117 looking east over the north-west corner of the
  // hall. The bleached gable has a single upper sash under the sign,
  // the elm on the far corner. Position from the OS 1899 inn plot,
  // identification from BCA 2023.4754. Omit the garage.
  const {front:f,ends}=plot('lavender/lamb',[-19485.4,3269.7,-19485,3256.1],8.47,5.37,2.74,wash,tile,
    {ends:[-1],source:'BCA 2023.6117, 2023.4754, OS 1899 2022.3831'})
  for(const x of [-4.66,-1.62,1.51,4.62]){
    if(x===1.51)entry(f,'tap',x,green)
    else light(f,'ground-'+x,x,1.41,1.54,1.38,'casement',3,3)
    light(f,'upper-'+x,x,4.21,1.08,1.51)
  }
  const g=ends[-1]
  light(g,'bar',0,1.33,2.17,1.45,'casement',3,3)
  light(g,'chamber',0,4.38,1.07,1.41)
  g.sign('LAMB INN',0,6.15,.119,1.91,1.21,green,trim)
  stack(f,4.36,7.87,-4.12,3,brick.tint)
  rail(g,-4.14,4.14,1.07)
  plantStand(s,[{species:'elm',a:-19504.1,b:3267.1,height:11.3,seed:318972}])
  cottages('lavender/elm',[-19502.5,3269.5,-19494,3269.4],6.14,4.65,2.91,[8],honey,tile)
  yard('lavender/inn-yard',[-19503,3257,-19493.52,3255.9],4.27)
  path([[-19505,3270],[-19505,3260],[-19499,3259]],2.16)
  cottages('lavender/square',[-19469.7,3248,-19472.4,3267],6.7,5.46,3.19,[6.27,-5.68,-7.39],rubble,tile,
    {stacks:[-8.73,-3.2,8.25],ends:[1]})
  cottages('lavender/angle',[-19454,3236.7,-19466,3246.7],6.12,5.32,3.27,[7.66,-8.12],honey,tile,{ends:[-1]})
  cottages('lavender/garden-end',[-19445,3199,-19445.7,3228.5],5.93,5.09,3.08,[6.3,-7.52,-5.34,10.12],rubble,tile)
  cottages('lavender/north',[-19436.7,3165,-19444,3188],7.13,5.01,3.41,[7.3,-6.81,10],honey,tile)
  cottages('lavender/upper',[-19416,3105.3,-19432.4,3108.5],7.66,6.16,2.91,[16],ashlar,slate,{hip:3.58})
  const malt=plot('lavender/malt-shovel',[-19512.7,3224.4,-19495.5,3221.94],6,5.08,3.31,rubble,tile,
    {source:'BCA 2023.4802, later view. Surviving stone casements, former door inferred.'}).front
  for(const x of [-6.37,-2.13,1.29,5.96]){
    if(x===-2.13)entry(malt,'door',x,blue)
    else light(malt,'tap-'+x,x,1.49,1.96,1.28,'square',3,3)
    light(malt,'room-'+x,x,3.99,1.41,1.07,'casement',3,3)
  }
  stack(malt,1.86,8.21,-3,2,brick.tint)
  stack(malt,-7.9,8.14,-3,2,brick.tint)
  cottages('lavender/old-lane',[-19482,3214,-19481.7,3229],7.81,5.37,3.13,[-7.23,7.8],honey,tile)
  yard('lavender/long-barn',[-19457,3199,-19457,3181],7.64,3.92,2.92,[-2.39,6.37])
  yard('lavender/north-barn',[-19466,3084,-19462,3106],5.14,3.45,2.07,[2.78,-6.17,9.01])
  yard('lavender/north-close',[-19481,3137,-19466,3135],5.12)
  yard('lavender/angle-return',[-19425,3250,-19425,3236],6.48)
  yard('lavender/tithe',[-19407,3248,-19406,3215],6.79,4.52,3.14,[-3,7.71,-12.63])
  boundary([[-19487,3202],[-19457,3204],[-19458,3230],[-19464,3233]],1.75)
  boundary([[-19442,3254],[-19405,3259]],1.42)
  boundary([[-19445,3227],[-19429,3228],[-19427,3215]],1.34)
  path([[-19466,3237],[-19452,3233],[-19421,3230],[-19409,3232]],2.86)
  parcel([[-19425,3235],[-19426,3247],[-19407,3248],[-19406,3227]],gravel)
}

export function bampton(s){
  bamptonChurch(s)
  bamptonMarket()
  highStreet()
  broadStreet(s)
  churchStreet()
  lavender(s)
  nationalSchool(s)
  bamptonEdges(s)
}
