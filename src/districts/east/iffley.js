import {iffleyRoad} from './iffleyRoad.js'
import {site} from '../../core/site.js'
import {parcel,path,lawn,gravel} from '../../landscape/cover.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {face,run,door,opening,stack,arch,pi,trim,iron,oak,slate,sides} from '../central/highSouthStone.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {house,shell,outbuilding,boundary,belt,sash,bay,gable,sign,
  stone,buff,lime,reed,tile,brick,red} from './oldHeadingtonFabric.js'
import {iffleyChurch} from './iffleyChurch.js'
import {iffleyLock} from './iffleyLock.js'

export const iffleyViews=[
  ['Iffley',1727,2839,351,4],
  ['Iffley Church',1684,3048,83,15],
  ['Iffley school',1731,2976,351,5],
  ['Iffley Mill',1576,2943,122,11],
  ['Iffley Lock',1591,2842,205,2],
  ['Iffley Tree Hotel',1850,2636,65,6],
  ['Iffley Turn',2131,2445,222,3],
  ['Iffley from above',1520,3000,86,-32,123],
  ['Isis Hotel',1506,2650,244,6],
  ['Magdalen Arms',1780,1517,330,5]
]

// Iffley c.1905. OS 25-inch SP5203/5303, checked against the
// 1886 plan in Oxford City Council's Iffley Village appraisal p.6.
// Kelly's 1891, transcribed at oxfordhistory.org.uk/old_oxford/iffley,
// identifies the Tree, Isis, mill, post office and named villas.
// The occupiers are not carried forward to the model date.
function treeHotel(){
  // Appraisal pp.20–21, late Victorian tile hanging, three projecting
  // two-storey bays towards Church Way and tall stacks.
  const f=run(1879.2,2623.9,1876.1,2636.4)
  shell(f,15,6.44,3.66,red,slate)
  f.box(0,4.96,.086,f.w,2.77,.18,'#7a4434')
  for(const x of [-4.54,0,4.54]){
    bay(f,x,6.27,2.85)
    gable(face(f,0,1.02),x,3.27,6.33,2.43,brick,4.26)
    opening(face(f,0,1.21),x,7.09,1.08,1.06,2)
  }
  for(const k of sides){
    door(f,k*2.27,1.01,2.52,oak)
    stack(f,k*5.38,10.46,-7,4,red)
    const end=face(f,k*f.w/2,-7,k*pi/2)
    for(const x of [-4.6,0,4.6])for(const y of [1.65,4.77])sash(end,x,y,1.31,1.51)
    sash(end,0,7.68,1.15,1.39)
    sign(end,'TREE HOTEL',5.91,3.21)
  }
  sign(face(f,0,1.06),'TREE HOTEL',5.69,3.12)
  parcel([[1863,2623],[1886,2613],[1886,2637],[1864,2635]],gravel)
  outbuilding(1891,2640,1902,2640,5.3)
  house(1902,2640,1917,2640,5.24,4.79,2.11,stone,3)
  house(1917,2640,1938,2640,5.24,4.94,2.11,stone,4)
  house(1986,2652,2002,2655,5.38,4.91,2.41,brick,3)
  house(2002,2655,2019,2658,5.38,5.22,2.41,brick,3)
  outbuilding(2013,2649,2025,2651,4.37)
}
function turn(g){
  // The Elms, the Priory and Hawkwell have distinct approaches.
  // Keep their lawns open, with the old drive off the northern bend.
  house(2034,2480,2073,2468,9.36,6.05,2.94,red,6,'bay')
  house(2073,2468,2083,2465,8.21,5.71,2.64,brick,2)
  house(2068,2427,2080,2424,25.26,5.52,3.29,brick,2)
  house(2099,2484,2083,2487,8.4,6.07,3.48,buff,1,'villa')
  house(2114,2469,2118,2485,6.41,5.8,2.75,stone,2)
  house(1950,2496,1952,2475,5.6,4.41,2.44,stone,2)
  house(1893,2556,1899,2548,10.1,5.79,2.55,brick,1,'villa')
  house(1867,2599,1872,2592,11.45,5.35,2.26,stone)
  outbuilding(1848,2579,1874,2588,5.27)
  house(2024,2548,2019,2534,15.12,6.83,3.02,lime,1,'villa')
  house(2004,2567,2015,2563,7.6,5.13,2.32,brick)
  house(2055,2647,2036,2649,12.2,6.74,3.51,buff,1,'villa')
  house(2151,2614,2144,2591,11.46,6.75,3.78,brick,1,'villa')
  house(2191,2573,2223,2565,10.51,6.4,3.15,stone,2,'villa')
  house(2268,2575,2301,2568,9.94,6.3,3.74,lime,2,'villa')
  outbuilding(2301,2568,2330,2563,6.72)
  // The Priory. Three bay, crenellated, two dormers and pointed
  // tracery per the listing reproduced in the appraisal, p.32.
  const f=run(1998,2603,1988,2593)
  shell(f,11.37,6.52,3.39,lime,slate,true)
  for(const x of [-4.64,0,4.64]){
    if(x===0)door(f,x,1.44,2.65)
    else lancet(f,x,.68,2.17,2.28,3,.77)
    lancet(f,x,3.79,1.83,2.11,2,.7)
  }
  f.box(0,6.59,.093,f.w,.58,.51,lime)
  for(let j=-6;j<=6;j++)f.box(1.12*j,7.05,.114,.661,.45,.522,lime)
  for(const k of sides){
    f.box(k*3.76,7.45,-1.96,2.09,1.82,1.72,lime)
    gable(face(f,0,-1.12),k*3.76,2.24,8.22,.98,lime,1.74)
    opening(face(f,0,-1.08),k*3.76,7.59,1.58,1.08,3)
    stack(f,5.33*k,9.83,-5.6,3,brick)
  }
  parcel([[1987,2503],[2028,2493],[2070,2648],[1970,2639],[1961,2572]],lawn)
  path([[1982,2499],[1980,2519],[1967,2547],[1962,2568],[1966,2612],[1979,2622],
    [1999,2621],[2007,2614],[1995,2598]],2.86)
  path([[1979,2622],[1975,2647]],2.63)
  path([[2018,2490],[1999,2520],[2000,2545],[2019,2541]],3.11)
  path([[2042,2483],[2064,2572],[2072,2615],[2050,2634]],3)
  boundary([[1965,2507],[1980,2504]],1.14)
  boundary([[1986,2502],[2015,2495]],1.28)
  boundary([[2022,2493],[2039,2487]],1.28)
  for(const [a,b] of [[1960,2508],[1983,2503],[2019,2493],[2041,2486]]){
    const pier=site(0,0,a,b,-.26)
    pier.box(0,.83,0,.69,2.71,.69,buff)
    pier.box(0,2.25,0,.87,.17,.88,trim)
    pier.ball(0,2.58,0,.26,.26,.26,stone)
    pier.obstacle(0,0,.71,.71)
  }
  belt(g,[[1952,2515],[1982,2510],[2041,2490]],10,13)
  belt(g,[[1977,2633],[1996,2627],[2027,2621],[2036,2580]],9,9)
  belt(g,[[2210,2443],[2266,2444],[2315,2465],[2314,2538]],13,15)
  for(const [a,b,h] of [[1980,2538,12],[1976,2592,16],[2021,2608,12],[1919,2561,12],
    [1925,2519,8],[1882,2573,14],[1830,2640,12],[1876,2613,11],[1940,2621,12]])
    broadleaf(g,a,b,h,true)
}
function baker(g){
  // Church Way and Bakers Lane, appraisal pp.18–19, 30,32.
  // Setbacks at 65–73 leave the triangular green outside the inn.
  parcel([[1753,2767],[1767,2718],[1791,2719],[1779,2768]],lawn)
  house(1800,2703,1799,2715,6.7,5.44,2.82,brick,2)
  house(1797,2715,1793,2726,6.9,5.11,2.71,red,2)
  const inn=house(1789,2733,1787,2743,12.36,5.75,3.34,stone)
  sign(inn,'PRINCE OF WALES',6.32,2.82)
  path([[1754,2736],[1771,2744],[1789,2745]],2.3)
  house(1757,2748,1754,2769,4.79,5.03,2.71,stone,3)
  outbuilding(1760,2768,1779,2770,3.7)
  house(1751,2779,1744,2799,5.7,4.66,2.7,stone,3)
  house(1744,2820,1736,2820,5.21,4.84,2.12,stone)
  house(1755,2821,1744,2820,5.21,4.88,2.12,stone,2)
  house(1766,2822,1755,2821,5.21,5.12,2.12,stone,2)
  outbuilding(1772,2834,1778,2834,8)
  house(1734,2828,1733,2834,8.5,5.24,2.5,stone)
  house(1778,2693,1785,2685,7.61,4.88,2.19,stone)
  house(1801,2666,1809,2659,5.93,4.91,2.5,brick)
  house(1818,2650,1826,2644,6.08,5.51,2.71,buff)
  // Rivermead and the Malt Barn. Central stacks over the paired
  // whitewashed fronts, then the low red-tiled barn set end-on.
  const river=house(1740,2751,1746,2730,7.7,5.28,2.88,lime,2)
  stack(river,5,7.42,-3.85,2,brick)
  gable(river,1.85,2.22,2.38,.93,lime,1.45)
  outbuilding(1727,2764,1738,2766,6.3,3.72,2.3)
  outbuilding(1718,2753,1719.5,2742,5.73,4.18,3.2)
  outbuilding(1719.5,2742,1721,2731,5.73,4.18,3.2)
  // 2 Mill Lane, before the 1912 postcard. Hipped thatch profile,
  // off-centre casements and central brick shaft over a stone base.
  const thatch=run(1712,2818,1723,2806)
  shell(thatch,6.73,2.64,3.35,stone,reed,true)
  for(const x of [-5.23,-2.32,4.76])opening(thatch,x,1.38,1.43,1.06,x===-2.32?2:3)
  door(thatch,1.16,.93,2.09)
  for(const k of sides){
    const x=k*4.47
    thatch.box(x,3.06,-.65,1.86,1.49,1.56,stone)
    opening(face(thatch,0,.16),x,3.14,1.17,.91,2)
    thatch.box(x,3.91,-.56,2.23,.37,1.94,reed,0,0,.51)
  }
  thatch.box(-.45,5.81,-3.31,1.38,1.21,1.09,buff)
  stack(thatch,-.45,6,-3.31,2,red)
  boundary([[1710,2821],[1685,2845],[1671,2855]],1.17)
  boundary([[1749,2739],[1752,2724],[1760,2711],[1774,2697]],1.24)
  boundary([[1758,2721],[1769,2706],[1792,2674]],.95)
  boundary([[1737,2818],[1766,2819]],.84)
  boundary([[1733,2829],[1732,2867],[1733,2901]],1.03)
  for(const [a,b,h] of [[1741,2708,14],[1718,2716,10],[1711,2762,13],[1715,2790,10],
    [1767,2728,13],[1771,2759,11],[1774,2800,9],[1743,2853,12],[1713,2879,14]])
    broadleaf(g,a,b,h)
}
function school(){
  // Taunt, Church Way and the School, c.1880s, looking north.
  // Appraisal p.7 and listed fabric pp.32–33. Four shafts and a
  // timber bell-cote along the ridge of the former tithe barn.
  const f=run(1724.44,2969,1723.8,2945)
  shell(f,7.11,3.39,3.32,stone,reed)
  for(const x of [-10.1,-3.39,3.39,10.1])stack(f,x,6.42,-3.56,2,brick)
  for(const x of [-8.11,-5.79,5.79,8.11])opening(f,x,1.88,1.49,1.37,3)
  for(const x of [-2.42,0,2.42]){
    arch(f,x,1.92,.86,.93,.185,.196)
    for(const k of sides)f.box(x+k*.847,.88,.137,.193,2.27,.24,trim)
    if(x){
      f.box(x,.97,.106,1.49,2.3,.168,oak)
      f.cyl(x,1.91,.114,.754,.754,.164,oak,16,0,pi/2)
    }
  }
  f.sign('IFFLEY PAROCHIAL SCHOOL',0,2.14,.209,1.56,.38,buff,iron)
  f.sign('INFANT SCHOOL · 1854',0,1.61,.209,1.49,.36,buff,iron)
  for(const k of sides)for(const j of sides)f.box(k*.54,7.31,-3.56+j*.54,.123,1.73,.12,oak)
  f.cyl(0,7.35,-3.56,.19,.41,.62,'#806946',12)
  f.cyl(0,8.61,-3.56,.073,1.1,1.17,slate,4,0,0,pi/4)
  f.cyl(0,9.31,-3.56,.052,.052,.72,iron,7)
  outbuilding(1715,2969,1716,2963,6.8)
  const old=house(1732.5,2924,1732.5,2934,6.43,5.42,1.96,stone,1,'villa')
  old.sign('Mrs Sarah Nowell’s School 1822',0,2.81,.19,2.41,.285,buff,iron)
  house(1732,2915,1732,2924,5.73,5.24,2.56,brick)
  house(1741,2911,1741,2920,5.43,5.11,2.68,red,2)
  house(1739,2898,1739,2907,6.24,5.83,2.71,red)
  const post=house(1723.8,2939,1723.6,2927,5.86,4.84,2.71,stone)
  sign(post,'POST OFFICE',3.98,2.64)
  post.box(-4.24,1.29,.18,.49,.82,.29,'#84271c')
  post.box(-4.24,1.52,.34,.331,.072,.06,iron)
  house(1723.3,2866,1723.2,2859,7.16,4.91,2.37,stone)
  house(1723,2847,1724,2832,4.8,5.43,2.25,stone,2)
  house(1725.1,3005,1724.8,2986,6.27,5.77,2.68,stone,2)
  outbuilding(1719,2985,1720,2981,4.9)
  outbuilding(1714,3005,1718,3005,5.13)
  outbuilding(1698,3005,1704,3006,5.41)
  boundary([[1733,2878],[1734,2897],[1737,2900]],.81)
  boundary([[1723.4,2866],[1723.5,2926]],1.72)
  boundary([[1724,2940],[1724,2945]],1.83)
  boundary([[1724.5,2969],[1724.8,2985]],1.65)
  boundary([[1734,2942],[1735,2977],[1747,3003]],1.09)
}
function millLane(g){
  // Manor House, appraisal p.30. The eastern roof retains three
  // dormers, its raised street front a shallow crenellated parapet.
  const manor=house(1666,2890,1661,2910,8,5.87,3,stone)
  manor.box(0,6.08,.12,manor.w,.77,.37,lime)
  for(let i=-8;i<=8;i++)manor.box(i*1.208,6.72,.102,.654,.52,.423,lime)
  const rear=face(manor,0,-8,pi)
  for(const x of [-6.7,0,6.7]){
    rear.box(x,6.34,-.741,1.86,1.63,1.71,lime)
    gable(rear,x,1.95,7.05,.98,lime,1.86)
    opening(face(rear,0,.135),x,6.41,1.14,1.08,2)
  }
  outbuilding(1659,2921,1680,2928,4.38)
  boundary([[1669,2884],[1662,2897]],.84,true)
  boundary([[1660,2901],[1657,2919],[1656,2941]],.93,true)
  boundary([[1722,2848],[1721,2854],[1688,2853]],1.46)
  boundary([[1681,2865],[1709,2870],[1724,2872]],1.29)
  house(1658,2953,1658,2961,12.41,5.27,2.61,stone,1,'villa')
  outbuilding(1660,2972,1660,2978,9)
  house(1648,2993,1647,2975,10.24,5.22,2.61,stone,1,'villa')
  outbuilding(1645,2923,1633,2923,4.71)
  boundary([[1647,2925],[1649,2986],[1652,2998]],1.66)
  boundary([[1660,2979],[1661,2992],[1673,3003],[1696,3005]],1.78)
  // The Rectory ranges and stable court stand north of the church.
  // Appraisal p.31 identifies the east wing and paired gate piers.
  house(1693,3016,1681,3016,17.43,6.91,4.21,stone)
  house(1695,3011,1681,3011,5,5.35,2.66,stone)
  house(1703,3018,1693,3018,5.36,5.14,2.62,stone)
  outbuilding(1720,3016,1703,3016,5.71)
  for(const a of [1697,1701]){
    const p=site(0,0,a,3014)
    p.box(0,1.21,0,.62,3.16,.62,stone)
    p.box(0,2.84,0,.77,.18,.74,trim)
    p.ball(0,3.12,0,.251,.256,.251,buff)
    p.obstacle(0,0,.64,.64)
  }
  boundary([[1680,3011],[1694,3013],[1697,3014]],1.91)
  boundary([[1701,3014],[1724,3014]],1.62)
  boundary([[1680,3011],[1659,3006],[1652,3020],[1656,3061]],1.92)
  house(1756,3012,1757.5,3027,5.37,5.21,2.29,stone,1,'villa')
  parcel([[1725,3013],[1739,3002],[1751,3016],[1748,3023],[1731,3020]],gravel)
  // Court Place and Iffley Farm beyond the chestnut. Appraisal p.34.
  const court=run(1686,3108,1703,3106)
  shell(court,18.4,8.95,3.94,stone,tile,true)
  for(const k of sides){
    const front=face(court,0,k>0?0:-18.4,k>0?0:pi)
    for(let i=-2;i<=2;i++)for(let y=0;y<3;y++){
      if(!i&&!y)door(front,0)
      else sash(front,i*3.31,1.61+2.83*y,1.26,y===2?1.14:1.61)
    }
    stack(court,k*5.93,12,-9.2,4,buff)
  }
  house(1731,3085,1740,3084,7.4,4.59,2.66,stone)
  outbuilding(1738,3101,1737,3120,6.42)
  outbuilding(1709,3117,1715,3142,4.16)
  outbuilding(1739,3127,1733,3147,5.78)
  outbuilding(1728,3144,1726,3163,5.49)
  outbuilding(1762,3160,1765,3147,8.94)
  belt(g,[[1717,2856],[1715,2888],[1711,2907]],11,12)
  belt(g,[[1740,2842],[1742,2887]],9,11)
  belt(g,[[1750,2972],[1755,2997]],10,12)
  belt(g,[[1643,2900],[1618,2913],[1610,2918]],9,8)
  belt(g,[[1670,2968],[1688,2980],[1704,2984]],11,13)
  belt(g,[[1643,3008],[1649,3052],[1657,3088],[1664,3112],[1675,3128]],13,15)
  belt(g,[[1760,3058],[1760,3096],[1764,3131]],12,18)
  for(const [a,b,h] of [[1619,2955,17],[1625,2944,12],[1658,2935,9],[1677,2975,12],
    [1682,2944,15],[1700,2973,11],[1720,2891,14],[1738,2968,9],[1690,3119,12]])
    tree(g,a,b,h)
}

export function iffley(g){
  iffleyRoad(g)
  iffleyChurch(g)
  iffleyLock(g)
  school()
  millLane(g)
  baker(g)
  treeHotel()
  turn(g)
}
