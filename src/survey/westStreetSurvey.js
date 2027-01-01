import {profiledStreet} from './streetProfile.js'
import {waltonPoint,waltonBridge} from './canalSurvey.js'
import {backboneAngle} from './southStreetSurvey.js'

// OS town plan, 1:500, redrawn in Hassall et al., Oxoniensia 49
// (1984), pp.273–275 fig.62, checked against the adjoining 25-inch
// sheets. Follow the old lines before the clearance and Westgate.
const road=(w,...line)=>[line,w,true]
const path=(...line)=>[line,2.1,false]
// OS city and college insets. Kerbs are inferred between doorsteps
// where the lettering obscures the narrow flags on Church Street.
// Keep the school forecourt and the long eastern gardens off the road.
export const squareStreets=[
  profiledStreet([
    [60,450,6.1,1.32,1.19],[66,455.59,4.91,1.21,1.2],[76,457.74,4.96,1.14,1.19],
    [87,459.31,5.23,1.17,1.26],[101,463.26,3.92,1.11,1.16],[115,465.83,3.76,1.02,1.07],
    [134,468.54,3.57,1,1.05],[155,467.48,3.83,1.02,1.08],[180,465.8,5.08,1.19,1.24],
    [207,464.7,4.42,1.11,1.12],[218,461,6,2,1.8]
  ],true),
  profiledStreet([
    [53,451.6,6,1.4,1.34],[50.13,461,5.1,1.29,1.24],[47.05,477,4.46,1.18,1.17],
    [43.58,492,4.45,1.14,1.21],[41,502.2,4.54,1.17,1.14],[37.8,522,4.1,1.07,1.09],
    [35.19,540,4.26,1.16,1.13],[30,575,4.48,1.19,1.14]
  ],true),
  profiledStreet([
    [-15.5,491.5,4.15,1.05,1.12],[-18.36,508,3.85,1.09,1.02],[-21.3,524,4,1.13,1.05],
    [-24.36,540,4.15,1.09,1.07],[-27.54,557,4.06,1.1,1.11],[-29.1,564.6,4.3,1.12,1.15]
  ],true),
  profiledStreet([
    [-15.5,491.5,4.15,1.05,1.12],[-6,493.35,4.34,1.11,1.04],[17,498.3,4,1.15,1.13],
    [41,502.2,4.54,1.17,1.14],[56,504.85,3.85,1.06,1.03],[68,507,3.74,1.02,1.11],[90.5,509,4.13,1.09,1.11]
  ],true),
  profiledStreet([[-29.1,564.6,4.3,1.12,1.15],[-14,567.18,4.17,1.14,1.19],
    [7,571.18,4.01,1.16,1.17],[30,575,4.48,1.19,1.14]],true),
  profiledStreet([[101,463.26,3.92,1.11,1.16],[98,484,3.23,.93,.98],[93,497,4.08,1.1,1.09],
    [90.5,509,4.13,1.09,1.11],[88.35,522,4.04,1.08,1.06],[84.5,542,4.12,1.1,1.12]],true),
  profiledStreet([[84.5,542,4.12,1.1,1.12],[100,546,4.07,1.12,1.13],[126,553,3.95,1.09,1.04],
    [141,557,3.97,1.04,1.08],[151,553.69,3.91,1.06,1.09],[179,561,4.6,1.2,1.2],[218,565,4.6,1.19,1.14]],true)
]
export const ebbesRoads=[
  ...squareStreets,
  path([30,575],[62,581]),
  road(4.1,[100,546],[93.5,578],[89,599],[84,629.5],[96,663]),
  path([126,553],[134,514]),
  path([141,557],[134,571],[127,598]),
  path([124,510],[144,514],[170,522],[184,525],[219,532]),
  path([-53,576],[-37,590],[-17,602],[-6,607],[15,605],[46,601],[62,597],[89,592]),
  // OX19PS13 fig.2. Round the south face of the Old Malthouse to the stream.
  path([-62,495.3],[-57,492.4],[-48,486.53],[-46,482.1],[-44,481],[-20,462]),
  path([-43,501],[-16,505]),
  // The kink at Union Street separates Abbey Place from New Street.
  road(6.4,[-84,581],[-56,615],[-29,645],[-11,642],[28,637],[57,633.5],[84,629.5],[118,622],[166,614]),
  path([-10,642],[-6,669]),
  road(4.7,[179,561],[175,584],[169,604],[166,614],[170,645]),
  path([171,600],[194,604],[212,610]),
  road(5.7,[-29,645],[-26,668],[-10,710],[15,769],[42,824],[57,856]),
  road(6.7,[-76,737],[-42,724],[-10,710],[49,684],[96,663],[142,652],[170,645],[186,638]),
  road(6.4,[-86,815],[-37,793],[15,769],[67,746],[116,724],[157,703],[190,689]),
  road(4.5,[95,783],[137,759],[166,747],[195,731]),
  path([179,769],[198,768]),
  road(5.3,[-75,876],[-13,850],[42,824]),
  // OS Grandpont inset. Sadler Street at Pike Street and Dale
  // Street, then the gap between the timber staging posts.
  road(4.5,[-37,793],[-24,821],[-13,850],[4.45,878.12]),
  road(3.7,[4.45,878.12],[57,856]),
  road(4.5,[4.45,878.12],[16.31,904.19],[22.625,922.56],[26.74,933]),
  road(4.6,[-60,938],[-24,922],[16.31,904.19],[22,900]),
  path([-60,938],[-71,916],[-87,882],[-75,876]),
  path([146,827],[171,821],[204,817])
]

