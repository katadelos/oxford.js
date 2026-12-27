// Ducklington, 1913. OS 25-inch SP3507, XXXI.16 and XXXII.13. The
// OHC sale catalogue index (Ducklington, Welch 1894 and Adkin 1900)
// records arable closes and Windrush meadow. WODC character appraisal
// p.2 puts the ploughland to the west. Field use by season, mowing
// direction, the thorn and the treatment of the wet edges are choices.
export const millCloses={
  cropAngle:-.98,
  parcels:[
    {id:'179',use:'orchard',points:[[-15276,-1138],[-15231,-1107],[-15255,-1079],[-15293,-1109]]},
    {id:'138',use:'hay',angle:-.97,points:[[-15322,-873],[-15267,-915],[-15203,-1015],[-15168,-995],
      [-15127,-934],[-15165,-872],[-15243,-767],[-15316,-663],[-15434,-741],[-15381,-800]]},
    {id:'134',use:'pasture',points:[[-15242,-767],[-15165,-872],[-15125,-933],[-15089,-903],
      [-15063,-889],[-15182,-711]]},
    {id:'133',use:'hay',angle:.55,points:[[-15243,-767],[-15182,-711],[-15075,-646],[-15128,-553],
      [-15227,-607],[-15316,-663]]},
    {id:'136',use:'orchard',points:[[-15105,-925],[-15056,-949],[-15034,-922],[-15048,-895],[-15082,-905]]},
    {id:'56',use:'pasture',points:[[-15051,-941],[-15032,-923],[-15001,-934],[-14926,-924],
      [-14914,-928],[-14922,-974],[-14980,-983],[-15003,-1010]]},
    {id:'57',use:'marsh',points:[[-15025,-885],[-15006,-907],[-14955,-913],[-14933,-892],
      [-14913,-825],[-14940,-811],[-14983,-862]]},
    {id:'53',use:'pasture',points:[[-14888,-957],[-14876,-873],[-14842,-877],[-14764,-912],[-14788,-977]]},
    {id:'51',use:'orchard',points:[[-14834,-861],[-14762,-898],[-14737,-864],[-14722,-841],
      [-14756,-842],[-14793,-820]]},
    {id:'59',use:'arable',points:[[-14888,-744],[-14796,-744],[-14711,-728],[-14769,-554],[-15008,-558]]}
  ],
  boundaries:[
    // Narrow strip 136a turns between 56 and 57. Assume an open grip
    // with a grassy lip inside the hedge. End before the wicket and
    // again before the turn down to the mill footbridge.
    {id:'56/north-grip',kind:'ditch',points:[[-15021,-922],[-14992,-931],[-14966,-931],[-14956,-928]],gaps:[]},
    {id:'56/outfall',kind:'ditch',points:[[-14946,-925.6],[-14931,-922.4],[-14921,-920.5]],gaps:[]}
  ],
  paths:[
    // Keep inside the stock hedge where the fields are damp. The
    // turn at the western end and both farm entrances are inferred.
    {width:1.35,points:[[-15031,-882],[-15014,-906],[-15003,-914],[-14986,-919],
      [-14955,-918],[-14949,-926],[-14918,-919],[-14911,-879],[-14909,-851]]},
    {width:1.75,points:[[-14955,-915],[-14940,-904],[-14932,-882],[-14926,-857],
      [-14923.5,-847],[-14920.3,-833],[-14917,-826]]},
    {width:1.43,points:[[-14874,-847],[-14842,-857],[-14835,-864],[-14831,-864],
      [-14798,-877],[-14768,-891]]},
    // The gate on 51 swings towards the byre. Pass the free end
    // before turning north. Keep the fork clear of the fruit at -14760.
    {width:2.84,points:[[-14823,-813],[-14811,-821],[-14805.24,-825.65],[-14803,-827],
      [-14765,-850],[-14756,-859],[-14750,-871]]},
    {width:2.76,points:[[-15279,-1142],[-15278.4,-1133.2],[-15274,-1131.5],[-15268,-1122],[-15258,-1111]]},
    {width:1.24,points:[[-15088,-959],[-15079,-939],[-15068,-925],[-15054,-911]]}
  ]
}

// Tree symbols on 179 and on the two river orchards. Orchard standards
// and pollards inferred. Retain the open half of the tail and the view
// across the low verge from Standlake Road (POX0191369, undated).
export const witneyRoadFruit=[
  [-15273,-1126,6],[-15259,-1119,6],[-15248,-1108,7],
  [-15282,-1111,6],[-15272,-1104,7],[-15260,-1097,6],[-15254,-1092,5]
]
export const millFruit=[
  [-14829,-866,7],[-14816,-872,6],[-14803,-881,7],[-14790,-888,7],
  [-14769,-896,6],[-14805,-861,6],[-14797,-871,6],[-14780,-878,7],[-14764,-883,6],
  [-14812,-851,7],[-14793,-848,6],[-14781,-863,6],[-14766,-864,6],[-14751,-872,6],
  [-14745,-857,7],[-14726,-853,7],[-14711,-849,6],[-14789,-834,7],[-14774,-842,6],
  [-14760,-852,7]
]
export const rectoryFruit=[
  [-15086,-934,6],[-15068,-929,6],[-15054,-943,6],[-15045,-932,7],
  [-15081,-914,6],[-15071,-909,7],[-15061,-919,5],[-15050,-917,7],[-15057,-904,6]
]

// OS SP3507 road 260. Carry both banks onto ducklingtonOuter at
// -15991/-15997. The metalled strip stays on the surveyed centreline.
// Interpret the broad north verge as a shallow drain and the facing
// breaks as access to the two headlands. The south track has to turn
// to the west immediately to miss the diagonal partition of 141.
export const curbridgeTurn={
  parcels:[],
  boundaries:[
    {id:'260/n',kind:'hedge',management:'laid',height:1.03,width:.79,brush:1,
      points:[[-15743,-1210],[-15801,-1207],[-15877,-1203],[-15949,-1206],[-15991,-1204]]},
    {id:'260/grip',kind:'ditch',width:1.82,height:.12,
      points:[[-15750,-1208],[-15801,-1205],[-15877,-1201.3],[-15949,-1204],[-15989,-1202]]},
    {id:'260/s',kind:'hedge',management:'trimmed',height:1.03,width:.79,brush:-1,
      points:[[-15743,-1199],[-15874,-1193],[-15952,-1196],[-15997,-1191]]}
  ],
  paths:[
    {points:[[-15741,-1208],[-15741,-1213],[-15742,-1218],[-15749,-1225]],width:2.84},
    {points:[[-15741,-1201],[-15741,-1199],[-15742.3,-1196],[-15746,-1191],[-15750,-1186]],width:2.76}
  ]
}
