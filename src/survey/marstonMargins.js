import {forestHedges,londonHedges,hillHedges,bayswaterMarsh,spinneyWays} from './eastHedges.js'
import {elsfieldMargins} from './elsfieldMargins.js'

// OS 25-inch, Marston SP 52 07–09, 1913 interpretation. Give the
// district and the county one set of lines. Reserve the full division
// including the gate or stile so the automatic trace cannot shut it.
export const thorn={hawthorn:.72,blackthorn:.19,hazel:.09}
const scrub={blackthorn:.53,hazel:.24,hawthorn:.23}

// OS solid lines. Long stretches already have the outer-field trace in
// data/fields. Keep that distant planting on exact divisions. On these
// runs restore a bank and lay thorn at gates, the road and the field
// returns, retaining the original southern ends on the Cherwell sheet.
function village(){
  const boundaries=[]
  function hedge(id,points,gaps=[],management='laid'){
    boundaries.push({id,kind:'hedge',points,gaps,management,species:management==='overgrown'?scrub:thorn})
  }
  function ditch(id,points,gaps=[]){boundaries.push({id,kind:'ditch',points,gaps})}
  // The two timber crossings share a landing between the banks.
  // Neither hedge continues over the decks or onto the path beside them.
  hedge('west-117',[[1747,-1781],[1727,-1717],[1709,-1650],[1699,-1597],[1716,-1533]],[[44,4.1]])
  hedge('east-119',[[1755,-1760],[1733,-1682],[1724,-1637],[1721,-1602],[1729,-1574]],[[152,3.83]],'trimmed')
  hedge('yard-end',[[1731,-1566],[1733,-1558]])
  hedge('carts-west',[[1724,-1510],[1758,-1403],[1764,-1393]],[[58,3.96]],'trimmed')
  hedge('yard-east',[[1743,-1534],[1776,-1434],[1789,-1386]],[[33,3.64]])
  hedge('brook-east',[[1791,-1371],[1805,-1352],[1813,-1345],[1888,-1303],[1975,-1262]],[[74,3.92]])
  // The roadside owner hangs the gate on this pair of posts.
  hedge('allotment-road-west',[[1791,-1347],[1807,-1331],[1876,-1296]],[],'trimmed')
  hedge('allotment-road-east',[[1880,-1294],[1882,-1290],[1937,-1263],[1969,-1248]],[],'trimmed')
  hedge('allotment-west',[[1790,-1347],[1771,-1324],[1702,-1215],[1660,-1150]],[[157.6,3.42]])
  // Keep the headland against the west verge. The old last station
  // (1924,-1152) is in the middle of the metalling at this scale.
  hedge('allotment-east',[[1969,-1248],[1959,-1229],[1936,-1190],[1918.7,-1152]],[[92,3.74]])
  hedge('junction',[[1950,-1183],[1987,-1248],[2004,-1241]],[[48,3.35]],'trimmed')
  hedge('junction-east',[[2020,-1236],[2118,-1201]],[[74,4.2]])
  hedge('copse',[[1995,-1256],[2061,-1368],[2078,-1386],[2118,-1392]],[[111,3.53]])
  // The cut corners and offset traces above the brook suggest wet bottoms.
  // Restore the main divisions but leave the secondary thorn to the base.
  hedge('116-end',[[1599,-1787],[1591,-1740],[1552,-1560],[1541,-1499]],[[19,3.61]],'overgrown')
  hedge('117-end',[[1676,-1776],[1675,-1740],[1632,-1555]],[[54,3.67]])
  hedge('123-head',[[1550,-1506],[1632,-1555],[1697,-1594]],[[125,4.2]])
  ditch('124-drain',[[1541,-1499],[1550,-1478],[1642,-1290]])
  hedge('121-south',[[1732,-1567],[1833,-1561],[1916,-1555],[1933,-1458]],[[54,3.86]])
  ditch('119-drain',[[1833,-1561],[1860,-1739]],[[131,4.35]])
  ditch('147-south',[[1842,-1745],[1903,-1742],[1920,-1740],[2013,-1718],[2120,-1685]])
  hedge('147-north',[[1920,-1740],[1906,-1611],[2055,-1576]],[[143,3.81]],'overgrown')
  hedge('144-return',[[1968,-1477],[2054,-1406],[2066,-1396]],[[66,4.36]],'overgrown')
  // Narrow common approach north of Butts Lane, open side into 66.
  hedge('66-west',[[1767,-2547],[1789,-2470]],[[12,3.24]])
  hedge('66-south',[[1790,-2467],[1903,-2471]],[[89,3.11]],'trimmed')
  hedge('66-east',[[1903,-2471],[1906,-2579]],[[67,3.67]],'overgrown')
  hedge('66-north',[[1767,-2553],[1867,-2573],[1906,-2579]])
  hedge('green-end',[[1726,-2547],[1678,-2541],[1629,-2522]])
  // Farm returns clear of the footway at (1558,-2430).
  hedge('43-road',[[1464,-2609],[1487,-2559],[1508,-2514],[1534,-2470],[1559,-2443]],[[59,4.33]])
  hedge('59-road',[[1451,-2604],[1474,-2556],[1495,-2511],[1522,-2467],[1531,-2451]],[[79,3.96]],'trimmed')
  hedge('78-north',[[1413,-2381],[1458,-2394],[1552,-2415]],[[122,4.11]],'overgrown')
  hedge('78-west',[[1412,-2383],[1377,-2185]])
  hedge('82-top',[[1377,-2185],[1576,-2222]],[[116,4.1]])
  hedge('104-end',[[1423,-2041],[1602,-2068]],[[166,3.77]],'overgrown')
  hedge('105-mouth',[[1453,-1798],[1490,-1802],[1572,-1808],[1633,-1814]],[[67,4.69]])
  // 153 and 154. Two sets of converging footpath pecks on the OS.
  hedge('153-west',[[1935,-2300],[1915,-2209]],[[46,3.7]],'trimmed')
  hedge('153-lane',[[1948,-2297.8],[1974,-2296],[2015,-2289],[2069,-2284]],[[77,4.3]])
  hedge('154-lane',[[1911,-2326],[1969,-2309],[2018,-2304],[2060,-2301]],[[70,4.11]],'overgrown')
  hedge('160-lane',[[2094,-2292],[2181,-2343],[2245,-2380],[2320,-2426]],[[35,4.4],[181,3.91]])
  hedge('156-lane',[[2086,-2302],[2150,-2340],[2210,-2375],[2304,-2432]],[[104,3.64]],'trimmed')
  // Break the banks on the actual diagonal paths. The first is an
  // acute crossing just short of the lane so carry the cut right out.
  ditch('153-east',[[2068,-2284],[2037,-2194],[2018,-2146],[1945,-2002],[1900,-1941]],[[5,10],[146.81,4.7]])
  ditch('152-west',[[1858,-2217],[1855,-2107],[1803,-2087],[1786,-2067]])
  hedge('149-bank',[[1917,-1914],[2029,-1885],[2116,-1857],[2199,-1819]],[[38,4.21],[234,3.17]],'overgrown')
  // Short post-and-rail ties to the stiles. Leave the wicket clear.
  for(const [id,a,b] of [
    ['82',[1579,-2220.3],[1586,-2221]],['153',[1945,-2299],[1948,-2297.8]],
    ['66',[1751.1,-2550.4],[1750,-2557]],['104',[1423.69,-2042.54],[1423,-2041]],
    ['160',[2074.2,-2283.5],[2094,-2292]]
  ])boundaries.push({id:'stile-'+id,kind:'fence',points:[a,b],gaps:[]})
  return boundaries
}
export const oldBanks=village()
export const glebeReturns=[
  [[[1741,-2609],[1755,-2555]],1.61],
  [[[1907,-2472],[1943,-2471],[1929,-2417]],1.5],
  [[[1910,-2331],[1916,-2359],[1929,-2417]],1.34],
  [[[1881,-1952],[1922,-1986]],1.52]
]