// OS Oxford 25-inch, Blackfriars and Folly Bridge. Treadwell's plots
// around Speedwell bend with the old Overee Lane. Clark's Row remains
// a narrow path. The wharf street ends before the bank, and the branch
// off Thames Street leads to the open yards above the retaining wall.
const way=(width,...points)=>[points,width,true]
export const friarsRoads=[
  way(6.1,[218,461],[221,498],[222,502],[222.47,521],[219,543],[219.4,549.83],[217.43,565],[212,616],[210,631],[186,638]),
  way(3.4,[219.4,549.83],[232,551]),
  way(6.4,[186,638],[189,676],[195,731],[198,768],[204,817]),
  way(5.2,[211.07,623.34],[226,626],[245,624.2],[250.6,631],[251.5,654],[253,689],[256.5,721.7],[262.6,798.9]),
  way(5.1,[251.5,654],[285.6,651],[313,648.1],[316,647.32]),
  way(5.8,[285.6,651],[294.3,716],[301.8,793.4]),
  way(7.2,[195,731],[216,726.6],[256.5,721.7],[294.3,716],[336.8,711],[370,702],[412,694],[415.61,694.4]),
  way(4.7,[336.8,711],[341,739.3],[344,766],[348,788.3]),
  way(4.7,[262.6,798.9],[301.8,793.4],[348,788.3]),
  way(3.2,[341,739.3],[387,729],[399,727]),
  way(3.3,[420.72,751],[383,755.3],[343.2,762]),
  way(4.6,[425.85,803.6],[395,805],[362,803.7],[347,804]),
  way(5.4,[429.97,862.9],[385,864.5],[348,865.5],[319,866],[290,847.4]),
  way(3.9,[432.6,906],[396,908],[340,911]),
  way(2.7,[316,647.32],[320,669],[325.5,688])
]

// Devil's Backbone, c.1910, adjoining Hinksey Halt. The Lake Street
// bridge and high GWR crossing are in southWorks. The OS 25-inch
// sheet (SP 510 044) marks an F.B. at the bend in Hinksey Stream.
// South Oxford History, Meaning of street names, quotes the 1814
// estate map. The path predates both the reservoir and the railway.
const landing=[309-32*Math.cos(backboneAngle),1907+32*Math.sin(backboneAngle),-7.7]
export const stream=[[193,2042,-7.99],[179,2050,-7.99]]
export const ditch=[[58.8,2168.5,-8.08],[51,2178,-8.08]]
export const route=[
  landing,[269,1930,-7.82],[249,1946,-7.97],[226,1964,-8.08],
  [209,1979,-8.14],[201,1988,-8.22],[198,1994,-8.24],[196.8,2009,-8.2],
  [195,2030,-8.12],...stream,[165,2056.8,-8.14],[149,2064,-8.24],
  [140,2071,-8.33],[125,2087,-8.32],[109,2109,-8.28],[90,2132,-8.24],
  [74,2150,-8.16],...ditch,[51,2180,-8.04]
]
export const backboneRoads=[[route.map(([x,z])=>[x,z]),2.22,false]]

