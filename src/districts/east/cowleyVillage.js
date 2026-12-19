import {militaryCollege,barracks} from './cowleyVillageWorks.js'
import {churchCowley} from './cowleyVillageChurch.js'
import {tree} from '../../landscape/trees.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {grid} from '../../survey/southRoads.js'
import {parcel,path,lawn,gravel} from '../../landscape/cover.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {run,face,opening,trim,slate,door,oak,pi,sides,iron} from '../central/highSouthStone.js'
import {house,shell,sash,sign,gable,boundary,brick,red,stone,buff,lime,belt,outbuilding} from './oldHeadingtonFabric.js'

export const cowleyVillageViews=[
  ['Cowley',3495,2268,69,6],
  ['Cowley High Street',3353,2458,43,4],
  ['Temple Cowley',3510,2102,35,5],
  ['Church Cowley',2954,2703,48,10],
  ['Cowley Barracks',4043,1406,62,12],
  ['Cowley Steam Plough Works',2993,2483,46,6],
  ['Temple Cowley from above',3418,2397,23,-28,162]
]

// The redeveloped works site has a steep bank through the middle
// of the long assembly shops. Grade the yard from the two street
// levels at Marsh Lane and High Street, feathering out on all sides.
export function gradeCowleyVillage(){
  gradeTerrain(2976,2390,3098,2493,(x,z,h)=>{
    const [a,b]=grid(x,z)
    const t=Math.max(0,Math.min(1,(a-2976)/17,(b-2390)/22,(3098-a)/18,(2493-b)/17))
    return h+t*t*(3-2*t)*(1.4+.006*(a-3020)+.012*(b-2440)-h)
  })
}

// OS 25-inch, SP5305–5404. Work to 1910, keeping open the recreation
// ground, cricket fields and allotments. Row divisions follow surviving
// OS party walls. Bay treatment, brick colours and back additions beyond
// the recorded High Street view are approximate. Step the longer rows.
function terraces(rows){
  for(const [x,z,X,Z,n,c=brick,style='',d=7.3,h=5.76] of rows){
    const p=i=>[x+(X-x)*i/n,z+(Z-z)*i/n]
    for(let i=0;i<n;i+=4){
      const m=Math.min(n,i+4)
      house(...p(i),...p(m),d,h,d*.31,c,m-i,style)
    }
  }
}

function oxfordRoad(s){
  terraces([
    [2382,1195,2432,1247,11,red,'bay'],[2445,1261,2478,1295,8],
    [2497,1316,2523,1348,7,brick,'bay'],[2523,1348,2553,1385,9,red,'bay'],
    [2854,1727,2800,1675,13],[2234,1316,2161,1226,22,red],
    [2306,1413,2240,1324,21,brick,'bay'],[2321,1432,2309,1416,4],
    [2997,1844,3045,1891,11,red,'bay'],[3048,1895,3054,1901,2],
    [3066,1911,3078,1923,3,red],[3085,1929,3117,1961,8,brick,'bay'],
    [3118,1963,3149,1996,8,red],[3151,1998,3170,2018,5,brick,'bay'],
    [3053,1925,3027,1897,6],[3000,1872,2982,1855,4,red],
    [2927,1950,2963,1915,9,brick,'bay'],[2979,1899,2998,1882,5],
    [3023,1974,3046,1951,6,red],[3073,1944,3055,1961,5],
    [3097,2046,3086,2035,3]
  ])
  // Three pavilions on the OS and the little shelter by the brook.
  for(const r of [[2402,1376,2411,1370,5],[2729,1569,2739,1575,4],[2876,1522,2886,1515,7],
    [2981,1434,2982,1420,7],[2901,1697,2894,1692,4],[2950,1773,2943,1765,7]])outbuilding(...r)
  house(2599,1449,2608,1461,6,5.38,2.5,red,2)
  house(2677,1502,2686,1494,6.5,5.51,2.6)
  parcel([[2362,1438],[2485,1333],[2636,1527],[2509,1647]],lawn)
  parcel([[2675,1528],[2846,1346],[3022,1439],[2814,1644]],lawn)
  belt(s,[[2362,1439],[2431,1389],[2483,1347]],7.3,20)
  belt(s,[[2498,1324],[2593,1244],[2652,1162]],5.5,18)
  belt(s,[[2680,1524],[2849,1351],[2962,1416]],8.3,20)
  belt(s,[[2724,1582],[2820,1645],[2899,1737]],9.5,18)
  belt(s,[[2821,1714],[2795,1734],[2739,1778]],7.1,19)
  belt(s,[[2513,1650],[2636,1784],[2687,1883]],6.8,15)
  // Allotments on either side of Marsh Lane.
  for(let j=0;j<13;j++){
    const x=2552+j*5,z=1696+j*5.6
    path([[x,z],[x-64,z+47]],4.1,{colour:j%3?'#8a704c':'#74613e',height:.08})
    if(j%4===0)outbuilding(x-64,z+47,x-61,z+50,2.5,1.87,.7)
  }
  const exeter=house(2983,1833,2990,1841,11,6.52,3,red)
  sign(exeter,'EXETER HALL',6.2)
  sign(house(3137,1785,3125,1786,9,6.05,3,brick),'BULLINGDON ARMS',7.2)
  terraces([[3025,1802,2998,1808,5],[3062,1795,3029,1801,6,red],[3124,1786,3076,1793,8,brick,'bay']])
  house(2978,1818,2992,1815,4,3.3,1.85)
  boundary([[2959,1802],[3024,1786],[3093,1774]],.74)
  belt(s,[[2946,1790],[3018,1776],[3123,1762]],6.4,17)
  belt(s,[[3180,2054],[3266,2119],[3372,2201]],6.5,18)
}

