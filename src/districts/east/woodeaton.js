import {woodeatonManor} from './woodeatonManor.js'
import {woodeatonChurch} from './woodeatonChurch.js'
import {woodeatonFarms} from './woodeatonFarms.js'
import {estatePlanting} from '../north/blenheimWoods.js'
import {woodeatonRoads} from '../../survey/woodeaton.js'
import {woodeatonEdge} from './elsfieldLanes.js'

export function woodeaton(s){
  woodeatonChurch(s)
  woodeatonManor(s)
  woodeatonFarms(s)
  const trees=estatePlanting(s,[woodeatonRoads])
  woodeatonEdge(s,trees)
  // OS 25-inch SP 534 115 at the tank, plot 20, and the line of
  // standards north-east of the lodge. Species and density inferred.
  trees.close(2443,-5022,12,'ash')
  trees.close(2443,-4991,11,'oak')
  trees.close(2447,-5011,9,'ash')
  for(const [a,b,h] of [[2448,-5049,11],[2445,-5032,11],[2428,-5035,14],
    [2415,-5024,10],[2419,-5008,13],[2433,-5002,9],[2410,-4987,10],[2415,-4973,12],
    [2434,-4979,14],[2430,-5017,11]])trees.stand(a,b,h,false,4,true,'oak')
  for(const [a,b,h] of [[2593,-5642,11],[2627,-5682,15],[2648,-5705,10],[2662,-5721,14],
    [2683,-5741,12],[2703,-5764,13],[2714,-5778,11],[2728,-5802,14],[2748,-5820,12]])
    trees.stand(a,b,h,false,4,false,'ash')
  trees.finish()
}
