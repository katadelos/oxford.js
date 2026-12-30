import {thames,osneyPool,bayHead,bayTail} from './thamesLevels.js'
import {channelAt,reachesV2} from '../landscape/v2/channel.js'
import {rowelBrook} from '../survey/worton.js'
import {northCanalWaters,northPounds,dukesPounds} from '../survey/northCanal.js'
import {summertownCut,quaySide} from '../survey/canalBanks.js'
import {locks} from '../survey/canalNavigation.js'
import {canalLevel,isis,mouth,halfWidth} from '../survey/lockSites.js'
import {westWaters} from '../rail/west.js'
import {radleyWaters} from '../rail/abingdon.js'
import {northWaters} from '../rail/north.js'
import {iffleyWaters} from '../survey/iffley.js'
import {berkshireWater} from '../survey/berkshireWater.js'
import {abingdonWaters} from '../survey/abRiver.js'
import {bradfordWaters} from '../survey/bradfordBrook.js'
import {wallingfordWaters} from '../survey/wallingfordRiver.js'
import {kidlingtonChannels} from '../survey/kidlingtonRiver.js'
import {eatonChannels} from '../survey/cherwellVale.js'
import {godstowWaters} from '../survey/godstow.js'
import {evenlodeFord} from '../survey/evenlodeFarms.js'
import {cityFarmHead} from '../survey/hanboroughFarms.js'
import {cityBrook,fordBrook} from '../survey/eynshamFarms.js'
import {millBrook,millBywash,meadowDrain,islandChannel} from '../survey/cassingtonVale.js'
import {uplandWaters} from '../survey/evenlodeUplandsWater.js'
import {evenlode,lowerEvenlode,chilBrook} from '../survey/hanborough.js'
import {curbridgeBrooks} from '../survey/curbridge.js'
import {burfordChannels} from '../survey/burfordRiver.js'
import {valeWater} from '../survey/vale.js'
import {water as southmoorValeWater} from '../survey/southmoorVale.js'
import {water as burfordValeWater} from '../survey/burfordVale.js'
import {water as curbridgeValeWater} from '../survey/curbridgeVale.js'
import {swinfordWater} from '../survey/swinfordWater.js'
import {standlakeWater} from '../survey/standlake.js'
import {upperChannels,windrush,windrushLevel,coggesStream,millChannels} from '../survey/windrush.js'
import {millRace as witneyRace} from '../survey/witneyMill.js'
import {parkLakes} from '../survey/eynshamPark.js'
import {blenheimLake} from '../data/blenheimLake.js'
import {thruppCut,thruppLevel} from '../survey/thruppCanal.js'
import {spatialIndex} from '../core/spatial.js'
import {pound,lower,sheepwash,isisHead,isisTail} from '../survey/canalSurvey.js'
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
export {canalLevel}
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
// OS SP3211, field 133. The eastern fishpond has a continuous bank.
// The two dotted beds beside Minster Lovell Hall are marked as marsh.
// The EA SP3211 flat surface in the surviving pond is 86.62 m OD.
export const minsterPondLevel=22.62
export const minsterPond=[
  [-18441,-4771],[-18441,-4778],[-18439,-4784],[-18435,-4787],[-18423,-4786],
  [-18405,-4784],[-18391,-4781],[-18387,-4779],[-18388.5,-4764],[-18415,-4766],
  [-18427,-4768]
]
// OS SP3507 beside BM 268.0. The sharp eastern side is a garden
// boundary. The 4 m EA grid drops to 76.5 m OD in the middle and
// rises to 77.5 m on the green. Water level within that range inferred.
export const ducklingtonPondLevel=12.96
// Local survey offsets and headings shared by the birds and their wakes.
export const ducklingtonCentre=[-15149,-1054]
export const ducklingtonDucks=[
  [-7,2,.6],[-6.3,.8,.8],[-4.5,1.5,.4],[4,-6,2],[5,-5,2.3],[5.6,-6.3,2.14]
]
export const ducklingtonPond=[
  [-15166.3,-1063.9],[-15159.4,-1068.1],[-15154.2,-1070.1],
  [-15148.3,-1071.65],[-15142.8,-1071.8],[-15139.4,-1071.2],
  [-15132.5,-1067.5],[-15131.15,-1065.45],[-15131.8,-1061],
  [-15139.05,-1032.85],[-15144.3,-1035.25],[-15160.1,-1044.55],
  [-15161.25,-1050.45],[-15165.55,-1060.5]
]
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
godstowWaters(add,canalLevel)
const meadow=inset(-2200,-2100,thames)
meadow(49,108,-10,128,14,140,61,157,99,160,144,180,185,201,239,217,296,240,342,266,382,302,400,373,406,401,413,433,437,449,475,474,511,494,542,517,609)
meadow(13,199,233,220,259,229,255,221,198)
const osney=inset(-1500,-900,thames)
// Osney 25-inch inset (3 px/m). Below the Twenty Pound Meadow
// ferry, follow both banks behind Abbey Road, including the shallow
// S bend and narrowing at the Cripley Place gardens. Round each join
// between half-segments so the mesh and the graded bed share tangents.
const abbeyReach=[
  [-714,-180,30],[-701,-153,24],[-694,-120,22],[-691,-91,21],
  [-686,-70,29],[-672,-58,38],[-662,-42,28],[-651,-26,16],[-649,-10,15],
  [-648,9,16],[-655,27,16],[-669,57,16],[-682,85,17],
  [-695,116,17],[-701,131,16],[-701,149,16],[-698,180,17],
  [-694,215,17],[-690,250,18],[-688,270,18.29]
]
function roundedReach(points){
  const line=[points[0]]
  for(let i=1;i<points.length-1;i++){
    const a=points[i-1],b=points[i],c=points[i+1]
    for(let j=0;j<6;j++){
      const t=j/6
      line.push(b.map((v,k)=>v+.5*((1-t)**2*(a[k]-v)+t*t*(c[k]-v))))
    }
  }
  const [a,b]=points.slice(-2)
  line.push(a.map((v,k)=>(v+b[k])/2),b)
  return line
}
osney(30,167,9,181,47,198,102,210,122,260,165,276,186,297,242,319,274,393,360)
add(roundedReach(abbeyReach),17,thames)
// OS XXXIII.14 and Grandpont inset. Measure both banks, tapering
// continuously from East Street into the two arms at Barrett Street.
// The EA 1 m DTM shows the upper pool continuing to the mill head,
// with the lower river near 54.8 m. Put the fall at the controls.
const pool=()=>osneyPool,tail=()=>-9.14
function osneyArm(points,height=pool){
  add(roundedReach(points),points[0][2],height)
}
osneyArm([[-688,270,18.29],[-686,283,16],[-685,293,15],[-682.7,319,14.2],
  [-680,348,14],[-676,386,14.5],[-673.6,409,14.6],[-671.6,430,14.8],
  [-671,447,16],[-669.7,467,19.5],[-667.7,490,25],[-666.4,504,28]])
