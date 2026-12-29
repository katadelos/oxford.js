import {approaches} from './newbridge.js'
import {mitres} from './streetProfile.js'

// Follow the measured outside of the two verges. Stations refer to
// southing on the road axis, including on the diagonal farm approach.
export const road=[...approaches[0],...approaches[1].slice(1)]
const normals=mitres(road)
export function edge(side,from,to,recess=0){
  if(from>to)return edge(side,to,from,recess).reverse()
  const points=[]
  for(let i=1;i<road.length;i++){
    const p=road[i-1],q=road[i]
    if(q[1]<=from||p[1]>=to)continue
    function offset(row,[dx,dz]){
      const d=side*(row[2]/2+row[side<0?3:4]+recess)
      return [row[0]+d*dx,row[1]+d*dz]
    }
    const a=offset(p,normals[i-1]),b=offset(q,normals[i])
    const at=z=>a.map((x,k)=>x+(b[k]-x)*(z-p[1])/(q[1]-p[1]))
    if(!points.length)points.push(at(from))
    points.push(at(Math.min(q[1],to)))
  }
  return points
}

const whitethorn={hawthorn:8,hazel:1,blackthorn:1}
const thicket={blackthorn:6,hawthorn:3,hazel:1}
export const newbridgeHedges=[
  // Frank Wood, POX0071342, June 1903. Low, continuous trimmed
  // stretches on the flooded Northmoor road, grass rising through
  // them. Use the inset for the breaks at plots 129, 127 and 123.
  // Position of the photograph along the lane is unresolved.
  [[[-10634.67,5009.21],[-10604,5009.3],[-10541,5010]],1.13,'trimmed',whitethorn],
  [[[-10534,5010],[-10466,5011],[-10391,5011.6]],1.29,'trimmed',whitethorn],
  [[[-10380,5012],[-10329,5013],[-10241,5013.6]],1.18,'trimmed',thicket],
  [[[-10442,5003.4],[-10420,5003.7]],1.27,'trimmed',whitethorn],
  [[[-10399,5004],[-10390,5004]],1.32,'trimmed',thicket],
  [[[-10379,5004],[-10343,5004.5]],1.19,'trimmed',whitethorn],
  [edge(1,4442,4468,2.07),1.23,'laid',whitethorn],
  [edge(1,4481,4489,2.15),1.15,'laid',whitethorn],
  [[[-10966.33,4506.54],[-10964.56,4509.27],[-10960.83,4515.22]],1.17,'laid',whitethorn],
  [[[-10726.02,4900.71],[-10724.44,4904.43]],1.08,'laid',thicket],
  [edge(1,4619,4656,2.18),1.36,'trimmed',whitethorn],
  [edge(1,4796,4818,2.16),1.14,'laid',whitethorn],
  [edge(-1,5220,5237,.93),1.18,'laid',whitethorn],
  [edge(1,5321,5358,2.41),1.23,'laid',whitethorn],
  [edge(1,5368,5403,2.25),1.47,'trimmed',thicket],
  [[[-10806,5413],[-10785,5400],[-10760,5385]],1.12,'laid',whitethorn],
  [edge(-1,5766,5801,.74),1.32,'trimmed',whitethorn],
  [edge(-1,6045,6084,.61),1.43,'trimmed',thicket],
  [edge(1,7079,7122,.73),1.36,'trimmed',thicket]
]

// The stems along the 1900 Newbridge bank retain the surveyed stations.
// POX0650741, mill seen over grazed plot 142. The clipped crown is low,
// with daylight under the branches. The relief carries a looser stand.
// At the mouth keep the slit for punts between the two clumps.
export const millTrees=[
  [-10758,4417,7.4,'alder'],[-10785,4480,8,'willow'],[-10838,4565,6.7,'alder'],
  [-10876,4559,7.9,'willow'],[-10865,4669,6.6,'willow'],[-10862,4675,5.3,'alder'],
  [-10868,4730,7,'alder'],[-10822,4752,4.9,'willow'],[-10835,4818,6.2,'alder'],
  [-10838,4828,8.1,'willow'],[-10810,4887,8.5,'willow'],[-10850,4949,6.4,'alder'],
  [-10774,4984,6.8,'willow'],[-10709,5052,5.8,'alder'],[-10718,5058,6.9,'willow'],
  [-10687,5082,4.6,'pollard'],[-10812,5467,6.7,'willow'],
  [-10575,5011.6,10.6,'ash'],[-10365,5002,9.2,'elm'],
  [-10852.2,4661,5.2,'pollard']
]

