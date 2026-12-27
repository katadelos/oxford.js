import {workedField} from '../../landscape/v2/cultivation.js'
import {farmTrack} from '../../landscape/v2/wear.js'
import {begbrokeRoads} from '../../survey/begbroke.js'
import {yarntonRoads} from '../../survey/yarnton.js'
import {wortonRoads} from '../../survey/worton.js'
import {parcel,path,gravel,lawn,clay} from '../../landscape/cover.js'
import {run,pitch,oak,slate,sides,door,opening} from '../../architecture/range.js'
import {barn,boundary,house,range,rubble,brick,tile,stoneSlate} from './wolvercotHouses.js'
import {estatePlanting} from './blenheimWoods.js'
import {cart} from './yarntonSands.js'

// c.1910. Oxford Archaeology, Begbroke desk-based assessment (2023),
// §§8.6.17–18 and 8.7.1: Parker’s Farm on the 1844 tithe, the longer
// barn east of Kidlington Lane and paired dwellings south of Sandy Lane
// on the 1900 OS. Footprints follow the NLS 25-inch mosaic. The railway
// interrupts the eastern continuation of the footpath at Parker’s Farm.
function parkersFarm(trees){
  // Woodstock inset SP 483 135. The two ranges splay around the upper
  // yard. The southern block sits separately in a triangular garden.
  // Interpret the longer range as a threshing barn and the lower as
  // stabling. Lost openings, roof pitches and wall finishes inferred.
  parcel([[-2659,-7086],[-2641,-7100],[-2622,-7095],[-2620,-7073],[-2653,-7074]],clay)
  parcel([[-2652,-7073],[-2620,-7072],[-2620,-7062],[-2647,-7035],[-2655,-7043]],lawn)
  const threshing=barn(-2659,-7086,-2641,-7099.5,8.06,4.22,stoneSlate)
  for(const k of sides){
    threshing.box(k*6.82,2.87,.04,.15,1.14,.09,'#39332b')
    threshing.box(k*1.54,1.68,.12,.19,3.51,.27,oak)
  }
  const stable=range(-2640.2,-7099,-2622.1,-7095.3,5.48,3.08,1.98,rubble,tile)
  for(const x of [-6,0,6]){
    door(stable,x-.91,1.36,2.16,oak)
    opening(stable,x+1.05,1.69,1.09,.86,2)
  }
  house(-2646,-7052,-2638,-7059,8.01,1,5.02,rubble,stoneSlate)
  boundary([[-2659,-7086],[-2655,-7079]],1.21)
  boundary([[-2622,-7095],[-2620,-7073],[-2638,-7073]],1.12)
  boundary([[-2642,-7073],[-2651,-7073]],1.12)
  path([[-2640,-7075],[-2640,-7069],[-2644,-7061],[-2642,-7055]],1.74)
  path([[-2661,-7044],[-2654,-7048],[-2644,-7057]],1.46)
  trees.hedge([[-2646,-7036],[-2620,-7062],[-2620,-7073]],1.16,.68,'trimmed')
  for(const [a,b,h] of [[-2652,-7059,7],[-2649,-7043,6],[-2630,-7068,5],
    [-2625,-7064,6],[-2616,-7089,11],[-2674,-7087,13],[-2699,-7019,10]])
    trees.stand(a,b,h,false,4,true,h<8?'orchard':'ash')
}

// NLS OS 25-inch mosaic, Kidlington inset SP 488 127. The track leaves
// the east side of the Kidlington road and hooks round into the yard.
// The plan distinguishes two courts and a narrow divided range. Read
// the western return as a store, the eastern bays as cart shelters.
// Elevations, uses, planting and the age of these ranges are uncertain.
function roadFarm(trees){
  parcel([[-2154,-6217],[-2111,-6198],[-2118,-6185],[-2160,-6205]],clay)
  parcel([[-2150,-6223],[-2145,-6235],[-2102,-6216],[-2109,-6204]],lawn)
  barn(-2154,-6205,-2149.8,-6214.5,6.2,3.35,stoneSlate)
  barn(-2240,-6257,-2236,-6255,7.4,2.35,tile)
  barn(-2152.8,-6216.2,-2137.8,-6209.5,6.43,3.92)
  barn(-2137.6,-6209.4,-2129.6,-6205.8,6.05,2.8,slate)

  // Keep the three openings clear right back to the rear wall.
  const f=run(-2129.3,-6205.7,-2111.4,-6197.7)
  const w=f.w,d=4.83,h=2.84
  f.footprint(0,-d/2,w,d)
  pitch(f,0,h,-d/2,w,d,1.56,tile,rubble)
  f.box(0,h/2-.41,-d+.15,w,h+.82,.3,rubble)
  f.obstacle(0,-d+.15,w,.3)
  f.box(0,h-.12,-.15,w,.24,.27,oak)
  for(let i=0;i<=3;i++){
    const x=(i/3-.5)*(w-.36)
    f.box(x,.12,-.15,.37,.56,.37,rubble)
    f.box(x,1.57,-.15,.21,2.45,.21,oak)
    f.obstacle(x,-.15,.37,.37)
    f.box(x,h-.13,-d/2,.18,.23,d,oak)
    for(const k of sides)if(i+k>=0&&i+k<=3)
      f.beam(x,2.04,-.15,x+k*.81,h-.16,-.15,.132,oak)
  }
  cart(-2125,-6199,-2121,-6197)
  boundary([[-2154,-6205],[-2150.5,-6203.5]],.87)
  boundary([[-2142,-6199.6],[-2117.7,-6188.6],[-2113,-6199.3]],.87)
  boundary([[-2134,-6207],[-2138,-6198]],1.05)
  boundary([[-2125,-6203],[-2122,-6210]],.78)
  trees.hedge([[-2150,-6223],[-2145,-6235],[-2102,-6216],[-2110,-6198]],1.12,.68,'trimmed')
  trees.hedge([[-2235,-6265],[-2152,-6228]],1.12,.68,'laid')
  for(const [a,b,h] of [[-2141,-6230,9],[-2134,-6227,6],[-2121,-6222,7],
    [-2110,-6215,9],[-2112,-6187,11],[-2164,-6212,8],[-2191,-6245,10]])
    trees.stand(a,b,h)
}

