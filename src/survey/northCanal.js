import {thruppLevel} from './thruppCanal.js'
import {millHead} from './godstow.js'
import {upperCanal,along,mouth} from './lockSites.js'

// NLS OS 25 inch, SP 48 14 to 48 10, c.1905. Midpoints and bearings
// between gate marks. CanalPlanAC locks 42–44, falls 7'5", 4'9", 5'4",
// rounded onto the surveyed Thrupp and Wolvercot pounds. The stop lock
// under the four railway lines (NHLE 1370051) can work either way.
// Here the river is at the Godstow mill head, just below the canal.
export const northLocks=[
  {number:'42',name:'Roundham Lock',a:-2641.8,b:-7522.4,angle:1.012,high:thruppLevel,low:-2.39},
  {number:'43',name:'Kidlington Green Lock',a:-1827.6,b:-6305,angle:1.59,high:-2.39,low:-3.85},
  {number:'44',name:"Duke's Lock",a:-2189.6,b:-4216.7,angle:1.593,high:-3.85,low:upperCanal},
  {number:'44A',name:"Duke's Cut Lock",a:-2258.5,b:-4111.5,angle:2.73,high:upperCanal,low:millHead}
]
const [roundham,green,duke,stop]=northLocks
const station=(lock,x,width)=>[...along(lock,x),width]

