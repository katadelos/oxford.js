import {broadleaf,willow,shrub,gardenTree} from '../../landscape/trees.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {division} from '../../landscape/v2/parcelsPlan.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {current} from '../../landscape/v2/season.js'
import {path,oval} from '../../landscape/cover.js'
import {reaches} from '../../water/valley.js'
import {mitres} from '../../survey/streetProfile.js'
import {run,groundLevel} from '../../architecture/range.js'
import {marstonNursery} from './marstonFieldsNursery.js'
import {planting,field,allotments} from './marstonFieldsGrowth.js'

// 1913. NLS OS 25-inch, Marston (SP 52 08/09) and Cherwell (SP 52 07).
// The 1914 Kelly's Marston entry describes chiefly pasture on loam and
// clay over gravel and clay, also wheat and barley. No crop return by
// parcel. Reserve cereals for a little of the better-drained land. Keep
// the western grass run down from Mill Lane and the long eastern meadows.
// The cover masks also retire automatic cereal rows inside these closes.
function villageFields(rows){
  // 43, 59, 78 and 82. The footpath to the Ferry crosses the first
  // hedge obliquely. Back Lane follows the EAST side of the large close.
  field('corn',[[1469,-2609],[1644,-2609],[1680,-2543],[1629,-2522],
    [1637,-2479],[1578,-2464],[1557,-2440],[1530,-2472],[1493,-2538]],-.258,3.34)
  field('grazed',[[1395,-2609],[1449,-2609],[1495,-2507],[1543,-2441],
    [1557,-2435],[1565,-2416],[1458,-2393],[1425,-2472]])
  field('mead',[[1295,-2609],[1392,-2609],[1424,-2474],[1458,-2393],
    [1411,-2382],[1377,-2185],[1295,-2172]],-.16,8)
  field('grazed',[[1411,-2382],[1559,-2414],[1571,-2397],[1584,-2284],[1578,-2221],[1377,-2185]])
  field('hay',[[1423,-2191],[1578,-2221],[1580,-2177],[1602,-2068],[1420,-2041]],-.88,7.8)
  field('lea',[[1295,-2172],[1377,-2185],[1423,-2191],[1420,-2041],[1295,-2027]],1.56)
  field('grazed',[[1427,-2040],[1601,-2068],[1609,-2038],[1434,-1999]])
  // 104–106 and the small grazing plots 83, 100 and 102.
  field('hay',[[1434,-1999],[1609,-2038],[1658,-2026],[1658,-1946],[1661,-1825],
    [1644,-1815],[1590,-1804],[1444,-1796]],1.53,8.34)
  field('mead',[[1295,-2027],[1423,-2041],[1444,-1796],[1420,-1781],[1316,-1749],[1295,-1724]],-1.24)
  field('lea',[[1608,-2126],[1685,-2138],[1743,-2128],[1750,-2092],
    [1728,-2084],[1692,-2088],[1630,-2076]],-.23)
  field('grazed',[[1632,-2075],[1691,-2087],[1711,-2084],[1709,-2057],[1643,-2057]])
  field('grazed',[[1675,-2031],[1758,-2029],[1777,-1986],[1751,-1979],[1675,-1982]])
  field('mead',[[1673,-1925],[1748,-1927],[1755,-1862],[1784,-1870],
    [1753,-1798],[1704,-1798],[1670,-1806]],1.54)
  for(const line of [
    [[1476,-2603],[1540,-2606],[1603,-2608]],
    [[1512,-2517],[1604,-2541],[1634,-2549]],
    [[1530,-2485],[1618,-2508]],[[1546,-2467],[1574,-2474],[1622,-2487]]
  ])rows.fringe('corn',line)

  // 68–69 behind the vicarage. 154 and 155 drain towards 153.
  field('grazed',[[1788,-2466],[1943,-2472],[1930,-2417],[1810,-2416]])
  field('lea',[[1810,-2416],[1930,-2417],[1909,-2332],[1893,-2378],[1851,-2381]],-.01)
  field('mead',[[1909,-2332],[1946,-2471],[2070,-2468],[2104,-2509],
    [2076,-2305],[2014,-2303],[1967,-2310]],1.726,8.3)
  field('damp',[[1907,-2608],[2121,-2608],[2104,-2509],[2070,-2468],[1907,-2474]])
  field('hay',[[2122,-2609],[2318,-2609],[2326,-2463],[2238,-2395],
    [2130,-2328],[2083,-2303]],1.94,8.75)
  // 90, 152 and 153. Old Marston draft appraisal pp.46–47 records
  // ridge and furrow under hay. Court Place's present allotment site
  // dates from the mid C20, distinct from 66 and 122 on this sheet.
  field('grazed',[[1772,-2263],[1855,-2287],[1880,-2317],[1937,-2303],
    [1914,-2209],[1773,-2238]])
  field('damp',[[1914,-2209],[1937,-2303],[1973,-2294],[2067,-2283],
    [2040,-2194],[1961,-2204]])
  field('hay',[[1775,-2055],[1801,-2087],[1854,-2104],[1858,-2218],
    [1961,-2204],[2040,-2194],[1969,-2072],[1924,-1987],[1857,-2014],[1774,-2041]],-.68,8.9)
  field('mead',[[1803,-2036],[1855,-2014],[1922,-1985],[1887,-1950],[1845,-1969],[1812,-1989]],.4)
  // 148–151 and 160. Leave the two crossing paths unplanted.
  field('grazed',[[2040,-2194],[2067,-2283],[2093,-2287],[2210,-2356],[2335,-2432],
    [2335,-2204],[2195,-2181],[2018,-2146]])
  field('hay',[[2018,-2146],[2136,-2164],[2105,-1957],[1945,-2002]],.389,7.8)
  field('lea',[[2136,-2164],[2335,-2194],[2335,-1904],[2206,-1919],[2105,-1957]],1.68)
  field('mead',[[1945,-2002],[2105,-1957],[2206,-1919],[2199,-1819],
    [2116,-1857],[1922,-1919],[1894,-1936]],.34)
  field('hay',[[1917,-1914],[2116,-1857],[2199,-1819],[2190,-1744],[2037,-1774],[1903,-1815]],.283,8)
  field('grazed',[[1903,-1814],[2037,-1774],[2190,-1744],[2192,-1663],[2120,-1685],
    [2013,-1718],[1920,-1740],[1847,-1748],[1897,-1777]])
}

