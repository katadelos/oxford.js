import {workedField} from '../../landscape/v2/cultivation.js'
import {farmTrack} from '../../landscape/v2/wear.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {path,oval} from '../../landscape/cover.js'
import {current} from '../../landscape/v2/season.js'
import {pennywell,pennywellRide,tank,farmWay,footWay,laneHedges,brookVerge} from '../../survey/elsfieldMargins.js'
import {colonies} from './newMarstonFlora.js'
import {planting} from './marstonFieldsGrowth.js'

const graze=points=>workedField({use:'pasture',points})
const hay=(points,angle,cutDay)=>workedField({use:'hay',points,angle,cutDay})

// OS SP 53 10, 1904. Leave the common west of the lane open. Keep
// the approach on the low side of the trees with a view back out
// of the shade across 76 and 77. Grazing and cut dates inferred.
export function pennywellEdge(s,trees){
  graze([[1999,-3348],[2051,-3357],[2113,-3395],[2238,-3192],[2124,-3146],
    [2116,-3171],[2074,-3222],[2047,-3255]])
  hay([[2113,-3395],[2242,-3195],[2402,-3266],[2417,-3275],[2337,-3741],
    [2021,-3713],[2051,-3552]],1.16,187)
  graze([[2417,-3275],[2483,-3168],[2571,-3214],[2675,-3265],[2670,-3318],
    [2624,-3363],[2567,-3333]])
  hay([[2670,-3318],[2710,-3321],[2821,-3371],[2839,-3377],[2838,-3320],
    [2865,-3216],[2833,-3174],[2804,-3120],[2759,-3147],[2705,-3215],[2675,-3265]],1.13,191)
  graze([[2839,-3377],[2905,-3426],[2920,-3400],[2910,-3344],[2922,-3325],
    [2900,-3264],[2952,-3251],[2942,-3211],[2917,-3161],[2880,-3064],
    [2804,-3120],[2833,-3174],[2865,-3216],[2838,-3320]])
  workedField({points:pennywell,use:'wood',priority:-4})
  trees.reserve(pennywellRide,2.6)
  farmTrack(pennywellRide,1.88)
  // Leave light below the high stems on the south-facing edge.
  for(const [a,b,h,species] of [
    [2736,-3356,17,'oak'],[2748,-3361,14,'ash'],[2730,-3368,11,'birch'],
    [2729,-3353,3.4,'hazel'],[2754,-3358,2.5,'hazel'],[2731,-3362,4.1,'holly'],
    [2740,-3373,17.2,'beech']
  ])trees.close(a,b,h,species,h>6?6:2.1)
  for(const [a,b,h] of [[2725,-3351,2.3],[2727,-3355,2.7],[2751,-3355,2.3],
    [2757,-3358,3.2],[2756,-3361,2.9],[2738,-3366,4.1],[2736,-3369,3.7]])
    trees.stand(a,b,h,false,1.6,true,h>3.5?'holly':'hazel')
  trees.wood(pennywell,15.8,13,21)
  const rows=planting(s)
  for(const line of [[[2751,-3351],[2774,-3362],[2795,-3370]],
    [[2738,-3349],[2713,-3339],[2690,-3327]],[[2651,-3330],[2622,-3364]]])
    rows.fringe('bank',line,1.6)
  rows.finish()
}

// SP 53 11, c.1904. The tank and Lower Farm are the two controls for
// this bend. Mapped trees in 20 stand above low scrub. Keep the fork
// south of the tank open and the western field 19 in one piece.
export function woodeatonEdge(s,trees){
  graze([[2112,-5389],[2301,-5399],[2468,-5416],[2475,-5333],[2466,-5169],[2454,-5057],
    [2431,-5045],[2413,-5027],[2402,-4994],[2190,-4994],[2161,-5167]])
  hay([[2190,-4994],[2402,-4994],[2398,-4959],[2377,-4919],[2363,-4876],[2335,-4839],
    [2317,-4811],[2155,-4902]],.27,177)
  graze([[2317,-4811],[2306,-4782],[2271,-4753],[2241,-4704],[2205,-4688],
    [2188,-4690],[2029,-4740],[2076,-4810],[2155,-4902]])
  graze([[2491,-5216],[2522,-5216],[2596,-5249],[2660,-5108],[2518,-5051],[2494,-5034],[2469,-5021]])
  graze([[2466,-5012],[2518,-5051],[2624,-5100],[2666,-5108],[2699,-5101],[2779,-5139],
    [2786,-5103],[2717,-5014],[2679,-4999],[2624,-4952],[2580,-4946],[2537,-4925],
    [2503,-4904],[2471,-4851],[2458,-4803],[2452,-4746],[2347,-4733],[2423,-4901]])
  workedField({use:'wood',points:tank})
  trees.reserve(farmWay,2.3)
  trees.reserve(footWay,1.6)
  farmTrack(farmWay,2.3)
  farmTrack(footWay,1.48)
  for(const points of laneHedges)trees.hedge(points,1.31,1.09,'laid')
  for(const [a,b] of [[2425,-5022],[2421,-5019],[2415,-5002],[2421,-4989],[2439,-4985],
    [2435,-4988],[2443,-5004],[2447,-5008],[2445,-5016]])trees.stand(a,b,2.8,false,2,false,'hazel')
  path([[2449,-5045],[2445,-5015],[2447,-5001],[2440,-4984]],2.6,
    {height:.19*current.growth,colour:'#66743c',priority:3})
  oval(2458,-5016,3.4,2.4,-.58,{colour:'#918258',height:.055,priority:4})

  // The thin double line in the Elsfield inset is labelled Bayswater
  // Brook, with a flow arrow at parcel 182. Render its damp lips at
  // grade, without excavating the carriageway or adding water.
  farmlandV2(s,{parcels:[],paths:[],boundaries:brookVerge.map(points=>({points,kind:'ditch',width:2.42}))})
  const rows=planting(s)
  for(const points of brookVerge)rows.fringe('rush',points,1.16)
  rows.finish()
  colonies('rush',[[2116,-3170,2097,-3193,1.46],[2126,-3140,2137,-3100,1.56],
    [2148,-3059,2159,-3028,1.48],[2215,-2903,2236,-2857,1.71]])
}
