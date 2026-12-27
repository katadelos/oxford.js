import {springHill,springHedge,middleFarm,longworthFootpath} from './ockMasks.js'

// The OS parcel numbers identify land, not a crop. Use the short
// fallow margins and rotation here as an interpretation of summer 1910
// (1907 on the Draycott Moor sheet). Widths of green ways estimated.
const field=(id,use,points,angle)=>({id,use,points,angle})
const track=(points,width)=>({points,width})

// Berkshire X, SU 48–50 96–97. The Ock splits in front of Caldecott
// Farm. Keep the wet ground west of the bridge and the track on the
// north side of the fruit trees clear right through to the Wilderness.
// The secondary stream is already in abRiver. The short straight
// divisions west of the farm are interpreted as grips, not more water.
export const caldecottFields={
  parcels:[
    field('ock-21','marsh',[[-2416,9668],[-2384,9607],[-2394,9581],[-2377,9566],[-2303,9580],[-2254,9599],[-2175,9591],[-2193,9650],[-2283,9662]]),
    field('ock-22','hay',[[-2416,9668],[-2283,9662],[-2193,9650],[-2209,9699],[-2231,9721],[-2415,9736]],-.09),
    field('ock-12','pasture',[[-2760,9877],[-2629,9816],[-2644,9763],[-2409,9736],[-2262,9727],[-2262,9832],[-2363,9839],[-2363,9877],[-2377,9877],[-2376,9950],[-2734,9949]]),
    field('ladygrove-165','pasture',[[-2195,9733],[-2141,9718],[-2139,9844],[-2219,9844],[-2207,9773]]),
    field('ladygrove-166','orchard',[[-2141,9718],[-2094,9722],[-2034,9740],[-2027,9870],[-2059,9872],[-2061,9880],[-2138,9880],[-2139,9844]]),
    field('caldecott-169','pasture',[[-2034,9740],[-2017,9719],[-1987,9711],[-1938,9722],[-1881,9714],[-1867,9765],[-1861,9869],[-1987,9886],[-2026,9876]]),
    field('caldecott-172','orchard',[[-1782,9706],[-1753,9695],[-1695,9698],[-1684,9711],[-1689,9758],[-1702,9760],[-1700,9814],[-1741,9819],[-1744,9761],[-1780,9761]]),
    field('tithe-26','orchard',[[-2398,9976],[-2331,9977],[-2326,10031],[-2398,10030]]),
    field('caldecott-35','arable',[[-2268,9975],[-2222,9975],[-2258,10029],[-2287,10018]],1.96),
    field('ock-south-36','hay',[[-2220,9975],[-1942,9974],[-1840,9952],[-1598,9892],[-1528,9877],[-1509,9947],[-1439,10155],[-1583,10374],[-1906,10166],[-2002,10057],[-2203,10091]],-.07)
  ],
  boundaries:[
    {id:'ock-grip',kind:'ditch',points:[[-2415,9736],[-2416,9668],[-2283,9662],[-2193,9650]]},
    {id:'ladygrove-copse',kind:'hedge',management:'laid',height:1.16,brush:-1,
      points:[[-2141,9718],[-2139,9844],[-2138,9880]]},
    {id:'ladygrove-rail',kind:'fence',points:[[-2138,9880],[-2061,9880]]},
    {id:'ladygrove-stream',kind:'hedge',management:'overgrown',height:1.48,brush:-1,
      points:[[-2141,9718],[-2094,9722],[-2034,9740]]},
    {id:'tithe-road',kind:'hedge',management:'trimmed',height:1.09,
      points:[[-2398,9976],[-2398,10030],[-2326,10031]]}
  ],
  paths:[
    track([[-2204,9731],[-2186,9726],[-2169,9723],[-2143,9713],[-2106,9715],[-2078,9720],[-2035,9736],[-2011,9736],[-1990,9729],[-1930,9733],[-1885,9753],[-1848,9766]],2.45),
    track([[-2011,9736],[-2016,9755],[-2011,9831],[-2003,9862],[-1984,9873],[-1943,9877],[-1860,9867]],1.48),
    // South of the canal, set back from the surveyed 12 m cut.
    track([[-2690,9978],[-2632,9974],[-2547,9976],[-2339,9975],[-2285,9975]],1.59),
    track([[-2278,9975],[-2092,9973],[-1939,9973],[-1821,9949],[-1654,9904],[-1536,9882]],1.59)
  ]
}