// OS 25-inch parcel 94 and JP Heritage, Cowley Conservative Club,
// fig 3: 1907 view north on High Street. Note flat parapet walls to
// gardens, two-storey brick pairs, rectangular bays and end stacks.
// The gabled pair across the road precedes the post office range.
// Oxford History, South African War Memorial Cottages, H. Quinton,
// 1902. Plaque positions and rear elevations approximate.
function highStreet(s){
  terraces([
    [2976,2493,2950,2496,5,red],[3057,2495,3087,2502,6,brick],
    [3090,2504,3101,2506.5,2,red],[3101,2506.5,3111,2509,2,red],[3112,2509,3137,2515,5,brick],
    [3137,2515,3149,2517,2,stone],[3198,2524,3173,2531,4,red],
    [3271,2495,3296,2486,5,brick,'bay'],[3303,2482,3320,2472,4,red,'bay'],
    [3328,2462,3351,2446,5,brick,'bay'],[3376,2426,3397,2405,6,brick,'bay'],
    [3398,2403,3407,2393,2,red,'bay'],[3448,2225,3461,2232,3,brick],
    [3493,2247,3510,2250,3,red]
  ])
  for(const r of [[3272,2496,3297,2487],[3304,2483,3321,2473],[3330,2466,3353,2450],
    [3379,2430,3397,2412],[3401,2408,3411,2397]]){
    const [a,b,A,B]=r
    boundary([[a,b],[A,B]],.86)
  }
  const memorial=house(3468,2365,3478,2352,8.2,4.93,2.87,brick,2)
  for(const k of sides){
    gable(memorial,k*4.11,6.92,4.9,3.12,red,6.63)
    memorial.box(k*4.11,3.1,.13,.65,.54,.14,oak)
    memorial.box(k*4.11,6.29,.18,.69,.69,.16,buff)
  }
  boundary([[3458,2353],[3442,2375],[3439,2379],[3425,2397]],1.68)
  for(const [x,z] of [[3415,2407],[3450,2361],[3476,2319],[3497,2280]]){
    const p=run(x,z,x+.1,z+.1)
    p.cyl(0,3.41,0,.09,.17,7.68,oak,9)
    p.box(0,6.82,0,1.66,.14,.13,oak)
    for(const a of [-.65,-.32,.32,.65])p.cyl(a,6.98,0,.063,.065,.19,lime,8)
  }
  // Original Swan before the 1930 rebuild. Its narrow range stood
  // well east of the junction (OS 1900 in Oxford Archaeology fig 2).
  const swan=house(3539,2275,3516,2272,6.41,5.93,2.58,lime)
  sign(swan,'ORIGINAL SWAN',8)
  const end=face(swan,swan.w/2,-3.2,pi/2)
  for(const k of sides)sash(end,1.45*k,1.51,1.23,1.57)
  sign(end,'ORIGINAL SWAN',5.22,3.17)
  opening(end,0,5.46,.91,1.41,2)
  boundary([[3506,2272],[3503,2279],[3490,2303]],.71)
  belt(s,[[3543,2289],[3519,2340]],8.2,12)
  belt(s,[[3470,2291],[3448,2323],[3402,2358]],6.7,15)
  outbuilding(3542,2282,3543,2275,4)
  house(3489,2268,3457,2256,7.2,5.63,2.68,red,5)
  house(3475,2294,3484,2276,6.7,5.43,2.64,stone,4)
  house(3421,2261,3409,2255,9,5.91,2.78,red)
  house(3392,2229,3373,2224,5,4.48,2.6)
  // Old Hockmore Street. Farm ranges and the lane through the orchard.
  house(3132,2529,3103,2524,11,5.31,3.28,stone,4)
  house(3096,2520,3085,2518,17,6.34,3.67,brick,1,'villa')
  house(3159,2530,3164,2543,6.1,4.31,2.78)
  house(3155,2514,3157,2491,5.1,4.63,2.67,stone,3)
  house(3202,2495,3229,2490,5.1,4.51,2.63,stone,3)
  house(3287,2560,3281,2549,6.1,4.84,2.53)
  house(3315,2608,3295,2574,7,4.94,2.72,stone,6)
  house(3333,2576,3315,2585,8.6,4.77,3.71,stone,2)
  for(const r of [[3076,2518,3074,2540,5],[3194,2541,3181,2545,5],[3213,2550,3217,2561,6],
    [3227,2568,3230,2583,5],[3231,2593,3250,2588,6],[3269,2558,3254,2555,6],
    [3301,2541,3293,2518,6],[3331,2561,3358,2544,6],[3334,2598,3348,2588,5]])outbuilding(...r)
  belt(s,[[3276,2509],[3302,2572]],5.7,13)
  belt(s,[[3223,2498],[3208,2380],[3261,2322]],7.87,13)
  belt(s,[[3426,2412],[3452,2382],[3456,2373]],6.1,12)
  for(let j=0;j<5;j++)for(let i=0;i<4;i++){
    tree(s,3166+j*10,2411+i*14-j*2,4.89+.61*Math.sin(i+j))
    tree(s,3339+i*19+j*11,2692-i*11+j*18,5.15+.68*Math.cos(i-j))
  }
}

