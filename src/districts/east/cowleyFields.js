import {estatePlanting} from '../north/blenheimWoods.js'
import {parcel,path,oval} from '../../landscape/cover.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {current} from '../../landscape/v2/season.js'
import {cowleyVillageRoads} from '../../survey/cowleyVillage.js'
import {horspathRoads} from '../../survey/horspath.js'
import {marshEast,marshWest,whitesGate,rides,glades,fruitPlots} from '../../survey/headingtonMargins.js'
import {colonies,rick} from './newMarstonFlora.js'
import {plots} from './newMarstonLand.js'
import {allotmentBlocks} from './headingtonFields.js'

// Cowley SP 53/04–05. Take 1910. The footway across Marsh Lane divides
// the beds in 66 and 87. Keep both ends of the crossing entirely clear.
// Hedge treatment, barrow gates and growing stock are interpretations.
export function marshLane(s){
  const lane=estatePlanting(s,[cowleyVillageRoads])
  const walks=[
    [[2443,1742],[2534,1674]],[[2471,1798],[2576,1712]],
    [[2503,1851],[2614,1758]],[[2545,1894],[2652,1807]],
    [[2688,1850],[2742,1833],[2818,1809],[2901,1778]],[[2696,1764],[2742,1833]],
    [[2647,1822],[2658.3,1815.7],[2663,1813.5]],[[2668,1819],[2672.93,1816.55],[2695,1806]]
  ]
  for(const points of walks)lane.reserve(points,1.46)
  farmlandV2(s,{parcels:[
    {id:'cowley-84',use:'pasture',points:[[2523,1641],[2642,1539],[2743,1614],[2796,1658],[2655,1780]]},
    {id:'cowley-118',use:'hay',points:[[3036,2146],[3143,2026],[3172,2073],[3270,2150],[3187,2266]],edge:1},
    {id:'cowley-93',use:'pasture',points:[[3034,2326],[3146,2242],[3221,2300],[3211,2397],[3132,2423],[3083,2323]]}
  ],boundaries:[
    {id:'marsh-66',points:marshWest,kind:'hedge',management:'laid',height:1.14,gaps:[[117,3.6]],brush:1},
    {id:'marsh-87',points:marshEast,kind:'hedge',management:'trimmed',height:1.38,gaps:[[34,3.42]],brush:-1}
  ],paths:walks.map(points=>({points,width:1.46}))})
  allotmentBlocks([
    [[2431,1717],[2510,1654],[2636,1780],[2506,1847],10,6],
    [[2509,1852],[2637,1784],[2684,1887],[2552,1927],11,4],
    [[2663,1789],[2727,1734],[2781,1799],[2688,1842],7,3],
    [[2693,1852],[2818,1811],[2828,1844],[2706,1881],9,2],
    [[2789,1801],[2898,1717],[2935,1790],[2838,1837],8,3],
    [[2830,2125],[2911,2068],[3140,2237],[2961,2343],12,8],
    [[2983,2097],[3055,2023],[3091,2079],[3032,2141],7,3]
  ])
  plots(s,2719,1878,2747,1869,14,12,[2,4,3],true)
  for(const p of [[2683,1874,12,'ash'],[2689,1876,3.6,'hazel'],[2649,1802,9,'maple'],
    [2624,1771,13,'ash'],[2675,1822,3.7,'blackthorn']])lane.close(...p)
  colonies('dry',[[2659,1822,2678,1865,1.2],[2680,1831,2690,1854,1.14],[2679,1891,2663,1896,1.7]])
  lane.finish()
}

// The trained fruit in 94, 95 and 121 sits behind the house plots.
// Hockmore's two small orchards occupy the shoulders of the F.P. The
// rectangular symbols in 26 turn with the farm boundary further south.
// Counts and training inferred, omitting end trees at short returns.
export function cowleyOrchards(s){
  const fruit=estatePlanting(s,[cowleyVillageRoads])
  farmlandV2(s,{parcels:fruitPlots.map(([points],i)=>({id:'cowley-fruit-'+i,use:'orchard',points}))})
  for(const [[a,b,c,d],across,deep] of fruitPlots){
    for(let i=0;i<across;i++)for(let j=0;j<deep;j++){
      const u=(i+.5)/across,v=(j+.5)/deep
      const [x,z]=a.map((x,k)=>(x*(1-u)+b[k]*u)*(1-v)+(d[k]*(1-u)+c[k]*u)*v)
      fruit.stand(x,z,4.8+.39*((i+2*j)%4),false,5,true,'orchard')
    }
  }
  fruit.finish()
}