// Aligned on Cardigan Street at Canal Street on the 25-inch Jericho
// plate. u runs towards Walton, v downhill towards Great Clarendon.
// The bends at each end are surveyed independently of this bearing.
export const jerichoAngle=38*Math.PI/180
const c=Math.cos(jerichoAngle),t=Math.sin(jerichoAngle)
export const jerichoPoint=(u,v)=>[-475+c*u+t*v,-339-t*u+c*v]

// Half-metre tracings from the district sheet with the same fixed BNG
// origin as the north survey. Retain King and Cardigan before clearance.
// Oxford City Council, Jericho Study (2010), pp. 33–53, and OUDES
// history exhibition, 50 Years of Jericho. EA surface minus terrain
// profiles give typical central ridges 7–9 m, Crescent 10–13 m.
// The rows follow individual mapped front walls. Internal divisions,
// paint, openings, rear yards and lost roof profiles are approximate.
export const jerichoGrid=(x,z)=>[x/2-425,z/2-640]
const jerichoRoad=(w,...points)=>[points.map(t=>jerichoGrid(...t)),w,true]
const lane=(width,...points)=>[points.map(([u,v])=>jerichoPoint(u,v)),width,true]
// OS Jericho inset, 1899 street pattern. Infer kerbs between the
// surveyed building lines and garden walls. Looking along each road,
// record carriageway, left and right footway widths independently.
const pavedLane=(...rows)=>profiledStreet(rows.map(([u,v,w,l,r])=>
  [...jerichoPoint(u,v),w,l,r]),true,{left:'frontage',right:'frontage'})