// A standard above the higher hedge, then the lower, wetter growth
// on the far lip of the plank ditch. Keep the long view over plot 47.
export const moretonTrees=[
  [-9679,4581,12.4,'ash'],[-9683,4587,3.4,'blackthorn'],
  [-9696,4748,8.3,'alder'],[-9692,4749,3.7,'hazel'],[-9739,4782,5.8,'willow']
]

// Bablock Hythe, 1911. Parker lantern slide 25 (POX0202253). Low scrub
// on the left of the slip, a much deeper overhang on the right and tall
// crowns behind the inn. Species, spacing and the breaking of the brush
// below the tree line are estimates. OS SP4304, 292–297, GP BM 208.5.
// Paired pecks on the Berks side continue through the slip as a towpath.
export const hytheTrees=[
  [-7555,2260,8.3,'willow'],[-7559,2262,3.1,'blackthorn'],
  [-7568,2254,12.8,'alder'],[-7586,2250,17.6,'elm'],[-7601,2256,16.5,'ash'],
  [-7606,2254,4.6,'hazel'],[-7623,2263,13.6,'elm'],
  [-7544,2297,8.8,'willow'],[-7536,2293,3.8,'hazel'],[-7531,2290,2.6,'blackthorn'],
  [-7575,2308,6.1,'pollard'],[-7582,2306,3.7,'hazel'],
  [-7658,2296,11.7,'ash'],[-7663,2299,3.5,'blackthorn']
]

// OS 1911. South of Parsonage Farm and across to the sheep wash,
// plots 28, 59, 60, 78. Two distinct lines of trees turn the corner
// of the grass. Leave the church F.B. and the way through 93 clear.
export const stantonTrees=[
  [-8854,770,13.7,'oak'],[-8830,774,11.6,'ash'],[-8828,768,4.3,'hazel'],
  [-8840,759,15.3,'elm'],[-8824,782,8.7,'alder'],
  [-9194,1011,10.7,'alder'],[-9207,1001,8.2,'willow'],[-9211,995,4.2,'hazel']
]