// The narrow tongue starts opposite South Street. Keep its west
// channel against the weir and the east one against the mill yard.
osneyArm([[-674,498,13],[-674.7,519,15],[-675.6,550,18],
  [-674,580,17],[-672.6,592,16.5],[-669,602,15],[-661,612,12],
  [-654.91,617.94,6.2],[-652,622,5.28]])
// OS 25-inch, Osney Mill, and Earth -644,610 (plan and upstream
// oblique). The lock takes its water from the western arm above the
// weir. The mill leat is east of the cottage, with dry land between.
// Carry the last tangent straight through the mitre gates so both
// edges of the head cut meet the full chamber at the same level.
osneyArm([[-660,498,12],[-656.7,520,11],[-651,541,12],[-642,560,12],
  [-635,573,10],[-629,592,8.4],[-627,602,8.4],[-623,609,6.5],[-621,615,6.5]])
// The lower leaves meet 1 m upstream of their hinges. Stop the
// upper pool at their point and carry the tail beneath the gate.
add([[-652,622],[-632.82,648.78]],5.28,pool)
// OS parcels 105 and 106 flank the long island. The two arms
// rejoin above the railway, rather than splitting again in the meadow.
osneyArm([[-621,615,6.5],[-615,625,8.4],[-606,637,8.4],[-593,656,10],
  [-571,681,11],[-548,703,12],[-518,722,12],[-447,764,12],[-405,793,12],
  [-395,804,11],[-388,826,10],[-376,846,9]],tail)