// OS 1900: the Steam Plough Works occupied the corner before
// municipal widening. Recover the two oblique shop axes from the
// 25-inch plan. Roof spans, lights and the chimney are interpretive.
function ploughWorks(){
  const f=run(2993,2414,3006,2474)
  shell(f,8.2,5.01,2.64,red,slate)
  for(let i=-7;i<=7;i++){
    if(i===-5||i===3)door(f,i*4.11,3.25,3.81)
    else opening(f,i*4.11,2.56,2.52,3.07,4,3)
  }
  const end=face(f,f.w/2,-4.1,pi/2)
  opening(end,0,2.47,4.59,3.87,6,4)
  sign(end,'STEAM PLOUGH WORKS',7.2,5.08)
  for(let j=0;j<3;j++){
    const hall=run(3032+j*15.42,2472-j*6.81,3047.42+j*15.42,2465.19-j*6.81)
    shell(hall,29.7,5.73,3.18,brick,slate)
    for(const k of sides)opening(hall,5.32*k,3.14,3.72,3.63,5,3)
    door(hall,0,5,4.33,iron)
    const side=face(hall,hall.w/2,-14.85,pi/2)
    if(j===2)for(let i=-2;i<=2;i++)opening(side,i*5.1,3.37,3.1,3.37,4,3)
  }
  const flue=run(3053,2417,3056,2416)
  flue.cyl(0,10.1,0,.83,1.57,23,red,14)
  flue.cyl(0,21.47,0,1.03,.96,.73,brick,14)
  flue.obstacle(0,0,3,3)
  for(const r of [[3001,2414,3010,2411,8],[3008,2438,3020,2433,6],
    [3035,2424,3024,2399,15],[3104,2404,3091,2411,11],[3067,2384,3054,2369,8]])outbuilding(...r)
  house(3020,2476,3031,2481,8.04,5.9,3.05,red)
  parcel([[2989,2414],[3035,2393],[3081,2453],[3043,2489],[3006,2476]],gravel)
}

