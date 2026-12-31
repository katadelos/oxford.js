import {churchCorner,collegeCorner} from './radcliffeSquare.js'
import {profiledStreet,frontagePavement} from './streetProfile.js'
import {bridge} from './botanicSurvey.js'
import {garagePoint,northEnd} from './morris.js'

// OS tram centre line. Preserve the changes of bearing either side of
// Eastgate and the long curve past the entrance to Magdalen.
// NLS OS city plate, SP 515 062. The dashed kerbs converge past
// St Mary's and the west return of Oriel. Interpolate across the
// junction lettering and resume the usual widths beyond Magpie Lane.
// Sherwood, Oxford Yesterday (1927), The High in the 1860s: pitched
// pebbles flanking a strip of granite setts. Extent in the tram era
// inferred along this line and the continuation west to Carfax.
const standard=[11.8,2.43,2.43]
// OS east plate, SP 518 062. The dashed kerbs diverge at Queen’s Lane.
// Interpolate the north edge through the P.O. label and the south edge
// past the Schools steps. Share the carriageway and south kerb at
// the junction but take the two northern walks to their own returns.
const queensLane=left=>[827.5,244.1,16.1,left,3.36]
// POX0071218 (September 1901) and POX0251510 (1910). The paving
// continues from the curving kerb to the straight Queen's apron.
// These left widths meet its outer joint 3.58 m from the screen,
// measured on the street mitres. Queen's Lane cuts off the last bay.
export const upperHigh=profiledStreet([
  [543,272.1,...standard],[565,266.4,11.3,2.24,2.35],[590,259.38,10.4,2.12,1.83],
  [608,254.48,10.1,2.45,2.17],[627,249.65,11.2,2.63,2.37],[641.8,246.39,...standard],
  [662.3,242.03,...standard],[682.9,238.41,...standard],[706.1,235.51,...standard],
  [729.6,234.03,...standard],[750,234.26,...standard],[770,235.73,11.8,2.51,2.43],
  [790,238.22,11.8,3.801,2.43],[806.8,241.1,11.8,5.667,2.43],queensLane(5.24)
// Bellamy, 1899, POX0103629. The flags run back to the shops at
// nos. 102–107, including the deeper setback outside George's.
// University Hall's open passage separates the two faces of 88–89.
// Reach both jambs, including the eastern face 1.6 m back (Taunt
// POX0098507 and POX0099081). Keep Queen's own flags opposite.
],'centre-setts',x=>x===790?{left:'profile',right:'frontage'}:
  x>=641.8?{left:'profile'}:x<590?{right:'frontage'}:undefined)