function southFields(){
  // 114–119. The line through 116 finishes on a skew cross fence.
  field('damp',[[1295,-1677],[1325,-1730],[1420,-1771],[1480,-1785],
    [1599,-1788],[1541,-1499],[1295,-1461]])
  field('hay',[[1599,-1788],[1679,-1794],[1632,-1555],[1541,-1499]],1.785,5.37)
  field('grazed',[[1679,-1794],[1741,-1770],[1727,-1717],[1709,-1650],
    [1699,-1597],[1632,-1555]])
  field('lea',[[1756,-1763],[1838,-1745],[1860,-1739],[1833,-1561],
    [1731,-1567],[1721,-1602],[1733,-1682]],1.796)
  field('mead',[[1860,-1739],[1920,-1740],[1906,-1611],[2055,-1576],[1967,-1478],
    [1933,-1458],[1916,-1555],[1833,-1561]],.244)
  field('hay',[[1920,-1740],[2013,-1718],[2120,-1685],[2112,-1639],[2055,-1576],[1906,-1611]],.238,7.2)
  // Cherwell 121, 123, 124, 142 and 144. Unbroken grazing to the
  // brook. On its south bank the F.P. is entirely outside allotment 122.
  field('grazed',[[1731,-1567],[1833,-1561],[1916,-1555],[1933,-1458],
    [1876,-1424],[1848,-1418],[1792,-1385],[1745,-1536]])
  field('mead',[[1541,-1499],[1699,-1597],[1766,-1384],[1711,-1335],[1642,-1290]],1.132,8)
  field('damp',[[1295,-1461],[1541,-1499],[1642,-1290],[1545,-1244],[1409,-1165],[1295,-1140]])
  field('lea',[[1506,-1197],[1642,-1280],[1758,-1345],[1777,-1361],[1790,-1347],[1660,-1150],[1564,-1144]],-.927)
  field('grazed',[[1791,-1371],[1839,-1395],[1906,-1425],[1968,-1477],
    [2071,-1392],[1995,-1256],[1975,-1262],[1888,-1303],[1813,-1345]])
}

const thorn={hawthorn:.72,blackthorn:.19,hazel:.09}
const scrub={blackthorn:.53,hazel:.24,hawthorn:.23}
const grass={colour:'#848841',height:.285*current.growth,priority:4}
const worn={colour:'#937857',height:0,priority:16}

