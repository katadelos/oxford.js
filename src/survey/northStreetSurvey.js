import {profiledStreet} from './streetProfile.js'
import {banburyExtension,easternRoads,centreRoads,southRoads,westRoads} from './summertown.js'

// North Ward, c.1905. OS 25-inch, relative to E451000 N206500.
// Front endpoints are wall lines (excluding bays). Keep breaks in the
// terrace for side lanes and the changes of bearing at the two doglegs.
// Compare WMRA Kingston Road, 1876 survey, published 1887, and Oxfordshire
// History Centre postcard of 1905 looking north from Walton Well Road.
export const kingstonRoads=[
  [[[-450,-948],[-452,-994],[-453,-1034],[-453,-1098],[-451,-1168]],8.5,true],
  // The first 59 m of Southmoor Road belong to the Walton Well sheet.
  [[[-531.5,-867.5],[-534,-884],[-537,-910],[-538,-947],[-536,-992],[-532,-1052],[-526,-1099],[-520,-1138],[-511,-1178]],6.7,true],
  [[[-536,-992],[-489,-993.4],[-451,-994]],5.9,true],
  [[[-529.5,-804.5],[-527,-818],[-509,-825],[-465,-845],[-431,-855]],6.2,true],
  [[[-436,-865],[-399,-884],[-359,-912],[-326,-936],[-293,-965],[-250,-987],[-207,-1007],[-157,-1028],[-139,-1031]],7.1,false],
  // North Ward 25-inch. Leckford Place opens west of the P.H. and
  // the lane to St John's leaves a few yards further east. The narrow
  // neck has no dotted kerbs. Divide the width between the walls.
  profiledStreet([[-326,-936,6.4,1.7,1.8],[-314.1,-910.2,6.15,1.69,1.64],
    [-304.53,-889.75,6.03,1.55,1.53],[-293.41,-854.67,5.96,1.47,1.63]],true),
  profiledStreet([[-415.91,-806.8,5.7,1.54,1.6],[-384,-818.91,5.52,1.66,1.57],
    [-329,-839.1,5.42,1.47,1.31],[-293.41,-854.67,5.51,1.45,1.34],
    [-286.3,-858.82,4.41,1.04,1.03],[-281.5,-860.84,3.64,.94,.91],
    [-256,-867,3.83,1.12,1.21],[-193,-888,5.7,1.51,1.53],
    [-135,-911,5.7,1.92,1.92],[-95,-927,5.7,1.92,1.92]],true),
  // The North Ward sheet shows a dogleg by the cross court. South of
  // it the track fits the 2.99 m opening between the St John's gables,
  // at john(9.235,v) in observatoryStreet. Seat the round end one
  // radius back so the public flags and setts cross its mouth.
  profiledStreet([[-286.3,-858.82,2.1,0,0],[-282.5,-846.4,1.79,0,0],
    [-277.6,-836.9,1.79,0,0],[-273.325,-824.78,2.09,0,0],
    [-272.68,-821.465,2.78,0,0],[-268.02,-797.49,2.78,0,0]],false)
]

// OS 25-inch, North Ward, in survey metres. The 1876 town plan stops
// short of most of the estate. Use the Edwardian layout, before the
// memorial and the larger institutional replacements along Woodstock.
export const northWardRoads=[
  [[[-453,-1034],[-414,-1037],[-380,-1040],[-353,-1047],[-322,-1059]],6.1,false],
  // OS northward inset, paired kerbs on Warnborough and beside St Margaret’s.
  [[[-289.5,-967],[-304,-1011.8],[-318.4,-1057.5],[-336,-1117],[-348,-1186]],9.2,false],
  [[[-451,-1168],[-430,-1166],[-412,-1166],[-393,-1168],[-375,-1173],[-348,-1186],[-309,-1201],[-272,-1211],[-222,-1223],[-195,-1235]],7.4,false],
  [[[-451,-1168],[-452,-1201],[-452,-1267],[-454.7,-1295.9],[-458,-1327.7],[-462.3,-1359],[-467.6,-1394],[-472,-1394]],6.5,false],
  [[[-453,-1283],[-435,-1287],[-392,-1299],[-337,-1314],[-276,-1331],[-219,-1346]],8.4,false],
  [[[-467,-1394],[-447,-1397],[-423,-1403],[-398,-1413],[-357,-1435],[-337,-1446],[-310,-1455],[-270,-1464],[-233,-1472]],8.2,false],
  [[[-357,-1435],[-372,-1471],[-383,-1517],[-391,-1562],[-397,-1630],[-406,-1690],[-409,-1722]],6.6,false],
  [[[-472,-1394],[-480,-1407],[-482,-1427],[-484,-1481],[-488,-1569],[-493,-1640],[-497,-1714]],6.3,false],
  [[[-497,-1714],[-459,-1718],[-409,-1722],[-381,-1727],[-333,-1741],[-298,-1751]],6.3,false],
  [[[-480,-1407],[-486,-1408],[-505,-1406],[-524,-1403],[-540,-1399],[-580,-1391],[-618,-1380],
    [-647,-1368],[-682.71,-1354.73],[-759.8,-1339.9],[-836.89,-1325.07]],4.3,false]
]

