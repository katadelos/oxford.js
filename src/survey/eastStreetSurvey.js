import {profiledStreet,frontagePavement} from './streetProfile.js'

function axis(a,b,angle){
  const c=Math.cos(angle),s=Math.sin(angle)
  const point=(x,z)=>[a+x*c-z*s,b+x*s+z*c]
  point.origin=[a,b,angle]
  return point
}
// OS Oxfordshire XXXIX.3, 1898 revision published 1900. Keep the existing
// Cowley Place paths and the young cedar in plainWest on the same datum.
export const stHildasAxis=axis(1193.87,604.614,1.673)

export const school=axis(1231.04,540.143,-2.346)
export const grange=axis(1143.71,736.4,-.796)
export const villa=axis(1390.2,778.14,-2.097)
const outer=(points,width=1.72)=>[points,width,false]
const gardenPath=(axis,points,w)=>outer(points.map(p=>axis(...p)),w)
export const plainWestRoads=[
  // The old school's service drive and riverside garden paths.
  gardenPath(school,[[6.3,26],[6.5,23.16],[15.45,21.24],[20.51,21.37],[24.13,22.61],[26.13,20.49],[26.91,2.06],[26.4,-8.67]],2.035),
  gardenPath(school,[[11.87,21.94],[11.89,17.82]],1.559),
  outer([[1177.7,506.23],[1195.27,511.14],[1213.02,517.09],[1216.7,514],[1227.6,504.9]],2.01),
  outer([[1179.4,506.7],[1181.11,496.78],[1200.81,477.83]],1.683),
  gardenPath(stHildasAxis,[[-.15,-25.76],[-.15,-19.71]],2.22),
  gardenPath(stHildasAxis,[[-21.22,-24],[-21.26,-14.9],[-21.25,.61],[-22.67,6.181],[-36.35,6.24],[-37.12,26.14],[-22.74,26.53],[-22.67,6.181],[-13.27,6.219],[-13.21,5.751]],1.55),
  gardenPath(stHildasAxis,[[-22.74,26.53],[3.14,29.02],[19.44,28.64],[21.33,26.42],[21.51,7.51],[16.46,5.427],[-13.27,6.219]],1.43),
  outer([[1213,660.17],[1198.41,659.07],[1197.11,640.02],[1178.14,638.21],[1172.16,636.21],[1156.62,633.128]],1.643),
  // Cowley Grange was in private occupation. The first path is the drive.
  outer([[1172.83,700.52],[1160.3,705.13],[1151.061,703.99],[1143.147,709.095],[1132.89,718.91],[1124.39,722.48],[1122.56,732.71]],3.22),
  gardenPath(grange,[[16.92,-9.71],[.674,-9.745],[-5.641,-15.035],[-11.011,-15.427],[-16.42,-13.161],[-19.473,-13.061],[-19.47,12.102],[11.606,12.412]],1.921),
  gardenPath(grange,[[-21.29,-12.789],[-19.47,-12.789]],1.57),
  outer([[1190.33,715.95],[1206.38,713.72],[1229.56,707.602],[1319.51,641.326],[1330.30,636.31]],1.43),
  outer([[1354.8,691.021],[1280.812,737.034],[1272.367,754.191],[1263.74,755.073]],2.102),
  outer([[1119.3,728.6],[1120.85,729.62],[1124.39,722.48]],1.576),
  outer([[1067.41,704.563],[1085.1,705]],1.424)
]

export const cowleyWest=(u,v)=>[1579.7+.918*u-.396*v,675.69+.396*u+.918*v]

export const cowleyEast=(u,v)=>[1967+.849*u-.528*v,857+.528*u+.849*v]

const w=cowleyWest,e=cowleyEast
export const divinityAxis=[
  e(215,16),e(221,-60),e(225,-114),e(230,-161),e(241,-244),
  e(247,-296),e(260,-318),e(271,-333),e(295,-358),e(312,-380),
  e(320,-396),e(333,-458),e(354,-566),e(361,-611),e(367,-642),[2618,462]
]