// SP52 06–07. The mead divisions follow the long channel bends.
// Split the three hedge lines on the pecked mead path at the stiles.
// Keep the avenues and pollard stools away from these openings.
export const meadHedges=[
  [[1859,-180],[1950,-195],[2074,-218],[2140,-247]],
  [[1271,-766],[1390.5,-684.34]],[[1394.9,-681.32],[1410,-671],[1569,-559],[1691,-494],[1829,-469]],
  [[1312,-839],[1446,-762.7]],[[1451.35,-759.63],[1463,-753],[1500,-724]],
  [[1511,-859],[1652,-757]],
  [[1335,-984],[1504,-911],[1506.65,-909.7]],[[1511.34,-907.4],[1622,-853],[1742,-802]]
]

function newMarston(){
  const boundaries=[]
  function verge(points,management='trimmed',kind='hedge'){
    let at=0
    const gaps=[]
    for(let i=1;i<points.length;i++){
      const [x,z,width]=points[i],[a,b]=points[i-1]
      at+=Math.hypot(x-a,z-b)
      if(width)gaps.push([at,width+.2])
    }
    boundaries.push({points:points.map(([a,b])=>[a,b]),gaps,kind,management,
      width:kind==='fence'?.18:management==='laid'?.82:1.02,
      species:management==='laid'?{hawthorn:8,blackthorn:2}:{blackthorn:3,hazel:2,hawthorn:6}})
  }
  verge([[1914,-1139],[1890,-1091],[1876,-1062,4.2],[1869,-1047],[1858,-1007],[1851,-975]],'laid')
  verge([[1829,-845],[1830,-841,3.8],[1830,-828],[1829,-804],[1829,-781]],'trimmed','fence')
  verge([[1829,-781],[1829,-733],[1830.5,-704,4],[1834,-656],[1837,-611]])
  // Two entrances into the allotments and a narrower cross path
  // between them and the last garden hedge above the turn.
  verge([[1721,-651],[1710,-640],[1704,-644]],'laid')
  verge([[1697,-647],[1674,-663],[1661.7,-670,3.6],[1650,-680],[1615,-706],
    [1595,-722,3.6],[1575,-736],[1566,-742]],'laid')
  verge([[1863,-184],[1863,-203],[1857,-245],[1854.7,-273,4],[1855,-302],[1858,-352],
    [1856,-380],[1854.2,-401.5,4.4],[1850,-444],[1850,-454],[1865,-455]])
  // The transverse stock fence continues the step on William's
  // eastern boundary. Split it for passage between the hay closes.
  verge([[2139,-410],[2141,-370],[2102,-370],[2054,-369],[2038,-368,4.3],
    [1952,-365],[1860,-362]],'trimmed','fence')
  // Shallow grassed grips on the wet side. The two spoil lips are
  // broken where the pecked footpath crosses the field division.
  const grip=points=>boundaries.push({points,gaps:[],kind:'ditch'})
  grip([[1277,-762],[1369,-696],[1384,-685]])
  grip([[1394,-678],[1412,-664],[1474,-620],[1543,-571]])
  grip([[1293,-512],[1325,-497],[1374,-471],[1458,-429],[1525,-392]])
  return boundaries
}
export const newBanks=newMarston()

