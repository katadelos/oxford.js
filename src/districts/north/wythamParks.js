import {millEdges} from '../../survey/wythamRides.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {estateTrees} from './wythamRide.js'
import {parcel,path,clay,pasture} from '../../landscape/cover.js'
import {run,face,pi,oak,iron,door,opening,stack} from '../../architecture/range.js'
import {house,range,barn,rubble,thatch,brick,stoneSlate,boundary} from './wolvercotHouses.js'

// Wytham c.1910. Berkshire OS 25-inch, SP 47 08–09, compared with
// maps 2–4 of the Vale's Wytham Conservation Area Appraisal (2008).
// Retain the wooded edge of the park before the additional buildings
// on map 3 (1912–24). Species, heights and path surfaces inferred.
export function wythamParks(g){
  millGrounds(g)
  hillView(g)
  parkEdge(g)
}

function millGrounds(g){
  // Plot 25, between the mill drive and the race. The long building
  // divides the working yard from the trees in the narrow back close.
  parcel([[-3385,-2917],[-3371,-2937],[-3350,-2956],[-3336,-2943],
    [-3344,-2920],[-3374,-2909]],clay)
  path([[-3370,-2931],[-3361,-2932],[-3344,-2921],[-3333,-2925]],2.35)
  parcel([[-3365,-2900],[-3341,-2887],[-3323,-2908],[-3333,-2922]],pasture)
  laidHedge(g,millEdges[0],1.1,{management:'laid',brush:-1})
  laidHedge(g,millEdges[1],1.2,{management:'laid',brush:-1})
  estateTrees(g,[[-3353,-2929,7,'maple'],[-3343,-2923,9,'elm'],[-3330,-2914,8,'ash']])

  // Seacourt Stream, banks beside the overflow and the flood meadow.
  // The channel here is simplified. Keep the F.P. and plot 39 open.
  estateTrees(g,[
    [-3447,-3198,9],[-3440,-3163,7],[-3428,-3148,11],[-3388,-3096,9],
    [-3375,-3070,8],[-3356,-3032,7],[-3321,-2899,7],[-3290,-2813,9],
    [-3278,-2788,7],[-3256,-2752,8],[-3273,-2734,10],[-3284,-2704,6],
    [-3300,-2668,10],[-3307,-2648,8],[-3298,-2620,6]
  ].map(([a,b,h])=>[a,b,h,h<8?'pollard':'willow']))
}

function pump(a,b){
  const f=run(a-.6,b,a+.6,b)
  f.box(0,-.08,0,1.2,.38,.89,rubble)
  f.cyl(0,.66,0,.1,.15,1.3,iron,9)
  for(const y of [.24,1.17,1.34])f.cyl(0,y,0,.15,.16,.09,iron,9)
  f.beam(0,.89,0,.38,.89,0,.078,iron)
  f.beam(.38,.89,0,.38,.74,0,.083,iron)
  f.beam(0,1.26,0,-.39,1.1,0,.046,iron)
  f.beam(-.39,1.1,0,-.61,.67,0,.05,oak)
  f.obstacle(0,0,.36,.34)
}

// Hill View (Woodview), NHLE 1048277, SP 47677 09106. Two rooms,
// a thatched right extension and unlike end stacks. The listing
// describes later casements and porch. Earlier joinery, west-facing
// entrance and attic lights are interpreted from the plan.
function hillView(g){
  const f=range(-3323.8,-2614.4,-3328.1,-2600.5,6.24,2.89,3.54,rubble,thatch)
  door(f,-.37,1,1.97,'#515941')
  for(const x of [-4.37,3.62]){
    opening(f,x,1.34,1.68,1.07,3,1)
    f.box(x,2.01,.063,2.12,.19,.23,oak)
    opening(f.back,-x,1.37,1.12,.91,2,1)
  }
  stack(f,6.45,6.31,-3.12,2,brick)
  f.box(-6.38,5.27,-3.12,1.31,2.48,1.14,rubble)
  stack(f,-6.38,6.76,-3.12,2,brick)
  opening(face(f,-f.w/2,-3.12,-pi/2),1.28,3.75,.68,.83,2,1)
  const wing=range(-3328.1,-2600.5,-3329.9,-2594.6,5.77,2.53,3.12,rubble,thatch)
  opening(wing,.6,1.28,1.25,1,2,1)
  opening(face(wing,wing.w/2,-2.88,pi/2),0,3.54,.85,.86,2,1)
  laidHedge(g,millEdges[2],1.08,{management:'trimmed',width:.84})
  path([[-3331,-2581],[-3335,-2590],[-3331,-2603],f.point(-.37,.45)],1.05)
  pump(-3332,-2606)

  // Plot 62, the adjoining cottages and the two small hatched sheds.
  // Pump marks fix the service side. Bay divisions and roofs inferred.
  house(-3379,-2507.2,-3362.4,-2501.4,6.3,2,4.74,rubble,stoneSlate)
  barn(-3379,-2513.5,-3376.9,-2519.4,4.69,3.2,stoneSlate)
  barn(-3335,-2530,-3333.2,-2536,6.1,2.68)
  barn(-3410.5,-2470.1,-3404.6,-2468.3,3.16,2.58)
  pump(-3360,-2513)
}

