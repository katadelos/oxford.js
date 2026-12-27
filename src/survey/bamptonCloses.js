// Bampton, late 1905. NLS 25-inch SP3003–3203 registered on Ham Court,
// Mill Bridge and the Calais farmyard. Follow the existing 1899 reading
// (BCA 2022.3831/2) at the fork. The inset carries later revisions,
// including the water tower and a 1908 find in 446. Neither is used here.
// Numbers below are OS parcels. Field uses apart from orchards and
// allotments, the type of each division and unmarked gate cuts are choices.
export const hamOrchard=[
  [-20032,3523],[-20009,3501],[-19935,3486],[-19912,3566],[-19915,3567],
  [-20022,3572],[-20031,3528]
]
// FP through 330: the turn is just inside the orchard, not west of it.
// The wicket and both landings stay on this line.
export const orchardWalk=[
  [-19997,3592],[-19998.8,3582],[-20000.5,3571],[-20005,3549],
  [-20021,3532],[-20031.5,3525.5],[-20050,3506],[-20052,3486],
  [-20126,3464],[-20206,3442],[-20282,3420]
]
export const hamDrive=[
  [-20045,3481],[-20052,3499],[-20078,3511],[-20104,3523],[-20130,3527],
  [-20168,3526],[-20192,3519],[-20214,3506],[-20249,3462],[-20282,3420]
]
export const bridleRoad=[
  hamDrive.at(-1),[-20293,3404],[-20314,3365],[-20374,3254],[-20439,3144],[-20485,3060],
  [-20545,2921],[-20600,2824]
]
export const ladyWell=[
  [-20282,3420],[-20256,3407],[-20214,3384],[-20169,3356],[-20124,3329],
  [-20098,3334],[-20051,3346],[-20006,3363],[-19986,3382],[-19971,3408],[-19952,3424]
]
export const millRace=[[-20022,3579],[-19998.8,3582],[-19962,3579],[-19917,3576]]

// Two long paired pecks on 460 meet the FP along the south headland.
// A short third stops by Beam Cottage. Leave room for the pump.
export const allotmentPaths=[
  [[-19119,2922],[-19117,2928],[-19073,3102]],
  [[-19028,2908],[-19027,2913],[-19008,3085]],
  [[-18935,2891],[-18933,2896],[-18916,2965]]
]
export const allotments=[
  [-19162,2939],[-18881,2889],[-18871,2953],[-18936,2972],
  [-18945,3062],[-19008,3085],[-19073,3102],[-19122,3112]
]
export const beamWalk=[
  [-19122,3112],[-19073,3102],[-19008,3085],[-18945,3062],
  [-18902,3078],[-18870,3085],[-18839,3087]
]
export const farmTrack=[
  [-18632,3226],[-18605,3202],[-18529,3133],[-18506,3120],[-18475,3118],[-18342,3124]
]
export const orchardPool=[[-19170,3306],[-19167,3283],[-19105,3271],[-19109,3260]]
export const calaisNorth=[
  [-19192,3261],[-19121,3251],[-19110,3226],[-19082,3221],
  [-19058,3217],[-19046,3256],[-19103,3294],[-19190,3320]
]
export const calaisSouth=[
  [-19113,3314],[-19060,3288],[-19043,3278],[-19029,3286],
  [-19064,3302],[-19065,3417],[-19098,3407],[-19097,3376],[-19113,3367]
]

// Terrain water on Mill Street and at Fisher's Bridge is local to the
// district. The county channel test alone cannot clear these banks.
export const bamptonBanks=[
  [[-19951,3148],[-19922,3211],[-19904,3295],[-19902,3340],[-19843,3369],[-19809,3446],
    [-19798,3476],[-19781,3492],[-19759,3500],[-19749,3506]],
  [[-19942,3315],[-19916,3400],[-19877,3473],[-19840,3470],[-19800,3548]],
  [[-19800,3548],[-19827,3558],[-19854,3568],[-19889,3573],[-19917,3576]],
  [[-19740,3514],[-19730,3552],[-19687,3600],[-19651,3603]],
  [[-19244,3546],[-19167,3531],[-19118,3532],[-19088,3539],[-19058,3559],[-19043,3561]],
  [[-19033,3555],[-19012,3578],[-18948,3595],[-18865,3598]]
]

