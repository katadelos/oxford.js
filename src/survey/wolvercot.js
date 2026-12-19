import {profiledStreet} from './streetProfile.js'

// A single axis fixes each parapet, both landings and the walking line.
// Half-lengths include the approaches. All routes cross from the east.
export function axis(a,b,angle,length){
  const c=Math.cos(angle),s=Math.sin(angle),d=length*Math.sign(c)
  return {a,b,angle,length,c,s,east:[a+c*d,b+s*d],west:[a-c*d,b-s*d]}
}
export const railway=axis(-1658,-3336.5,-.443,92)
export const firstTurnBridge=axis(-1230,-3417,-.766,40)
export const toll=axis(-2376,-2923,-.356,47)
export const godstow=axis(-2591,-2741,1.878,43)
export const eastDrain=axis(-2705,-2598.4,-.468,25)
export const westDrain=axis(-2831,-2540,-.428,26)
export const leat=axis(-3348,-2266,-.49,26)
export const wharf=axis(-1467,-3111,-.663,24)

// OS 25-inch, SP 49 09, Upper Wolvercot to Port Meadow. The two
// turns leave Woodstock Road either side of the railway cutting.
// Across the green the enclosure line is well behind the carriageway.
const firstTurn=[
  [-1165,-3465],[-1180,-3454],firstTurnBridge.east,[-1230,-3417],firstTurnBridge.west,
  [-1286,-3354],[-1305,-3332],[-1323,-3314],[-1331,-3308.5],[-1339,-3303],[-1345,-3296],
  [-1360,-3273],[-1377,-3254],[-1388,-3230],[-1397,-3212],[-1406,-3203],
  [-1418,-3198],[-1430,-3199],[-1441,-3204],[-1449,-3214],[-1463,-3237],
  [-1478,-3273],[-1494,-3332],[-1502,-3353],[-1519,-3381],[-1533,-3401]
]
const secondTurn=[
  [-1270,-3654],[-1280,-3652],[-1326,-3618],[-1372,-3581],[-1418,-3550],
  [-1452,-3523],[-1502,-3484],[-1534,-3449],[-1537,-3431],[-1533,-3413],[-1533,-3401]
]
const causeway=[
  [-1533,-3401],railway.east,[-1638,-3346],[-1678,-3327],
  railway.west,[-1783,-3278],[-1824,-3255],[-1845,-3246],[-1874,-3237]
]
// The dotted lines return on the approach to the two inns. The verge
// widens at the triangular opening into the Baptist Chapel lane.
// Interpolated where interrupted by the plot numbers and well symbol.
const highStreet=profiledStreet([
  [-1874,-3237,7.4,1,1],[-1928,-3228,7.1,1.35,1.1],[-1980,-3220,7.2,1.3,1.2],
  [-2016,-3212,7,1.4,1.25],[-2042,-3206,7.1,1.2,1.45],[-2080,-3195,7.4,1.25,1.3],
  [-2085,-3194,8,1.3,1.3],[-2112,-3192,6.8,1.25,1.2],[-2143,-3191,6.1,1,1],
  [-2167,-3190.5,6.1,1,1],[-2191,-3189,6.1,1,1],[-2227,-3187.5,5.9,1.2,1],
  [-2256,-3188,6,1.2,1],[-2269,-3188,5.6,1,1]
],false)
const godstowRoad=[
  [-2085,-3194],[-2083,-3186],[-2086,-3179],[-2107,-3169],[-2135,-3152],
  [-2143,-3143],[-2150,-3134],[-2158,-3131],[-2196,-3121],[-2216,-3110],
  [-2232,-3100],[-2250,-3085],[-2265,-3080],[-2266,-3069],[-2268,-3014],
  [-2274,-2975],[-2280,-2969],toll.east,[-2376,-2923],toll.west,
  [-2461,-2897],[-2471,-2892],[-2508,-2855],[-2538,-2828],[-2563,-2797],
  godstow.east,[-2585,-2760],[-2597,-2722],godstow.west,[-2609,-2696],[-2638,-2656],
  eastDrain.east,eastDrain.west,westDrain.east,westDrain.west,[-2964,-2477],[-3100,-2406],
  [-3211,-2346],leat.east,[-3348,-2266],leat.west,[-3443,-2219]
]
// Berkshire, SP 47 08. No continuous raised flags through Wytham.
const wytham=[
  [-3426,-2432],[-3517,-2404],[-3498,-2374],[-3480,-2342],
  [-3467,-2299],[-3453,-2250],[-3443,-2219],[-3429,-2177],[-3419,-2154],
  [-3416,-2139],[-3413,-2133],[-3408,-2130],[-3394,-2130],[-3381,-2135],
  [-3371,-2142],[-3344,-2146],[-3329,-2137],
  [-3309,-2110],[-3297,-2095],[-3288,-2086],[-3266,-2057],
  [-3248,-2031],[-3223,-2001],[-3198,-1981],[-3177,-1967],[-3160,-1951],
  [-3145,-1933],[-3133,-1919],[-3119,-1888],[-3092,-1830],[-3063,-1770],
  [-3039,-1723],[-3025,-1701],[-2994,-1682],[-2967,-1656]
]
// OS 25-inch, Berkshire. Northfield Farm and Wytham Mill share the
// cart road to the old gravel pit. The dotted F.P. returns by the
// two pumps and plot 62. Keep it on the west bank of the modelled leat.
const millTurn=[-3610,-2806],millYard=[-3382,-2916]
const cottages=[-3359,-2496]
const farmLane=[wytham[1],[-3534,-2439],[-3537,-2502],[-3558,-2604],[-3585,-2710],
  millTurn,[-3632,-2893],[-3653,-2969],[-3678,-3065],[-3705,-3087],
  [-3739,-3126],[-3750,-3150],[-3782,-3148]]