// OCL POX0111458 (1901), White's haymaking opposite Crescent Road.
// Use that form of loose stack inside OS 168, against the darker line
// of thorn. The actual rick position, opening and cut day are choices.
// Do not close the F.P. across 128 or add the later factory buildings.
export function whitesFarm(s){
  const lane=estatePlanting(s,[cowleyVillageRoads,horspathRoads])
  const yard=[[3978,1711],[3998,1716],[4002,1700],[3983,1696]]
  const foot=[[3883,1824],[3922,1827],[3984,1797],[4035,1756]]
  // A sweep away from the opening lets the cart pass the ladder and
  // stand alongside the long face. Keep the centre underfoot short.
  const cart=[[3976,1727],[3978.8,1722.2],[3982,1714],[3986,1709],[3998,1711]]
  farmlandV2(s,{parcels:[
    {id:'white-168',use:'hay',cutDay:176,angle:-1.1,head:3.2,pitch:4.8,
      points:[[3944,1617],[4018,1503],[4168,1583],[4121,1674],[4100,1684],[4079,1738],
        [4060,1734],[4046,1744],[4012,1733],[3972,1720],[3934,1708],[3974,1635]]},
    {id:'white-128',use:'pasture',points:[[3936,1725],[4041,1759],[3986,1880],[3882,1830],[3916,1824]]}
  ],boundaries:[
    {id:'white-cart',kind:'hedge',management:'laid',height:1.42,points:whitesGate,gaps:[[47,4.4]],brush:-1}
  ],paths:[{points:foot,width:1.44},{points:cart,width:2.9}]})
  parcel(yard,{colour:'#ae945d',height:.026,priority:5})
  rick(3986,1703,3996,1705.8)
  lane.reserve(foot,1.44)
  // Old quarry on the uphill side of Hollow Way. Retain the trees
  // above it in short groups, with a broad prospect of the barracks.
  for(const [x,z,h,kind] of [[3920,1664,12,'ash'],[3939,1624,10,'elm'],[3963,1560,14,'oak'],
    [3997,1508,11,'ash'],[4003,1507,7,'maple']])lane.stand(x,z,h,false,4,true,kind)
  colonies('dry',[[3941,1709,3973,1719,1.4],[3986,1723,4041,1741,1.3],
    [4059,1735,4076,1739,2.6],[4083,1729,4095,1687,1.8],[4095,1687,4080,1661,3.1]])
  lane.finish()
}

// Magdalen Wood, c.1910. The pine-led compartments are in eastTrees.
// Keep one close stand at the first break in cover from The Slade.
// A grassy ride gives way to worn earth in the shade of the trees.
export function magdalenEdge(s){
  const wood=estatePlanting(s,[cowleyVillageRoads])
  farmlandV2(s,{parcels:glades.map((points,i)=>({id:'magdalen-9a-'+i,points,use:'pasture'})),
    paths:rides.map(points=>({points,width:1.56}))})
  for(const line of rides){
    wood.reserve(line,2.1)
    path(line,4.48,{colour:'#768045',height:.13*current.growth,priority:4})
  }
  for(const p of [[4120,852,16,'pine'],[4127,846,5.8,'hazel'],[4133,849,18,'pine'],
    [4140,841,15,'birch'],[4146,841,5.1,'holly'],[4155,839,14.5,'ash'],
    [4126,833,7.6,'birch'],[4133,830,4.2,'hazel'],[4136,822,12,'pine']]){
    wood.close(...p)
  }
  oval(4137,850,19,7,-.42,{colour:'#675b39',height:.043,priority:3})
  // Light on the bank under the gap between the pines. Leave the
  // shaded length opposite it in needles and litter.
  colonies('dry',[[4121,849,4129,843,3.8],[4137,841,4142,840,2.6],
    [4152,825,4158,820,3.3]])
  wood.finish()
}
