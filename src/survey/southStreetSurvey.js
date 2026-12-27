import {profiledStreet} from './streetProfile.js'

const road=(width,...points)=>[points,width,true]
export const grandpontRoads=[
  // NLS Grandpont plate, SP 512 054. Centre between the kerbs,
  // allowing for the unequal garden depths either side of Marlborough.
  profiledStreet([
    [210.5,882,6.7,1.7,2.1],[217.1,927,6.2,1.9,1.6],[227,986,7.5,2.4,3.1],
    [239.7,1059,7.5,2.2,3.1],[247,1101,7.7,1.9,3.2],[251.4,1124,7.3,2,3.2],
    // OS grandpont inset, narrow walks between the terrace boundaries.
    [267.3,1182,6.5,1.5,1.6],[279.9,1231,6.5,1.5,1.6],[293,1284,6.5,1.5,1.6]
  ],true),
  profiledStreet([
    [251.4,1124,7.1,2.1,2.7],[289,1118.4,6.8,1.9,2.9],[329,1111,6.8,2,2.7],
    [368,1103.5,6.7,1.8,2.5],[402,1099,7.4,2.1,2.9],[421,1096.7,7,2,2],[448,1095,7.6,2.2,2.2]
  ],true),
  road(6.2,[305.5,977.5],[310,1002],[321.5,1057],[327,1087],[329,1111]),
  road(6.3,[227,986],[240,977],[254,971],[268,967],[279,967],[293,970],[305.5,977.5]),
  road(5.6,[386,1013],[392,1034],[400,1070],[402,1099]),
  // OS White House Road. The two garden lines step past each other
  // before the southern row starts at the Marlborough junction.
  road(5.5,[211,1293],[232,1290.1],[254,1288.3],[263,1287.4],[276,1285.2],[291.5,1284],[355,1269],[401,1256],[467.8,1238])
]

// OS Berkshire VI.3 and adjoining 25-inch sheets. Centreline follows the
// horse tram as far as Lake Street, then the bend into New Hinksey.
// Use the turn-of-the-century plots, with the rebuilt Berkshire House.
export const abingdonRoads=[
  // NLS Grandpont plate. Use the paired kerbs, not the eccentric
  // single tram track. The western walk pinches past Grandpont Arms.
  profiledStreet([
    [448,1095,8.5,1.9,2.3],[452.3,1130,8.6,2.2,2.1],[457.4,1170,7.6,2.5,2.2],
    [464.5,1220,8,2.3,2.5],[468.7,1243,8.3,2.1,2.5],[476.5,1274,8.9,2,2.1],
    [490.3,1320,8.7,2.4,2.6],[503.4,1360,8.8,2.3,2.8],[516.3,1399,9,2.1,2.4],
    [531.6,1440,7.6,2.5,2.3],[546.35,1478,7,3.4,1.9],[558.5,1506,7,3.1,2.1],
    [576.2,1546,7.9,2.7,2.1],[595.9,1590,7.3,2.4,2.1],[610.9,1623,7.7,2.6,2]
  ],true),
  profiledStreet([
    [610.9,1623,7.7,2.6,2],[614.9,1632,8.2,2.4,2.5],[635,1674,7.5,2.5,1.65],
    [654.2,1715,7,2.4,1.55],[672.1,1755,8.2,2.5,2.5],[693,1800,8,2.7,2.5],
    [717.9,1858,9.3,3,2.5],[736.5,1903,9.5,2.7,2.7],[750.5,1940,8.8,2.5,2.7],
    [766.6,1986,8,2.1,1.9],[780.7,2026,8,2.5,2.6],[798.3,2070,7.6,2.3,2.7]
  ],false)
]