const millLane=[millTurn,[-3541,-2839],[-3475,-2870],[-3390,-2909],millYard,
  [-3370,-2931],[-3355,-2945]]
const pumpLane=[wytham[0],[-3419,-2469],[-3406,-2501],[-3399,-2506],[-3393,-2506],cottages]
const meadowPath=[millYard,[-3379,-2909],[-3350,-2889],[-3326,-2859],[-3315,-2807],
  [-3313,-2761],[-3315,-2717],[-3322,-2674],[-3310,-2624],[-3321,-2589],
  [-3331,-2581],[-3341,-2545],cottages]
// Paired dotted lines from the Abbey into the park, distinct from
// the metalled village lane and its return beside the southeast belt.
const ride=[[-3552,-2034],[-3545,-2014],[-3538,-2005],[-3485,-1973],
  [-3415,-1920],[-3376,-1878],[-3342,-1833],[-3284,-1767],
  [-3237,-1696],[-3209,-1643],[-3175,-1579],[-3155,-1541]]
// The track round The Mount forks at the little range beside BM 218.4.
// Keep the service lane distinct from the ride south of the Abbey.
const lodgeFork=[-3635,-2260],fieldFork=[-3635,-2298],kennelTurn=[-3963,-2114]
const estateLane=[[-3521,-2143],[-3553,-2171],[-3581,-2195],[-3607,-2227],
  lodgeFork,[-3653,-2267],[-3666,-2267],[-3709,-2253],[-3760,-2234],
  [-3803,-2211],[-3857,-2182],[-3908,-2149],kennelTurn,[-3994,-2101]]
export const wolvercotRoads=[
  [firstTurn,5.9,false],[secondTurn,6.1,false],[causeway,6,false],highStreet,
  [[[-2269,-3188],[-2277,-3191],[-2283,-3201]],4.1,false],
  [[[-2143,-3191],[-2143,-3173],[-2143,-3143]],4.7,false],
  [[[-1418,-3198],[-1426,-3185],[-1436,-3151],wharf.east,wharf.west],2.6,false],
  [[[-1331,-3308.5],[-1310,-3289],[-1290,-3257],[-1289,-3244]],3.3,false],
  [[[-1494,-3332],[-1474,-3341],[-1435,-3352],[-1408,-3350],[-1400,-3342]],2.2,false],
  [[[-2274,-2975],[-2268,-2968],[-2209,-2973],[-2151,-2975],[-2139,-2970],
    [-2060,-2913],[-1964,-2831],[-1880,-2768],[-1820,-2731],[-1762,-2718]],1.6,false],
  [godstowRoad,5.2,false],[wytham,5.1,false],
  [[[-1406,-3203],[-1374,-3200],[-1350,-3202],[-1339,-3205]],2.1,false],
  [[[-3429,-2177],[-3463,-2166],[-3521,-2143],[-3527,-2133],[-3526,-2085],[-3533,-2081],[-3551,-2078]],3.4,false],
  [estateLane,2.7,false],
  [[kennelTurn,[-3987,-2139],[-4001,-2133]],2.05,false],
  [[lodgeFork,[-3625,-2273],[-3627,-2284],fieldFork,[-3653,-2305],
    [-3680,-2329],[-3720,-2363]],2.8,false],
  [[fieldFork,[-3574,-2338],wytham[2]],3.1,false],
  [[[-3526,-2085],[-3520,-2082],[-3517,-2073],[-3515,-2067]],1.7,false],
  [farmLane,3.6,false],[millLane,3.35,false],[pumpLane,2.7,false],[meadowPath,1.45,false],
  [ride,2.35,false],
  [[[-2609,-2696],[-2593,-2687],[-2576,-2671],[-2547,-2640],[-2526,-2611],[-2515,-2586],
    [-2509,-2490],[-2506,-2459],[-2500,-2417],[-2488,-2390]],1.6,false]
]
