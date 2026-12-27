import {range,light,cottage,shed,carts,rubble,dress,red,straw,washed,boards,stoneSlates} from './standlakeFabric.js'
import {well} from './standlakeEnd.js'
import {boundary,gate} from './standlakeWalls.js'
import {stack,sides} from '../../architecture/range.js'
import {path,parcel,oval,clay,lawn,gravel} from '../../landscape/cover.js'
import {tree,standard} from '../../landscape/trees.js'
import {belt} from '../east/oldHeadingtonFabric.js'
import {villageHedge as hedge} from '../north/duckHedges.js'

// The north plots run down to the old river. NHLE, No.1 Messuage
// (SP39915 03322) and 5–7 (1053155). Use timber lintels and the
// older two-light casements. The C20 replacement doors and hoods
// don't establish 1910 joinery. The narrow attached workrooms and
// the continuation of the thatch across the pair are inferred.
function west(){
  const f=range('standlake/messuage',[-11099,3181,-11088,3163],4.98,3.84,2.96,rubble,straw,{
    source:'NHLE Messuage, SP39915 03322, OS 161',eyes:[[-7,1.39],[0,1.39],[7,1.39]]})
  for(const x of [-7,0,7]){
    light(f.front,'east-'+x,x,1.4,1.62,1.13,3)
    light(f.front,'brow-'+x,x,3.18,1.39,.78)
    light(f.rear,'yard-'+x,-x,1.49,1.23,1.1)
  }
  for(const k of sides){
    f.front.door({id:'entry-'+k,x:k*3.48,width:1.02,height:2.07,kind:'boarded',paint:boards})
    stack(f,k*9.71,6.54,-2.49,2,red)
    path([f.point(k*3.48,0),f.point(k*3.48,2.51)],1.14)
  }
  light(f.ends[-1],'road',0,1.43,1.54,1.19,3)
  // Along the lane, separate bearings for the two occupied ranges.
  shed('standlake/161-yard',[-11092.5,3187.6,-11086.3,3178.9],3.6,2.57)
  const pair=range('standlake/rack-pair',[-11074.7,3182.7,-11061.1,3162.4],5.17,4.72,2.81,rubble,straw,
    {source:'NHLE 1053155. OS SP3903 north bank',inferred:'Plot attribution, front doors, position of colourwash'})
  for(const k of sides){
    const x=pair.w*k/4
    pair.front.door({id:'door-'+k,x,width:.98,height:2.01,kind:'boarded',paint:boards})
    for(const j of sides){
      const u=x+j*2.86
      for(const y of [1.39,3.51])light(pair.front,'front-'+u+'-'+y,u,y,1.19,1.03)
      light(pair.rear,'back-'+u,-u,1.41,1.09,1.06)
    }
    stack(pair,k*(pair.w/2-.67),7.03,-2.59,2,red)
    path([pair.point(x,0),pair.point(x,4.46)],1.17)
  }
  light(pair.ends[-1],'gable',0,3.49,1.21,1.14)
  path([[-11097,3193],[-11091,3183],[-11080,3167]],2.24)
  // Plot 161. The paired roofs stop at the bend. The short
  // outshot encloses the well on the south side, with a break
  // giving access along the western edge of the two gardens.
  shed('standlake/rack-return',[-11064.7,3185.45,-11071.7,3180.75],4.57,2.75)
  cottage('standlake/garden-end',[-11067.5,3205.6,-11058.7,3192.69],4.68,4.02,2.72,rubble,1,straw)
  path([[-11077.4,3204.9],[-11075.3,3193.7],[-11081,3186.8],[-11074,3176.1]],1.74)
  path([[-11058,3215.8],[-11053,3202],[-11047,3191]],2.38)
  well(-11085,3188)
  well(-11057,3202)
  boundary([[-11088,3193],[-11084,3187],[-11080,3179]],.84)
  boundary([[-11051,3214],[-11040,3193],[-11060,3179]],1.24)
  parcel([[-11058,3203],[-11048,3189],[-11062,3181],[-11070,3196]],lawn)
  shed('standlake/161-sheds',[-11018,3213,-11014,3207],3.05,2.27)
  shed('standlake/161-garden',[-11011,3218,-11007,3212],3.28,2.42)
  boundary([[-11028,3198],[-11015,3198],[-11004,3205]],.96)
  cottage('standlake/161-cottage',[-11030,3227,-11024,3218],4.67,3.79,2.48,rubble,1,straw)
  boundary([[-11029,3226],[-11018,3232],[-11010,3219]],.89)
}