// OS 25-inch, Grandpont & New Hinksey, c.1900. Each estate has its own
// baseline. Use c.1910 for the later Salter plots, St John's and the
// southern estates. See South Oxford History, Victorian development,
// esp. 1899 sale of Roundabout Close and Farthing's 1891 16 ft lots.
export const grand=(u,v)=>[293+.985*u+.172*v,1283-.172*u+.985*v]
export const lake=(u,v)=>[398+.8*u+.6*v,1793-.6*u+.8*v]
export const south=(u,v)=>[506+.86*u+.51*v,1971-.51*u+.86*v]
const street=(w,...p)=>[p,w,true]
const lane=(...p)=>[p,2.6,false]
export const hinkseyRoads=[
  street(6.2,[291.5,1284],grand(-4,55),grand(-4,104),grand(-2,174),grand(1,223),grand(3,266)),
  street(6.4,[355,1269],grand(63,82),grand(60,125),grand(62,174),grand(69,255)),
  street(6.9,grand(63,82),grand(123,81),[494,1333]),
  street(6.1,grand(62,174),grand(135,164),[516.3,1399]),
  street(6.4,grand(69,255),grand(160,243),[535,1480],[546.35,1478]),
  street(6.3,lake(0,2),lake(114,-2),lake(176,-5),lake(246,-7),[610.9,1623]),
  lane(lake(59,0),lake(59,-41),lake(134,-44)),
  street(4.2,lake(114,-2),lake(114,35),lake(114,126)),
  street(4.8,lake(176,-5),lake(177,48),lake(177,89)),
  lane(lake(14,35),lake(61,34),lake(114,35)),
  lane(lake(14,35),lake(13,82),lake(13,129)),
  lane(lake(62,128),lake(62,65)),
  lane(lake(164,89),lake(165,178)),
  street(4.3,lake(-22,130),lake(13,129),lake(114,126),lake(165,126),lake(235,125),[667,1744]),
  lane(lake(13,61),lake(-14,61),lake(-16,54),[404.5,1852]),
  lane(lake(-22,130),lake(-28,170),south(-10,-34)),
  street(5.4,south(-10,-34),south(-9,10),south(-5,91),south(-2,125)),
  street(6.3,south(-9,10),south(99,6.5),south(196,1),[712,1848]),
  street(6.3,south(-57,93),south(-5,91),south(123,86),south(221,83),[746,1931])
]

// OS 25-inch Oxford south sheet. The field paths, unlike the road
// terraces, follow ditches and the limits of the winter floods.
export const southPaths=[
  // Follow parcel 183 on the dry side of the bend below the gasworks.
  [[[-494,803],[-432,825],[-375,854],[-315,903],[-250,879],[-207,869],[-177,867],[-158,874],[-152,889],[-154,913],[-145,944],[-117,970],[-82,987],[-48,1007],[-19,1017],[12,1005],[25,996],[34,989],[44,977],[63,953],[75,937],[85,926],[96,916],[107,908],[144,890],[165,884],[201,885]],2.4],
  [[[549,1082],[587,1107],[627,1140.3],[650,1156],[718,1207],[774,1248],[849,1315],[900,1370],[944,1423],[978,1474],[1005,1545],[1040,1607],[1086,1682],[1114,1736],[1138,1784],[1158,1796],[1181,1805]],2.7],
  [[[573,1500],[618,1479],[683,1450],[736,1456],[798,1437],[831,1410],[900,1370]],2.1],
  // Field 29. The lane to the sluice skirts the back of the pavilion,
  // on the south side of the field boundary.
  [[[529,1306],[538,1309.4],[545,1309.6],[551,1302],[577,1284],[655,1245],[718,1207]],1.8],
  // OS .651 cut west of Marlborough Road. Keep the link through the
  // two terrace ends and follow the north bank round the head of water.
  [[[228.7,996],[220.5,996],[210,997.72],[202,999],[197.5,999.6],[195,996],
    [192.5,994.5],[189,994.5],[186,997.5],[174,1013],[146,1025],[129,1033],[103,1034],[65,1045],[28,1074],[9,1100],[-53,1111],[-102,1124],[-160,1129],[-214,1181],[-234,1248],[-288,1289]],1.7],
  [[[211,1293],[150,1320],[77,1353],[43,1374],[52,1435],[121,1461],[197,1476],[190,1517],[245,1535],[309,1554]],1.8],
  [[[-31,1414],[-115,1474],[-184,1522],[-218,1540],[-291,1656],[-398,1822]],1.7]
]

// Positive local x points towards Lake Street. The low timber crossing
// over the reservoir is separate from the higher iron span over the GWR.
export const backboneAngle=Math.atan2(55,95.5)