osneyArm([[-632.82,648.78,5.28],[-631.8,650.2,5.28],[-628.9,654.3,6],[-622,661,10],[-614,676,17],[-602,694,25],
  [-587,707,24],[-563,725,20],[-538,744,19],[-503,765,20],[-455,796,21],
  [-415,824,21],[-389,844,20],[-372,853,20],[-345,861,22],[-306,878,23],
  [-285,870,27],[-255,857,30],[-213,847,32],[-178,845,32],[-150,850,32],
  [-135,863,32],[-130,882,32],[-132,912,32],[-125,932,32],[-104,950,32],
  [-66,971,32],[-35,989,32],[-14,995,32],[3,989,32],[24,970,32],
  [61,922,32],[91,895,32],[148,866,31],[174,840,30],[190,835,28]],tail)
osney(13,178,45,269,125,288,151,293,206,308,241,353,302,405,358,422,373,431,416)
add([[-687,-58,20],[-704,-49,18],[-715,-47.4,16.4],[-732,-51.6,16],
  [-752,-54.7,18],[-767,-58.84,16.2],[-775,-56.8,20]],18,()=>bayHead)
add([[-775,-56.8,20],[-793,-52.2,19],[-816,-48.2,15.5],[-855,-40.4,14.6],
  [-899,-28,15],[-935,-12,13],[-985,1,11],[-1041,5,14],[-1068,4,14]],14,
  z=>bayTail+(thames(4)-bayTail)*clamp((z+39)/43))
// OS Osney, parcels 40 and 82. Follow the turn above Binsey Lane
// and meet the Bulstake branch at the junction west of the allotments.
add(roundedReach([[-1068,4,14],[-1083,18,13],[-1096,54,14],[-1127,62,13],
  [-1139,65,13],[-1160,81,15],[-1183,101,16],[-1203,118,15],
  [-1231,147,17],[-1261,156,15],[-1280,156,18]]),14,thames)

// Botley sheet. Seacourt Stream, its lasher and the mill head above
// Botley Bridge. The two channels join again south of North Hinksey.
add([[-1790,-208],[-1793,-146],[-1814,-88],[-1843,-72],[-1862,-76],
  [-1890,-104],[-1910,-102],[-1932,-62],[-1961,-13],[-1941,27],
  [-1934,53],[-1935,68],[-1940,85],[-1941,91],[-1943,148],[-1947,204],[-1946,232]],10,thames)
add([[-1946,232],[-1945.4,241],[-1959,274],[-1945,320],[-1940,425],
  [-1890,500],[-1821,590],[-1790,673]],4.6,thames)
// The lasher bypass skirts the north edge of the causeway before
// turning under the eastern arch. OS plot 92, opposite the milestone.
// The line through the bridge is inferred between the two bank ends.
add([[-1940,85],[-1922,87],[-1903,92],[-1883,119],...roundedReach([[-1904,159],
  [-1883,187],[-1900,198],[-1916,196],[-1931,195],[-1932,202],
  [-1931,212],[-1920,225],[-1920,244]]),[-1924,262],[-1909,293],
  [-1904,340],[-1857,390],[-1822,457],[-1800,507],[-1824,550],
  [-1813,562],[-1742,548],[-1728,578],[-1754,645],[-1790,673],
  [-1702,781],[-1581,887]],6.5,thames)
// The shorter relief arches opened onto seasonal flood pools.
add([[-1643,255],[-1621,259]],14,thames)
add([[-1640,220],[-1617,217]],6,thames)
// Bulstake Stream from the Binsey branch to the split at the ferry.
add([[-1635,-212],[-1608,-132],[-1510,-30]],11,thames)
// OS Botley 25-inch, Corporation Wharf (42). The Binsey branch
// joins above the two slips. Use one bed through all three arches.
add(roundedReach([[-1510,-30,11],[-1499,-14,13],[-1479,1,11],
  [-1453,29,12],[-1423,55,15],[-1384,76,14],[-1357,109,11],
  [-1318,137,14],[-1280,156,18]]),11,thames)
add(roundedReach([[-1280,156,18],[-1282,174,17],[-1284,189,16],
  [-1287,225,17],[-1289,254,18],[-1293.4,267,23],[-1293.4,278,23],
  [-1294,299,19],[-1293,320,16],[-1297,337,25],[-1295,352,20],
  [-1292,377,17],[-1290,398,15],[-1292,442,13],[-1317,508,13],
  [-1316,544,13],[-1252,569,13],[-1246,592,13],[-1275,630,13],
  [-1280,656,13],[-1212,660,13]]),18,thames)
add([[-1280,656],[-1256,689],[-1228,706],[-1181,764],[-1122,825],
  [-1096,871],[-1046,892],[-978,1068]],8,thames)