// Back Lane itself has planted banks in oldMarstonLanes. Break the
// return beside 65 for the stile and the pecked way to the allotments.
export const villageHedges=[
  [[1646,-2047],[1711,-2049]],
  [[1604,-2412],[1580,-2480],[1660,-2497],[1679,-2548],[1749,-2556]],[[1794,-2462],[1804,-2440],[1848,-2406]],
  [[1856,-2338],[1877,-2362],[1899,-2347],[1903,-2326]],[[1876,-2317],[1865,-2258],[1805,-2241],[1777,-2090]],
  [[1604,-2197],[1652,-2203]],[[1720,-2120],[1745,-2113]],[[1749,-2097],[1760,-2061]],
  // 105 is undivided. Both returns start on the east side of the
  // green, clear of Back Lane at 100 and 98 (Marston plate).
  [[1767,-2032],[1767,-1994],[1740,-1992],[1672,-1996]],
  [[1740,-1937],[1670,-1937]],[[1608,-1801],[1554,-1800],[1499,-1792],[1389,-1770]],
  [[1704,-2030],[1702,-1992],[1734,-1987],[1762,-1986]],
  [[1740,-1961],[1742,-1934],[1750,-1914],[1755,-1862]],
  [[1796,-1876],[1829,-1869],[1843,-1864],[1854,-1896]],
  [[1859,-1943],[1847,-1902],[1843,-1869],[1827,-1845],[1797,-1797]],
  [[1747,-1781],[1701,-1793],[1677,-1798],[1643,-1803]],
  [[1757,-1804],[1777,-1859],[1783,-1872]],
  [[1887,-1861],[1903,-1857],[1899,-1825],[1897,-1807],[1886,-1782]],
  [[1873,-1822],[1845,-1831],[1827,-1842]]
]

