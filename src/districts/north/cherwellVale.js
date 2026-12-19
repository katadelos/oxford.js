import {broadleaf,willow} from '../../landscape/trees.js'
import {pasture,parcel} from '../../landscape/cover.js'
import {nearestBank} from '../../water/valley.js'
import {cow} from '../../activity/cattle.js'
import {cherwellBoats,cherwellBoatsViews} from './cherwellBoats.js'
import {coteFarm,coteFarmViews} from './coteFarm.js'
import {cutteslowe,cuttesloweViews} from './cutteslowe.js'
import {oxfordRoadCopse,oxfordRoadCopseViews} from './oxfordRoadCopse.js'
import {southfieldFarm,southfieldFarmViews} from './southfieldFarm.js'
import {middleFarm,middleFarmViews} from './middleFarm.js'
import {waterEaton,waterEatonViews} from './waterEaton.js'
import {sparsey,sparseyViews} from './sparsey.js'
import {sparseyFields} from './sparseyFields.js'
import {northfieldFarm,northfieldFarmViews} from './northfieldFarm.js'
import {gosfordLane,gosfordLaneViews} from './gosfordLane.js'
import {bicknell,bicknellViews} from './bicknell.js'
import {middletons,middletonsViews} from './middletons.js'
import {wolvercotCemetery,wolvercotCemeteryViews} from './wolvercotCemetery.js'

export const cherwellValeViews=[
  ...cherwellBoatsViews,...coteFarmViews,...southfieldFarmViews,...cuttesloweViews,
  ...oxfordRoadCopseViews,...waterEatonViews,...sparseyViews,...middleFarmViews,
  ...northfieldFarmViews,...gosfordLaneViews,
  ...bicknellViews,...wolvercotCemeteryViews,...middletonsViews,
  ['Water Eaton Lodge',-723,-4808,56,3],
  ['Water Eaton from the Cherwell',688,-5534,288,4],
  ['Sparsey Bridge from the meadow',895,-5378,288,1],
  ['Water Eaton water meadows',956,-5294,303,-19,77],
  ['Cutteslowe from above',-118,-4516,323,-35,252]
]

// OS 25-inch SP 50–52 09–13. Short groups beside the bends, clear
// banks through the flood pasture. Pollard heights, species and
// precise planting within groups are interpretations of tree symbols.
function riverside(s){
  // H. W. Taunt, HE BB72/06204–5 (1906), descriptions of cattle
  // crossing Sparsey Bridge. Keep the drove clear and place the herd
  // on the meadow side. Numbers and positions are conjectural.
  for(const [i,[x,z,yaw]] of [
    [878,-5399,.26],[883,-5397,1.1],[891,-5401,2.4],[889,-5409,1.92],
    [900,-5405,2.1],[905,-5412,-.14],[925,-5413,2.7],[934,-5422,2.2]
  ].entries())cow(s,x,z,yaw,1906+i,.37*i)
  for(const [a,b,h] of [
    [-107,-6734,6],[-95,-6708,8],[-88,-6695,5],[111,-6729,7],[129,-6736,8],
    [151,-6744,6],[171,-6753,9],[191,-6769,8],[216,-6782,7],[239,-6800,9],
    [272,-6833,7],[288,-6848,5],[570,-6919,6],[583,-6901,7],[612,-6904,8],
    [635,-6916,6],[687,-6936,7],[716,-6951,9],[758,-6947,6],[797,-6936,8],
    // The sparse line on the Islip bank ends above the boat house.
    [1453,-7048,8],[1470,-7002,8],[1480,-6979,5],[1490,-6946,9],
    [1515,-6867,8],[1521,-6840,7],[1535,-6751,6],[1538,-6668,9],
    [1389,-6136,7],[1362,-6148,8],[1345,-6132,6],[1196,-5870,6],
    [1166,-5853,7],[1252,-5754,5],[1220,-5690,7],[720,-5623,8],[672,-5584,7],
    [724,-5519,6],[781,-5448,7],[831,-5432,5],[896,-5376,8],[915,-5367,6],
    [1007,-5254,9],[1041,-5171,7],[1043,-5160,5],[944,-5014,6],[897,-4967,8],
    [703,-4917,6],[674,-4909,8],[647,-4865,9],[572,-4783,5],[538,-4641,8],
    [719,-4542,7],[816,-4412,5],[835,-4396,8],[862,-4377,7],[881,-4361,6],
    [905,-4327,6],[1056,-4264,7],[1133,-4184,7],[1169,-4116,8],
    [1116,-3855,6],[1114,-3836,8],[1028,-3747,9],[1026,-3702,7],
    [962,-3553,6],[923,-3517,8],[839,-3543,8],[799,-3502,6],[703,-3539,8],
    [631,-3545,6],[555,-3501,9],[524,-3451,6],[487,-3447,7],
    [374,-3419,8],[322,-3395,6],[298,-3378,5],[280,-3238,7],
    [223,-3191,6],[219,-3112,8],[197,-3051,6],[193,-3035,8],
    [249,-2954,8],[304,-2967,9],[328,-2960,7],[412,-2867,5],[489,-2864,7]
  ]){
    const bank=nearestBank(a,b)
    if(!bank||bank.distance>1.3)willow(s,a,b,h)
  }
}

