import {spatialIndex} from '../core/spatial.js'
import {pound,lower,sheepwash,lockCut} from '../survey/canalSurvey.js'
// Water beyond the modelled banks, digitised on the projected 25-inch plate.
// Each inset starts at its NW corner in survey metres. One tracing unit is 2 m.
export const worcesterLake=[
  [-161,15],[-177,13],[-198,11],[-217,7],[-231,1],[-244,-8],[-251,-18],[-254,-28],[-251,-36],
  [-242,-46],[-225,-59],[-201,-77],[-196,-82],[-197,-88],[-201,-92],[-211,-91],[-220,-93],
  [-237,-79],[-258,-64],[-281,-49],[-298,-35],[-307,-25],[-308,-19],[-302,-10],
  [-287,3],[-269,18],[-245,29],[-238,29],[-228,27],[-218,25],[-199,24],[-181,24],[-164,25]
]
// Levels relative to the viewer's 64 m datum. Interpolate the falls between
// the existing ferry, lock, Castle Mill and southern river levels.
const clamp=t=>Math.max(0,Math.min(1,t))
const thames=z=>-7.112-2.028*clamp((z-275)/580)
const cherwell=z=>-8.06-1.08*clamp((z+900)/825)
// New Hinksey reservoir. OS Oxford 25-inch depicts the embankment but
// omits the basin. EA DTM 54.75 m pool, checked against Earth from
// (260,1780). Keep the western bank by the original pair of GWR tracks.
export const hinkseyLake=[
  [125,1577],[138,1583],[161,1599],[191,1607],[222,1619],[244,1629],
  [267,1647],[286,1669],[323,1692],[353,1717],[370,1740],[381,1767],
  [391,1808],[404,1850],[413,1881],[417,1924],[413,1942],[402,1951],
  [390,1950],[369,1938],[349,1920],[329,1901],[294,1846],[244,1761],
  [185,1662],[140,1600],[126,1588]
]
export const hinkseyLevel=-9.25
// Steam return pond, not the later municipal boating lake and baths.
export const coolingPond=[
  [297,1637],[298,1626],[303,1621],[323,1605],[335,1588],[341,1585],
  [352,1587],[356,1597],[353,1614],[343,1630],[345,1645],[356,1664],
  [358,1675],[354,1682],[345,1682],[332,1668],[321,1657],[299,1644]
]
export const pondLevel=-8.67
export const lakeLevel=-7.04
export const reaches=[]
function add(points,width,level){
  reaches.push({points,width,level})
}
function inset(a,b,level){
  return (width,...xy)=>{
    const points=[]
    for(let i=0;i<xy.length;i+=2)points.push([a+2*xy[i],b+2*xy[i+1]])
    add(points,width,level)
  }
}

// Port Meadow, Binsey and the approach to Osney Bridge
const meadow=inset(-2200,-2100,thames)
meadow(49,108,-10,128,14,140,61,157,99,160,144,180,185,201,239,217,296,240,342,266,382,302,400,373,406,401,413,433,437,449,475,474,511,494,542,517,609)
meadow(13,199,233,220,259,229,255,221,198)
const osney=inset(-1500,-900,thames)
osney(30,167,9,181,47,198,102,210,122,260,165,276,186,297,242,319,274,393,360,402,379,406,414,426,435,426,453,415,474,404,505)
// Osney plate at 3 px/m. The west bank follows the outer edge of
// East Street, with the channel widening opposite Barrett Street.
add([[-692,110],[-701,134],[-699,160],[-695,201],[-690,248],[-688,270]],17,thames)
add([[-688,270],[-685,290],[-682,330],[-678,367],[-674,407],[-672,436]],14,thames)
add([[-672,436],[-672,460],[-669,487],[-667,520]],19,thames)
// Osney, OS XXXIII.14. The upstream pool divides at the tip of the
// island. Keep the lock chamber separate from the mill head and tail
// races, before the latter was dredged for a marina in the 1970s.
add([[-667,520],[-671,545],[-669,570],[-667,580]],27,thames)
add([[-660,575],[-655,593],[-653,609],[-652,622]],15,thames)
add([[-659,525],[-647,550],[-635,573],[-629,592],[-627,602],
  [-621,615],[-615,625],[-606,637],[-593,656],[-585,666]],8.4,thames)