// Marston Ferry. Keep the field gate and the fold between the two
// returning lines at the inn. The low hedges beside the yard are cut.
export const ferryHedges=[
  [[[596.4,-2522.8],[586.7,-2520.1],[592.1,-2494.52],[611,-2499.1]],1.44],
  [[[592.1,-2494.52],[531,-2480.3],[465,-2471],[424,-2467]],1.1,'laid'],
  [[[164,-2231],[273,-2263.3],[306,-2271.1],[384,-2277.8],[476,-2306.2],
    [525,-2312.5],[615,-2328.2],[642,-2334],[650,-2342]],1.09,'laid'],
  [[[162,-2240.3],[272,-2272.4],[305,-2280.7],[380,-2286.88],
    [473.2,-2315.5],[525,-2321.8],[615,-2337.6],[631,-2340.9]],1.24,'laid',-1],
  [[[631,-2340.9],[627,-2399.2],[619,-2465.7],[616,-2491]],1.32,'laid',-1],
  [[[645.2,-2348.1],[641.2,-2391.2],[634,-2463.3],[624.2,-2501.11]],1.11,'laid'],
  [[[963,-2477],[982,-2479],[996,-2480]],1.04],
  [[[1004,-2471],[1004,-2463],[1020,-2464]],1.12],
  [[[1025,-2464.5],[1045,-2466],[1045,-2486],[1026,-2484.7]],1.38],
  [[[1003,-2418.7],[1018,-2420.6]],.94]
]

// The F.B. carries the diagonal over a double line. The grip turns
// west at the trees below 155. End it east of the south-going walk.
export const ferryGrips=[
  [[637,-2463],[670,-2470],[737,-2481],[803.5,-2492],[864,-2504],[908,-2512]],
  [[803.5,-2492],[803.7,-2484.4]],
  [[803.7,-2479.8],[804,-2453],[804,-2420],[804.2,-2356],[804.2,-2259],[805,-2190]],
  [[626,-2164],[747,-2182],[805,-2190],[841,-2194],[841,-2146]],
  [[905,-2550],[934,-2561],[957,-2571],[960,-2540],[955,-2514]]
]

const along=(points,width=10)=>({points,width,targets:['boundary','standard']})
export const eastMargins=[
  ...elsfieldMargins,
  // Automatic loops close over the footpath symbols in 104, the
  // double pecks in 66 and the narrow end of the 122 allotments.
  // The southern return at Tilehurst is already in newMarston.
  {points:[[1420,-2060],[1449,-2119],[1497,-2118],[1497,-2061],[1432,-2040]],auto:true},
  {points:[[1770,-2547],[1906,-2577],[1903,-2471],[1790,-2467]],auto:true},
  {points:[[1878,-1295],[1969,-1248],[1919,-1151],[1809,-1171]],auto:true},
  {points:[[1941,-910],[1982,-911],[1983,-911],[2048,-919]],width:14,auto:true},
  ...spinneyWays.map(points=>({points,width:8})),
  ...forestHedges.map(([points])=>along(points)),
  ...[...londonHedges,...hillHedges].map(points=>along(points)),
  {points:bayswaterMarsh,targets:['boundary','standard']},
  ...oldBanks.map(b=>along(b.points)),
  ...newBanks.map(b=>along(b.points)),
  ...[...meadHedges,...villageHedges,...ferryGrips].map(points=>along(points)),
  ...[...glebeReturns,...ferryHedges].map(([points])=>along(points)),
  along([[1573,-2400],[1583,-2283],[1590,-2202],[1605,-2128],[1636,-2042],[1667,-2034],[1667,-1833]],18),
  along([[1577,-2221],[1574,-2206],[1518,-2159],[1465,-2110],[1421,-2043],[1397,-1978],[1363,-1894],[1325,-1800],[1299,-1743]],7),
  along([[1391,-684],[1447,-763],[1509,-909]],8),
  along([[775,-2458],[799,-2481],[804,-2483],[866,-2476],[934,-2469]],14),
  along([[966,-2469],[1000,-2474],[1008,-2487],[1161,-2498],[1274,-2486],[1425,-2472],[1481,-2455],[1558,-2430]],10),
  // Automatic rings follow the water line around 155, 50 and 56.
  // Keep the pecked path on the river side of the real divisions.
  {points:[[806,-2489],[909,-2508],[928,-2485],[937,-2440],[948,-2400],
    [934,-2322],[882,-2181],[849,-2152],[843,-2198],[806,-2190]]},
  along([[751,-2667],[794,-2606],[837,-2574],[887,-2536],[914,-2517]],27),
  along([[782,-2669],[817,-2617],[892,-2560],[935,-2524],[960,-2502]],26),
  along([[997,-2418],[983,-2382],[956,-2294],[896,-2172],[861,-2098]],25),
  along([[999,-2480],[990,-2540],[980,-2624],[959,-2720],[936,-2800]],11)
]