// The Oxford Canal and the Castle Mill Stream above Hythe Bridge
add(pound,10,()=>canalLevel)
// OS 1900, Oxford Archaeology OXWOCPBA figs 8–10, 21, 30. Flare at the
// fork, ease into the coal arm and carry the goods cut under the west arch.
// The length under cover is inferred from the east loading doors.
export const basin=[[-144.4,160,10],[-135.65,176.2,14],[-124.6,188.05,10.4],
  [-103,206,8.6],[-88,215.15,9.7],[-60,226.45,9.7],[-36.8,231.78,9.7],
  [-30,232.12,9.7],[5.88,244.48,9.7]]
export const berth=[[-135.65,176.2,11.8],[-122.3,177.45,6.6],[-107.42,174.96,6.45],
  [-85.1,169.995,6.45]]
add(basin,10,()=>canalLevel)
add(berth,8,()=>canalLevel)
add(lower,17,()=>-7.112)
add(sheepwash,14,()=>-7.112)
// West of the railway, OS Osney inset, B.M. 190.2. Use the valley
// bank mask here so the ferry footbridge can override the water.
add(roundedReach([[-599,-80,14],[-604,-78.75,14],[-612,-70,13],[-624,-67.7,13],
  [-649,-67.8,14],[-665,-69.5,16],[-680,-72,19],[-688,-75,20]]),14,()=>-7.112)
// Excavate to low water even when a boat has filled the lock. The
// moving surfaces use the same shader as the pounds, between the sills.
add(isisHead,8,()=>isis.high)
add(isisTail,10,()=>isis.low)
northCanalWaters(add)
for(const lock of locks)reaches.push({points:[mouth(lock,-1),mouth(lock,1)],
  width:2*halfWidth,level:()=>lock.low,chamber:true})

// Osney Lock, mill race and the split around the railway bridge
const lock=inset(-1200,200,thames)
// OS XXXIII.14, plots 108 and 105. The weir discharges west into
// the sluice pool. The Posts and keeper's plot form one dry island.
// The outlet crosses the footbridge and meets the tail downstream.
const fall=z=>osneyPool+(-9.14-osneyPool)*clamp((z-598.23)/2.5)
add([[-673.3,600.2],[-678.3,603.4]],9.45,pool)
add([[-678.3,603.4],[-681.6,605.51]],9.45,z=>osneyPool+(-9.14-osneyPool)*clamp((z-603.4)/2.11))
osneyArm([[-680,537,7],[-691,556,7],[-705,578,7],[-710.4,597.8,7]])
add([[-710.4,597.8],[-711,600.73]],7,fall)
osneyArm([[-711,600.73,7],[-710,609,18],[-709,624,33],[-713,641,34],
  [-707,654,31],[-682,660,25],[-662,661,20],[-647,666,14],
  [-636,675,14],[-629,685,16],[-613,693,20],[-597,699,19]],tail)
osneyArm([[-681.6,605.51,9.45],[-691,611.52,17],[-702,619,26],[-710,625,27]],tail)
const millRace=inset(-1200,200,z=>-7.112-2.028*clamp((z-495)/360))
// Castle Mill Stream at Abbey Place. Follow the two bends past the
// end of Thames Street and the old bathing place on the Oxford sheet.
millRace(15,564.75,147.5,562,160,557,171,551,181,546,191,545,201,547,210,552,214,567,215,575,217,578,222,578,228,574,235,569,238,560,240,556,244,555,250,556,255,556,263,550,283,550,296,556,311,557,327,559,343,561,357,566,372,568,390)
lock(21,-6,430,52,426,77,438,111,434,195,396,216,400,243,405,281,402,352,383,408,361,447,339)
// Backwater outside West Street and the cut behind South Street.
// OS Osney inset. The lasher feeds the backwater from ABOVE the
// bridge, through the stone openings west of the navigation arch.
osneyArm([[-693,254,10],[-699,260,12],[-708,264,13],[-706,280,12],[-711,287,8],[-723,288],[-775,289],[-790,291],[-803,307],[-824,333],
  [-835,354],[-847,386],[-864,411],[-874,444],[-886,465],[-892,493],
  [-892,518],[-887,527],[-870,529],[-847,525],[-835,526],[-827,544],
  [-818,560],[-799,573],[-762,593],[-742,613],[-723,636],[-709,645]].map(([x,z,w=8])=>[x,z,w]),z=>osneyPool+(-9.14-osneyPool)*clamp((z-280)/25))