// Northmoor 1903, Moor Town 41–49. Frank Wood POX0071342 shows the
// pairing of low trimmed and much taller rough thorn even in flood.
// Exact viewpoint uncertain. Take the two separate F.P.s to the plank
// in 48 from the NLS plate. Widths and wear are interpretations.
export const lowerPaths=[
  // SP 42 02. Carry the bend round the Red Lion to the smithy,
  // then draw back from the churchyard at the school entrance.
  [3.4,[[-9900,3701],[-9807,3701],[-9652,3692],[-9467,3701],[-9311,3719],
    [-9196,3681],[-9111,3649],[-9088,3644],[-9048,3633],[-9015,3623],
    [-8987,3607],[-8951,3594],[-8933,3589],[-8900,3582],[-8842,3569],
    [-8803,3553],[-8755,3539],[-8736,3528],[-8703,3504],[-8669,3487],
    [-8640,3460],[-8565,3412],[-8500,3370],[-8405,3293],[-8314,3200],
    [-8247,3146],[-8204,3090],[-8167,3037],[-8120,2974],[-8084,2907],
    [-8036,2810],[-8016,2755],[-8004,2679],[-7980,2595],
    [-7959,2497],[-7944,2384],[-7936,2356]]],
  [3.4,[[-10154,5010],[-9856,5013],[-9842,5008],[-9813,4960],[-9787,4861],
    [-9791,4772],[-9668,4580],[-9640,4562],[-9580,4482],[-9510,4390],
    [-9365,4180],[-9151,3885],[-9145,3788],[-9126,3712],[-9111,3649]]],
  [1.25,[[-9817,4971],[-9755,4955],[-9703,4942],[-9673,4912],
    [-9572,4884],[-9440,4870],[-9233,4847],[-9172,4859],[-9120,4890]]],
  [1.4,[[-9679,4965],[-9694,4923],[-9699,4852],[-9700,4772],
    [-9705,4751],[-9703,4730],[-9686,4697],[-9644,4591],[-9580,4482]],4],
  [1.25,[[-9928,4360],[-9878,4474],[-9834,4518],[-9794,4587],[-9752,4650],[-9731,4673]]],
  // Both ferry approaches. Continue into the grass-centred way through
  // Long Leys at the east end. The western road splits at the guidepost.
  [3.4,[[-9294,1691],[-9255,1762],[-9172,1813],[-9100,1922],[-8903,2027],
    [-8764,2100],[-8705,2128],[-8630,2170],[-8603,2192],[-8590,2216],[-8573,2229],
    [-8511,2259],[-8496,2262],[-8476,2249],[-8441,2241],[-8410,2226],[-8389,2222],
    [-8326,2225],[-8236,2250],[-8133,2294],[-8051,2327],[-8011,2340],
    [-7936,2356],[-7801,2341],[-7691,2320],[-7634,2308],[-7599,2305],
    [-7568,2298],[-7534,2282]]],
  [3.4,[[-7486,2275],[-7453,2271],[-7404,2266],[-7302,2235],[-7158,2203],
    [-7004,2169],[-6876,2128],[-6812,2051],[-6773,2018],[-6717,2013],[-6500,2015]]],
  [1.62,[[-7598,1962],[-7643,2018],[-7648,2050],[-7638,2090],[-7609,2142],
    [-7580,2168],[-7532,2208],[-7498,2240],[-7462,2281],[-7422,2344],[-7374,2450]]],
  // Stanton Harcourt to the West End fork. Church path, sheep wash
  // and east turn are distinct from the drove down the larger closes.
  [3.4,[[-9447,1015],[-9436,1073],[-9410,1164],[-9386,1260],[-9355,1408],[-9294,1691]]],
  // Turn west between the two headlands into the measured Rack road.
  // The straight sheet division at -10038 continues across it.
  [3.4,[[-9294,1691],[-9333,1785],[-9482,1901],[-9600,2000],[-9681,2289],
    [-9787,2635],[-9882,2772],[-9874,2980],[-9861,3056],[-9875,3183],[-9918,3265],
    [-10038,3360],[-10067,3420],[-10167,3617],[-10213,3699]]],
  [1.5,[[-9442,1022],[-9334,1028],[-9232,1041],[-9197,1042],[-9071,1013],
    [-8984,999],[-8842,970],[-8756,979]]],
  [1.18,[[-9201,836],[-9200,866],[-9220,941],[-9215,969],[-9196,980]]],
  [1.36,[[-9343,1080],[-9271,1102],[-9238,1135],[-9188,1146],[-9117,1111],
    [-9031,1105],[-8940,1094]]],
  // OS 225. Lane to Old Shifford Farm past plot 21. The separate F.P.
  // cuts east through the little orchard then turns on the ford.
  [3.4,[[-13807,3537],[-13695,3718],[-13683,3810],[-13688,3985],[-13672,4233],
    [-13645,4365],[-13621,4395],[-13587,4490],[-13565,4523]]],
  [1.36,[[-13952,4550],[-13861,4516],[-13802,4486],[-13761,4452],[-13621,4395],
    [-13532,4392],[-13484,4364],[-13331,4310]]],
  [1.4,[[-13861,4516],[-13796,4511],[-13624,4528],[-13570,4526]]],
  [1.46,[[-13878,4824],[-13805,4770],[-13685,4693],[-13564,4644],[-13409,4628],
    [-13215,4590],[-13005,4539],[-12750,4512],[-12480,4447],[-12274,4400]]]
].map(([width,points,bridgeAt])=>({width,points,bridgeAt}))

// A gate cuts bank and hedge together. Break the brush on the field
// side at the plank crossing and leave the separate flood bank unplanted.
export const lowerBanks=[]
function ditch(points,gaps=[]){
  lowerBanks.push({kind:'ditch',points,gaps})
}
function thorn(points,height,management,brush,gaps=[]){
  lowerBanks.push({kind:'hedge',points,height,management,brush,gaps,
    species:management==='overgrown'?thicket:whitethorn})
}