// Park Town, c.1910. Registered to OS 25-inch, checked against the 1876
// 1:500 extract in 16 Park Town Heritage Impact Assessment pp.7–10.
// The Bellmouth, Crescent and Terrace gardens have three different plans.
// The western fork south of the green is already traced in manorRoads.
export const parkTownAxis=-.393
export function parkTownOval(t,w=36.4,d=17.74){
  const a=w*Math.cos(t),b=d*Math.sin(t)
  return [248.86+a*Math.cos(parkTownAxis)-b*Math.sin(parkTownAxis),-1299.78+a*Math.sin(parkTownAxis)+b*Math.cos(parkTownAxis)]
}
const circuit=Array.from({length:49},(_,i)=>parkTownOval(i*Math.PI/24,41.1,22.61))
export const parkTownRoads=[
  [[[74,-1267],[85,-1263],[98,-1254],[110,-1249],[121.5,-1246.5]],6.76,false],
  [[[214.5,-1284],circuit[24]],7,false],
  [circuit,5.93,false],
  [[circuit[0],[312,-1326],[345,-1340.5]],7,false],
  [[[345,-1340.5],[334,-1366],[332,-1375.5],[334.5,-1378.5],[338.2,-1378.6],
    [346,-1374],[354,-1367.7],[360.2,-1360.5],[365,-1350.4],[368,-1339],
    [368.7,-1327],[367.2,-1315],[365,-1309.5],[361.4,-1308.3],[358,-1311.7],[345,-1340.5]],5.26,false],
  [[[345,-1340.5],[365,-1350.4],[384,-1357.72],[394,-1361.6]],1.96,false],
  // Rear service lanes to the Crescent.
  [[[208,-1282],[223,-1246],[232,-1236],[238,-1236],[302,-1263],[307,-1267],[291,-1302],[285,-1315]],3.11,false],
  [[[212,-1297],[203,-1303],[191,-1332],[193,-1336],[276,-1370],[287,-1347],[298,-1319]],3.04,false],
  [[[56,-1352],[77,-1356],[94,-1361],[116,-1368],[155,-1386],[194,-1410],[224,-1424],
    [270,-1442],[308,-1456],[348,-1469],[396,-1487],[426,-1499],[443,-1517],[455,-1540]],7.72,false],
  [[[194,-1410],[184,-1454],[178,-1490],[175,-1518],[175,-1540]],7.03,false],
  [[[348,-1469],[335,-1504],[320,-1540]],7.25,false],
  [[[348,-1469],[369,-1420],[394,-1361.6],[418,-1309],[443,-1269],[456,-1237]],3.26,false]
]

// NLS OS 25-inch northward inset (SP 509 079–511 082). Trace the
// dashed kerbs between villa boundaries, interpolating across gateways.
// The top of Northmoor Road is still narrow beyond the vicarage.
export const canterbury=profiledStreet([
  [-163.9,-1103,9.1,2.8,2.8],[-129,-1119.8,9.6,2.8,2.8],[-109,-1128.6,9.6,2.8,2.8],
  [-89,-1137.7,9.5,2.8,2.8],[-69,-1146.8,9.5,2.8,2.8],[-58,-1151.5,9.2,2.7,2.7],
  [-29,-1157.6,8.8,2.5,2.5],[11,-1166.9,8.9,2.6,2.7],[31,-1173.9,9,2.6,2.6],
  [51,-1182,9.1,2.6,2.7],[91,-1196,9.3,2.6,2.7]
],false)
export const stMargaret=profiledStreet([
  [-219,-1346,8.9,2.6,2.6],[-177,-1356.3,8.8,2.6,2.6],[-137,-1368.1,9.1,2.6,2.6],
  [-97,-1379.9,9.2,2.6,2.6],[-57,-1391.6,9.1,2.5,2.6],[-17,-1403.4,9,2.5,2.6],
  [23,-1414.6,9.2,2.6,2.6],[43,-1421,9.3,2.7,2.7]
],false)
export const rawlinson=profiledStreet([
  [-235.6,-1505,8,2.6,2.6],[-211,-1510.2,8,2.6,2.6],[-171,-1519.5,8.1,2.6,2.6],
  [-131,-1532.1,7.8,2.5,2.5],[-91,-1545.6,7.8,2.5,2.5],[-51,-1557.3,7.8,2.5,2.5],
  [-31,-1560.8,8,2.6,2.6],[-11,-1563.8,8.1,2.6,2.6],[29,-1569,8.1,2.6,2.6]
],false)
export const linton=profiledStreet([
  [20,-1621,9.6,2,2.3],[42,-1628.3,9.4,2.1,2.3],[82,-1643.3,9.3,2,2.2],
  [122,-1658.3,9.3,2,2.2],[162.6,-1673.6,9.5,2.1,2.3],[202,-1690.6,9.4,2.1,2.3]
],false)
export const northmoor=profiledStreet([
  [175,-1540,9.5,2,2],[177,-1570,9.6,2,2],[177.3,-1590,9.6,2,2],
  [176.6,-1610,9.7,2,2],[174.3,-1630,9.6,2,2],[170.3,-1650,9.5,2,2],
  [162.6,-1673.6,8,2,2],[157,-1685,5.7,1.6,1.6],[154,-1700,4,1.6,1.6],
  [149,-1720,3.8,1.6,1.6]
],false)
export const northOxfordRoads=[...kingstonRoads,...northWardRoads,...parkTownRoads,
  canterbury,stMargaret,rawlinson,linton,northmoor,banburyExtension,...southRoads,...easternRoads,...centreRoads,...westRoads]