// Temple and Middle Cowley. OS 25-inch 78, 121–123, 145–148.
// Oxford City Council Temple Cowley conservation area overview (2005)
// identifies the 1877 school and stone village core. St Luke's and the
// later blind factory are omitted. The smaller ranges, thatch survival,
// window counts and the school belfry are inferred.
function temple(s){
  terraces([
    [3260,1781,3228,1794,6,red],[3295,1769,3262,1781,6,brick,'bay'],
    [3346,1752,3301,1767,8,red],[3368,1733,3393,1726,5,brick],
    [3426,1741,3414,1739,2],[3414,1739,3408,1738,1],[3451,1747,3432,1743,4,brick,'bay'],
    [3481,1755,3471,1752,2,red],[3471,1752,3455,1748,3,red],[3502,1761,3491,1758,2],[3491,1758,3486,1756,1],
    [3524,1772,3509,1764,3,red],[3600,1797,3643,1820,8,red],
    [3645,1820,3657,1826,2,brick],[3800,1869,3789,1895,5,red],
    [3886,1730,3854,1800,13,red],[3643,1909,3628,1939,6,red],
    [3623,1945,3596,1996,10,brick],[3614,2015,3658,2038,8,red],
    [3240,1810,3272,1825,6,red],[3322,1842,3351,1848,6,brick],
    [3353,1848,3372,1855,4,stone],[3474,1907,3456,1902,3,stone],
    [3496,1916,3476,1908,3,stone],[3509,1907,3527,1913,3,stone],
    [3660,2183,3674,2151,6,brick]
  ])
  // Temple Road narrows beside the manor, then turns towards
  // the Congregational chapel opposite the two Swan inns.
  for(const r of [
    [3446,2229,3457,2209,5.1,4.42,2.61,stone,3],[3460,2213,3469,2199,6,4.26,2.8,stone,2],
    [3438,2177,3449,2156,6.5,4.82,2.6,stone,3],[3470,2178,3482,2160,6.1,4.86,3.06,lime,2],
    [3465,2146,3475,2129,6.5,4.42,3.33,stone,2,'thatch'],
    [3502,2120,3490,2132,6.3,4.97,2.61,stone,2],[3473,2123,3462,2116,5.3,4.43,2.77],
    [3526,2095,3513,2109,7,4.71,2.34,stone,2],[3498,2104,3512,2089,8,4.64,3.22,stone,2],
    [3526,2074,3542,2055,7,5.14,2.67,lime,2],[3565,2050,3551,2070,6.6,4.5,2.81,stone,3],
    [3556,2039,3568,2023,9,5.64,3.3,red,2],[3561,1967,3545,1954,7,4.94,2.94],
    [3557,1930,3554,1944,9,6.28,3.43,stone],[3566,1942,3588,1953,8,6.19,3.4,stone,3],
    [3522,1925,3502,1918,6,4.65,2.57,stone,3],[3436,1896,3419,1889,6.7,4.86,3.28,stone,2],
    [3381,1858,3398,1864,6.1,4.6,2.94,stone,3],[3313,1839,3320,1841,7.2,4.85,2.39],
    [3246,1740,3259,1731,7,5.44,2.81,red,2],[3318,1742,3320,1728,6,5.04,2.42],
    [3334,1743,3352,1738,7.4,6.13,2.93,red,3],[3353,1737,3366,1734,7.3,6,2.91,brick,2],
    [3587,1792,3597,1797,7.7,6.43,3.55,red,1,'villa'],[3779,1964,3768,1986,6.7,5.7,2.85,red,4]
  ])house(...r)
  for(const r of [[3435,2088,3457,2101,5],[3476,2106,3484,2113,6],[3504,2142,3517,2125,9],
    [3494,1962,3506,1968,6],[3668,2023,3674,2012,6],[3444,1920,3436,1946,8],
    [3390,1852,3393,1844,5],[3241,1765,3276,1749,5],[3326,1710,3327,1721,4]])outbuilding(...r)
  boundary([[3441,2225],[3446,2211],[3455,2197]],1.21)
  boundary([[3552,1945],[3581,1968],[3608,1914]],1.17)
  boundary([[3507,1904],[3501,1890],[3532,1902]],1.08)
  boundary([[3434,1880],[3455,1888],[3491,1900]],1.26)
  belt(s,[[3280,1851],[3369,1876],[3410,1899]],6.6,14)
  belt(s,[[3527,1927],[3508,1994],[3451,2079]],6,13)
  belt(s,[[3469,1888],[3477,1857],[3529,1874]],8,12)
  for(let i=0;i<9;i++)for(let j=0;j<4;j++)tree(s,3284+i*20-j*11,1902+i*9+j*21,5.83+.61*Math.sin(i+j))
}

