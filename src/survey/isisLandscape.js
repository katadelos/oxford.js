// NLS OS 25-inch South Hinksey, Abingdon connection and Iffley insets.
// c.1910 west of the Isis, c.1905 at Iffley before the new lock cut.
// Numbers follow the plate. Crops, management and gate positions inferred.
// The water, raised paths and track profiles have their own surveys.
const stoneDrain=[[-1394,2056],[-1380,2073],[-1321,2058],[-1296,2037],[-1284,2013],
  [-1236,1986],[-1151,1936],[-1121,1920],[-1088,1917],[-1028,1880]]
const orchard=[[55,2480],[94,2436],[119,2399],[145,2404],[137,2450],[117,2480],[90,2494]]
const hillFruit=[[-860,2247],[-778,2339],[-718,2307],[-757,2260],[-839,2216]]
const meadowLane=[[1510,2408],[1622,2391],[1728,2373]]
const underHalt=[[1204,3387],[1278,3365],[1353,3349],[1466,3323]]
const northCut=[[1211,3210],[1312,3183],[1405,3157],[1484,3133]]
const plot=(id,use,points,angle)=>({id,use,points,angle})
export const isisParcels=[
  // The three trees by the Stone stand alone uphill of the drain.
  plot('hill-31','hay',[...stoneDrain.slice(2,-1),[-1049,1891],[-1052,1978],
    [-1068,2091],[-1167,2082],[-1216,2080],[-1253,2102]],-.22),
  plot('hill-3','orchard',hillFruit),
  plot('hill-11','arable',[[-481,2416],[-390,2287],[-350,2260],[-267,2369],
    [-244,2398],[-301,2459],[-333,2491],[-388,2525]],.92),
  plot('hill-12','pasture',[[-387,2548],[-305,2495],[-267,2451],[-219,2414],
    [-186,2412],[-144,2453],[-98,2509],[-229,2647],[-249,2672]]),
  // The F.P. descends past 108 to the cart road. The orchard is only
  // 1.078 acres. Its curved bottom edge is shared with the foldyard.
  plot('hinksey-108','pasture',[[39,2476],[47,2424],[60,2379],[96,2375],
    [106,2367],[119,2399],[94,2436],[55,2480]]),
  plot('hinksey-107','orchard',orchard),
  plot('hinksey-92','pasture',[[145,2404],[203,2420],[270,2444],[295,2462],
    [288,2529],[219,2522],[156,2499],[92,2499],[117,2480],[137,2450]]),
  // "Liable to Floods" west of the GWR. The causeway stands clear
  // between the two streams, with a flush of longer grass downstream.
  plot('hinksey-116','pasture',[[-220,2074],[-125,1934],[-61,1848],[-1,1817],[16,1854],
    [69,1912],[120,1980],[167,2039],[129,2075],[27,2151],[-72,2100],[-135,2097]]),
  plot('hinksey-117','hay',[[76,2181],[95,2158],[139,2112],[204,2112],[216,2124],
    [242,2144],[270,2132],[315,2125],[373,2081],[447,2208],[432,2225],[384,2247],[307,2260],
    [233,2317],[137,2358],[117,2354],[90,2304],[77,2290]],-.58),
  plot('redbridge-87','pasture',[[400,2494],[459,2453],[470,2423],[565,2460],
    [687,2738],[622,2817],[593,2842],[530,2746],[403,2640],[309,2554],[334,2541]]),
  plot('new-hinksey-81','hay',[[548,2280],[592,2277],[648,2295],[685,2339],[777,2416],
    [900,2590],[823,2631],[790,2598],[744,2579],[690,2548],[596,2416]],.92),
  // Meadow Lane. Narrow holdings have different lengths even where
  // they share the same bearing. Leave the river ends open.
  plot('iffley-52','pasture',[[1450,2048],[1538,2019],[1588,2119],[1462,2164]]),
  plot('iffley-54','hay',[[1462,2164],[1588,2119],[1636,2182],[1472,2224]],-.35),
  plot('iffley-51','pasture',[[1473,2236],[1636,2182],[1687,2255],[1599,2286],[1492,2320]]),
  plot('iffley-50','hay',[[1492,2320],[1599,2286],[1608,2322],[1708,2299],
    [1715,2317],[1613,2339],[1495,2365]],-.23),
  plot('iffley-48','pasture',[[1495,2365],[1613,2339],[1622,2376],[1725,2357],
    [1728,2373],[1622,2391],[1510,2408]]),
  plot('iffley-47','hay',[...meadowLane,[1728,2475],[1527,2481]],-.08),
  plot('iffley-45','pasture',[[1527,2481],[1728,2475],[1709,2564],[1519,2568],[1528,2490]]),
  plot('iffley-44','pasture',[[1519,2568],[1709,2564],[1694,2615],[1529,2620]]),
  plot('iffley-33','hay',[[1529,2620],[1694,2615],[1673,2687],[1573,2692],[1551,2666]],-.03),
  plot('iffley-35','orchard',[[1705,2599],[1773,2624],[1750,2667],[1691,2642]]),
  plot('iffley-25','orchard',[[1668,2759],[1723,2785],[1698,2831],[1640,2792]]),
  // Long grass across the river from the Tree. The stream turns in
  // behind the hotel. Keep the garden open onto the bank.
  plot('weirs-42','pasture',[[1237,2389],[1442,2326],[1450,2394],[1474,2459],
    [1480,2491],[1478,2584],[1482,2615],[1465,2642],[1352,2689],[1294,2687],
    [1277,2657],[1295,2629],[1231,2585],[1213,2563]]),
  plot('kennington-35','hay',[...northCut,[1470,3216],[1466,3323],[1353,3349],
    [1278,3365],[1204,3387],[1178,3284]],-.26),
  plot('kennington-33','pasture',[...underHalt,[1463,3444],[1401,3549],[1400,3646],
    [1264,3554],[1231,3476]]),
  // Court Place and Iffley Farm. The crook of 75 continues up the
  // north side of 7. Preserve the triangular space between it and 74.
  plot('iffley-7','arable',[[1844,3453],[1913,3397],[2012,3556],[1905,3622]],1.27),
  plot('iffley-75','wood',[[1836,3446],[1980,3317],[1994,3328],[1913,3397],
    [1844,3453],[1905,3622],[2012,3556],[2096,3496],[2119,3521],[2053,3575],
    [1947,3640],[1894,3654]]),
  plot('iffley-149','hay',[[1568,3287],[1627,3289],[1673,3299],[1667,3391],
    [1682,3543],[1695,3591],[1618,3592],[1585,3484],[1561,3371]],1.52),
  plot('kennington-139','pasture',[[1462,3779],[1590,3787],[1663,3778],
    [1760,3979],[1693,3958],[1630,3987],[1597,3968]])
]