add([[-652,622],[-631.8,650.2]],5.28,thames)
add([[-631.8,650.2],[-614,672],[-592,696],[-563,721],[-503,761],[-415,821]],14,thames)
add([[-585,666],[-570,685],[-548,703],[-518,722],[-447,764],[-392,805],[-369,826],[-349,850],[-335,873]],12,thames)
osney(13,178,45,269,125,288,151,293,206,308,241,353,302,405,358,422,373,432,414)
osney(14,405,414,369,424,326,428,261,449,216,452,198,478,173,485,131,525,110,528,104,587)
osney(11,110,528,74,506,60,489,39,480,-5,435)

// Botley sheet. Seacourt Stream, its lasher and the mill head above
// Botley Bridge. The two channels join again south of North Hinksey.
add([[-1790,-208],[-1793,-146],[-1814,-88],[-1843,-72],[-1862,-76],
  [-1890,-104],[-1910,-102],[-1932,-62],[-1961,-13],[-1941,27],
  [-1941,67],[-1946,90],[-1945,148],[-1947,204],[-1946,232]],10,thames)
add([[-1946,232],[-1945.4,241],[-1959,274],[-1945,320],[-1940,425],
  [-1890,500],[-1821,590],[-1790,673]],4.6,thames)
add([[-1946,90],[-1903,92],[-1883,119],[-1904,159],[-1886,193],
  [-1910,205],[-1935,206],[-1920,244],[-1924,262],[-1909,293],
  [-1904,340],[-1857,390],[-1822,457],[-1800,507],[-1824,550],
  [-1813,562],[-1742,548],[-1728,578],[-1754,645],[-1790,673],
  [-1702,781],[-1581,887]],6.5,thames)
// The shorter relief arches opened onto seasonal flood pools.
add([[-1643,255],[-1621,259]],14,thames)
add([[-1640,220],[-1617,217]],6,thames)
// Bulstake Stream from the Binsey branch to the split at the ferry.
add([[-1635,-212],[-1608,-132],[-1510,-30]],11,thames)
add([[-1280,156],[-1293,181],[-1309,271],[-1293,329],[-1292,442],
  [-1317,508],[-1316,544],[-1252,569],[-1246,592],[-1275,630],
  [-1280,656],[-1212,660]],13,thames)
add([[-1280,656],[-1256,689],[-1228,706],[-1181,764],[-1122,825],
  [-1096,871],[-1046,892],[-978,1068]],8,thames)

// The Oxford Canal and the Castle Mill Stream above Hythe Bridge
// OS north ward inset, towpath bend at the swing bridge and the
// narrower cutting beneath bridge 240. Keep the water at pound level.
add([[-746,-2110],[-626,-1868],[-571,-1800],[-555.5,-1741],[-552.4,-1700],[-555,-1683],
  [-540.3,-1629],[-531,-1560],[-526,-1508],[-524,-1434],
  [-521.5,-1415,7],[-522,-1407,5],[-522,-1400,5],[-521,-1393,7],[-518,-1379],[-522,-1335],[-535,-1258],[-552,-1200],
  [-561,-1139],[-578,-1096],[-590,-1060],[-594,-1010],pound[0]],10,()=>-6.632)
add(pound,10,()=>-6.632)
export const basin=[[-144.4,160],[-135,178],[-103,206],[-88,215],[-60,226],[-29,233],[6,245]]
export const berth=[[-135,178],[-118,178],[-102,175]]
add(basin,10,()=>-6.632)
add(berth,8,()=>-6.632)
add(lower,17,()=>-7.112)
add(sheepwash,14,()=>-7.112)
export const lockLevel=z=>-6.632-.48*clamp((z+136)/27)
add(lockCut,4.6,lockLevel)