// SP 480 132, immediately east of the Begbroke Hill turn. Two
// adjoining footprints in a divided close on the south of Sandy Lane.
// The brick, slate, two households and kitchen beds are interpretations.
function sandyLane(trees){
  parcel([[-2972,-6690],[-2939,-6696],[-2931,-6662],[-2962,-6655]],lawn)
  house(-2945,-6692,-2960,-6689,7.13,2,5.01,brick,slate)
  path([[-2955,-6704],[-2954,-6696],[-2956,-6690]],1.27,gravel)
  path([[-2954,-6696],[-2949,-6691]],1.22,gravel)
  boundary([[-2951,-6683],[-2946,-6659]],.87)
  trees.hedge([[-2972,-6689],[-2962,-6655],[-2931,-6662],[-2939,-6696]],1.24,.68,'trimmed')
  for(const x of [-2958,-2943])for(let i=0;i<4;i++){
    const z=-6676+i*3.1
    path([[x+i*.63,z],[x+i*.63+6,z-1.2]],1.76,{colour:i%2?'#725e40':'#738142',height:.17})
  }
  for(const [a,b,h] of [[-2964,-6674,7],[-2957,-6661,5],[-2938,-6665,6],[-2940,-6681,8]])
    trees.stand(a,b,h,false,4,true,'orchard')
}

// Yarnton inset SP 479 125. A narrow yard off the turnpike opposite
// field 189, ending in five small divisions. Treat these as low timber
// stalls. Use, date and materials uncertain. No shopfront or tenancy
// inferred from the later mosaic.
function fieldYard(trees){
  parcel([[-3058,-6087],[-2987,-6112],[-2987,-6105],[-3030,-6083],[-3050,-6074]],clay)
  path([[-3055,-6053],[-3045,-6075],[-3027,-6089],[-2991,-6104]],2.68,gravel)
  barn(-3044,-6089,-3036,-6092,3.81,2.36,tile)
  barn(-3035.6,-6092.1,-3019,-6097.6,3.19,2.68,slate)
  barn(-3017.8,-6098,-3006.6,-6101.7,3.21,2.42,tile)
  const f=run(-3004,-6102.5,-2988,-6107.8)
  f.footprint(0,-1.42,f.w,2.84)
  const w=f.w
  pitch(f,0,2.28,-1.42,w,2.84,.94,slate,oak)
  f.box(0,.81,-2.77,w,2.92,.14,oak)
  f.obstacle(0,-2.77,w,.14)
  for(let i=0;i<=5;i++){
    const x=w*(i/5-.5)
    f.box(x,.81,-1.4,.13,2.92,2.8,oak)
    f.obstacle(x,-1.4,.13,2.8)
    if(i<5){
      f.box(x+w/10,2.15,-.12,w/5,.26,.21,oak)
      f.beam(x,1.54,-.12,x+.68,2.1,-.12,.12,oak)
    }
  }
  boundary([[-3058,-6088],[-3052,-6079],[-3042,-6083],[-3044,-6089]],.82)
  trees.hedge([[-3027,-6084],[-2995,-6100]],.88,.68,'trimmed')
  trees.hedge([[-2995,-6100],[-2950,-6092],[-2901,-6083]],1.11,.68,'laid')
  barn(-2949,-6120,-2936,-6123,4.04,2.66,tile)
  barn(-2903,-6134,-2898,-6135.4,3.84,2.14,slate)
  barn(-2784,-6212,-2780,-6216,4.32,2.56)
  for(const [a,b,h] of [[-3052,-6094,9],[-3035,-6073,6],[-2974,-6091,9],
    [-2944,-6096,7],[-2905,-6127,10],[-2787,-6221,7]])trees.stand(a,b,h)
}

