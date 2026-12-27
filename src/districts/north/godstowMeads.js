import {plantStand} from '../../landscape/v2/trees.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {portMeadow} from './portMeadow.js'

// Godstow, c.1910. NLS OS 25-inch Godstow and Kidlington insets.
// Taunt catalogue POX0055418 (1905): the Trout visible beyond the ruins.
// Keep the intervening pasture open. The short fans of rods and the
// spread of the older heads are estimates, as are species and cutting age.
const stools=[
  // The thin belt in 36, north of the road bridge. Its last tree is
  // visible from the lane through the gap between bridge and plantation.
  ['pollard',-2805,-2689,6.3],['pollard',-2815,-2677,7.9],['alder',-2824,-2653,10],
  ['pollard',-2833,-2624,5],['willow',-2830,-2609,9.7],
  ['pollard',-2826,-2581,6],['pollard',-2825,-2554,8.4],
  // Lock approach and overflow. Keep the exposed chapel return clear.
  ['pollard',-2519,-2633,7.3],['alder',-2519,-2626,9.5],['pollard',-2517,-2614,5.3],
  ['pollard',-2497,-2401,6.9],['pollard',-2491,-2387,5.2],
  // At the confluence, three on the narrow river lip, one behind the
  // path. The two streams meet farther south here than on the plate.
  ['willow',-2438,-2338,10.1],['pollard',-2428,-2333,7.5],
  ['pollard',-2416,-2331,5.7],['pollard',-2398,-2320,8.2],
  // Plot 18 turns back towards the overflow above the old gravel pits.
  ['pollard',-2443,-2228,5.2],['alder',-2439,-2240,9.3],
  ['pollard',-2427,-2250,6.1],['willow',-2420,-2257,8.1],
  // Plot 54 at Black Jack's Hole. The tapering spit remains bare.
  ['pollard',-1880,-2023,6.4],['willow',-1864,-2017,9.3],['pollard',-1861,-2006,4.9],
  ['alder',-1856,-1991,9.7],['pollard',-1854,-1978,6.2],['pollard',-1849,-1967,7.8],
  ['pollard',-1883,-2000,5.3],['willow',-1876,-1985,10.6],
  ['pollard',-1871,-1970,5.7],['pollard',-1866,-1952,8.3]
]

export function godstowMeads(g){
  // The gate, lock, bridges and mill channel each keep their own surfaces.
  farmlandV2(g,{parcels:[
    {id:'35',use:'hay',edge:2,points:[[-2811,-2671],[-2739,-2702],[-2719,-2631],
      [-2713,-2601],[-2819,-2551],[-2826,-2612]]},
    {id:'36',use:'marsh',points:[[-2744,-2722],[-2817,-2684],[-2837,-2626],
      [-2829,-2547],[-2819,-2551],[-2826,-2612],[-2811,-2671],[-2739,-2702]]},
    {id:'5',use:'wood',points:[[-2737,-2789],[-2672,-2741],[-2678,-2674],
      [-2712,-2672],[-2736,-2733]]},
    {id:'7',use:'pasture',points:[[-2612,-2694],[-2568,-2656],[-2544,-2626],
      [-2528,-2587],[-2550,-2580],[-2578,-2640],[-2633,-2622],[-2678,-2610],
      [-2636,-2649]]},
    {id:'16',use:'pasture',points:[[-2692,-2513],[-2641,-2540],[-2614,-2547],
      [-2550,-2578],[-2519,-2580],[-2510,-2455],[-2501,-2390],[-2634,-2296]]},
    {id:'69',use:'wood',points:[[-2754,-2330],[-2678,-2370],[-2628,-2249],
      [-2598,-2199],[-2652,-2161]]},
    {id:'17',use:'hay',edge:0,points:[[-2627,-2289],[-2495,-2379],[-2446,-2321],
      [-2423,-2273],[-2551,-2123],[-2601,-2194]]}
  ],boundaries:[],paths:[]})
  portMeadow(g)
  plantStand(g,stools.map(([species,a,b,height])=>({
    species,a,b,height,seed:(Math.imul(a,73856093)^Math.imul(b,19349663))>>>0
  })))
}