export function rackEnd(s){
  west()
  // Parcel 160 opens to the lane for nearly a hundred metres. Cross
  // it by the hedge rather than taking the cottage yards to the river.
  hedge([[-11053,3211],[-11028,3225]])
  hedge([[-11017,3232],[-10986,3249],[-10971,3258]])
  gate([-10971,3258],[-10967,3260],-1)
  path([[-10973,3266],[-10969,3259],[-10960,3243]],3.3,clay)
  hedge([[-10967,3260],[-10936,3275],[-10920,3285]])
  carts('standlake/rack-fold',[-10914,3290,-10894,3263],4.64,3.21)
  cottage('standlake/143-row',[-10899,3295,-10872,3308],5.67,4.52,2.29,rubble,4)
  shed('standlake/143-shed',[-10888,3286,-10884,3279],4.51,2.48)
  parcel([[-10913,3288],[-10900,3269],[-10890,3276],[-10901,3297]],clay)
  boundary([[-10895,3300],[-10880,3308]],.84)
  boundary([[-10876,3311],[-10871,3313],[-10868,3306]],.86)
  path([[-10906,3300],[-10898,3289],[-10893,3273]],2.79)
  for(const line of [[[-10879,3298],[-10860,3266]],[[-10870,3305],[-10851,3268]],
    [[-10845,3327],[-10821,3287]],[[-10805,3346],[-10785,3307]],[[-10761,3367],[-10742,3323]]])hedge(line,1.03)
  cottage('standlake/144-pair',[-10861,3314,-10848,3322],5.26,3.94,2.61,rubble,2,straw)
  cottage('standlake/144-row',[-10824,3330,-10803,3342],5.12,4.85,2.61,dress,3)
  cottage('standlake/rack-east',[-10792,3352,-10773,3360],5.16,4.72,2.44,rubble,2)
  shed('standlake/rack-east-yard',[-10773,3351,-10768,3337],3.89)
  shed('standlake/rack-east-store',[-10766,3361,-10760,3348],4.05)
  boundary([[-10825,3335],[-10811,3342]],1.04)
  boundary([[-10807,3344],[-10802,3347],[-10796,3337]],.98)
  boundary([[-10787,3358],[-10778,3362]],.83)
  path([[-10829,3343],[-10823,3332],[-10805,3343]],1.62)
  path([[-10772,3370],[-10769,3360],[-10765,3339]],2.69)
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)
    standard(s,-10818+i*6.8+j*3.4,3324+i*3-j*6.3,5.19,'orchard',{spread:.8})
  // Little circular close and the three long gardens on the outside
  // of the turn. Keep the southern footpath beside the end gable.
  shed('standlake/92-store',[-10787,3409,-10805,3401],4.22)
  cottage('standlake/93-west',[-10746,3396,-10756,3391],4.91,3.92,2.62,rubble,1,straw)
  cottage('standlake/93-row',[-10719,3407,-10738,3397],5.08,4.61,2.37,red,3)
  shed('standlake/93-yard',[-10734,3427,-10729,3416],3.26,2.46)
  hedge([[-10810,3370],[-10834,3422],[-10754,3451]])
  hedge([[-10905,3314],[-10941,3363],[-10862,3402],[-10828,3354]])
  hedge([[-10767,3380],[-10782,3414],[-10733,3438],[-10711,3413]],1.11)
  boundary([[-10797,3366],[-10809,3397],[-10783,3412]],1)
  path([[-10780,3367],[-10784,3379],[-10789,3396]],2.63,gravel)
  oval(-10787,3388,12.6,9.13,.42,lawn)
  for(const [x,z] of [[-10763,3385],[-10741,3396],[-10730,3400]])hedge([[x,z],[x-13,z+28]],.87)
  path([[-10749,3381],[-10752,3392],[-10758,3410]],1.6)
  // Wall letter box, Rack End (Kelly, p.321). Position within
  // the village inferred. No invented collection plate lettering.
  const post=range('standlake/rack-outshot',[-10770,3387,-10777,3384],3.49,2.24,1.14,washed,stoneSlates)
  post.front.door({id:'yard',x:1.32,width:.87,height:1.89,kind:'boarded'})
  post.box(-2.31,1.26,.095,.44,.76,.192,'#863e31')
  post.box(-2.31,1.43,.204,.32,.055,.045,'#3a3430')
  belt(s,[[-10814,3312],[-10748,3305],[-10690,3338]],9.8,16)
  belt(s,[[-11129,3133],[-11083,3137],[-11055,3116]],9.29,13)
  tree(s,-11022,3207,9.8)
  tree(s,-10749,3365,11.3)
  tree(s,-10701,3392,9.2)
}