// Woodstock inset SP 47 13 and OA §8.6.17: intermittent cover
// tight to the south bank of Rowel Brook. Keep the open field south
// of the footpath and the gap by the orchard. Willow inferred.
function brookSide(trees){
  // The pecked F.P. along the foot of 34 runs to the opening between
  // 36 and 37. Follow the turn south, through the gap beside 38a
  // to the cart road. Width, grazing, cutting and species inferred.
  const fp=[[-3561,-7229],[-3441,-7245],[-3321,-7267],[-3244,-7287],[-3125,-7302],
    [-3060,-7321],[-3053,-7320],[-3053,-7311],[-3027,-7223],[-3021,-7178],
    [-3029,-7103],[-3029,-7066],[-3020,-7002],[-3010,-6944.74]]
  trees.reserve(fp,1.22)
  farmTrack(fp,1.22)
  workedField({use:'pasture',points:[[-3580,-7294],[-3541,-7310],[-3516,-7303],
    [-3495,-7320],[-3444,-7321],[-3394,-7337],[-3338,-7343],[-3326,-7259],[-3561,-7225]]})
  workedField({use:'hay',points:[[-3338,-7343],[-3282,-7359],[-3226,-7370],
    [-3181,-7358],[-3132,-7359],[-3086,-7370],[-3058,-7345],[-3050,-7324],
    [-3124,-7298],[-3243,-7283],[-3317,-7264]],edge:8})
  workedField({use:'arable',points:[[-3326,-7259],[-3243,-7283],[-3124,-7298],
    [-3057,-7317],[-3047,-7309],[-3022,-7228],[-2980,-7142],[-2966,-7073],
    [-3055,-7083],[-3149,-7069],[-3144,-7043],[-3160,-7040],[-3152,-7001],
    [-3166,-6946],[-3239,-6940],[-3260,-7027]],edge:15})
  for(const [a,b,h] of [
    [-3580,-7294,8],[-3571,-7295,6],[-3554,-7304,9],[-3541,-7310,7],
    [-3525,-7306,8],[-3516,-7303,6],[-3495,-7320,10],[-3483,-7323,6],
    [-3455,-7329,8],[-3434,-7328,6],[-3420,-7328,7],[-3381,-7342,9],
    [-3369,-7342,6],[-3350,-7345,9],[-3312,-7352,8],[-3304,-7357,6],
    [-3261,-7364,8],[-3246,-7366,7],[-3193,-7364,8],[-3179,-7361,7],
    [-3156,-7363,9],[-3137,-7364,6],[-3115,-7367,8],[-3086,-7370,6]
  ])trees.stand(a,b,h,false,4,true,'willow')
  for(const [a,b,h] of [[-3561,-7296,12],[-3538,-7301,11],[-3489,-7313,12],
    [-3444,-7321,9],[-3359,-7336,11],[-3168,-7353,12],[-3132,-7359,9]])
    trees.stand(a,b,h,false,4,true,'alder')

  // Long headland east of Begbroke Hill orchard, broken for the cart road.
  trees.hedge([[-2980,-7142],[-2970,-7098],[-2962,-7063],[-2951,-7011],[-2940,-6959]],1.08,.68,'laid')
  trees.stand(-2954,-7026,11)
  trees.stand(-2944,-6977,8)
}

export function begbrokeCloses(g){
  const trees=estatePlanting(g,[begbrokeRoads,yarntonRoads,wortonRoads])
  brookSide(trees)
  fieldYard(trees)
  parkersFarm(trees)
  roadFarm(trees)
  sandyLane(trees)

  // Plots 111 and 112. Only the trees at the turn of the ditch
  // between the two existing lines in yarntonApproach.
  trees.stand(-3099,-5877,11,false,4,true,'ash')
  trees.stand(-3096,-5869,9,false,4,true,'alder')
  trees.stand(-3101,-5855,8,false,4,true,'alder')

  // Begbroke inset SP 472 132, plot 203 below the elbow of Dolton
  // Lane. The narrow split range suggests a pair of low cottages.
  // Keep the east gable clear of the diagonal boundary to Woodstock Road.
  house(-3730,-6706,-3741,-6700.5,4.08,2,4.04,rubble,tile)
  path([[-3738,-6710],[-3736,-6706],[-3735,-6703]],1.41)
  boundary([[-3757,-6693],[-3750,-6681],[-3772,-6673]],.85)
  trees.stand(-3746,-6693,7)
  trees.stand(-3735,-6688,9)
  trees.finish()
}