// The long fields here reach the river without a continuous belt of
// trees. Reserve the larger standards for the corners and lane verges.
// The survey distinguishes enclosures, not the crop in a given year.
function closes(s){
  const hay={colour:'#a5a058',height:.39},leys={colour:'#849648',height:.28}
  parcel([[-483,-5226],[-389,-5311],[-284,-5378],[-147,-5394],[-117,-5259],[-352,-5158],[-397,-5248]],leys)
  parcel([[-482,-5862],[-382,-5887],[-338,-5668],[-291,-5400],[-454,-5437]],hay)
  parcel([[-367,-5887],[-304,-5907],[-218,-5635],[-233,-5618],[-258,-5604],[-284,-5436]],pasture)
  parcel([[-279,-5911],[-165,-5943],[-109,-5759],[-214,-5721]],leys)
  parcel([[-153,-5946],[17,-5986],[27,-5910],[35,-5725],[-15,-5712],[-60,-5641]],hay)
  parcel([[-189,-5397],[-122,-5499],[-59,-5590],[-14,-5677],[9,-5585],[22,-5433],[66,-5353],[-105,-5408]],pasture)
  parcel([[8,-5694],[85,-5706],[184,-5729],[163,-5818],[269,-5800],[309,-5481],
    [321,-5391],[115,-5358],[72,-5345],[30,-5442]],leys)
  parcel([[98,-5339],[198,-5363],[325,-5372],[338,-5299],[302,-5246],[173,-5241],[105,-5238]],pasture)
  parcel([[400,-6078],[437,-6218],[553,-6173],[701,-6081],[806,-6005],[722,-5942],[685,-5896],[643,-5675],
    [570,-5762],[377,-5804],[367,-5936]],pasture)
  parcel([[495,-6451],[593,-6600],[781,-6523],[856,-6486],[947,-6368],[845,-6262],[718,-6147],
    [619,-6156],[463,-6249]],hay)
  parcel([[-569,-6392],[-474,-6363],[-395,-6334],[-244,-6470],[-295,-6519],[-425,-6452],[-566,-6414]],pasture)
  for(const [a,b,h] of [
    [-758,-4974,13],[-750,-5001,8],[-737,-5041,11],[-668,-5070,13],[-593,-5215,10],
    [-537,-5438,12],[-504,-5457,15],[-456,-5431,13],[-405,-5435,8],[-280,-5402,12],
    [-171,-5481,14],[-129,-5533,12],[-47,-5677,11],[11,-5695,13],[61,-5366,11],
    [108,-5346,13],[200,-5369,15],[316,-5385,11],[318,-5424,10],[329,-5452,12],
    [361,-5257,14],[466,-5288,11],[472,-5047,10],[318,-5169,12],[291,-5730,13],
    [307,-5759,11],[355,-5728,14],[456,-5678,11],[545,-5619,14],[688,-5381,11],
    [710,-5361,13],[395,-6094,14],[431,-6188,11],[468,-6454,13],[489,-6485,10],
    [582,-6616,14],[631,-6691,10],[362,-5973,13],[210,-6099,14],[85,-6028,10],
    [-582,-5944,12],[-619,-6247,11],[-584,-6280,10],[-436,-6342,12],[-308,-6257,14],
    [-244,-6457,13],[-216,-6515,12],[-201,-6579,10],[-98,-6681,8]
  ])broadleaf(s,a,b,h,true)
}

export const cherwellValeBuilders=[
  cherwellBoats,coteFarm,cutteslowe,bicknell,wolvercotCemetery,middletons,oxfordRoadCopse,
  southfieldFarm,middleFarm,waterEaton,sparsey,sparseyFields,northfieldFarm,gosfordLane,riverside,closes
]