// OS solid lines. Long stretches already have the outer-field trace in
// data/fields. Keep that distant planting on exact divisions. On these
// runs restore a bank and lay thorn at gates, the road and the field
// returns, retaining the original southern ends on the Cherwell sheet.
function enclosures(s,rows){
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
  hedge('153-lane',[[1944,-2298],[1974,-2296],[2015,-2289],[2069,-2284]],[[81,4.3]])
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
  farmlandV2(s,{parcels:[],boundaries,paths:[],cropAngle:0})
  // Work back from the same cut as the hanging post. The sward wears
  // through at the threshold and recovers on the way into the field.
  const {gates,runs}=division([],boundaries)
  for(const {from:[a,b],to:[x,z]} of gates){
    const u=(a+x)/2,v=(b+z)/2,bearing=Math.atan2(z-b,x-a),w=Math.hypot(x-a,z-b)
    oval(u,v,w*.61,2.33,bearing,{colour:'#948355',height:.047,priority:6})
    oval(u,v,w*.37,1.75,bearing,{colour:'#89714d',height:0,priority:7})
  }
  for(const {points,kind} of runs){
    if(kind==='ditch')rows.fringe('rush',points)
  }
  for(const [line,h] of [
    [[[1741,-2609],[1755,-2555]],1.61],
    [[[1907,-2472],[1943,-2471],[1929,-2417]],1.5],
    [[[1910,-2331],[1916,-2359],[1929,-2417]],1.34],
    [[[1881,-1952],[1922,-1986]],1.52]
  ])laidHedge(s,line,h,{management:'trimmed',species:thorn})
  for(const line of [
    [[1450,-2602],[1473,-2555],[1494,-2510],[1510,-2484]],
    [[1532,-2469],[1556,-2442]],[[1714,-1621],[1710,-1597],[1715,-1573]],
    [[1744,-1535],[1773,-1438]],[[1794,-1374],[1814,-1348],[1846,-1330]],
    [[1900,-1299],[1974,-1265]],[[1856,-1301],[1810,-1327]],
    [[1805,-2448],[1900,-2459]],[[1912,-2328],[1972,-2311],[2051,-2304]],
    [[2158,-2346],[2200,-2372]],[[2040,-1914],[2118,-1889]],
    [[1432,-2038],[1541,-2055]],[[1785,-1275],[1744,-1209]]
  ]){
    path(line,1.9,grass)
    rows.fringe('bank',line)
  }
}

// Leave a walk beside the step. A vertical grip, the high tread pegged
// into the cheeks and two lower boards form the field stile.
function stile(a,b,x,z){
  const f=run(a,b,x,z),w=f.w
  const timber='#71583c',tread='#9c8058'
  for(const k of [-1,1]){
    const u=k*w/2,y=groundLevel(f,u,0)
    f.box(u,y+.55,0,.129,1.38,.128,timber)
    for(const h of [.28,.66,1.04])f.beam(u,y+h,0,0,groundLevel(f,0,0)+h,0,.088,timber)
    f.box(-.15,groundLevel(f,0,k*.47)+.25,k*.47,.69,.08,.241,tread)
    f.box(-.15,groundLevel(f,0,k*.47)+.078,k*.47,.141,.39,.124,timber)
  }
  f.box(.24,groundLevel(f,.24,0)+.76,0,.105,1.71,.111,timber)
  f.box(-.15,groundLevel(f,-.15,0)+.554,0,.653,.077,1.31,tread)
  f.obstacle(0,0,w,.21)
  oval(...f.survey(0,0),.88,1.26,-f.yaw,worn)
}

function paths(){
  const line=(points,w)=>{
    path(points,w+.91,{colour:'#8d8b4b',height:.071,priority:14})
    path(points,w,worn)
  }
  // The shared glebe hedge turns across the west side of the northern
  // pecks. Terminate the farm spur at that close. Enter 66 independently
  // from the south through 68 rather than routing through the hedge.
  line([[1719,-2541],[1735,-2545],[1751,-2549]],1.64)
  line([[1752,-2609],[1761,-2552],[1764,-2549],[1770,-2548]],1.78)
  line([[1807,-2422],[1822,-2416],[1847,-2401],[1852,-2403],[1869,-2444],
    [1879,-2470],[1879,-2473],[1847,-2474]],1.41)
  line([[1577,-2221],[1574,-2206],[1518,-2159],[1465,-2110],[1421,-2043],[1397,-1978],
    [1363,-1894],[1325,-1800],[1299,-1743]],1.33)
  line([[1590,-2202.49],[1584,-2202],[1574,-2206]],1.55)
  line([[1767,-2057],[1780,-2061],[1819,-2072],[1856,-2092],[1898,-2126],[1961,-2204],
    [2032,-2250],[2074,-2287],[2086,-2296]],1.47)
  line([[1937,-2310],[1942,-2294],[1951,-2269],[1958,-2230],[1961,-2204],[2018,-2146],
    [2115,-2047],[2175,-1971],[2207,-1922],[2202,-1857]],1.34)
  line([[1960,-1907],[2026,-1887],[2119,-1862],[2202,-1848]],1.16)
  stile(1751.1,-2550.4,1752.4,-2550.5)
  stile(1578,-2221,1579,-2220.3)
  stile(1945,-2299,1944,-2298)
  stile(2073,-2283,2074.2,-2283.5)
  stile(1422.68,-2043.28,1423.69,-2042.54)
}

