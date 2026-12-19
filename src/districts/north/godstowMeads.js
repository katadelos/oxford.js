import {willow} from '../../landscape/trees.js'
import {nearestBank} from '../../water/valley.js'

// NLS OS 25-inch mosaic, SP 48–49 08–10, Kidlington, Wolvercot and
// Godstow insets. Interpret the scattered bank symbols as pollards.
// Species, cutting cycle and individual stool positions are inferred.
export function godstowMeads(g){
  for(const [a,b,h] of [
    // Inside the Pixey Mead bends, short of the open reach at the Trout.
    [-2937,-3516,6],[-2924,-3491,8],[-2906,-3484,5],
    [-2946,-3369,7],[-2975,-3350,6],[-2961,-3312,9],
    [-2938,-3252,5],[-2940,-3230,7],
    // Mill bypass above the allotments.
    [-2360,-3540,6],[-2352,-3527,8],[-2334,-3500,5],
    // West return of the wooded drain behind the nunnery, above the crossing.
    [-2805,-2689,7],[-2815,-2677,6],[-2824,-2653,8],
    [-2833,-2624,5],[-2830,-2609,7],[-2826,-2581,6],[-2825,-2554,8],
    // Plot 18 turns back towards the overflow above the old gravel pits.
    [-2443,-2228,5],[-2439,-2240,7],[-2427,-2250,6],[-2420,-2257,8],
    // Plot 54 on the Port Meadow side. Leave the tapering spit bare.
    [-1880,-2023,6],[-1864,-2017,8],[-1861,-2006,5],
    [-1856,-1991,7],[-1854,-1978,6],[-1849,-1967,8],
    [-1883,-2000,5],[-1876,-1985,7],[-1871,-1970,6],[-1866,-1952,8]
  ]){
    const bank=nearestBank(a,b)
    if(!bank||bank.distance>1.5)willow(g,a,b,h)
  }
}