export const isisBoundaries=[
  {id:'hill-32',kind:'ditch',points:stoneDrain,gaps:[]},
  {id:'hill-fruit',kind:'hedge',management:'laid',brush:1,points:[...hillFruit,hillFruit[0]],gaps:[[16,4.6]]},
  // One leaf turned back into the orchard facing the path at the
  // south-west corner. Leave the wet return over the drain unplanted.
  {id:'107-path',kind:'hedge',management:'laid',brush:1,points:orchard.slice(0,3),gaps:[[10.5,4]]},
  {id:'107-turn',kind:'hedge',management:'trimmed',brush:-1,points:orchard.slice(3),gaps:[]},
  {id:'meadow-47',kind:'hedge',management:'laid',brush:-1,points:meadowLane,gaps:[[207,4.6]]},
  {id:'meadow-45',kind:'fence',points:[[1527,2481],[1716,2476]],gaps:[]},
  {id:'meadow-44',kind:'ditch',points:[[1519,2568],[1705,2564]],gaps:[]},
  {id:'meadow-33',kind:'fence',points:[[1529,2620],[1688,2615]],gaps:[]},
  // Stop short of the towpath on both cuts below the lock.
  {id:'kennington-35',kind:'ditch',points:northCut,gaps:[]},
  {id:'kennington-33',kind:'ditch',points:underHalt,gaps:[]}
]
export const isisPaths=[
  {id:'107-fp',width:1.16,points:[[32,2479],[39,2476],[47,2424],[60,2379],[65,2336],[65,2301]]},
  {id:'107-gate',width:2.88,points:[[41,2460],[53,2465],[61.96,2472.14],[70,2479]]}
]
