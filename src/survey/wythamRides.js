import {broadOak,southCopses,southRides} from './wythamCopses.js'

// Berkshire OS 25-inch, SP 45–47 08–09, valley mosaic. Follow the
// paired lines. The edges of the engraved tree groups form false hedges.
// c.1910 with the Abbey. Width between trees, wear and the state of
// the coppice are interpretations. These are estate rides.
const mount=[-4152,-2038],fork=[-4396,-2183],common=[-4341,-2201]
const cross=[-4573,-2392],holly=[-5029,-2380],clay=[-5429,-2435]
const ash=[-5037,-2273],plain=[-5350,-2284]
const tenAcre=[-4864,-2686],thorny=[-4719,-2764]

// The dash across open plot 90 comes in below The Mount. At the first
// fork keep a wide strip of turf between Great and Little Ash Hills.
// The narrower, shaded way bends back around Holly Hill Copse.
export const rides=[
  {width:7,worn:2.45,points:[[-3994,-2101],[-4059,-2076],[-4115,-2055],mount]},
  {width:12,worn:2.3,points:[mount,[-4189,-2069],[-4257,-2116],[-4323,-2148],fork,
    [-4433,-2198],[-4464,-2206],[-4502,-2204],[-4559,-2191],[-4614,-2180],[-4644,-2179],
    [-4784,-2193],[-4862,-2202],[-4902,-2211],[-4998,-2259],ash,[-5070,-2287],
    [-5111,-2293],[-5150,-2290],[-5206,-2253],[-5250,-2222],[-5293,-2219],plain]},
  {width:6,worn:1.6,points:[fork,[-4367,-2196],common,[-4373,-2219],
    [-4381,-2226.8],[-4390,-2233.3],[-4396,-2239],[-4400.8,-2243.8],
    [-4406,-2247.8],[-4413,-2252],[-4419,-2257],[-4423,-2261],
    [-4430,-2267.6],[-4437,-2273],[-4444,-2278],[-4448,-2282],
    [-4487,-2309],[-4541,-2363],cross,[-4612,-2410],
    [-4643,-2409],[-4709,-2386],[-4745,-2376],[-4795,-2355],[-4841,-2321],
    [-4945,-2337],holly,[-5092,-2397],[-5150,-2395],[-5236,-2354],[-5275,-2358],
    [-5247,-2439],[-5319,-2448],clay]},
  {width:5.5,worn:1.28,points:[common,[-4245,-2168],[-4228,-2192],[-4184,-2222]]},
  {width:6,worn:1.4,points:[cross,[-4650,-2441],[-4695,-2500],[-4756,-2541],
    [-4816,-2554],[-4885,-2600],[-4967,-2644]]},
  {width:5,worn:1.24,points:[tenAcre,[-4841,-2835],
    [-4826,-2905],[-4756,-2894],[-4740,-2834],thorny]},
  {width:7,worn:1.74,points:[[-5759,-2265],[-5676,-2333],[-5572,-2380],clay,
    [-5298,-2509],[-5154,-2567],[-5076,-2616],[-4967,-2644],[-4916,-2660],tenAcre,thorny,
    [-4638,-2782],[-4520,-2772],[-4440,-2764]]},
  {width:6,worn:1.54,points:[[-5144,-2936],[-5114,-2750],[-5076,-2616],holly,ash,
    [-4998,-2135],[-5069,-2122],[-5157,-2108],[-5209,-2077],[-5238,-1997],
    [-5281,-1962],[-5341,-1914],[-5378,-1831],[-5373,-1742],[-5407,-1666],[-5476,-1598],
    [-5531,-1485],[-5613,-1495],broadOak]},
  {width:7,worn:1.68,points:[[-5573,-2701],clay,plain,[-5423,-2216],[-5447,-2164],
    [-5518,-2047],[-5547,-1944],[-5565,-1805],[-5567,-1602],[-5599,-1539],broadOak]},
  {width:6,worn:1.65,points:[mount,[-4395,-1853],[-4640,-1652],[-4664,-1650.9],
    [-4680,-1647],[-4770,-1634],[-4947,-1626]]},
  ...southRides
]

// Rough Common and the head of Lord's Common carry rough-ground marks,
// with standards thinning to the south. Keep the wooded fingers on 91.
// Radbrook is largely open before the University plantations (K. Kirby,
// 'From the dark to the light', 25 June 2017). The sinuous belt along
// its north side is Burket's Plantation, already present on this sheet.
export const rough=[
  [[-5422,-1578],[-5356,-1845],[-5278,-1947],[-5204,-2010],[-5040,-2015],
    [-4852,-1962],[-4670,-1957],[-4740,-1816],[-4852,-1868],[-4972,-1864],
    [-5100,-1768],[-5240,-1748],[-5260,-1540]],
  [[-5465,-1536],[-5260,-1588],[-5159,-1449],[-5092,-1443],[-5008,-1432],
    [-4900,-1430],[-4855,-1398],[-4825,-1352],[-4790,-1335],[-4712,-1267],
    [-4687,-1218],[-4688,-1114],[-4741,-1057],[-5103,-1067],[-5290,-1094],
    [-5428,-1258],[-5461,-1384]]
]

// The paired dots in plots 14 and 44 (SP 4609–4709) have F.P.
// printed over them. The hedges cross the path. Continue past the
// east side of 44 to the existing road to Wytham Mill.
const millFootpath=[[-4716,-3064],[-4480,-2960],[-4236,-2844],[-4020,-2736],
  [-3880,-2668],[-3612,-2792],[-3610,-2806]]