// OS 25-inch, SP5206/5205, before widening. Take c.1905, with Jeune
// Street and Wesley Hall but before the Co-op replaced the nursery.
const road=(width,...line)=>[line,width,true]
const path=(...line)=>[line,3,false]
export const cowleyRoads=[
  // NLS OS 25-inch Headington plate, SP 526 058 to SP 533 054.
  // Follow the tramway and the two changes of bearing at East Avenue.
  profiledStreet([
    [...w(0,0),8.8,2.1,2.5],[...w(20,1.6),8.7,2.3,2.4],
    [...w(54,4.3),8.5,2.1,2.3],[...w(87,5.6),8.3,2.5,2.6],
    [...w(171,8),8.2,2.8,2.5],[...w(194,9),8.3,2.8,2.6],
    [...w(247,11),8.6,2.7,2.8],[...w(262,11.6),8.6,2.7,2.8],
    [...w(302,13),8.8,3,2.7],[...w(342,14.8),8.9,3,2.7],
    [...w(377,17.7),9.1,3,2.6],[...w(405,21),9.2,3,2.8],
    [...w(425,24),9.3,3,2.9],[...e(85,12),9.5,3.3,2.9],
    [...e(109,13),9.6,3.6,2.8],[...e(215,16),9.8,3.3,2.8]
  // The shop cases between James and Crown sit several metres back
  // from the through walk. Carry the flags to the sills of 136–152.
  ],true,x=>x===w(247,11)[0]?{right:'frontage'}:undefined),
  profiledStreet([
    [...e(215,16),9.8,3.3,2.8],[...e(292,17),10,3,2.5],
    [...e(367,16),10.1,3,2.6],[...e(387,21),10.3,2.8,2.7],
    [...e(424,37),10,2.4,2.7],[...e(452,57),9.8,2.2,2.5]
  ],true),
  // Iffley Road bends past St John's at the foot of Marston Street.
  profiledStreet([
    [1433.4,819.6,8.7,2.7,2],[...w(-28,226),8.6,2.7,2],
    [...w(1,245),8.5,2.4,2.2],[...w(31,270),8.6,2.6,2.2],
    [...w(51,291),8.4,2.5,2],[...w(64,303),8.4,2.6,2],
    [...w(75,314),8.3,2.8,2],[...w(87,339),8.2,2.6,1.9],
    [...w(110,377),8.3,2.9,1.9],[...w(134,411),8.4,3,2.1],
    [...w(159,443),8.6,2.9,2.1],[...w(173,462),9,2.7,2.4],
    [...w(206,485),9,2.5,2.3]
  ],true),
  // Retain the short diagonal links and the T junctions at Regent
  // Street and Denmark Street. The dashed kerb is faint here, so the
  // division of the full width into footway and carriageway is inferred.
  road(6,w(87,5.6),w(88,100),w(85,118),w(79,131),w(1,245)),
  // James Street. Follow the long shop return and loading yard of
  // 136 Cowley to the end of its wing. Keep the narrower walk along
  // the railings opposite.
  profiledStreet([w(194,9),w(194,47.035),w(194,105),w(193,144),w(181,174),w(147,219),w(97,285),w(75,314)]
    .map(p=>[...p,6.2,1.92,1.92]),true),
  road(5.8,w(262,11.6),w(261,100),w(256,113),w(247,127)),
  road(6.3,w(342,14.8),w(335,162),w(329,187),w(292,253),w(255,312),w(219,376),w(173,462)),
  road(5.5,w(194,105),w(218,112),w(247,127),w(329,187),w(383,213),w(478,257),w(535,285),w(666,351)),
  road(5.8,w(181,174),w(233,212),w(292,253),w(365,306),w(450,346),w(494,364),w(627,427)),
  road(5.6,w(97,285),w(152,324),w(219,376)),
  road(5.6,w(152,324),w(233,212)),
  road(5.6,w(365,306),w(307,406),w(255,501)),
  road(5.4,w(450,346),w(408,428),w(370,500)),
  road(5.8,w(535,285),w(494,364)),
  // The OS lane ends in the little court behind Pembroke Street.
  // The line running farther west is a plot boundary through the yards.
  road(6,w(247,11),w(250,-128)),path(w(250,-128),[1835.2,646.87]),
  road(6,w(342,14.8),w(345,-34)),
  // East Avenue, the drive to the guardians' premises, Divinity Road
  // and the estate descending from the Warneford boundary.
  road(6.6,w(425,24),e(8,-142),e(23,-286),e(28,-316)),
  path(e(109,13),e(123,-148),e(123,-169)),
  // Headington plate, about eleven metres between front walls. The
  // split either side of the carriageway is inferred from POX0111542.
  profiledStreet(divinityAxis.map(point=>[...point,6.6,2.2,2.2]),true),
  road(6.5,e(292,17),e(310,-106),e(326,-238)),
  road(6.6,e(367,16),e(381,-119),e(396,-236),e(398,-310),e(426,-458),e(450,-591)),
  road(6,e(241,-244),e(326,-238),e(396,-236)),
  road(6,e(271,-333),e(398,-310),e(468,-300)),
  road(5.8,e(361,-611),e(450,-591),e(604,-564)),
  // Randolph, Green, Leopold and Magdalen Road.
  road(6.2,e(87,12),e(84,85),e(82,184)),
  road(5.8,e(84,85),e(193,91)),
  road(6.4,e(226,16),e(193,91),e(176,143),w(564,230),w(535,285)),
  road(6,e(82,149),e(176,175)),
  // Headington sheet, straight kerbs west of the depot.
  road(6.75,e(387,21),[2252.7,1103.4],[2203,1143.9],e(337,147),e(306,241),w(666,351),w(627,427),w(602,480)),
  path(e(337,147),e(189,111))
]