// The High, north side. Run up to both jambs of St Mary's Passage
// and the canted rail across the churchyard. Catte Street opens
// at the opposite end of the same run. Kerb breaks inferred.
frontagePavement(upperHigh,'left',[565,266.4],[641.8,246.39],[
  null,[[579.25,254.17],[579.97,256.65]],[[585.67,252.41],[586.34,254.91]],
  [[595.7,249.68],[596.45,252.1]],[[611.79,245.31],[612.49,248.13]],
  [[626.7,241.19],[627.45,243.76]],churchCorner
])
// All Souls. The kerb follows the tramway while the back of the
// pavement follows the two bends at the Warden's Lodgings. Return
// into the hand-laid apron in front of the first shop.
frontagePavement(upperHigh,'left',[641.8,246.39],[729.6,234.03],[
  collegeCorner,[[643.06,236.42],[642.52,239.61]],[[643.75,236.27],[643.51,239.96]],
  [[660.48,232.58],[661.18,236.24]],[[681.33,227.99],[682.02,232.57]],
  [[690.54,225.93],[691.28,231.4]],[[705,224.75],[705.55,229.64]],
  [[715.5,223.91],[715.89,228.99]],[[727.45,222.47],[727.4,228.25]],
  [[727.48,226.06],[727.79,228.22]],null
])
// OS east plate. The south walk pinches against the Eastgate shops
// and opens again opposite Magdalen. The gateway label hides part of
// the kerb, interpolated between the visible dashes.
const approach=[10.08,2.11,2.11]
export const lowerHigh=profiledStreet([
  queensLane(3.48),[860,251.5,14.4,3.24,2.85],[884.8,257.4,13.1,3.03,2.43],
  [898,260.41,11.62,2.97,1.97],
  [910.8,263.65,10.85,2.78,2.32],[935.5,269,9.58,2.36,1.68],[955.5,275.76,9.38,2.46,1.66],
  [975,283.7,9.58,2.36,1.71],[994.5,292.3,9.58,2.36,1.58],[1011.5,300.2,9.58,2.36,1.61],
  [1018,303.4,...approach],[1030.7,310.95,...approach],[1044.1,321.3,...approach],
  [1057.4,334.3,...approach],[1074,351,...approach],[1098,372.8,...approach],[...bridge(0,0),...approach]
],'centre-setts')
// NLS OS 25-inch east, SP 519 063. The dashed kerbs pull towards
// no. 18 on the bend, then splay across the front of the garage.
// Interpolate under L.B. and the Gallows label. Minn, POX0104538–41
// (22 June 1913) and POX0124660 (1913): continuous, wheel-marked
// surface between the stone channels. Water-bound macadam inferred.
export const longwall=profiledStreet([
  [955.5,275.76,6.5,2,2],[958.2,252.22,6.2,3.9,3.98],[963.5,221.5,5.4,1.5,3.4],
  [966,186.2,7.1,2.4,2.9],[967.1,142,10.4,2.1,2.85],[968.7,105.2,12.6,1.9,2.25],
  [969.6,79.5,13.4,1.9,2.12],[964.05,62.1,7.4,2.1,2.72],[959.77,52.6,5.9,1.75,3.09],
  [950.39,38.04,7.04,1.85,3.43],[936,20.68,9.53,1.91,3.44],
  // Follow both returns of the Grove wall opposite the chauffeurs' room.
  [931.12,14.99,8.69,2.64,4.02],[928.65,12.11,8.27,3.03,1.52],[925.9,8.9,7.8,3,1.8]
],'macadam',{left:'frontage',right:'frontage'})
function grid(a,b,bearing){
  const c=Math.cos(bearing),t=Math.sin(bearing)
  const at=(x,z)=>[a+x*c-z*t,b+x*t+z*c]
  at.bearing=bearing
  return at
}
export const court=grid(1060,318.2,.454),swithun=grid(991,272,.314)
export const streetGate=grid(1084.8,341.6,.698),wykeham=grid(705,99,8*Math.PI/180)
// 1906 plan, St Swithun’s. Turn on the lawn before the two vaults
// into St John's so both pedestrians and the gravel clear the stair.
export const swithunWalk=[swithun(-1,-34.82),swithun(15,-34.82),
  swithun(46.7,-12.7),court(-24,-32.3)]