function brook(s,rows){
  // Boundary Brook. Use the same bends as the 2.3 m channel cut and
  // shrink the rush bands before the Oxford Road and F.B. parapets.
  const {points}=reaches.find(({points:[[x,z]]})=>x===1166&&z===-647)
  const line=points.filter(([a])=>a>=1495&&a<=2120)
  const normals=mitres(line)
  function bank(start,end,side){
    const offset=d=>line.map(([x,z],i)=>[x+side*d*normals[i][0],z+side*d*normals[i][1]]).slice(start,end)
    path(offset(4.1),4.9,{colour:'#6e7c46',height:.407*current.growth,priority:6})
    path(offset(2.7),1.61,{colour:'#83734c',height:.07*current.growth,priority:7})
    rows.fringe('rush',offset(3.32),1.35)
    rows.fringe('bank',offset(5.24),1.24)
  }
  const crossing=line.findIndex(([x])=>x>=1763)
  for(const k of [-1,1]){
    bank(0,crossing,k)
    bank(crossing+3,line.length,k)
  }
  // POX0101610, Minn c.1900 at New Marston Ferry, shows open grazing
  // between groups of pollards. The canopy gaps and ages here are
  // choices. The drooping willow form carries a knuckle and cut stems.
  for(const [a,b,h] of [
    [1569,-1248,8],[1596,-1271,7],[1629,-1284,10],[1652,-1284,7],
    [1687,-1323,8],[1726,-1330,8],[1748,-1347,7],[1805,-1389,7],
    [1824,-1387,9],[1847,-1414,7],[1870,-1420,9],[1910,-1436,8],
    [1943,-1454,8],[1971,-1476,7],[2011,-1487,10],[2045,-1539,8],
    [2083,-1571,6],[2112,-1619,7]
  ])willow(s,a,b,h)
}

export function marstonFields(s){
  const rows=planting(s)
  marstonNursery()
  villageFields(rows)
  southFields()
  enclosures(s,rows)
  allotments(s,rows)
  paths()
  brook(s,rows)
  for(const [x,z,h] of [
    [1582,-1698,9],[1651,-1637,7],[1614,-1544,11],[1667,-1575,6],
    [1731,-1727,8],[1711,-1662,10],[1726,-1642,7],[1702,-1587,8],
    [1741,-1566,7],[1785,-1563,9],[1850,-1673,8],[1915,-1685,10],
    [1933,-1468,8],[1741,-1454,10],[1761,-1460,6],[1778,-1418,8],
    [1687,-1190,7],[1740,-1275,8],[1825,-1322,7],[1851,-1324,9],
    [1895,-1300,8],[1911,-1276,7],[1944,-1276,10],[1958,-1224,8],
    [1924,-1164,6],[2018,-1295,10],[2071,-1379,8],[2112,-1381,7],[2118,-1352,8],
    [1478,-2574,11],[1494,-2515,13],[1531,-2459,12],[1431,-2384,10],
    [1411,-2372,9],[1483,-2207,11],[1554,-2215,13],[1433,-1977,9],
    [1557,-1807,9],[1663,-1826,12],[1748,-2574,8],[1785,-2559,7],
    [1867,-2575,11],[1908,-2492,8],[1936,-2467,10],[1924,-2321,12],
    [2007,-2289,10],[2051,-2305,12],[2120,-2306,9],[2174,-2339,13],
    [2241,-2396,9],[2256,-2385,11],[1965,-2084,11],[1899,-2117,9]
  ])broadleaf(s,x,z,h)
  for(const [x,z,h] of [[1648,-1296,2.2],[1651,-1297,1.7],[1755,-1353,1.38],
    [1812,-1391,2.7],[1816,-1394,2.18],[1913,-1438,1.53],[1923,-1443,1.7],
    [1773,-2549,1.21],[1691,-1340,2.1],[1954,-2072,2.35],[1939,-2296,1.24]])shrub(s,x,z,h)
  // Orchard symbols on plot 65 end sharply at the allotments.
  for(const [x,z,h] of [[1742,-2539,4.66],[1755,-2528,5.2],[1744,-2520,4.3],
    [1762,-2514,5.2],[1752,-2504,4.8],[1769,-2492,4.1],[1768,-2485,4.9]])
    if(s.free(x,z))gardenTree(s,x,z,h,0x72823b)
  rows.finish()
}