// Opposite James, the deeper New Inn setback precedes the small
// shops. The pale walk meets the ironwork outside Grafton's yard
// (POX0066485, POX0066492, 1897). Keep his work ground behind it.
const innEnd=[w(194.45,-2.426),w(194.168,4.852)]
frontagePavement(cowleyRoads[0],'left',w(171,8),w(194,9),[
  null,[w(178.1,1.35),w(178.22,4.215)],
  [w(180,-5.53),w(180.41,4.313)],[w(189.4,-4.64),w(189.79,4.707)],
  [w(190.25,-2.64),w(190.55,4.74)],innEnd
])
frontagePavement(cowleyRoads[0],'left',w(194,9),w(247,11),[
  innEnd,[w(210.1,-1.63),null],[w(227.65,-.74),w(227.301,6.006)],[w(238.1,-.2),w(237.86,6.38)],
  [w(241.91,.04),w(241.67,6.513)],null
])
// Cowley 136 has two deep forecourts. Carry their courses to one
// diagonal from the return shop case to the intersection of the kerbs.
// OS Headington SP5205. Joint and projection of the jambs inferred.
const jamesTurn=w(197.101,13.28),postOffice=w(201.3,19.2)
frontagePavement(cowleyRoads[0],'right',w(194,9),w(247,11),[
  [jamesTurn,jamesTurn],[postOffice,w(201.53,13.46)],
  [w(213.7,19.6),null],[w(233.5,20.45),null],[w(246.61,21.05),w(246.833,15.298)]
])
frontagePavement(cowleyRoads[4],'left',w(194,9),w(194,47.035),[
  [jamesTurn,jamesTurn],[postOffice,w(197.101,19.2)],
  [w(200.402,47.035),w(197.101,47.035)]
])
// The chapel wall stops short of the kerb. Set out the opposite
// return from that end, cutting around its gate piers and tower.
const chapelTurn=w(190.899,13.014),chapelEnd=w(188.979,15.81)
frontagePavement(cowleyRoads[0],'right',w(171,8),w(194,9),[
  [w(170.71,15.81),w(170.852,12.098)],[w(176.65,15.775),null],[w(180.35,15.775),null],
  [chapelEnd,w(189.1,12.932)],[chapelTurn,chapelTurn]
])
frontagePavement(cowleyRoads[4],'right',w(194,9),w(194,47.035),[
  [chapelTurn,chapelTurn],[chapelEnd,w(190.899,15.81)],
  // The gate wall projects past the tower. Return to its face between
  // the buttresses, then turn under the last one to meet the railing.
  [w(188.365,16.19),w(190.899,16.19)],[w(188.365,21.91),w(190.899,21.91)],
  [w(187.728,22.595),w(190.899,22.595)],
  [w(187.728,47.035),w(190.899,47.035)]
])