function parkEdge(g){
  // The belt turns twice around open grass. Continue the two short
  // strips at plot 102 in wolvercotFields, east of the wider woodland
  // and park polygons in eynshamApproach. Conifer symbols amongst the
  // hardwoods distinguish these tongues from the isolated park trees.
  const underwood={colour:'#626f40',height:.32}
  parcel([[-3230,-1969],[-3202,-1979],[-3173,-1959],[-3153,-1934],
    [-3138,-1915],[-3102,-1833],[-3112,-1829],[-3147,-1901],[-3160,-1896],
    [-3189,-1930],[-3205,-1933],[-3230,-1920]],underwood)
  parcel([[-3177,-1839],[-3168,-1844],[-3133,-1828],[-3110,-1826],
    [-3100,-1834],[-3044,-1721],[-3026,-1698],[-3062,-1720],
    [-3099,-1788],[-3132,-1810],[-3176,-1826]],underwood)
  const belt=[
    [-3224,-1960,13],[-3211,-1950,15],[-3207,-1963,13,1],[-3197,-1955,9],
    [-3190,-1947,15,1],[-3183,-1938,11],[-3170,-1932,14,1],[-3161,-1926,12],
    [-3173,-1918,11],[-3162,-1909,13],[-3153,-1915,16,1],[-3141,-1901,13],
    [-3136,-1889,9],[-3128,-1878,12],[-3121,-1860,14,1],[-3114,-1841,13],
    [-3171,-1838,12],[-3158,-1832,11],[-3148,-1825,13,1],[-3133,-1821,10],
    [-3125,-1812,12],[-3118,-1818,16,1],[-3108,-1824,10],[-3104,-1808,12],
    [-3096,-1797,15,1],[-3095,-1784,10],[-3081,-1763,13],[-3072,-1753,14,1],
    [-3067,-1741,11],[-3055,-1723,12],[-3035,-1707,9]
  ].map(([a,b,h,pine])=>[a,b,h,pine?'pine':h>12?'beech':'ash'])

  // Individual open-grown crowns either side of the diagonal ride.
  const park=[
    [-3375,-1953,12],[-3360,-1952,15],[-3344,-1946,13],[-3364,-1932,14],
    [-3309,-1932,16],[-3314,-1910,14],[-3286,-1897,12],[-3272,-1882,15],
    [-3314,-1878,13],[-3334,-1861,14],[-3277,-1857,17],[-3246,-1839,14],
    [-3225,-1832,12],[-3208,-1819,15],[-3192,-1815,16],[-3162,-1797,15],
    [-3149,-1779,11],[-3131,-1765,13],[-3111,-1784,13],[-3093,-1740,17],
    [-3376,-1834,14],[-3360,-1825,16],[-3355,-1810,12],[-3344,-1800,14],
    [-3325,-1789,16],[-3311,-1780,11],[-3309,-1752,14],[-3292,-1725,12],
    [-3278,-1779,14],[-3269,-1759,11],[-3258,-1746,13],[-3243,-1764,17],
    [-3240,-1713,15],[-3215,-1697,14],[-3206,-1714,16],[-3160,-1695,15],
    [-3171,-1680,12],[-3078,-1664,16]
  ].map(([a,b,h])=>[a,b,h,h>13?'oak':h<12?'ash':'elm'])
  estateTrees(g,[...belt,...park])

  // Return along the park boundary from the end of the fenced lane.
  // Leave a gap into the field at the turn. The shed's use is unknown.
  path([[-2967,-1656],[-2982,-1638],[-3014,-1599],[-3028,-1581]],2.1)
  boundary([[-2970,-1647],[-2984,-1629],[-2994,-1617]],1.12)
  boundary([[-2999,-1610],[-3020,-1584]],1.12)
  barn(-2991,-1619,-3001,-1607,5.18,2.69,stoneSlate)
  estateTrees(g,[[-3013,-1682,11],[-2995,-1664,9],[-2983,-1651,12],
    [-2988,-1631,8],[-3005,-1612,11],[-3026,-1590,13]].map(([a,b,h])=>[a,b,h,h>10?'oak':'ash']))
}