osneyArm([[-876,292,4],[-881,304,4],[-888,347,4],[-879,377,4],[-867,408,4]],tail)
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
iffleyWaters(add)
abingdonWaters(add)
berkshireWater(add)
wallingfordWaters(add)
bradfordWaters(add)
// OS SP5202, the meander below Iffley Lock and the railway viaduct.
add([[1484,3385,24],[1485,3420,26],[1483,3446,24],[1473,3470,24],[1454,3500,24],
  [1434,3535,26],[1423,3554,26],[1420,3591,24],[1429,3636,24],
  [1437,3703],[1437,3745],[1447,3812],[1484,3904],
  [1522,3970],[1596,4028],[1687,4071],[1778,4088],[1858,4080]],29,()=>-10.06)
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
brook(2.3,0,0,12,-10,24,-23,35,-36,41,-55,52,-72,75,-85,71,-92,77,-106,75,-140,84,-148,82,-157,92,-170,87,-177,94,-184,90,-198,95,-207,108,-209,101,-218,114,-227,122,-222,119,-237,132,-240,126,-247,140,-253,150,-267,168,-281,194,-301,228,-313,274,-342,293,-355,303,-365,310,-366,318,-367,326,-373,332,-374,
  340,-378,347,-387,354,-392,367,-385,361,-397,379,-398,391,-409,
  408,-414,427,-427,435,-439,460,-457,468,-478,482,-491,477,-501,493,-509)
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
reach(14,1670,-165,1669,-154,1667,-120,1668,-93,1667,-68,1665,-52,1669,-34,
  1673,-17,1674,-7,1672,1,1661,16,1656,26,1651,47,1647,65,1644,78,1648,91,
  1647,103,1640,124,1629,158,1622,180,1613,207,1606,231,1599,254,1596,262,
  1590,269,1577,277,1540,298,1520,307,1492,322.61)
reach(7,1644,-157,1654,-132,1658,-116,1660,-94,1658,-86,1654,-74,1655,-66,1665,-52)

for(const channel of curbridgeBrooks)add(...channel)
for(const channel of burfordChannels)add(...channel)
for(const [line,width,level] of upperChannels){
  const profile=reachesV2.find(reach=>reach.points===line)
  if(profile)reaches.push(profile)
  else add(line,width,level)
}
valeWater(add)
southmoorValeWater(add)
burfordValeWater(add)
curbridgeValeWater(add)
standlakeWater(add)
swinfordWater(add)
add(windrush,10,windrushLevel)
for(const [width,line] of millChannels)add(line,width,windrushLevel)
add(coggesStream,10,windrushLevel)
add(thruppCut,10,()=>thruppLevel)
for(const channel of kidlingtonChannels)add(...channel)
for(const channel of eatonChannels)add(...channel)
const evenlodeLevel=b=>2.04-(b+7737)*.00089-1.18*clamp((b+4310)/28)
for(const channel of uplandWaters)add(...channel)
add(evenlode,15,evenlodeLevel)
add(lowerEvenlode,14,evenlodeLevel)
add(evenlodeFord,11,evenlodeLevel)
add(islandChannel,6.4,evenlodeLevel)
// SP4211–4311. EA 5 m DTM and OS bench marks 221.2 and 212.8 ft.
// The brook turns east above City Farm. Set its last reach to the
// head-race level at the confluence, upstream of the turbine house.
const brookLevel=(b,a)=>evenlodeLevel(-4503)
  +.65*clamp((-7136-a)/416)+4.33*clamp((-7552-a)/709)
  +5*clamp((-4900-b)/650)+2.12*clamp((-5550-b)/153)