// Osney Lock, mill race and the split around the railway bridge
const lock=inset(-1200,200,thames)
add([[-415,821],[-380,854],[-378,864],[-306,878]],23,thames)
add([[-306,878],[-255,857],[-213,847],[-178,845],[-150,850],[-135,863],[-130,882],[-132,912],[-125,932],[-104,950],[-66,971],[-35,989],[-14,995],[3,989],[24,970],[61,922],[91,895],[148,866]],32,thames)
lock(31,674,333,687,320,695,317.5)
// Western weir and towpath arm below Osney Lock.
add([[-675,573],[-677,586],[-675,596],[-675,605],[-682,614],[-689,622]],12,thames)
// Sluice cut and broad pool below the weir, with the narrow tongue
// of land west of the lock. The spillway rejoins below the tail gates.
add([[-677,538],[-691,556],[-705,578],[-711,601],[-714,618],[-708,640]],7,thames)
add([[-710,610],[-696,607],[-683,605],[-675,605]],13,thames)
add([[-701,607],[-706,628],[-712,644],[-700,657],[-674,659]],27,thames)
add([[-680,659],[-657,663],[-638,675],[-621,693],[-594,726],[-548,754],[-422,822],[-378,864]],16,thames)
const millRace=inset(-1200,200,z=>-7.112-2.028*clamp((z-495)/360))
// Castle Mill Stream at Abbey Place. Follow the two bends past the
// end of Thames Street and the old bathing place on the Oxford sheet.
millRace(15,564.75,147.5,562,160,557,171,551,181,546,191,545,201,547,210,552,214,567,215,575,217,578,222,578,228,574,235,569,238,560,240,556,244,555,250,556,255,556,263,550,283,550,296,556,311,557,327,559,343,561,357,566,372,568,390)
lock(21,-6,430,52,426,77,438,111,434,195,396,216,400,243,405,281,402,352,383,408,361,447,339)
// Backwater outside West Street and the cut behind South Street.
add([[-688,283],[-723,288],[-775,289],[-790,291],[-803,307],[-824,333],
  [-835,354],[-847,386],[-864,411],[-874,444],[-886,465],[-892,493],
  [-892,518],[-887,527],[-870,529],[-847,525],[-835,526],[-827,544],
  [-818,560],[-799,573],[-762,593],[-742,613],[-723,636],[-709,645]],8,thames)
add([[-876,292],[-881,304],[-888,347],[-879,377],[-867,408]],4,thames)
// Hogacre Ditch and the backwaters across the Hinksey flood meadows.
// OS 25-inch, from the GWR culvert north of the waterworks to Cold Harbour.
const flats=()=>-9.14
add([[-628,1281],[-493,1300],[-464,1348],[-384,1341],[-355,1353],
  [-331,1296],[-298,1289],[-253,1248],[-231,1216],[-192,1226],[-186,1196],
  [-154,1163],[-145,1142],[-113,1134],[-67,1132],[-47,1118],[-19,1119],
  [19,1108],[37,1076],[72,1048],[100,1041],[130,1039],[178,1018],[191,999]],6,flats)
add([[-355,1353],[-341,1412],[-326,1446],[-209,1501],[-151,1578],
  [-123,1616],[-116,1689],[-79,1729],[-31,1719],[-5,1792],[24,1852],
  [76,1909],[105,1936],[122,1970],[155,2000],[186,2046],[205,2082],
  [219,2117],[242,2137],[268,2126],[311,2119]],7,flats)
// OS 25-inch, meadow drainage either side of the Devil’s Backbone.
// The narrow village ditch passes behind the General Eliott.
add([[-381,1971],[-286,2030],[-232,2070],[-200,2097],[-126,2105],
  [-80,2106],[-9,2135],[16,2158],[28,2163],[55,2173],[76,2175],
  [91,2150],[133,2106],[205,2106],[219,2117]],2.1,flats)
add([[62,2174],[58,2191],[68,2209],[68,2243],[67,2295],[84,2307],
  [118,2378],[142,2386],[158,2401],[205,2410],[247,2426],[310,2459]],3.4,flats)
add([[-52,1123],[5,1166],[62,1157],[118,1210],[168,1263],[203,1306],
  [237,1335],[275,1356]],4,flats)
add([[-199,1225],[-204,1266],[-141,1254],[-109,1348],[-36,1411],
  [42,1450],[91,1471],[196,1495],[188,1516],[247,1544],[306,1561],[329,1581]],5,flats)
