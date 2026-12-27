// NLS OS 25-inch, Cowley SP 55/05–06. Two very different halves to
// Magdalen Wood 9a. Open centres in the western half, conifers on its
// edges. The rides cross at a slight dogleg, not a square crossroads.
export const rides=[
  [[4119,843],[4199,811],[4282,781],[4291,783],[4360,813],[4409,858]],
  [[4158,729],[4199,811],[4267,947]],
  [[4243,701],[4273,765],[4282,781],[4342,909]],
  [[4198,715],[4239,742],[4273,765]]
]
export const glades=[
  [[4168,727],[4194,720],[4236,795],[4203,807]],
  [[4160,833],[4195,819],[4261,945],[4197,976],[4170,891]],
  [[4084,748],[4152,729],[4193,810],[4121,835]]
]

// Cart gaps are cut in the local district. A second hedge from the
// county survey would close them.
export const marshEast=[[2658,1786],[2680,1831],[2703,1884]]
export const marshWest=[[2589,1723],[2641,1779],[2667,1834],[2688,1888]]
export const whitesGate=[[3934,1708],[3972,1720],[4012,1733],[4046,1744]]

// SP 54/07. 105 narrows into the public path beyond the Rookery.
export const rookeryEdge=[[3377,-1290],[3395,-1348],[3420,-1374]]
export const dunstanFruit=[
  [105,[...rookeryEdge,[3425,-1374],[3423,-1331],[3429,-1285]]],
  [109,[[3431,-1269],[3469,-1269],[3469,-1220],[3463,-1184],[3451,-1170],[3405,-1185],[3426,-1236]]],
  [110,[[3467,-1325],[3499,-1330],[3510,-1268],[3469,-1271]]],
  [111,[[3501,-1315],[3539,-1313],[3540,-1288],[3545,-1273],[3511,-1273]]],
  [112,[[3539,-1320],[3574,-1322],[3574,-1300],[3568,-1274],[3545,-1273],[3540,-1288]]]
]

// Hockmore and Temple, 1910. Block, trees across, rows deep.
export const fruitPlots=[
  [[[3151,2430],[3220,2413],[3223,2462],[3155,2472]],5,3],
  [[[3225,2328],[3250,2346],[3262,2477],[3228,2485]],2,7],
  [[[3338,1983],[3467,2045],[3440,2084],[3315,2029]],9,3],
  [[[3275,2667],[3308,2650],[3343,2698],[3310,2717]],3,4],
  [[[3269,2766],[3310,2744],[3339,2773],[3298,2802]],4,3],
  [[[3323,2860],[3438,2781],[3458,2823],[3343,2878]],9,3]
]

const fields=['boundary','standard']
export const headingtonMargins=[
  // Headington sheet. False enclosure around the ornamental drives
  // above Cheney Lane. The surveyed rails and perimeter belts remain.
  {points:[[2106,132],[2227,54],[2307,12],[2410,115],[2535,55],[2722,18],
    [2780,18],[2873,210],[2748,240],[2411,233],[2225,208],[2115,171]],targets:fields},
  // Quarry sheet. The automatic trace picks up the later hospital and
  // its yards inside 263. In 1911 the nursery is still open to Old Road.
  {points:[[3440,-127],[3602,-164],[3741,-193],[3848,36],[3685,49],[3695,120],
    [3511,105],[3473,44]],targets:fields},
  {points:[[3829,-736],[4108,-819],[4155,-724],[4125,-688],[4181,-586],[4245,-489],
    [4280,-459],[4125,-475],[3925,-545],[3794,-594]],targets:fields},
  // The pecked access ways in 270 continue below the F.P. around
  // the recreation ground. Preserve the line of the backs of 236.
  {points:[[3819,-541],[3912,-578],[4055,-535],[4177,-282],[4287,-399],[4297,-294],
    [4188,-242],[3982,-168]],targets:fields,auto:true},
  {points:rookeryEdge,width:9,targets:fields,auto:true},
  ...dunstanFruit.map(([,points])=>({points,targets:['standard'],auto:true})),
  // Cowley. Double pecks through the tenancies in 66 and 87 denote
  // access. Keep the footway across Marsh Lane uninterrupted.
  {points:[[2434,1712],[2514,1645],[2656,1782],[2698,1885],[2538,1935]],targets:fields},
  {points:[[2652,1783],[2726,1719],[2784,1790],[2889,1705],[2949,1807],[2697,1891]],targets:fields},
  {points:[[2813,2123],[2911,2058],[3154,2239],[2966,2357]],targets:fields},
  ...[marshWest,marshEast].map(points=>({points,width:14,targets:fields})),
  // Hachures inside White's field mark the old kiln bank.
  {points:[[3971,1629],[4038,1522],[4113,1568],[4106,1689],[4073,1758],[3955,1718]],targets:fields},
  ...fruitPlots.map(([points])=>({points,targets:fields})),
  ...rides.map(points=>({points,width:6})),
  ...glades.map(points=>({points,targets:['plantation']})),
  {points:[[4110,828],[4140,813],[4166,827],[4170,846],[4120,870]]}
]