add([...cityFarmHead.slice(0,-1),...cityBrook,...millBrook],2.4,brookLevel)
add(fordBrook,2.25,(b,a)=>brookLevel(-4871,-8187)+3.86*clamp((-8187-a)/677))
// The eastern spill channel descends separately to the drains in plot
// 373. Meet the same tail water as the fork in westWaters at b=-4187.
const bywashLevel=b=>evenlodeLevel(-4570)-1.449*clamp((b+4570)/383)
add(millBywash,4.2,bywashLevel)
add(meadowDrain,2.1,b=>b<-4570?evenlodeLevel(b):bywashLevel(b))
westWaters(add)
radleyWaters(add)
rowelBrook(add)
northWaters(add)
add(chilBrook,3.6,()=>-2.48)
// Cherwell beneath Thrupp railway bridge. OS 25-inch parcels 36–40,
// EA 1 m DTM 61.14 m under the deck, falling east across the meadows.
export const thruppRiver=[
  [-2893,-9800],[-2878,-9768],[-2857,-9726],[-2837,-9695],[-2819,-9659],
  [-2805,-9631],[-2794,-9597],[-2783,-9587],[-2760,-9570],[-2737,-9547],
  [-2722,-9539],[-2699,-9509],[-2680,-9493],[-2661,-9476],[-2640,-9460],
  [-2621,-9450],[-2608,-9445],[-2580,-9431],[-2560,-9415],[-2540,-9399],
  [-2521,-9378],[-2501,-9355],[-2480,-9337],[-2460,-9322],[-2438,-9311],
  [-2416,-9300],[-2392,-9297]
]
add(thruppRiver,12,b=>-2.86-(b+9445)*.0007)