// The bridge throats and the wharf widenings are measured separately.
// The movable chambers supply the missing 25.8 metres between pounds.
// Turn west beneath the towpath at the junction with Duke's Cut.
const junction=station(stop,-71.5,21)
export const northPounds=[
  [
    [-2780,-7765,11],[-2772,-7745,8],[-2766,-7735,4.8],[-2759,-7723,9],
    [-2726,-7666,11],[-2692,-7604,11.5],station(roundham,-43,11),
    station(roundham,-25,8.8),station(roundham,-16,3.3),mouth(roundham,-1)
  ],[
    mouth(roundham,1),station(roundham,19,5.9),station(roundham,28,4.9),
    station(roundham,38,5),station(roundham,51,11),[-2588,-7441,11.4],
    [-2569,-7416,8.7],[-2558.5,-7402.5,7],[-2548,-7389,6.8],[-2537,-7369,11],
    [-2514,-7321,12.8],[-2482,-7250,13.6],[-2467,-7227,13],[-2407,-7155,12],
    [-2327,-7057,12],[-2293,-7018,10.5],[-2282,-7003,5.2],[-2270,-6988,10.4],
    [-2228,-6937,11],[-2191,-6892,11.3],[-2169,-6872,11.7],[-2146,-6852,12.3],
    [-2125,-6840,12.5],[-2101,-6830,9.4],[-2094,-6827.8,4.9],
    [-2084,-6823.7,4.9],[-2072,-6819,15],[-2051,-6810,16],
    [-2022,-6796,12.7],[-1987,-6775,12.4],[-1958,-6756,12.6],[-1940,-6739,12.2],
    [-1910,-6698,12],[-1868,-6645,11.4],[-1844,-6609,11.3],[-1831,-6583,11],
    [-1827,-6565,11],[-1827,-6546,10.7],[-1832,-6491,11.2],[-1826,-6405,11],
    station(green,-49,10),station(green,-23,6.8),station(green,-16,4.3),mouth(green,-1)
  ],[
    mouth(green,1),station(green,18,5.5),station(green,39,11.5),
    [-1838,-6200,12],[-1845,-6095,11.6],[-1854,-5913,11.3],[-1856,-5870,11.6],
    [-1871,-5761,11.7],[-1877,-5629,12.2],[-1889,-5520,11],[-1891,-5505,4.8],
    [-1893,-5489,10.6],[-1906,-5406,11],[-1935,-5238,11.6],[-1945,-5171,12.4],
    [-1952,-5150,12.2],[-1965,-5132,11.9],[-2007,-5086,11.7],[-2018,-5074,5.4],
    [-2026,-5066,5.2],[-2034,-5058,5.6],[-2048,-5044,17],[-2057,-5034,18],
    [-2063,-5020,14.7],[-2067,-5003,12],[-2078,-4904,11.8],[-2096,-4796,12],
    [-2103,-4715,11],[-2107,-4696,4.8],[-2113,-4680,8.4],[-2118,-4656,6.3],
    [-2124,-4634,10.2],[-2147,-4525,11.4],[-2177,-4380,11.2],[-2185,-4342,11.4],
    [-2188,-4310,11.6],station(duke,-51,11.7),station(duke,-25,10.2),
    station(duke,-17,4.2),mouth(duke,-1)
  ],[
    mouth(duke,1),station(duke,19,5.3),station(duke,38,11),[-2192,-4158,15.4],
    junction,[-2187,-4126,15],[-2176,-4102,12.4],[-2159,-4070,11.6],
    [-2144,-4043,11],[-2128,-4016,10]
  ]
]
export const dukesPounds=[
  [junction,station(stop,-53,10),station(stop,-47,4.8),station(stop,-42,5),
    station(stop,-28,7.9),station(stop,-18,4.5),mouth(stop,-1)],
  [mouth(stop,1),station(stop,18,4),station(stop,39,8),[-2353,-4066.8,8.7],
    [-2446,-4024.5,9.2],[-2532,-3984,9.6],[-2550.7,-3971,11]]
]
export function northCanalWaters(add){
  const levels=[roundham.high,roundham.low,green.low,duke.low]
  northPounds.forEach((line,i)=>add(line,11,()=>levels[i]))
  add(dukesPounds[0],8,()=>stop.high)
  add(dukesPounds[1],9,()=>stop.low)
  // OS 25 inch SP483140: spring and Thrupp Ditch flowing into
  // the tail below Roundham. A culvert takes both under the lane.
  // Limit the shallow cuts to the visible stretches of water.
  add([[-2865,-7486,4],[-2846,-7486],[-2813,-7498],[-2789,-7508],
    [-2740,-7529],[-2725,-7533],[-2709,-7532],[-2696,-7527],
    [-2687,-7519],[-2668,-7503],[-2652,-7489]],2.5,()=>roundham.low)
  add([[-2848,-7681],[-2828,-7651],[-2797,-7646],[-2752,-7632],[-2730,-7620],
    [-2713,-7602],[-2701,-7578],[-2692,-7551],[-2689,-7538],[-2671,-7519],
    [-2656,-7506],[-2645,-7497]],3.75,b=>roundham.low-.005*(b+7497))
  add([[-2639,-7482],[-2627,-7474],[-2616,-7468],[-2609,-7467]],2.65,()=>roundham.low)

  // Parallel side spills beside the locks. The western offtake at
  // Kidlington Green is separate from the field ditch (Oxford University
  // Development, Begbroke FRA Appendix 16.1 §2.6, fig. 2.3). Widths
  // and drops where the channel runs beneath the towing path inferred.
  for(const [lock,k] of [[green,1],[duke,-1]]){
    const bypass=[[-32,8.66],[-26,9.45],[-14,9.78],[4,9.74],[17,9.45],[25,8.91]]
    add(bypass.map(([x,z])=>along(lock,x,k*z)),2.65,
      b=>lock.high-(lock.high-lock.low)*Math.min(1,Math.max(0,(b-lock.b+32)/12)))
  }
}

// OS 25 inch, the western end of Begbroke Lane at Roundham, the
// footpath at Buller's Bridge, and the approach to King's Wharf.
export const northCanalRoads=[
  [[[-2654,-7484],[-2670,-7476],[-2724,-7448],[-2752,-7434],[-2826,-7395]],2.1,false],
  [[[-2452,-7093],[-2393,-7066],[-2333,-7014],[-2311,-7000],[-2289,-6999],
    [-2282,-7003],[-2244,-7030],[-2219,-7041],[-2167,-7034]],1.55,false],
  [[[-2004,-5041],[-2017,-5034],[-2044,-5024]],3.3,false]
]
export const northCanalPlaces=[
  ["King's Bridge",-2041,-5080,134,-8],
  ["Yarnton Lane Bridge",-2088,-6828,74,-9]
]