// SP3003 labels the ground between the two arms of Highmoor Brook
// liable to floods. The western arm doubles back twice round 362.
// Retain the narrow wedge between them, open right down to 350.
export const highmoor=[
  [-20220,2522],[-20176,2529],[-20143,2551],[-20147,2567],[-20103,2575],
  [-20084,2608],[-20072,2629],[-20071,2644],[-20032,2657],[-20032,2677],
  [-20019,2688],[-20022,2710],[-20014,2753],[-20022,2780],[-20018,2799],
  [-20008,2800],[-19995,2805],[-19998,2825],[-19976,2896],[-19946,2953],
  [-19956,2966],[-19953,2984],[-19973,2995],[-19977,3021],[-19986,3034],
  [-20003,3063],[-19998,3076],[-19967,3086],[-19984,3105],[-20010,3122],
  [-20009,3147],[-19993,3180],[-19968,3184],[-19944,3202],[-19926,3240],
  [-19948,3263],[-19942,3315]
]
export const backWater=[
  [-20220,2598],[-20179,2615],[-20174,2626],[-20153,2640],[-20128,2671],
  [-20093,2730],[-20063,2770],[-20051,2779],[-20064,2791],[-20082,2835],
  [-20059,2854],[-20064,2885],[-20084,2894],[-20091,2906],[-20060,2936],
  [-20073,2941],[-20089,2938],[-20087,2951],[-20078,2959],[-20046,2956],
  [-20037,2975],[-20041,3001],[-20017,2999],[-20008,3006],[-19986,3034]
]
// The path changes banks above the hairpin, separating from its
// south-eastern branch in 368. The boards at this cut are inferred.
export const brookWalk=[
  [-19896,3051],[-19926,2992],[-19946,2963],[-19954,2953],[-19979,2899],[-20003,2834],
  [-20008,2800],[-20002,2751],[-19996,2671],[-20013,2594],[-20033,2531],
  [-20058,2480]
]
// Enter from Brook Street, passing between the barn and the north
// end of the cottage wall. The inset loses the exact line in the yard.
export const brookYard=[
  [-19833,3035],[-19843,3036],[-19852,3037.2],[-19860,3038],
  [-19869.8,3039.1],[-19875,3046],brookWalk[0]
]

