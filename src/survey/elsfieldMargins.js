// Elsfield sheet, SP 53 10, c.1904. Pennywell Wood (72) has one
// straight double peck through the trees, meeting the southern edge
// above the public footpath. The short descent to that path is inferred.
export const pennywellRide=[[2662,-3588],[2687,-3515],[2719,-3430],[2743,-3354],[2747,-3338]]
export const pennywell=[
  [2483,-3551],[2547,-3567],[2610,-3574],[2662,-3588],[2703,-3597],
  [2733,-3605],[2792,-3600],[2823,-3591],[2845,-3570],[2824,-3476],
  [2837,-3434],[2845,-3431],[2845,-3405],[2821,-3381],[2787,-3366],
  [2743,-3354],[2727,-3351],[2704,-3335],[2674,-3321],[2665,-3322],
  [2650,-3334],[2623,-3368],[2573,-3468],[2528,-3513]
]

// Bayswater Brook runs down the EAST side inside a second solid line.
// This is a bank section only. Stop above the road forks, preserve the
// map's breaks at the outlets of 74 and 75 and the pecked public routes.
export const brookVerge=[
  [[1951,-3438],[1966,-3402],[1987,-3353]],
  [[1989,-3346],[2011,-3305],[2047,-3255],[2074,-3222],[2118,-3170],[2123,-3150]],
  [[2125,-3143],[2138,-3099],[2149,-3059],[2175,-2986],[2213,-2906],[2256,-2807]],
  [[2259,-2797],[2300,-2704],[2323,-2648],[2347,-2608],[2363,-2565],[2374,-2516]]
]

// Woodeaton, SP 53 11. The tank copse (20) is a wedge taken out
// of the broad western field (19). Two separate pecks turn east here.
export const tank=[[2454,-5057],[2431,-5045],[2413,-5027],[2402,-4994],
  [2405,-4981],[2398,-4959],[2418,-4956],[2432,-4966],[2444,-4978],[2450,-4993]]
export const farmWay=[[2459,-5016],[2494,-5034],[2518,-5051],[2624,-5100],
  [2666,-5108],[2699,-5101],[2728,-5106],[2779,-5139]]
export const footWay=[[2462,-4995],[2536,-4956],[2567,-4944],[2604,-4963],
  [2679,-4999],[2717,-5014],[2761,-5067],[2786,-5103]]
export const laneHedges=[
  [[2474,-5225],[2466,-5169],[2460,-5125],[2459,-5090],[2454,-5057]],
  [[2398,-4959],[2377,-4919],[2363,-4876],[2335,-4839],[2317,-4811],[2306,-4782]],
  [[2306,-4782],[2271,-4753],[2241,-4704],[2205,-4688],[2188,-4690]],
  // Southern rim of the open ground below the tank, ending short of the F.P.
  [[2452,-4746],[2458,-4803],[2471,-4851],[2503,-4904],[2537,-4925],[2580,-4946],[2624,-4952]]
]

// The west verge of Woodeaton Lane has its own survey in northFields.
export const elsfieldMargins=[
  ...[pennywellRide,footWay,farmWay,...laneHedges,...brookVerge].map(points=>({
    points,width:10,targets:['boundary','standard']
  })),
  {points:tank},
  {points:[[2445,-5011],[2455,-4972],[2434,-4933]],width:11},
  {points:[[2650,-3336],[2671,-3318],[2687,-3298]],width:8,targets:['boundary','standard']}
]
