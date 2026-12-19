import {woodeatonManor} from './woodeatonManor.js'
import {woodeatonChurch} from './woodeatonChurch.js'
import {woodeatonFarms} from './woodeatonFarms.js'
import {tree} from '../../landscape/trees.js'

export const woodeatonViews=[
  ['Woodeaton',2486,-5452,67,6],
  ['Woodeaton pound',2474,-5420,13,5],
  ['Woodeaton church',2501,-5381,325,16],
  ['Woodeaton Manor',2375,-5521,195,10],
  ['Woodeaton stables',2459,-5490,337,8],
  ['Woodeaton Home Farm',1998,-5631,53,5],
  ['Woodeaton from above',2628,-5319,313,-34,151]
]

export function woodeaton(s){
  woodeatonChurch(s)
  woodeatonManor(s)
  woodeatonFarms(s)
  // OS 25-inch SP 534 115 at the tank, plot 20, and the line of
  // standards north-east of the lodge. Species and density inferred.
  for(const [a,b,h] of [[2448,-5049,11],[2445,-5032,11],[2443,-5022,12],[2428,-5035,14],
    [2415,-5024,10],[2419,-5008,13],[2433,-5002,9],[2410,-4987,10],[2415,-4973,12],
    [2434,-4979,14],[2443,-4991,11],[2447,-5011,9],[2430,-5017,11]])tree(s,a,b,h)
  for(const [a,b,h] of [[2593,-5642,11],[2627,-5682,15],[2648,-5705,10],[2662,-5721,14],
    [2683,-5741,12],[2703,-5764,13],[2714,-5778,11],[2728,-5802,14],[2748,-5820,12]])
    tree(s,a,b,h)
}
