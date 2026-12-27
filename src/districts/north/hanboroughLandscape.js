import {farmlandV2} from '../../landscape/v2/parcels.js'
import {parcel} from '../../landscape/cover.js'
import {millwoodRides,millwoodWoods,millwoodCrops,millwoodEdges,prospectEdges,broadMarshPaths} from '../../survey/hanboroughLandscape.js'

// OS SP4114, 1909. The road opens into three much narrower ways.
// A bare wheel line half way down the slope would be misleading:
// beyond 257 the only crossing is the pecked footway over 182a.
export function millwoodLand(g,p){
  const paths=[...millwoodRides,
    {width:3.18,points:[[-9938,-8042],[-9938,-8032],[-9940,-8025],[-9947,-8016]]},
    {width:1.83,points:[[-9824,-7985],[-9827,-7977],[-9831,-7970]]}
  ]
  for(const {points,width} of paths)p.reserve(points,width)
  farmlandV2(g,{paths,parcels:millwoodCrops,cropAngle:-1.05,boundaries:[
    {id:'257-lane',kind:'hedge',points:[[-9958,-8032],[-9856,-8033]],gaps:[[20,5]],management:'laid',brush:1},
    {id:'256-orchard',kind:'fence',points:[[-9871,-7988],[-9812,-7973]],gaps:[[45.4,3.4]]}
  ]})
  for(const points of millwoodEdges)p.hedge(points,1.16,1.12,'trimmed')
  // Stock along the close, low rubble at the farm. Material and
  // openings are inferred; stop short of the lane to the rickyard.
  p.hedge([[-9565,-7885],[-9508,-7883]],1.02,.63,'wall')
  p.hedge([[-9502,-7883],[-9461,-7882]],1.02,.63,'wall')
  p.hedge([[-9802,-8000],[-9716,-7988],[-9698,-7994]],1.12,.18,'fence')
  for(const [a,b,h] of [[-9854,-8015,5],[-9840,-8014,5.7],[-9825,-8011,4.6],
    [-9810,-8009,5.4],[-9860,-8004,4.9],[-9844,-8001,4.3],[-9831,-7997,5.1],
    [-9815,-7994,4.7],[-9858,-7993,4.8],[-9846,-7989,5.5],[-9835,-7985,4.3]])
    p.stand(a,b,h,false,4,true,'orchard')

  // Down the cross-ride look from under the high clean pine crowns
  // into a low hazel fringe. Leave the turning space at the fork bare.
  // Heights, species within the OS classes and stems are interpretations.
  for(const stem of [
    [-10162,-8084,19.2,'pine',6.4],[-10150,-8067.6,17.4,'pine',5.3],
    [-10151,-8080,4.7,'holly',3],[-10146,-8081.4,21.8,'pine',6],
    [-10142,-8073.3,14.9,'birch',4.9],[-10137,-8086,18.7,'pine',5.8],
    [-10133,-8078.6,20.4,'pine',6.3],[-10125,-8092.5,19.1,'pine',5.7],
    [-10122,-8083,4.2,'hazel',3.5],[-10116,-8094.7,15.7,'birch',5],
    [-10112,-8085.5,18.4,'pine',6.2],[-10109,-8098,3.8,'holly',3.1]
  ])p.close(...stem)
  // Stools either side of the lighter south edge. Keep the space
  // beneath the two inside pines clear, particularly in winter.
  for(const [a,b,h] of [[-10150,-8059,3.8],[-10148,-8061,2.9],[-10147,-8057,2.5],
    [-10137,-8071.5,3.1],[-10135,-8070,2.2],[-10133,-8071,2.8],
    [-10119,-8081,3.9],[-10118,-8083,2.4]])p.stand(a,b,h,false,1.8,true,'hazel')
  for(const {pines,points} of millwoodWoods)p.wood(points,11.7,12,22,pines)
}

export function prospectPlaceFields(g,p){
  for(const points of prospectEdges)p.hedge(points,1.24,1.14,'laid')
  farmlandV2(g,{cropAngle:-.45,paths:[],boundaries:[],parcels:[
    {id:'168',use:'pasture',points:[[-10186,-7432],[-10140,-7441],[-10104,-7360],[-10159,-7339]]},
    {id:'150',use:'hay',points:[[-10159,-7339],[-10104,-7360],[-10070,-7299],[-10131,-7267]]},
    {id:'167',use:'arable',points:[[-10140,-7441],[-9910,-7545],[-9948,-7429],[-9967,-7372],
      [-9975,-7331],[-9973,-7323],[-9950,-7306],[-9912,-7278],[-9966,-7258],[-9987,-7257],[-10040,-7238]]},
    {id:'662',use:'pasture',points:[[-10108,-7215],[-10091,-7214],[-10040,-7238],[-9987,-7257],
      [-9860,-7106],[-9918,-7061],[-10067,-7043]]}
  ]})
}

// Freeland inset SP4012, 1909, plots 590, 620–621 and 593. The Ride
// and the parallel drive have quite different flanks. Close the grazed
// compartment with rails and let the branches meet over the cross rides.
// Fence material, wood ages and wet pasture at 586 are estimates.
export function broadMarsh(g,p){
  for(const {points,width} of broadMarshPaths)p.reserve(points,width)
  // Keep the splay where Back Drive meets the avenue, east of the gate.
  const grass=[[-10540,-6129],[-10400,-6141],[-10339,-5960],[-10559,-5951]]
  farmlandV2(g,{cropAngle:-.07,paths:broadMarshPaths,parcels:[
    {id:'590',use:'pasture',points:grass},
    {id:'586',use:'marsh',points:[[-10523,-6411],[-10429,-6199],[-10540,-6178]]}
  ],boundaries:[
    {id:'590-gate',kind:'fence',points:[grass[3],grass[2]],gaps:[[54,4.6]]}
  ]})
  p.hedge([grass[0],grass[1],grass[2]],1.14,.18,'fence')
  p.hedge([grass[3],[-10547,-6052],grass[0]],1.14,.18,'fence')
  p.hedge([[-10565,-5910],[-10422,-5915],[-10317,-5921]],1.12,.18,'fence')
  const opening=[[-10220,-6276],[-10212,-6288],[-10199,-6292],[-10186,-6286],
    [-10179,-6274],[-10182,-6255],[-10191,-6247],[-10206,-6249],[-10216,-6259]]
  // Keep the little oval as a break in the woodland symbols.
  parcel(opening,{colour:'#778041',height:.21})
  p.reserve([[-10200,-6276],[-10199,-6262]],34)
  p.wood([[-10454,-6312],[-10320,-6321],[-10214,-6331],[-10041,-6369],[-9991,-6325],
    [-10144,-6240],[-10148,-6209],[-10172,-6154],[-10226,-6081],[-10258,-5963],
    [-10308,-5961],[-10365,-6086]],13.6,11,19,.13)
  p.wood([[-10520,-6403],[-10431,-6201],[-10535,-6182]],19,3,7)
}