// NLS OS 25-inch. The revision changes in the middle of this block.
// Follow the older Cross Street plots and the pre-Morrell Avenue glebe.
// Pembroke Street was renamed Rectory Road in 1959.
const clementPath=(w,...points)=>[points,w,false]
export const clementRoads=[
  // East and Headington plates meet just east of Pembroke Street.
  // Keep its stagger at Cross Street and the bend around the chapel.
  // Footway widths are inferred between the fence and the kerb.
  profiledStreet([
    [1632.33,494.33,6.3,1.7,1.6],[1640.5,518,6.2,1.8,1.8],
    [1647,550.6,6.2,1.65,1.9],[1656.2,591.4,6.1,1.8,1.8],
    [1666.9,640.3,6,1.7,1.9],[1667.3,654.9,6,1.7,1.9],
    [1665.4,681.7,6.2,1.8,1.8],[1657.35,715.28,6.4,1.8,2]
  ],true),
  profiledStreet([
    [1741.33,486.67,6.6,1.7,1.7],[1747.6,510,6.6,1.7,1.8],
    [1754.7,527.6,6.7,2,1.9],[1766,574.1,6.4,1.8,1.8],
    [1773.3,608.8,6.5,2,1.8],[1774.19,625.6,6.4,1.9,1.9],
    [1772,646.4,6.5,1.8,2],[1766.2,669,6.6,2,2],
    [1733.5,750.8,6.8,2,2.1]
  ],true),
  profiledStreet([
    [1647,550.6,6.1,1.8,1.9],[1707.5,537.8,6.3,2,2],
    [1754.7,527.6,6.4,2,2],[1816.45,510.21,6,1.5,1.7]
  ],true),
  profiledStreet([
    [1563.3,544,5.4,1.5,1.6],[1576.6,594,5.6,1.6,1.8],
    [1588.2,628.4,5.8,1.8,1.7],[1596,650.4,5.9,1.7,1.8],
    [1597.42,685.08,6,1.9,1.9]
  ],true),
  clementPath(2.78,[1641,522],[1563.3,544],[1552.7,515.6],[1586,506.54]),
  clementPath(2.46,[1563.3,544],[1530,552.4],[1518.2,553.9]),
  clementPath(2.54,[1550.1,350.3],[1532,363],[1517,373]),
  clementPath(2.67,[1562.1,370.4],[1543.6,381.77]),
  clementPath(2.54,[1570.35,384],[1557.7,392.56]),
  clementPath(2.42,[1578.5,397],[1568.44,403.7]),
  clementPath(2.41,[1545.33,341.33],[1525.06,311.03]),
  clementPath(2.08,[1525.06,311.03],[1514.83,292.6],[1512.63,283.3]),
  clementPath(2.11,[1633,183.65],[1611,175.2],[1583,164.07],[1531.3,141.86]),
  clementPath(2.14,[1627.66,213.66],[1635,193],[1633,183.65]),
  clementPath(2.61,[1574.67,285],[1545,305],[1545.33,341.33]),
  clementPath(1.64,[1615,246],[1629,236.6],[1639,213.8]),
  clementPath(2.41,[1464.85,356.19],[1479,345],[1502,329.5],[1523,317]),
  clementPath(1.95,[1569,466.1],[1580.11,461.6],[1589,490.5],[1578,494.7])
]