// Isis below the college boathouses, Longbridges and Iffley
const south=inset(800,1000,()=>-9.14)
south(59,93,215,108,245,119,274,145,312,167,346,187,379,214,400,229,438,253,472,275,500,305,541,328,590,336,657,353,735,350,804,361,834,399,894,392,933,381,958)
// Longbridges: the Isis divides beside the college sheds. The smaller
// western arm passes beneath the towpath to the west of the bathing place.
add([[1104,1642],[1118,1685],[1136,1721],[1158,1760],[1169,1795],
  [1189,1826],[1211,1865],[1219,1910],[1210,1956],[1210,2040],
  [1234,2108],[1228,2144],[1186,2182],[1186,2226],[1164,2284],
  [1110,2354],[1134,2466],[1148,2588],[1100,2710],[1106,2768],
  [1080,2830],[1114,2918]],23,flats)
add([[1162,1772],[1148,1790],[1126,1813],[1128,1838],[1150,1880],
  [1173,1932],[1210,1996]],14,flats)
south(9,205,498,204,504,190,525,162,572,184,601,164,636,181,644)
south(8,164.5,130,184,116,208,121,243,129,260,157,266,190,258,213,307,280,304,293,260,335,242,330,226,349,230,380,257,401)

// Cherwell at the Parks, Parson's Pleasure and the Magdalen channels
// Boundary brook from the footbridge at Parson's Pleasure.
const brook=inset(1166,-647,cherwell)
brook(2.3,0,0,12,-10,24,-23,35,-36,41,-55,52,-72,75,-85,71,-92,77,-106,75,-140,84,-148,82,-157,92,-170,87,-177,94,-184,90,-198,95,-207,108,-209,101,-218,114,-227,122,-222,119,-237,132,-240,126,-247,140,-253,150,-267,168,-281,194,-301,228,-313,274,-342,304,-365)
const parks=inset(0,-2100,cherwell)
parks(19,418,10,405.5,41,379,104,365,122,324,130,308,143,301,200,305,225,326,288,336,352,355,359,375,360,390,371,398,401,399,425)
// Between the printed banks. Branches shown in BNG metres from the
// northern edge of the study reach, with a second arm above the rollers.
function reach(width,...xy){
  const points=[]
  for(let i=0;i<xy.length;i+=2)points.push([xy[i],xy[i+1]])
  add(points,width,cherwell)
}
reach(20,798,-1250,800,-1211,801,-1176,804,-1134,806,-1097,807,-1070,799,-1052,
  797,-1026,801,-989,805,-963,817,-944,832,-919,846,-895,870,-860,893,-830,
  920,-790,940,-760,961,-727,980,-694,990,-673)
reach(14,990,-673,997,-655,1006,-638,1016,-620,1026,-600,1030,-584,1037,-565,
  1048,-542,1055,-517,1064,-482,1067,-475)
// Holywell millstream. Link the Parks to the head of the channel at
// Holywell Ford, with the bend below Napper’s footbridge.
reach(12,1067,-475,1079,-428,1095,-370,1110,-323,1126,-281,1140,-247,1153,-208,1163,-171,1174,-138,1182,-108)
reach(11,992,-679,1009,-667,1024,-649)
reach(17,1024,-649,1046,-634,1061,-626,1076,-625,1091,-628,1108,-644,1122,-659)
reach(12,992,-1022,1007,-1000,1017,-982,1023,-957,1036,-935,1045,-912,
  1044,-882,1047,-849,1057,-823,1066,-809,1069,-789,1078,-762,1080,-747,
  1091,-734,1106,-720,1113,-698,1118,-675,1122,-659)
reach(23,1122,-659,1135,-650,1146,-637,1157,-622,1161,-608,1158,-591,
  1157,-572,1161,-557,1174,-537,1194,-507,1212,-486,1234,-475)
reach(10,1147,-607,1139,-600,1134,-590,1133,-579,1134,-559,1140,-547,
  1152,-533,1165,-506,1186,-479,1190,-475)
const magdalen=inset(750,-850,cherwell)
// Mill stream and the western arm enclose Mesopotamia Walk.
reach(19,1234,-475,1260,-484,1286,-486,1305,-486,1324,-479,1354,-464,
  1387,-446,1426,-428,1476,-402,1526,-373,1554,-352,1575,-329,1590,-305,
  1614,-261,1638,-219,1651,-201,1659,-189)