// Bablock. Drain 292/293 and 291, ditch meeting the high road,
// and short shoulders to the ferry. Leave the last 35 m entirely open.
ditch([[-7928,2106],[-7910,2170],[-7891,2214],[-7873,2269],[-7851,2278],
  [-7768,2256],[-7709,2242],[-7639,2251],[-7589,2243]])
ditch([[-7851,2278],[-7898,2300],[-7941,2339]])
thorn([[-7906,2346],[-7802,2334],[-7691,2313],[-7638,2302]],1.05,'trimmed',-1,[[122,5.3]])
thorn([[-7848,2355],[-7733,2338],[-7660,2320],[-7624,2315]],1.39,'laid',1,[[155,5.5]])
thorn([[-7629,2301],[-7602,2298],[-7573,2292]],1.47,'overgrown',-1)
ditch([[-7561,2308],[-7504,2347],[-7463,2372],[-7432,2436]])
// Northmoor road, across the strip of land between 41 and 49. Plank
// station measured on the ditch. The branch beside it stops short.
thorn([[-10147,5004],[-10064,5005],[-9952,5006],[-9868,5007]],1.12,'trimmed',-1,[[139,5]])
thorn([[-10144,5016],[-10081,5017],[-9997,5018]],1.51,'laid',1)
thorn([[-9990,5018],[-9922,5019],[-9865,5019]],1.83,'overgrown',1,[[71,4.7]])
ditch([[-9782,4819],[-9712,4751],[-9705,4751],[-9656,4752],[-9630,4760],[-9430,4762],
  [-9342,4765],[-9278,4781],[-9222,4802],[-9168,4796]],[[Math.hypot(70,68)+7,5.2]])
ditch([[-9709,4739],[-9701,4696],[-9688,4641],[-9663,4609],[-9648,4585]])
thorn([[-9784,4772],[-9730,4687],[-9675,4601]],1.06,'trimmed',1,[[77,5.3]])
thorn([[-9796,4768],[-9743,4684]],1.43,'laid',-1)
thorn([[-9731,4665],[-9673,4577]],1.37,'overgrown',-1)
ditch([[-9305,4556],[-9297,4660],[-9288,4777]])
// East of Stanton Harcourt. Preserve the change from orchard and
// clipped thorn to a bank darkened by taller trees at the elbow.
thorn([[-9307,645],[-9242,631],[-9180,619],[-9114,609]],1.21,'laid',1,[[94,4.5]])
ditch([[-9114,609],[-9008,599],[-8830,595],[-8822,773],[-8802,890],[-8776,968]])
thorn([[-9099,614],[-8968,600],[-8836,600]],1.52,'overgrown',-1)
thorn([[-9108,619],[-9061,753]],1.14,'trimmed',1,[[115,4.9]])
thorn([[-9050,754],[-8989,750],[-8875,764],[-8840,771]],1.13,'laid',1)
ditch([[-9207,846],[-9215,896],[-9226,936],[-9226,968],[-9208,976]])
thorn([[-9436,1085],[-9414,1177],[-9399,1239]],1.2,'trimmed',1,[[43,5.6]])
thorn([[-9426,1086],[-9404,1172],[-9381,1269],[-9351,1406]],1.44,'laid',-1,[[185,5]])
// Shifford. Two orchard flanks, plot 21. The F.P. leaves the farm
// on the south side of the yard, clear of machinery at the ford.
thorn([[-13598,4443],[-13584,4475]],1.36,'overgrown',-1)
thorn([[-13622,4414],[-13601,4479],[-13592,4511]],1.08,'laid',1,[[69,4.5]])
ditch([[-13661,4418],[-13642,4479],[-13626,4517]])
ditch([[-13994,4627],[-13922,4616],[-13838,4592],[-13810,4574]])
ditch([[-13999,4758],[-13966,4760],[-13861,4701],[-13817,4699],
  [-13794,4629],[-13740,4614],[-13652,4583]])
ditch([[-13486,4558],[-13476,4606],[-13363,4616],[-13253,4592]])