const lane=(line,w)=>[line.map(p=>wykeham(...p)),w,false]
export const holywellLine=profiledStreet([
  // OS north and east plates. Holywell's dashed kerbs run close to
  // both walls. Infer the split where the lettering covers the dashes.
  // Minn POX0103838 (1907): continuous metalling into St Cross Road.
  [675,-24,6.6,1.4,2.1],[694,-22.9,4.8,1.2,1.25],[709,-21.75,4.8,1.2,1.25],
  [731,-19.4,5.3,1.5,1.4],[759,-14.6,5.5,1.55,1.45],[807,-7.9,5.4,1.5,1.45],
  [818,-6.9,5,1.4,1.25],[835,-4.4,5.6,1.55,1.45],[865,-.6,5.7,1.55,1.55],
  [881,1.7,5.4,1.45,1.4],[899,4,5.6,1.4,2.48],[914,6.9,5.4,1.3,2.74],[925.9,8.9,7.8,1.9,1.8]
],'macadam')
// The dashes turn between no. 100 and the chauffeurs' room. The cut
// across the alley mouth is inferred between the two end jambs.
const holywellCorner=[[921.49,15.11],[923.24,12.12]]
frontagePavement(holywellLine,'right',[914,6.9],[925.9,8.9],[
  null,[[920.351,14.084],[920.94,11.14]],holywellCorner
])
frontagePavement(longwall,'left',[928.65,12.11],[925.9,8.9],[
  null,[northEnd,[924.84,13.92]],holywellCorner
])
export const eastStreets=[upperHigh,lowerHigh,longwall,holywellLine]
// Lower the public flags in front of the doors, leaving a kerb at each jamb.
export const garageEntrance=[[garagePoint(0,2.56),garagePoint(0,0)],3.24]
export const eastRoads=[...eastStreets,
  // Pitch from just inside the reveals so the rounded end of the bed
  // dies under the flags. Fan into the yard and turn to the workshop
  // (POX0119312). Paving and turn inferred.
  profiledStreet([
    [...garagePoint(0,-.68),4.14,0,0],[...garagePoint(0,-.83),4.14,0,0],
    [...garagePoint(0,-6.45),4.14,0,0],[...garagePoint(0,-15),5.28,0,0],
    [921.35,43.3,4.2,0,0],[920.66,44.84,4,0,0]
  ],'coach-setts'),
  // No. 5 and the former school enclose a single paved passage.
  // Spread the bed at the turn behind the school. Keep the north
  // exit clear of the projecting service range (OS north inset).
  profiledStreet([
    [621,40.55,1.81,0,0],[621.09,35.66,1.87,0,0],[622.1,24.09,2.09,0,0],
    [622.23,21.26,3.16,0,0],[630.24,21.77,3.75,0,0],[637.5,21.95,2.38,0,0],
    [643,21.8,2.09,0,0],[650.8,20,1.9,0,0],[653.2,-18.8,1.5,0,0],[653.2,-24.6,1.5,0,0]
  ],'passage'),
  [[[650.41,22.53],[647.12,22.17],[645.83,21.84]],1.41,false],
  profiledStreet([[...wykeham(-4.21,-23.44),3.72,0,0],[...wykeham(9,-23.44),3.72,0,0],
    [...wykeham(10,-23.44),2.9,0,0]],'passage'),
  // The garden paths fork beyond the screen. Keep the whole
  // throat on the Warden's gate axis until past the open leaves.
  lane([[57,-23.44],[110,-23.44],[119,-23.44],[123.65,-23.44],[128,-23.44]],3.22),
  lane([[97,-116],[97,-60],[102,-57],[120,-56],[128,-52],[128,-43]],3.13),
  lane([[-4,-70.42],[97,-71],[143,-71]],3.26),
  [[wykeham(128,-23.44),[836.9,83],[839,70.52],[840.4,64.8],[867,68.1],[901.5,74],[924.5,77.4],[928.9,80],[927.4,117.1],[921.9,144.4],[922,170],[912,185.8],[888,187.8],[885.3,181.4]],2.45,false],
  [[wykeham(128,-23.44),[835.9,111.8],[874,113.3],[892.73,118.4],[887.52,153],[884.3,175],[885.3,181.4]],2.45,false],
  [[swithun(-35,-86),swithun(-18,-88),swithun(-2,-89),swithun(17,-87)],3.4,false],
  [[swithun(-1,12),swithun(-1,-34.82),swithun(-1,-64),swithun(-31,-64)],2.2,false],
  [[...swithunWalk,court(0,-32.3)],2.35,false],
  [[streetGate(-56.85,12),streetGate(-56.85,3.15),streetGate(-56.85,-6),court(-17.3,-32.3)],3.25,false],
  [[court(0,-32.3),court(0,-42),court(19.32,-42)],2.4,false],
  [[swithun(15,-15),swithun(15,-78),swithun(17,-87),court(-30,-92),court(77.6,-92)],4.55,false],
  [[court(27.79,-72),court(27.79,-88.2),court(29.73,-92)],2.12,false],
  [[court(56.09,-72),court(56.09,-92)],2.12,false],
  [[court(60.27,-48.49),court(68,-48.49),court(76.49,-52.505)],2.11,false],
  [[court(4.59,-92),court(4.59,-137)],2.88,false],
  [[court(29.73,-92),court(29.73,-137)],4.75,false],
  [[court(56.08,-92),court(56.08,-137)],2.88,false],
  [[court(-18,-137),court(74,-137)],4.2,false]
]
export const eastViews=[
  ['New College Lane',...wykeham(-44,-23.44),98,1.7,9],
  ['Halley’s house',628,44.16,21,1.7,23],
  ['Warden’s Barn',...wykeham(-23,-23.44),277,1.7,9],
  ['St Helen’s Passage',620.61,42.72,4,1.7,8],
  ['Warden’s Bridge',693.54,93.81,352,1.7,13],
  ['New College gatehouse',...wykeham(-25,-23.44),98,1.7,20],
  ['New College Chapel',...wykeham(47,-13),323,1.7,19],
  ['New College bell tower',...wykeham(-40,-33.4),25,1.7,29],
  ['Cloister walk',...wykeham(-47,-29.12),86,1.7,2],
  ['New College garden',...wykeham(148,-23.44),278,1.7,6],
  ['Robinson Tower',...wykeham(97,-69.8),14,1.7,28],
  ['Holywell Buildings',...wykeham(68,-78),326,1.7,19],
  ['The Slype',...wykeham(17,-70),95,1.7,9],
  ['New College',...wykeham(55,-8.61),313,1.7,9],
  ['New College cloister',...wykeham(-44,-35.4),40,1.7,21],
  ['Garden Quad',...wykeham(116,-23.4),278,1.7,8],
  ['King’s Arms',573,-14.8,343,1.7,20],
  ['Holywell Music Room',644.3,-21.58,345,1.7,16],
  ['Turf Tavern',646.64,23.15,347,1.7,15],
  ['Holywell Street',843,-4.76,251,1.7,16],
  ['New College from above',...wykeham(52,64),8,120,-48],
  ['New College plan',752,63,0,235,-89.95],
  ['Long Wall Street',967,170,343,1.69,8],
  ['Rose Lane Nursery',971.29,390.7,301,1.7,9],
  ['Meadow Cottages',942.76,449.52,271,1.68,12],
  ['Magdalen College School',971,280,20,1.69,19],
  ['Magdalen College',1018,304,113,1.7,10],
  ['Magdalen Tower',...bridge(14,3.8),323,1.7,17],
  ['Magdalen Gate',...streetGate(-56.85,15),40,1.7,12],
  ['St Swithun’s Quad',...swithun(36,-34.82),289,1.7,13],
  ['St John’s Quad',...court(-3.425,-32.3),302,1.7,14],
  ['President’s Lodgings',...court(-3.24,-34.33),20,1.7,16],
  ['Founder’s Tower',...court(-20.91,-42.13),116,1.7,20],
  ['Magdalen Chapel',...court(-19,-20),128,1.7,18],
  ['Magdalen Hall',...court(32,-61),190,1.7,13],
  ['Magdalen cloister walk',...court(23,-70.5),116,1.7,1],
  ['Magdalen Cloister',...court(51,-39),301,1.7,15],
  ['Magdalen loggia',...court(1,-143.43),116,1.7,4],
  ['The New Building',...court(29,-92),26,1.7,9],
  ['Magdalen Great Quad',...court(77,16),353,52,-34],
  ['Magdalen from above',1085,480,2,221,-49],
  ['Magdalen plan',1060,309,0,351,-89.95],
  ['View from Magdalen Tower',1081.62,341.69,295,37.8,-11.8]
]