// Index only nearby banks when grading the terrain grid. Distances are
// signed so that tributaries cut through the bank of the receiving river.
const cells=spatialIndex(64)
export const waterSegments=()=>cells.values()
export function turn(points,i){
  if(i<=0||i>=points.length-1)return 0
  const [a,b]=points[i-1],[x,z]=points[i],[u,v]=points[i+1]
  return ((x-a)*(v-z)-(z-b)*(u-x))/Math.max(.01,Math.hypot(x-a,z-b)*Math.hypot(u-x,v-z))
}
for(const {points,width,level,sections,chamber} of reaches){
  if(sections)continue // The section index carries grade and flow as well.
  // Quay obstacles leave gaps for street and railway decks. Grade their
  // banks with the other rivers without closing those crossing gaps.
  const managed=[basin,berth,pound,lower,sheepwash].includes(points)
  const cut=points===pound||points===thruppCut||points[1]===summertownCut[0]||
    northPounds.includes(points)||dukesPounds.includes(points)
  const margin=chamber||points===basin||points===berth?'masonry':points===pound?'pound':
    cut?'cut':points===millChannels[3][1]?'works':'river'
  for(let i=1;i<points.length;i++){
    // An inset can taper the width at bridges. Match the rendered banks.
    const [x,z,w=width]=points[i-1],[u,v,W=width]=points[i]
    const footbridge=points===lower&&z>=-150&&z<=-80
    // Thrupp's surveyed order runs north, reversing the horse bank.
    const quay=points[1]===summertownCut[0]?quaySide((z+v)*.5):0
    const segment={x,z,dx:u-x,dz:v-z,r:w/2,dr:(W-w)/2,level,managed:managed&&!footbridge,quay,
      margin,reverse:points===thruppCut,bend:turn(points,i-1),end:turn(points,i)}
    const pad=Math.max(w,W)/2+(margin==='works'?16:margin==='pound'?8:6)
    cells.add(segment,Math.min(x,u)-pad,Math.min(z,v)-pad,Math.max(x,u)+pad,Math.max(z,v)+pad)
  }
}
// Shore detail only needs the six-metre band and an inside/outside
// test. The long Blenheim shore would otherwise be walked in full for
// every vertex even on dry ground. Keep the complete polygon for grade.
const shoreRows=new WeakMap()
function shoreline(z,outline){
  let rows=shoreRows.get(outline)
  if(!rows){
    rows=new Map()
    for(let i=0;i<outline.length;i++){
      const p=outline[(i+outline.length-1)%outline.length],q=outline[i]
      const end=Math.floor((Math.max(p[1],q[1])+6)/8)
      for(let j=Math.floor((Math.min(p[1],q[1])-6)/8);j<=end;j++){
        let row=rows.get(j)
        if(!row)rows.set(j,row=[])
        row.push(i)
      }
    }
    shoreRows.set(outline,rows)
  }
  return rows.get(Math.floor(z/8))??[]
}
function lakeDistance(x,z,outline,shore=false){
  let inside=false,d=Infinity
  const row=shore&&outline.length>24?shoreline(z,outline):null
  for(let i=0;i<(row??outline).length;i++){
    const at=row?row[i]:i
    const [a,b]=outline[at?at-1:outline.length-1],[u,v]=outline[at]
    if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))inside=!inside
    const dx=u-a,dz=v-b,t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz))
    d=Math.min(d,Math.hypot(x-a-t*dx,z-b-t*dz))
  }
  return inside?-d:d
}
export function nearestBank(x,z,grading=false,shore=false){
  const limit=shore&&Math.abs(x-witneyRace.a)<54&&Math.abs(z-witneyRace.b)<45?16:
    shore&&x> -610&&x< -130&&z> -971&&z<176?8:6
  let distance=limit,y,margin='pond',width,side,bend
  if(x>-315&&x< -154&&z> -100&&z<36){
    distance=lakeDistance(x,z,worcesterLake,shore)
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
  if(x> -15173&&x< -15125&&z> -1078&&z< -1026){
    distance=lakeDistance(x,z,ducklingtonPond)
    y=ducklingtonPondLevel
  }
  if(x> -18448&&x< -18380&&z> -4794&&z< -4757){
    distance=lakeDistance(x,z,minsterPond)
    y=minsterPondLevel
  }
  if(z> -5830&&z< -5360&&x> -11630&&x< -9645){
    const {bank,islands,level}=parkLakes[x< -11400?1:x< -10400?0:2]
    distance=lakeDistance(x,z,bank,shore)
    for(const island of islands)distance=Math.max(distance,-lakeDistance(x,z,island,shore))
    y=level
  }
  // The bed is already cut in the EA raster during preparation.
  if(!grading&&x< -6750&&x> -8100&&z< -8690&&z> -10600){
    distance=lakeDistance(x,z,blenheimLake,shore)
    y=12.88
  }
  const nearby=cells.at(x,z)
  if(nearby)for(const segment of nearby){
    const {x:a,z:b,dx,dz,r,dr,level,managed}=segment
    if(managed&&!grading&&!shore)continue
    const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz))
    // Narrow brooks need clearance between samples on the 4 m grid.
    const radius=r+t*dr
    const d=Math.hypot(x-a-t*dx,z-b-t*dz)-(grading?Math.max(3,radius):radius)
    if(d<distance){
      distance=d
      y=level(b+t*dz,a+t*dx)
      if(shore){
        margin=segment.margin
        width=2*radius
        side=Math.sign((z-b)*dx-(x-a)*dz)*(segment.reverse?-1:1)
        if(segment.quay&&segment.quay===side)margin='quay'
        bend=side*(segment.bend+t*(segment.end-segment.bend))
      }
    }
  }
  const profile=channelAt(x,z,grading)
  if(profile&&profile.distance<distance)return profile
  if(distance>=limit)return null
  return shore?{distance,y,margin,width,side,bend}:{distance,y}
}
export function inValleyWater(x,z){
  const bank=nearestBank(x,z)
  return bank!==null&&bank.distance<0
}
export function valleyBed(x,z,h){
  const bank=nearestBank(x,z,true)
  if(!bank)return h
  const {distance,y}=bank
  // Excavate the continuous surveyed section at the shared terrain
  // samples. Leave a shallow seam below the fine shingle / turf margin.
  const bed=bank.depth===undefined?y+Math.max(-1.1,Math.min(.46,distance*.25-.09)):
    y+Math.min(.46,Math.max(0,distance)*.34-.19-bank.depth)
  const t=clamp((distance-1)/5)
  const level=bed+(h-bed)*t*t*(3-2*t)
  // Witney. Interpolation between the 4 m cells leaves less than the
  // dip of the floats. Cut the inferred pit below the existing water,
  // keeping the dry samples behind both retaining walls in place.
  if(distance<0&&Math.abs(x-witneyRace.a)<6&&Math.abs(z-witneyRace.b)<6){
    const u=x-witneyRace.a,v=z-witneyRace.b,c=Math.cos(witneyRace.yaw),s=Math.sin(witneyRace.yaw)
    const along=clamp((4.5-Math.abs(c*u+s*v))/2)
    const across=clamp((3.5-Math.abs(c*v-s*u))/1.5)
    return level-(witneyRace.dip+.17)*along*across
  }
  // The mill cart road turns on a narrow raised shoulder above the
  // headrace. Retain the natural section below the waterline.
  if(distance>0&&Math.abs(x+16791)<9&&Math.abs(z+4553)<9){
    const fill=clamp((9-Math.hypot(x+16791,z+4553))/6)*clamp(distance/1.2)
    return level+Math.max(0,20.7-level)*fill*fill*(3-2*fill)
  }
  return level
}