const westGate=[-3888,-3141],toe=[-3935,-2904]
export const northfieldPlan={
  // Grass, cutting date, gate stations and hedge management inferred.
  parcels:[
    {id:'17',use:'hay',points:[westGate,toe,[-4090,-2986],[-4099,-2983],[-3945,-3119],[-3902,-3146]],edge:1},
    {id:'21',use:'pasture',points:[westGate,[-3804,-3143],[-3781,-3142],
      [-3778,-3088],[-3706,-3090],[-3683,-3064],[-3921,-2878],toe]},
    {id:'18',use:'pasture',points:[[-3886,-3157],[-3860,-3219],[-3812,-3225],
      [-3808,-3176],[-3814,-3174],[-3886,-3166]]}
  ],
  boundaries:[
    {id:'17-21',kind:'hedge',points:[westGate,toe],management:'laid',brush:-1,gaps:[[18.5,4.35]]},
    {id:'17',kind:'hedge',points:[[-4090,-2986],toe],management:'overgrown',height:1.68},
    {id:'21',kind:'hedge',points:[westGate,[-3804,-3143]],management:'trimmed',gaps:[[29,3.95]]}
  ],
  paths:[
    // Wytham Mill inset. The dotted drive passes north of the two
    // sheds, through the gap between them and the long west wing.
    {points:[[-3782,-3148],[-3782,-3165],[-3785,-3170.8],[-3796,-3171.2],
      [-3813,-3171.2],[-3857,-3166],[-3888,-3163],[-3902,-3153],[-3945,-3114],
      [-4099,-2983],[-4121,-2965],[-4219,-2835.5]],width:3.08},
    {points:millFootpath,width:1.42}
  ]
}

// Transfer the field divisions at Northfield, the Kennels and Wytham
// Mill to the local hedge builder. Preserve the two yard entrances,
// the gaps between sheds and the footpath by the mill race.
export const northfieldEdges=[
  [1.06,[[-3779,-3190],[-3776.6,-3172]]],
  [1.06,[[-3776,-3167],[-3774.5,-3153],[-3756.4,-3155.4]]],
  [1.1,[[-3807,-3166.6],[-3800,-3167.2]]],
  [1.1,[[-3804,-3155],[-3795,-3156]]],
  [1.24,[[-3812,-3225],[-3808,-3176],[-3799,-3177]],'laid'],
  [1.08,[[-3781,-3128],[-3774,-3129]]],
  [1.08,[[-3770,-3129],[-3764,-3129],[-3756,-3127]]],
  // Keep the bank on the orchard side of the bend in farmLane.
  [1.08,[[-3750,-3126],[-3742,-3124.5],[-3715,-3093.5]],'laid'],
  [.94,[[-3756,-3121],[-3756,-3092]]]
].map(([height,points,management='trimmed'])=>({height,points,management}))
export const estateEdges=[
  [[-4008,-2123],[-3997,-2130]],
  [[-3649,-2271],[-3652,-2282],[-3649,-2287]]
]
export const millEdges=[
  [[-3359,-2902],[-3345,-2892],[-3334,-2886],[-3318,-2899]],
  [[-3390,-2920],[-3406,-2959],[-3384,-2972],[-3370,-2966]],
  [[-3337,-2599],[-3346,-2602],[-3337,-2629],[-3315,-2626]]
]

// Inside the copses the automatic trace loops round the tree symbols,
// then follows an abrupt change of paper tone through the park. Set
// these limits back from the actual enclosures along the outer edge.
const interiors=[
  [[-5850,-2391],[-5608,-2620],[-5270,-2871],[-4792,-3023],[-4741,-2831],
    [-4518,-2801],[-4358,-2689],[-4383,-2494],[-4300,-2445],[-4349,-2357],
    [-4305,-2168],[-4511,-2140],[-4622,-2044],[-4744,-1857],[-4923,-1918],
    [-5214,-1825],[-5483,-1524],[-5698,-1556],[-5841,-1571],[-5682,-1724],
    [-5733,-2236]],
  [[-5820,-1377],[-5712,-1481],[-5511,-1406],[-5415,-1207],[-5234,-1208],
    [-5212,-1005],[-5811,-1005],[-5838,-1193]],
  ...rough,...southCopses,
  [[-3994,-1889],[-3812,-1964],[-3549,-1968],[-3441,-1896],[-3248,-1612],
    [-3457,-1490],[-3697,-1354],[-3936,-1307],[-3792,-1507]],
  [[-3475,-1051],[-3212,-1348],[-3022,-1484],[-2870,-1185],[-2883,-1046]]
]
const edges=[...northfieldEdges.map(p=>p.points),...estateEdges,...millEdges]
export const rideClearances=[
  ...rides.map(({points,width})=>({points,width})),
  // The close stand and a patch of young stools on its sunny shoulder.
  {points:[[-4372,-2219],[-4443,-2277]],width:24},
  ...edges.map(points=>({points,width:7})),
  // The last fragment of the valley trace falls inside Hill View's
  // garden, between the measured return and the pump.
  {points:[[-3346,-2602],[-3337,-2629],[-3315,-2626],[-3327,-2594],[-3337,-2599]]},
  // One bank between 17 and 21. The older Eynsham line veers east
  // near the toe and the coarse parcel follows its western flank.
  {points:[[-3924,-2884],[-3888,-3124]],width:5,targets:['boundary','standard']},
  ...northfieldPlan.boundaries.map(({points})=>({points,width:22})),
  ...northfieldPlan.paths.map(({points})=>({points,width:10})),
  ...interiors.map(points=>({points,targets:['boundary','standard']})),
  {points:[[-5300,-2652],[-4515,-2661],[-4120,-2664],[-3890,-2667]],width:18,targets:['boundary','standard']},
  {points:[[-5269,-1060],[-4677,-1058],[-3870,-1062],[-2922,-1070]],width:22,targets:['boundary','standard']}
]