// NLS 25-inch Oxfordshire, Kidlington insets SP 499 129 to SP 504 132.
// Plot 18 reads Gosfordhill Farm. Double dotted track from Banbury
// Road forks west of the well. The eastern arm passes the End mark
// and turns beside the little yard into Water Eaton Lane.
export const gosfordLaneRoads=[
  [[[-1306,-6397],[-1255,-6412],[-1184,-6436],[-1131,-6453],[-1116,-6472],
    [-1113,-6486],[-1099,-6489]],3.15,false],
  [[[-1052,-6491],[-1033,-6494],[-1012,-6489],[-922,-6509],[-796,-6529],
    [-695,-6542],[-653,-6547],[-627,-6548],[-630,-6577],[-627,-6585],[-611,-6590]],2.57,false]
]

// Sunnymead, 1911. NLS OS 25-inch Summertown and Kidlington insets,
// SP 511 098: Cherwell Tavern and three Boat Houses on the backwater.
// Pubwiki Oxford 1911 census summary, St Giles district 20, Watereaton
// Road: Ernest C Robinson. The two occupied plots are already built in
// summertownEast.sunnymead. The short paths within them are inferred.
export const cherwellBoatsRoads=[
  [[[136,-3338],[149,-3339],[166,-3342],[175,-3364],[179,-3377]],1.32,false],
  [[[136,-3240],[146,-3239],[159,-3235],[162,-3227]],1.38,false],
  [[[137,-3165],[145,-3160],[163,-3163],[175,-3161]],1.17,false]
]

// NLS OS 25-inch, Kidlington inset SP 510 105, plots 8–11.
// Keep the sheet's spelling of Cutslow Farm (later Cutteslowe).
// The long approach follows the dogleg around plot 9. The second
// drive continues as a footpath past the orchard in Water Eaton (Det.).
export const coteDrive=[[-666,-4002],[-624,-4015],[-565,-4028],[-464,-4036],[-398,-4047],
  [-371,-4039],[-277,-4055],[-200,-4081],[-151,-4099],[-141,-4093],
  [-129,-4061],[-107,-3974],[-102,-3967],[44,-4001],[78,-4010],[74,-4033],[69,-4047]]
const nursery=[[-500,-3376],[-460,-3386],[-269,-3441],[-229,-3449],
  [-215,-3456],[-205,-3470],[-201,-3484],[-202,-3494]]
const footway=[[-201,-3484],[-132,-3560],[3,-3602],[115,-3630],[223,-3662],[298,-3684],[330,-3696]]
export const coteFarmRoads=[[coteDrive,3.6,false],[nursery,3.2,false],[footway,1.5,false]]

// NLS OS 25-inch, Kidlington plate SP 503 111–513 117. The paired
// lines of the cart drive die away at the west yard. The diagonal FP
// from the turnpike passes south of the long barn and across parcel 14.
export const cuttesloweRoads=[
  [[[-664,-4598],[-622,-4605],[-565,-4617],[-500,-4629],[-435,-4647],
    [-379,-4676],[-333,-4700],[-319,-4705]],3.4,false],
  [[[-655,-4369],[-555,-4387],[-481,-4405],[-429,-4426],[-341,-4512],
    [-249,-4598],[-197,-4637],[-71,-4722],[54,-4878],[164,-5020],
    [330,-5160]],1.35,false]
]

// NLS 25-inch, Kidlington inset SP 514 113 to 518 106. Two dotted
// lines follow the bend beside the river, turn out past the cottages
// and cross the headland north of the stackyard. Width inferred.
const track=[[450,-4859],[458,-4848],[479,-4827],[493,-4812],[490,-4769],
  [487,-4723],[491,-4680],[499,-4650],[513,-4631],[592,-4547],[669,-4468],
  [681,-4455],[693,-4434],[707,-4394],[723,-4348],[748,-4293],[765,-4242],
  [787,-4194],[796,-4177],[804,-4161],[811,-4151]]
export const southfieldFarmRoads=[
  [track,3.1,false],
  [[[513,-4631],[505,-4627],[508,-4614],[513,-4596],[514,-4591]],1.65,false]
]

export const oxfordRoadCopseRoads=[
  [[[-1882,-4778],[-1827,-4784],[-1720,-4798],[-1637,-4817],[-1609,-4827],
    [-1537,-4870],[-1494,-4896],[-1479,-4905]],3.2,false],
  [[[-1575,-4206],[-1550,-4220],[-1508,-4245],[-1467,-4274],[-1440,-4301],
    [-1421,-4333],[-1380,-4436],[-1362,-4455],[-1332,-4463],[-1320,-4497]],3.5,false]
]