function schools(s){
  // St Christopher's and the Franciscan college on the Crescent.
  // Oxford History, Old Oxford: Cowley, dates the Capuchins to
  // 1906–21. The chapel survives in altered surroundings.
  const school=run(3421,1860,3452,1871)
  shell(school,9.3,4.57,3.43,stone,slate)
  for(const x of [-13,-8.3,-3.5,1.2,5.7,10.3,14.22])opening(school,x,2.46,2.43,2.66,4,3)
  gable(school,9.74,8.04,4.47,3.56,stone,8.7)
  school.cyl(9.74,5.78,.19,.71,.71,.23,trim,16,0,pi/2)
  school.cyl(9.74,5.78,.32,.51,.51,.17,iron,16,0,pi/2)
  house(3442,1878,3453,1881,8.3,5.97,3.34,brick)
  const college=run(3586,1849,3617,1864)
  shell(college,16,8.57,5.14,red,slate,true)
  for(const y of [1.62,4.63,7.18])for(let i=-4;i<=4;i++)sash(college,i*3.41,y,1.4,1.76)
  const chapel=run(3622,1858,3637,1865)
  shell(chapel,8.4,5.43,4.25,brick,slate)
  for(let i=-3;i<=3;i++)lancet(chapel,i*3.81,1.51,1.31,3.14,1,.98)
  lancet(face(chapel,chapel.w/2,-4.2,pi/2),0,1.92,3.36,5.6,3,1.89)
  boundary([[3571,1800],[3647,1837],[3623,1881]],1.34)
  parcel([[3574,1812],[3639,1846],[3609,1908],[3546,1879]],lawn)
  belt(s,[[3556,1811],[3528,1871],[3602,1910]],8.9,12)
  // Congregational Church, west of the old Swan.
  const hall=run(3404,2180,3411,2169)
  shell(hall,10.14,5.51,3.64,red,slate)
  const front=face(hall,-hall.w/2,-5.07,-pi/2)
  door(front,0,1.84,2.71)
  for(const k of sides)lancet(front,k*3.11,1.37,1.36,3.05,1,.91)
  lancet(front,0,3.7,2.45,3.52,2,1.29)
  for(const x of [-4,0,4])lancet(hall,x,1.71,1.62,3.16,2,.93)
  path([[3391,2214],[3400,2189],[3403,2178]],2.2)
}

export function cowleyVillage(s){
  oxfordRoad(s)
  temple(s)
  schools(s)
  highStreet(s)
  ploughWorks()
  churchCowley(s)
  militaryCollege(s)
  barracks(s)
}