// Oxford OS 25-inch, Headington Hill. Keep the long climb from the Oxford
// gates and the two smaller Marston entrances. The upper drive branches
// to the stables before the turn to the forecourt.
const way=(w,...points)=>[points,w,false]
const circle=(x,z,r)=>Array.from({length:33},(_,i)=>[x+r*Math.sin(i*Math.PI/16),z-r*Math.cos(i*Math.PI/16)])
export const hallRoads=[
  way(4.94,[2397,-56],[2403,-76],[2400,-112],[2393,-157],[2393,-184],[2397,-197],[2405,-238],[2419,-295],[2432,-361],[2447,-427],[2462,-500]),
  way(2.41,[2393,-184],[2401,-183],[2409,-199],[2424,-219],[2477,-255],[2543,-306],[2615,-357],[2704,-416],[2785,-475],[2826,-500]),
  way(2.82,[2410,-258],[2422,-257],[2430,-267],[2439,-298],[2440,-342],[2448,-357],[2460,-367]),
  way(2.56,[2419,-295],[2405,-295],[2401,-302]),
  way(2.76,[2434,-370],[2414,-368],[2406,-373],[2404,-382],[2409,-389],[2438,-389]),
  way(2.51,[2454,-461],[2474,-464],[2494,-454],[2500,-449],[2516,-448]),
  way(2.4,[1852.5,-126],[1882,-126],[1988,-126],[2014,-129],[2030,-135],[2044,-145],[2076,-177],[2100,-192],[2122,-204],[2160,-205],[2191,-208],[2253,-194],[2327,-181],[2363,-179],[2393,-184]),
  way(4.35,[1907,204.8],[1904,191],[1899,177],[1901,116],[1905,81],[1914,43],[1921,8],[1933,-27],[1942,-43],[1962,-70],[1983,-94],[2023,-111],[2051,-120],[2087,-125],[2125,-126],[2178,-119],[2186,-120],[2190,-127],[2200,-145],[2210,-157],[2222,-166],[2238,-170],[2265,-168],[2298,-163]),
  way(3.72,[1850,-101],[1880,-99],[1929,-91],[1959,-92],[1983,-94]),
  way(1.85,[1780,228],[1804,228],[1825,219],[1845,207],[1878,186],[1899,177],[1940,168],[1972,159],[1994,148],[2045,118],[2076,99],[2095,83],[2103,65],[2107,50],[2121,8]),
  way(2.7,[2046,141],[2038,125],[2039,119],[2045,118],[2062,123],[2096,106],[2130,88],[2156,72],[2185,56],[2219,44]),
  way(4.65,[2381,-46],[2370,-57],[2360,-70],[2349,-82],[2316,-102],[2287,-116],[2255,-126],[2227,-129],[2205,-125],[2195,-120],[2190,-112],[2189,-101],[2190,-84],[2183,-67],[2183,-51],[2185,-34],[2191,-28],[2204,-27]),
  way(3.47,[2190,-84],[2198,-85],[2206,-94],[2209,-104],[2213,-126]),
  way(2.26,[2244.92,2],[2242,-4],[2256,-14],[2295,-25],[2319,-42],[2340,-65],[2350,-71],[2360,-70]),
  way(1.9,[2238,-170],[2238,-140],[2290,-137],[2335,-125],[2355,-115],[2387,-114]),
  way(2.24,[2178,-119],[2180,-102],[2177,-94]),
  way(1.9,[2087,-125],[2083,-108],[2061,-104],[2041,-95],[2032,-85],[2026,-66],[2031,-41],[2041,-13],[2060,37],[2095,83]),
  way(1.83,[2083,-108],[2099,-96],[2106,-77],[2103,-57],[2105,-18],[2111,19],[2121,36],[2142,46],[2177,47],[2200,40],[2211,27],[2213,-14],[2204,-27],[2170,-26],[2145,-24],[2133,-18],[2127,-7],[2121,8],[2107,28]),
  way(2.65,[2170,-26],[2174,1]),
  [circle(2175.6,9.3,8.3),2.14,false],
  way(2.12,[2177,17.4],[2179,46.9]),
  way(1.98,[2204,-27],[2220,-21],[2256,-14]),
  way(2.33,[2206,-94],[2217,-76],[2222,-49],[2229,-13],[2236,1],[2244.92,2])
]