export const jerichoRoads=[
  // NLS OS Jericho inset, SP 508 067. Richmond Road and Walton
  // Crescent, measured in BNG metres. Keep the planted strips outside
  // the dashed kerbs and the setback of the Crescent's south gardens.
  profiledStreet([
    [-60.5,-243.5,7.1,1.86,1.76],[-85,-240.7,7.1,1.91,1.97],[-105.8,-239.5,7.1,1.95,2.12],
    [-151,-234.8,7.1,1.91,1.99],[-187,-229,7.1,2.14,1.91],[-197.5,-227.5,7,2.3,1.93],
    [-220,-226.6,7,2.18,1.98],[-250,-227.2,7.2,2.24,1.99],[-276,-228,7.1,2.18,1.89],
    [-311,-230,6.8,2.15,1.96],[-399,-234,6.5,1.82,1.93],[-454.5,-237,6.4,1.73,1.86],
    [-486.5,-234.5,6.4,1.73,1.86]
  ],true),
  profiledStreet([
    [-276,-228,6.5,2.15,2],[-260.8,-246,6.7,2.24,2.2],[-240,-263.4,6.5,2.15,2.32],
    [-217.5,-279.6,6.4,2.11,2.37],[-193,-294.9,6.5,2.11,2.36],[-175,-304.2,6.7,2.2,2.38],
    [-147,-315.1,6.7,2.13,2.36],[-116.4,-324.2,6.6,1.96,2.31],[-94,-327.8,6.5,1.91,2.31],
    [-74,-330,6.3,1.92,2.23]
  ],true,{right:'profile'}),
  profiledStreet([
    [-116.4,-324.2,4.6,1.51,1.47],[-113.6,-301,3.96,1.12,1.14],[-110,-272,3.85,1.11,1.12],
    [-105.8,-239.5,4.3,1.26,1.33],[-101.7,-210,4.4,1.29,1.35],[-96,-161.4,4.4,1.39,1.42]
  ],true),
  jerichoRoad(4.9,[455,825],[471,975]),
  // OS frontage to frontage. Albert turns north beyond Victor Street.
  // Keep Union, the commercial lane behind Walton, and Allam distinct.
  // Albert meets Cranham west of Allam. Follow the stagger between
  // the coal loft and the end house, then open out at the villa gate.
  pavedLane([88,210,6.1,1.92,1.92],[93,158,6.1,1.92,1.92],[95,120,6.1,1.92,1.92],
    [96.6,72.5,6.1,1.91,1.92],[96.9,-5,5.72,1.74,2.14],[96.6,-53.4,5.82,1.91,2.02],
    [97.78,-92.66,5.61,2.13,1.92],[99.74,-100.72,5.51,1.61,1.83],
    [103.7,-103.74,5.46,1.84,2.19],[104.84,-116,5.91,2.01,2.48],
    [104.16,-138,5.98,2.42,2.34],[104.2,-150,5.59,2.22,2.37],[102,-194,5.54,2.17,2.09]),
  lane(5.4,[-5,130],[19,122.2],[95,120],[175,116]),
  pavedLane([321.83,62.36,6.5,1.91,1.89],[279.91,63.23,6.5,1.77,1.99],
    [188.9,67.64,6.43,2.01,2.29],[180,68.8,6.41,2.34,1.84],[96.6,72.5,6.13,2.22,1.93],
    [1.3,74.3,5.87,1.99,2.13],[-1,6,5.64,2.19,1.97],[-51,6,6.5,1.92,1.92]),
  pavedLane([175,116,5.7,1.82,1.92],[180,68.8,5.65,1.97,2.04],
    [185.3,-10.2,5.46,2.24,1.97],[187.5,-65,5.12,1.82,1.46]),
  lane(4.7,[279.91,63.23],[277,3],[276.97,-15.84],[275.06,-66.19]),
  pavedLane([318.58,-16.32,6,2.02,1.91],[276.97,-15.84,5.84,2.17,1.65],
    [185.3,-10.2,5.72,2.11,1.87],[96.9,-5,5.57,1.51,2.17],[0,2,5.49,2.06,1.89]),
  lane(5.1,[318.39,-67.23],[275.06,-66.19],[187.5,-65],[177,-62],[96.6,-53.4]),
  pavedLane([316.65,-116.18,6,1.84,1.92],[270,-111.98,6,2.04,1.94],
    [175,-104.5,5.53,1.64,2.22],[137,-103.34,5.56,1.99,2.47],
    [99.74,-100.72,5.51,1.59,1.88],[14,-100,5.36,1.57,1.66]),
  // The east wall at u=174.47 belongs to Juxon's south row. Keep
  // the flags hard against it until the return at v=-153, then bend
  // round the projecting villas to the blind lights of Cranham Terrace.
  pavedLane([169.9,-194,5.03,1.86,1.94],[169.75,-185,5.01,1.96,1.93],
    [170.74,-164,4.57,1.29,1.38],[170.93,-153.42,4.57,1.22,1.44],
    [172.95,-146.8,5.11,1.94,2.08],[174.65,-112,5.49,2.22,1.93],
    [175,-104.5,5.48,2.43,2.16],[177,-62,5.33,2.59,2.31]),
  pavedLane([313.18,-195.1,6.1,1.91,1.93],[238,-194.8,6.14,2.07,2.39],
    [169.9,-194,6.08,2.13,2.08],[102,-194,5.93,2.03,2.18],[63,-194,5.74,2.06,2.05]),
  lane(4.6,[104.2,-150],[69,-156],[38,-162]),
  lane(5.7,[63,-194],[39,-155.8],[14,-100],[1,-52],[0,2],[1.3,74.3],[1.7,100],[-5,130]),
  pavedLane([1,-52,5.5,1.96,1.89],[48,-52.34,5.41,2.01,2.03],[96.6,-53.4,5.49,1.34,2.11]),
  [[[-565,-373],[-538,-383.4],[-511.86,-393.96]],3.4,true],
  lane(2.2,[216.4,-65.5],[216,-33.7],[216,-12.1]),
  lane(2.6,[96,-30.2],[130,-30.3],[151,-32]),
  lane(3.2,[-1,6],[-22,4]),
  lane(5.1,[-51,6],[-55,56],[-56,76],[-7,82]),
  lane(4.2,[-7,82],[-5,130]),
  jerichoRoad(4.6,[-218,57],[-53,-48]),
  // Follow the two rows of garden walls. End both flags at the
  // bridge approach instead of running a second street over the cut.
  profiledStreet([
    [-398,-763,7.1,1.7,1.7],[-430,-770.8,7.1,1.7,1.7],[-472,-782,7.1,1.7,1.7],
    [-493,-789.2,7.1,1.7,1.7],
    [-529.5,-804.5,6.55,1.61,1.61],[-539.6,-804.96,6,1.42,1.42],
    [...waltonPoint(waltonBridge.east),5.4,1.37,1.37]
  ],true),
  jerichoRoad(5.1,[-209,-337],[-213,-455])
]