reach(11,1190,-475,1201,-452,1200,-431,1216,-416,1233,-411,1257,-422,1274,-423,
  1297,-412,1304,-411,1331,-442,1355,-430,1395,-410,1415,-398,1424,-381,1432,-370,
  1458,-371,1478,-378,1504,-366,1521,-359,1514,-336,1529,-313,1557,-271,1576,-259,
  1604,-217,1618,-173,1644,-157)
reach(7,1659,-189,1669,-187,1671,-178,1670,-165)
// Join cherwellHead above Bath Square, clear of the infant school.
reach(14,1670,-165,1669,-154,1667,-120,1668,-72,1665,-47,1674,-12,1672,1,
  1657,23,1644,78,1645,100,1629,158,1622,180,1613,207,1606,231,1599,257,
  1592,267,1577,277,1540,298,1520,307,1492,322.61)
reach(7,1644,-157,1658,-116,1660,-84,1654,-68,1665,-47)
magdalen(14,447,464,396,455,387,491,364,517,327,550,283,585,224,606,191,619,205,650)
magdalen(10,396,455,258,437,221,451,219,557,205,599,191,619)

// Index only nearby banks when grading the terrain grid. Distances are
// signed so that tributaries cut through the bank of the receiving river.
const cells=spatialIndex(64)
for(const {points,width,level} of reaches){
  // Quays and towpaths here already use level platforms in terrain.js.
  if(points===basin||points===berth||points===pound||points===lower||points===sheepwash)continue
  for(let i=1;i<points.length;i++){
    // An inset can taper the width at bridges. Match the rendered banks.
    const [x,z,w=width]=points[i-1],[u,v,W=width]=points[i]
    const segment={x,z,dx:u-x,dz:v-z,r:w/2,dr:(W-w)/2,level}
    const pad=Math.max(w,W)/2+6
    cells.add(segment,Math.min(x,u)-pad,Math.min(z,v)-pad,Math.max(x,u)+pad,Math.max(z,v)+pad)
  }
}
function lakeDistance(x,z,outline){
  let inside=false,d=Infinity
  let [a,b]=outline.at(-1)
  for(const [u,v] of outline){
    if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))inside=!inside
    const dx=u-a,dz=v-b,t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz))
    d=Math.min(d,Math.hypot(x-a-t*dx,z-b-t*dz))
    a=u;b=v
  }
  return inside?-d:d
}
export function nearestBank(x,z,grading=false){
  let distance=6,y,lock=false
  if(x>-315&&x< -154&&z> -100&&z<36){
    distance=lakeDistance(x,z,worcesterLake)
    y=lakeLevel
  }
  if(x>118&&x<424&&z>1570&&z<1958){
    distance=lakeDistance(x,z,hinkseyLake)
    y=hinkseyLevel
  }
  if(x>290&&x<365&&z>1578&&z<1689){
    distance=lakeDistance(x,z,coolingPond)
    y=pondLevel
  }
  const nearby=cells.at(x,z)
  if(nearby)for(const {x:a,z:b,dx,dz,r,dr,level} of nearby){
    const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz))
    // Narrow brooks need clearance between samples on the 4 m grid.
    const radius=r+t*dr
    const d=Math.hypot(x-a-t*dx,z-b-t*dz)-(grading?Math.max(3,radius):radius)
    if(d<distance){
      distance=d
      y=level(b+t*dz)
      lock=level===lockLevel
    }
  }
  return distance<6?{distance,y,lock}:null
}
export function inValleyWater(x,z){
  const bank=nearestBank(x,z)
  return bank!==null&&bank.distance<0
}
export function valleyBed(x,z,h){
  const bank=nearestBank(x,z,true)
  if(!bank)return h
  const {distance,y}=bank
  if(bank.lock)return Math.min(h,lockLevel(z)-.12+.13*Math.max(0,distance-1))
  const bed=y+Math.max(-1.1,Math.min(.46,distance*.25-.09))
  const t=clamp((distance-1)/5)
  return bed+(h-bed)*t*t*(3-2*t)
}