// 1911 POX0202280, Parker, Burford Bridge: low vegetation against
// open water. Keep the island approaches and towing path in
// abBridges and abingdonApproach. No hedge across the flood marks
// beside Rye Farm. The long lane resumes where the built road ends.
export const andersey={
  parcels:[
    field('rye-127','pasture',[[-990,9631],[-879,9575],[-756,9669],[-782,9703],[-818,9699],[-887,9707],[-968,9710],[-969,9701]]),
    field('rye-126','pasture',[[-965,9718],[-884,9715],[-820,9707],[-789,9713],[-800,9731],[-969,9893]]),
    field('rye-122','pasture',[[-623,9540],[-506,9483],[-402,9450],[-319,9410],[-320,9557],[-478,9598],[-569,9603],[-590,9618]]),
    field('rye-121','hay',[[-490,9764],[-478,9598],[-306,9554],[-209,9557],[-74,9581],[-46,9658],[-20,9785],[-210,9818],[-316,9823]],.2),
    field('andersey-120','pasture',[[-969,9893],[-800,9731],[-724,9731],[-518,9775],[-470,9776],[-397,9799],[-304,9832],[-153,9832],[-100,9952],[-284,9996],[-611,10216],[-951,10216],[-963,10106]]),
    field('andersey-135','marsh',[[-1230,9906],[-998,9914],[-991,10032],[-1174,10015]]),
    field('abbey-stream-129','pasture',[[-690,9242],[-573,9264],[-507,9301],[-525,9357],[-593,9409],[-689,9442]])
  ],
  boundaries:[
    {id:'rye-127-east',kind:'fence',points:[[-879,9575],[-756,9669],[-775,9697]]},
    {id:'rye-122-drain',kind:'ditch',points:[[-636,9527],[-612,9567],[-591,9610]]}
  ],
  paths:[track([[-541,9744],[-507,9757],[-489,9764],[-404,9789],[-299,9826],[-222,9832],[-142,9829],[-52,9809],[3,9795]],3.15)]
}

// SU4897–98, SP4900 and SP5000. The double pecks between lots
// 85 and 97 are the open F.P. in abShipponRoads. Only carry thorn
// from Faringdon Road to the small wooded wedge above the school.
// The continuation labelled C.S. is not evidence of another hedge.
export const shippon={
  parcels:[
    field('shippon-85','arable',[[-2591,8005],[-2542,7902],[-2126,7902],[-2111,7954],[-2100,8058],[-2629,8268],[-2640,8213]],-.39),
    field('shippon-86','hay',[[-2097,7903],[-1902,7903],[-1864,7988],[-2093,8070]],-.39),
    field('shippon-87','pasture',[[-1835,8061],[-1806,8131],[-1786,8172],[-1735,8222],[-1860,8253],[-2000,8373],[-2041,8296],[-2030,8248],[-2036,8184]]),
    field('shippon-97','arable',[[-2609,8305],[-2097,8088],[-2052,8183],[-2041,8296],[-2000,8373],[-2208,8559],[-2230,8576],[-2315,8649]],-.4),
    field('shippon-27','wood',[[-2230,8576],[-2208,8559],[-2202,8610]]),
    field('fitzharris-28','arable',[[-2199,8567],[-1856,8257],[-1723,8239],[-1665,8368],[-1636,8447],[-1708,8460],[-1700,8519],[-1631,8512],[-1632,8597],[-1694,8601],[-1692,8677],[-1642,8697],[-1642,8750],[-1743,8771],[-1746,8844],[-1887,8829],[-1938,8794],[-2176,8715]],-.04),
    field('long-furlong-200','arable',[[-1644,6984],[-1206,6962],[-1066,7022],[-1308,7284],[-1576,7464],[-1761,7371]],-.02),
    field('sunningwell-147','hay',[[-950,5850],[-644,5799],[-439,5763],[-429,5959],[-599,5960],[-944,6001]],-.13)
  ],
  boundaries:[{id:'school-strip',kind:'hedge',management:'overgrown',brush:1,points:[[-2393,8715],[-2315,8649],[-2230,8576]]}],
  paths:[]
}