// Gaps are centre and clear width along each run. Each object also cuts
// the county trace so that a remote thorn cannot close a local opening.
export const bamptonBoundaries=[
  // The 332 footpath crosses the pasture diagonally to the bridle road.
  {id:'court',kind:'fence',points:[[-20060,3440],[-20056,3495]],gaps:[[44.9,3.5]]},
  {id:'well',kind:'hedge',management:'laid',brush:1,
    points:[[-20272,3419],[-20214,3387],[-20168,3359],[-20121,3331]],gaps:[[17.4,4.1]]},
  {id:'ham-lane',kind:'hedge',management:'trimmed',brush:-1,
    points:[[-20271,3427],[-20233,3475],[-20210,3501],[-20188,3515],
      [-20168,3521],[-20130,3522],[-20104,3518],[-20078,3506],[-20056,3496]],gaps:[[139,4.4]]},
  {id:'lower-close',kind:'ditch',points:[[-20314,3507],[-20267,3519],[-20221,3531],
    [-20187,3546],[-20132,3556],[-20103,3564],[-20068,3556],[-20023,3553]],gaps:[]},
  {id:'mill-lane',kind:'hedge',management:'overgrown',brush:-1,
    points:[[-20237,3639],[-20195,3620],[-20153,3609],[-20088,3601],[-20024,3591]],gaps:[[184,4.3]]},
  // Grazing between the two mill channels. Keep the drive off the wet
  // ground by the orchard wall. A field gate faces the western drive.
  {id:'race',kind:'fence',points:[[-19926,3462],[-19880,3452],[-19846,3472]],gaps:[[15,3.8]]},
  {id:'mill-mead',kind:'ditch',points:[[-19854,3470],[-19857,3451],[-19875,3414],[-19887,3383]],gaps:[]},
  // Calais. 448 fans out from the cart sheds. The hollow in 446
  // belongs to the old gravel pit. The path continues north of it.
  {id:'paddock',kind:'hedge',points:[[-19025,3249],[-18969,3229]],
    management:'laid',brush:-1,gaps:[[22,4.2]]},
  {id:'fold',kind:'fence',points:[[-19046,3180],[-18982,3155],[-18969,3229]],gaps:[[18,3.7]]},
  {id:'pit',kind:'hedge',points:[[-19122,3116],[-19104,3164],[-19104,3205],[-19121,3251]],
    management:'overgrown',brush:1,gaps:[[50,3.9]]},
  {id:'gardens',kind:'hedge',points:[[-19162,2939],[-19122,3108]],
    management:'trimmed',brush:-1,gaps:[[15,3.6]]},
  {id:'chapel',kind:'hedge',points:[[-19063,3305],[-19065,3417]],
    management:'trimmed',brush:-1,gaps:[[13,3.9]]},
  {id:'fisher',kind:'ditch',points:[[-19065,3417],[-19006,3425],[-18973,3437],
    [-18947,3444],[-18927,3463],[-18896,3473],[-18877,3482],[-18800,3496]],gaps:[[119,4.8]]},
  // The 404/436 fork on Aston Road. Do not join across the turning.
  {id:'beam',kind:'hedge',management:'trimmed',brush:-1,
    points:[[-18835,3214],[-18776,3213],[-18704,3215],[-18646,3218],[-18632,3218]],gaps:[[78,4.2]]},
  {id:'fork',kind:'hedge',management:'laid',brush:-1,
    points:[[-18614,3222],[-18581,3230],[-18414,3289]],gaps:[[43.4,4.4]]},
  {id:'cart',kind:'hedge',management:'overgrown',brush:-1,
    points:[[-18632,3218],[-18533,3130],[-18509,3116],[-18477,3113],[-18342,3119]],gaps:[[92,3.8]]},
  {id:'cart-east',kind:'hedge',management:'laid',brush:1,
    points:[[-18614,3222],[-18528,3139],[-18504,3125],[-18474,3123],[-18342,3129]],gaps:[[187,4.2]]},
  // The pecked way into 404 stops at the cross-bank. Farther east
  // another hugs the inside of 402 right down to the drain.
  {id:'croft',kind:'hedge',management:'trimmed',brush:-1,
    points:[[-18790,3226],[-18783,3393]],gaps:[[81,4.1]]},
  {id:'aston',kind:'hedge',management:'trimmed',brush:1,
    points:[[-18383,3317],[-18313,3342],[-18208,3391]],gaps:[[57.8,4.1]]},
  {id:'drain-side',kind:'hedge',management:'overgrown',brush:-1,
    points:[[-18322,3339],[-18362,3462],[-18396,3568]],gaps:[[105,3.8]]},
  {id:'grip',kind:'ditch',points:[[-18541,3538],[-18500,3536],[-18452,3548],
    [-18396,3568],[-18372,3590],[-18269,3645]],gaps:[]},
  {id:'opposite',kind:'hedge',management:'laid',brush:1,
    points:[[-18838,3229],[-18790,3226],[-18725,3227],[-18662,3229],[-18612,3236],[-18578,3243]],
    gaps:[[61,4.1],[207,4.2]]}
]
export const entries=[
  [[-20170,3526],[-20172,3520],[-20175,3515],[-20182,3511]],
  [[-20058,3601],[-20059,3597],[-20062,3585]],
  [[-19932,3450],[-19920,3452],[-19911,3459],[-19906,3473]],
  [[-19002,3248],[-19004,3242],[-19008,3235],[-19008,3226]],
  [[-18759,3221],[-18757,3213.5],[-18756,3205]],
  [[-18575,3241],[-18572,3233],[-18566,3224]],
  [[-18558,3159],[-18563,3157],[-18570,3152]],
  [[-18777,3220],[-18777,3226],[-18774,3238]],
  [[-18632,3226],[-18631.4,3233.3],[-18626,3244]]
]
export const fieldWalk=[[-18527,3255],[-18529,3265],[-18548,3349],[-18559,3394],[-18571,3467]]
export const insideWalk=[[-18326,3327],[-18328.6,3336.4],[-18367,3461],[-18401,3564]]
export const bamptonMasks=[
  ...[hamOrchard,calaisNorth,calaisSouth,allotments].map(points=>({points})),
  // Reserve the stonework as well as the fruit ground inside it.
  ...[hamOrchard,calaisNorth,calaisSouth].map(line=>({points:[...line,line[0]],width:6})),
  ...[...bamptonBanks,highmoor,backWater,brookWalk,orchardWalk,hamDrive,bridleRoad,ladyWell,
    beamWalk,farmTrack,millRace,orchardPool,fieldWalk,insideWalk,
    ...bamptonBoundaries.map(b=>b.points)].map(points=>({points,width:12})),
  ...[brookYard,...entries,...allotmentPaths].map(points=>({points,width:7}))
]