// OS 25-inch, 3 pixels/m from SP 52520 06320. The later sheet shows
// Morrell Avenue and a cabinet factory. Retain the original road junction
// and the brewery, taken over by Hall's in 1896. Elevations inferred.
export const clementPoint=([x,z])=>[1520+x/3,180+z/3]
const lane=(w,...points)=>[points.map(clementPoint),w,true]
export const linkRoads=[
  lane(5.2,[266,807],[215,724],[151,612],[88,511],[76,484]),
  lane(6.1,[396,716],[337,611],[260,496],[189,397],[150,337]),
  lane(4.3,[88,511],[202,435]),
  lane(3.9,[164,315],[224,281],[257,245],[285,198],[306,142],[323,101]),
  lane(6.2,[285,198],[308,202],[413,245],[541,297],[652,344],[705,351]),
  lane(4.4,[541,297],[508,355],[448,472],[430,495]),
  lane(3.6,[329,595],[438,524]),
  lane(5.3,[493,662],[543,744],[620,818],[648,838],[664,920]),
  lane(4.2,[266,807],[294,860],[337,943])
]

// SP 51000 06500. Graveyard, processional walk and return round the
// church from OS 25-inch. Elevations after NHLE 1369413, heights estimated.
export const churchRoads=[
  [[[1778,232],[1775,239],[1770,238],[1740,225],[1716,214],[1702,209],[1680,208],[1675,206],[1673,201],[1673,190]],3.04,false],
  [[[1716,214],[1716,207],[1738,217],[1740,225]],1.63,false],
  [[[1716,207],[1709.6,204.2],[1717.5,186.4],[1710.6,183.4],[1724.7,151.6],[1705,142.8],[1688.5,179.5],[1692.3,181.2],[1690.4,186.5],[1701,190.8],[1702.6,187.2],[1708.4,189.8],[1710.6,183.4]],2.02,false]
]

// The ferry is upstream of the modern road bridge. On the OS survey the
// western carriage road ends at the field gate. A footpath continues to
// the landing, then resumes on the opposite bank below the Victoria Arms.
// Turn square before the southwest post. The way south leaves the
// deck at its open end before settling along the west lip of the grip.
export const ferryRoads=[
  [[[157,-2234],[273,-2268],[306,-2276],[381,-2282],
    [475,-2311],[525,-2317],[615,-2333],[639,-2338]],5.26,false],
  [[[639,-2338],[679,-2372],[728,-2415],[775,-2458],[799,-2481],[800.1,-2483],[804,-2483],[809,-2483],[866,-2476],
    [903,-2472],[934,-2469]],1.82,false],
  [[[958,-2469],[966,-2469],[983,-2473],[994,-2473.5],[1000,-2474],[999,-2480],[1008,-2487],[1032,-2489],
    [1116,-2495],[1161,-2498],[1274,-2486],[1425,-2472],[1481,-2455],[1558,-2430]],1.91,false],
  [[[999,-2480],[990,-2540],[980,-2624],[959,-2720],[936,-2800]],1.57,false],
  [[[1000,-2474],[1001,-2424],[985,-2398],[972,-2352],[955,-2298],
    [917,-2225],[889,-2157],[843,-2068],[771,-1877],[747,-1824],[711,-1745]],1.46,false],
  [[[157,-2234],[167,-2318],[169,-2484],[126,-2590],[87,-2700]],1.64,false],
  [[[639,-2338],[634,-2394],[627,-2464],[622,-2491],[620,-2508],[612.5,-2524]],1.58,false],
  [[[804,-2483],[803.7,-2481.7],[801,-2479],[801,-2354],[801,-2187],[623,-2160]],1.38,false]
]