// Wootton, SP 47 01, from the Berkshire valley mosaic. This side
// of the sheet is coarse. Keep the Rectory path and two planted
// closes at Middle Farm. Do not subdivide the broad fields further.
export const wootton={
  parcels:[
    field('wootton-136','pasture',[[-3305,4765],[-3239,4763],[-3103,4796],[-3169,4910],[-3203,4918],[-3241,4861],[-3323,4848]]),
    field('wootton-134','arable',[[-3169,4910],[-3103,4796],[-3041,4714],[-3003,4686],[-2908,4826],[-3095,4976]],-.7),
    field('wootton-159','hay',[[-3092,4977],[-2903,4830],[-2828,4927],[-3028,5035]],-.65),
    field('middle-farm-north','orchard',[[-3323,4848],[-3241,4861],[-3251,4903],[-3323,4913]]),
    field('middle-farm-south','orchard',[[-3315,4950],[-3250,4939],[-3246,4984],[-3310,4998]])
  ],
  boundaries:[],
  paths:[track(middleFarm,1.44)]
}

// SU3898–4097. The cart entrance on the double pecks is secure,
// a pair of open five-bar leaves on the field side and recently laid thorn
// are inferred. Preserve the F.P. along the lodge spinney.
const entrance=113+Math.hypot(18,1)+Math.hypot(39,6)
export const draycott={
  parcels:[
    field('longworth-127','wood',[[-12462,8063],[-12453,8063],[-12451,8092],[-12411,8247],[-12444,8244],[-12462,8114]]),
    field('longworth-132','wood',[[-12444,8244],[-12411,8247],[-12401,8299],[-12396,8359],[-12424,8360]]),
    field('longworth-133','wood',[[-12429,8062],[-12391,8086],[-12343,8255],[-12388,8271]]),
    field('longworth-193','wood',[[-12358,8402],[-12298,8396],[-12304,8434],[-12348,8446]]),
    field('longworth-195','wood',[[-12348,8446],[-12304,8434],[-12298,8396],[-12261,8376],[-12234,8468],[-12351,8488]]),
    field('roadside-225','wood',[[-11711,8746],[-11674,8728],[-11651,8727],[-11677,8749],[-11679,8771],[-11694,8790]]),
    field('roadside-226','wood',[[-11703,8810],[-11684,8806],[-11686,8950],[-11678,9007],[-11696,9022],[-11718,8964]]),
    field('spring-hill-197','arable',[[-12018,8552],[-11956,8541],[-11929,8488],[-11823,8507],[-11847,8561],[-11939,8626],[-12012,8650]],-.4),
    field('spring-hill-218','hay',[[-12234,8468],[-12075,8444],[-12075,8557],[-12057,8558],[-12018,8552],[-12019,8653],[-12098,8683],[-12174,8686],[-12183,8723]],-.14),
    field('little-london-198','pasture',[[-11823,8507],[-11813,8476],[-11774,8480],[-11774,8540],[-11847,8561]]),
    field('little-london-214','pasture',[[-11789,8571],[-11731,8558],[-11735,8636],[-11721,8701],[-11708,8720],[-11787,8773],[-11816,8663],[-11818,8628]]),
    field('bullockspits-227','arable',[[-11602,8744],[-11557,8898],[-11470,8857],[-11379,8811],[-11379,9017],[-11530,9074],[-11636,9049],[-11624,8964]],1.52),
    field('stonehill-72','arable',[[-11118,8958],[-11032,8931],[-11030,8872],[-10851,8815],[-10805,8924],[-10789,9055],[-10837,9120],[-10842,9243],[-11120,9317]],1.58),
    field('kingston-park-93','pasture',[[-10558,8460],[-10314,8431],[-10309,8638],[-10364,8777],[-10602,8767]]),
    field('kingston-park-95','pasture',[[-10079,8511],[-9969,8548],[-9856,8600],[-9871,8928],[-10089,8922],[-10088,8768],[-10114,8710]]),
    field('fyfield-87','arable',[[-9838,8221],[-9452,8009],[-9420,8214],[-9388,8458],[-9359,8733],[-9390,8780],[-9533,8746],[-9846,8588]],1.45)
  ],
  boundaries:[{id:'spring-hill-gate',kind:'hedge',management:'laid',brush:-1,
    species:{hawthorn:.84,blackthorn:.1,hazel:.06},points:springHedge,gaps:[[entrance,4.8]]}],
  paths:[track(springHill,2.93),track(longworthFootpath,1.42)]
}
