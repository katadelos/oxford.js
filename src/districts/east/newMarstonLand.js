import {laidHedge} from '../../landscape/v2/hedges.js'
import {run,groundLevel} from '../../architecture/range.js'
import {path,parcel,surface} from '../../landscape/cover.js'
import {fieldEdges} from './newMarstonEdges.js'
import {current} from '../../landscape/v2/season.js'
import {gardenTree,willow,broadleaf,shrub} from '../../landscape/trees.js'
import {plantRows,earthRidge,colonies,rick} from './newMarstonFlora.js'

// 1913. Kelly's, New Marston, Commercial lists the allotment association
// and Main Road nurserymen. Oxford Journal 3 Sept 1881 (Somerset House
// application) already mentions garden allotments. POX0081075, valuation
// map 1910–12, gives one open parcel 89 above Edgeway. Keep most in grass.
// Individual tenancies, vegetables, timing and the limits of the plots
// within the field are choices. No association of a tenant with a bed.
const soil={colour:'#775738',height:0,priority:5}
const earth={colour:'#93724e',height:.012,priority:6}
const tilth={colour:'#644c36',height:0,priority:6}
const stock={colour:'#556a39',height:.19*current.growth,priority:7}
const leaf={colour:'#768942',height:.085*current.growth,priority:7}
const ridge={colour:'#627b3d',height:.21*current.growth,priority:7}
const trodden={colour:'#a18b60',height:.019,priority:10}
const plans=[
  [stock,stock,earth,stock],[leaf,tilth,ridge,leaf],[ridge,ridge,earth,leaf],
  [earth,leaf,ridge,tilth],[leaf,leaf,stock,earth],[ridge,tilth,leaf,stock]
]

// Give the end strips their real taper. The transverse walking strip,
// worked soil, ridges and short drills share the same sloping ground.
function plots(s,a,b,A,B,left,right,order,nursery=false){
  const f=run(a,b,A,B),w=f.w/order.length
  const rows=[],broad=[],young=[]
  const depth=x=>left+(right-left)*(x/f.w+.5)
  const outline=(x,X,z=0)=>[f.point(x,z),f.point(X,z),f.point(X,-depth(X)),f.point(x,-depth(x))]
  parcel(outline(-f.w/2,f.w/2),soil)
  path([f.point(-f.w/2,1.2),f.point(f.w/2,1.2)],nursery?1.95:1.43,trodden)
  for(const [i,plan] of order.entries()){
    const x=w*i-f.w/2,pattern=plans[plan],pitch=(w-.92)/pattern.length
    path([f.point(x+.22,1.2),f.point(x+.22,-depth(x))],i%3?.58:.91,trodden)
    for(const [j,bed] of pattern.entries()){
      const u=x+.71+pitch*j,v=u+pitch-.19
      const end=Math.min(depth(u),depth(v))-1.15
      parcel(outline(u,v,-.92),bed)
      if(bed===earth||bed===tilth)continue
      const spacing=bed===stock?1.46:bed===ridge?.83:.68
      const drills=Math.max(1,Math.round((v-u)/spacing))
      for(let k=0;k<drills;k++){
        const X=u+(v-u)*(k+.5)/drills
        const plants=bed===stock?young:bed===ridge?rows:broad
        if(bed===ridge){
          earthRidge(f,X,.79,depth(u)*.53-.43)
          earthRidge(f,X,depth(u)*.53+.49,end+.42)
        }
        const step=bed===stock?1.23:bed===ridge?.65:.59
        for(let d=1.38+k*.26;d<end;d+=step){
          const phase=d*.59+X*1.91
          if(Math.sin(phase*3+i)>.94||Math.abs(d-depth(u)*.53)<.47)continue
          const U=X+.061*Math.cos(phase),Z=-d+.048*Math.sin(d*3+i)
          plants.push({x:U,z:Z,y:groundLevel(f,U,Z),yaw:2.4*phase})
        }
      }
    }
    const mid=depth(x)*.53
    path([f.point(x,-mid),f.point(x+w,-mid)],.61,trodden)
    if(nursery||plan!==4)continue
    const [X,Z]=f.point(x+w*.6,-depth(x+w*.6)+.78)
    gardenTree(s,X,Z,3.6+i*.16,0x718341)
  }
  plantRows(f,broad,rows,young)
}

function cultivation(s){
  // OS SP 529–530 075. Work round the glass, the drying stacks and
  // the narrow track up to them. Stock beds on the more regular side.
  plots(s,2005,-1003,2061,-1005,25,24,[0,4,0,3,0,0,1],true)
  plots(s,1950,-922,1999,-928,43,45,[4,0,2,3,4,0],true)
  plots(s,2007,-928,2028,-932,42,36,[5,0,1],true)
  path([[1944,-990],[1945,-973],[1946,-936],[1945,-907]],1.38,trodden)
  // Edgeway north. Leave turning space at both gates and the grass
  // triangle up to the partition behind the easternmost holdings.
  plots(s,1599,-720,1655,-678,39,55,[1,5,3,4,1,2,5,4,3])
  plots(s,1664,-671,1696,-647,47,35,[4,2,2,5,1])
  plots(s,1724,-654,1768,-624,28,43,[2,1,4,3,2,1])
  path([[1699,-635],[1700,-643],[1721,-673],[1742,-692],[1781,-702],[1828,-706]],1.53,trodden)
  // Kitchen strips within the smaller eastern close. The tennis
  // enclosure on the composite map has no secure date here.
  plots(s,1867,-704,1909,-710,19,21,[1,4,3,5,2,1])
  plots(s,1867,-745,1905,-751,20,20,[2,4,3,1,5])
  path([[1848,-729],[1862,-729],[1908,-736],[1919,-737]],1.49,trodden)
}

// The western lines stop at the OS 122 tails in marstonFields, the
// machine-traced line west of Marston Road (1829,-845 to 1851,-965)
// and the Wadham path. East of the road the long unbuilt frontage sweeps
// round the corner of 881. Headington sheet 879 is a later revision.
// Each optional third ordinate is the clear gap between gateposts.
// Field side is on the right, so the open leaf folds into grass.
function margins(s){
  // SP52 06–07. The mead divisions follow the long channel bends.
  // Split the three hedge lines on the pecked mead path at the stiles.
  // Keep the avenues and pollard stools away from these openings.
  for(const line of [
    [[1859,-180],[1950,-195],[2074,-218],[2140,-247]],
    [[1271,-766],[1390.5,-684.34]],[[1394.9,-681.32],[1410,-671],[1569,-559],[1691,-494],[1829,-469]],
    [[1312,-839],[1446,-762.7]],[[1451.35,-759.63],[1463,-753],[1500,-724]],
    [[1511,-859],[1652,-757]],
    [[1335,-984],[1504,-911],[1506.65,-909.7]],[[1511.34,-907.4],[1622,-853],[1742,-802]]
  ])laidHedge(s,line,1.37,{management:'laid',width:1.02,
    species:{hawthorn:6,blackthorn:3,hazel:1}})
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
      width:management==='laid'?.82:1.02,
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
  fieldEdges(s,boundaries)
  // Bare throats widen on the field side. Let the dark marks of
  // the wheels diverge as they leave the post and run into grass.
  for(const [a,b,end] of [
    [1876,-1062,[1866,-1066.6]],[1830,-841,[1820,-841]],
    [1830.5,-704,[1821,-704]],[1661.7,-670,[1667.9,-678.3]],
    [1595,-722,[1601,-730]],[1854.7,-273,[1867,-274]],[1854.2,-401.5,[1864,-402.4]],
    [2038,-368,[2038,-378]]
  ]){
    const f=run(a,b,...end),x=-f.w*.5
    parcel([f.point(x-2.35,-1.53),f.point(x+2.15,-1.76),f.point(x+4.41,-1.17),
      f.point(x+3.86,1.42),f.point(x+1.32,1.77),f.point(x-2.35,1.6)],trodden)
    for(const k of [-1,1])path([f.point(x-1,k*.75),f.point(x+3,k*.76),
      f.point(-x,k*.81+.5)],.52,earth)
  }
}

// NLS 25-inch Cherwell 142/178/152, 1091, 1094–97, and Headington
// 1082/1077/1081/1083/1042. Use the valuation 181 and 193 boundaries
// across the later suburbs. Leave the later Hertford ground as meadow.
// POX0081075 gives 12.567 acres for 193 (114), sweeping down from Ferry
// to Trinity. Kelly's 1913 records a hay binder in Ferry Road and a dairy.
// Summer grazing, hay, rough and cut patches are local interpretations.
// The low, broad curved bands in grass follow surviving ridge and furrow
// (Oxford Heritage Asset Register recommendations 2025, New Marston
// Meadows). Widths, direction and individual wetter furrows estimated.
const annual=current.growth
const hay={colour:'#a5a257',height:.49*annual,priority:-6}
const grazed={colour:'#8a994d',height:.14*annual,priority:-6}
const ley={colour:'#899045',height:.32*annual,priority:-6}
const low={colour:'#7b924c',height:.54*annual,priority:-5}
const cut={colour:'#adac68',height:.072*annual,priority:-5}
const damp={colour:'#788548',height:.59*annual,priority:-3}
const fringe={colour:'#667940',height:.43*annual,priority:-2}

function meadow(points,along,material,interval){
  parcel(points,material)
  const X=points.map(p=>p[0]),Z=points.map(p=>p[1])
  const a=Math.min(...X),b=Math.min(...Z),A=Math.max(...X),B=Math.max(...Z)
  const r=Math.hypot(A-a,B-b)*.6
  surface([a,b,A,B],{...material,colour:material===hay?'#96984d':'#819147',
    height:material.height+.054*annual,priority:-5},g=>{
    g.beginPath()
    for(const [x,z] of points)g.lineTo(x,z)
    g.closePath()
    g.clip()
    g.translate((a+A)*.5,(b+B)*.5)
    g.rotate(along)
    for(let v=-r;v<r;v+=interval+.72*Math.cos(.16*v)){
      const offset=1.32*Math.sin(.037*v)
      g.beginPath()
      g.moveTo(-r,v-3+offset)
      g.bezierCurveTo(-.32*r,v+4+offset,.23*r,v-4+offset,r,v+2)
      g.lineWidth=1.6+.77*Math.sin(.12*v)
      g.stroke()
    }
  })
}

function floodplain(){
  meadow([[1468,-1156],[1550,-1234],[1669,-1251],[1701,-1229],[1600,-1080],
    [1543,-1107],[1480,-1133]],-.97,low,8.93)
  parcel([[1660,-1150],[1699,-1211],[1809,-1170],[1914,-1141],[1872,-1058],
    [1851,-963],[1770,-1006],[1621,-1070],[1604,-1080]],grazed)
  meadow([[1354,-1028],[1449,-1095],[1454,-1143],[1521,-1114],[1596,-1077],
    [1537,-947],[1517,-936],[1411,-981]],.39,hay,9.4)
  parcel([[1346,-1002],[1414,-976],[1518,-933],[1470,-809],[1469,-802],
    [1324,-920],[1329,-954]],low)
  meadow([[1534,-942],[1716,-866],[1766,-998],[1850,-958],[1832,-839],[1829,-774],
    [1793,-775],[1733,-792],[1681,-815],[1625,-850],[1510,-904]],.43,ley,10.35)
  // The western triangular closes open between the two long tracks.
  parcel([[1262,-808],[1321,-918],[1465,-795],[1443,-755],[1323,-814]],grazed)
  parcel([[1323,-811],[1441,-750],[1400,-684],[1271,-767]],low)
  parcel([[1449,-753],[1470,-797],[1555,-739],[1561,-705],[1541,-690]],grazed)
  meadow([[1471,-803],[1510,-906],[1619,-849],[1683,-810],[1788,-771],
    [1801,-608],[1768,-601],[1728,-619],[1617,-703]],.65,grazed,8.35)
  // 114 and the meadow between its southern diagonal and Mesopotamia.
  meadow([[1446,-746],[1500,-706],[1541,-677],[1598,-624],[1666,-555],
    [1607,-442],[1532,-438],[1482,-462],[1453,-499],[1416,-546],[1371,-610],[1362,-637]],
    .93,hay,8.8)
  meadow([[1360,-635],[1413,-542],[1450,-493],[1483,-460],[1530,-430],
    [1528,-383],[1465,-421],[1372,-459],[1281,-507]],.55,low,9.68)
  parcel([[1530,-430],[1604,-441],[1550,-359],[1530,-379]],grazed)
  parcel([[1232,-756],[1271,-763],[1396,-674],[1356,-638],[1261,-504],[1211,-513],
    [1200,-697]],low)
  // Keep mown ground inside Trinity's rail. The long narrow tongue at
  // its west corner, 1081, ends at the lane beside the tennis enclosure.
  path([[1664,-550],[1604,-444],[1549,-360]],3.6,fringe)
  path([[1570,-554],[1599,-539],[1651,-502]],6.3,damp)
  path([[1344,-981],[1327,-958],[1316,-936],[1292,-917]],6.9,damp)
  path([[1237,-740],[1279,-717],[1306,-688],[1323,-659]],13.5,damp)
  path([[1272,-516],[1306,-503],[1373,-471],[1447,-438],[1529,-389]],8.4,damp)
  path([[1501,-698],[1546,-650],[1586,-613]],4.2,fringe)
}

function hill(){
  // Gate to the old farm. No development in the rising pasture between
  // the brick ground and Hillside. 152a and the long orchard on 154
  // stop at the existing fruit trees in hillside().
  parcel([[1987,-1243],[2118,-1199],[2165,-1251],[2178,-1246],[2108,-1145],
    [2089,-1000],[2061,-998],[2061,-1031],[1948,-1031],[1879,-1029]],grazed)
  meadow([[2111,-1150],[2170,-1249],[2337,-1192],[2294,-1016],[2235,-1013],
    [2231,-946],[2126,-929],[2125,-978],[2091,-991]],-1.36,ley,10.4)
  parcel([[2339,-1190],[2454,-1144],[2528,-1116],[2496,-993],[2460,-943],
    [2388,-948],[2385,-975],[2320,-979],[2297,-1014]],grazed)
  parcel([[1851,-884],[2089,-909],[2100,-765],[2110,-667],[1854,-647]],grazed)
  meadow([[2098,-912],[2187,-930],[2289,-937],[2332,-936],[2331,-879],
    [2364,-831],[2315,-790],[2230,-783],[2116,-761]],-.16,hay,10.87)
  parcel([[2119,-758],[2225,-776],[2155,-667],[2114,-667]],ley)
  parcel([[1853,-635],[2108,-656],[2114,-590],[1925,-568],[1862,-560]],ley)
  parcel([[2039,-995],[2087,-995],[2089,-942],[2041,-937]],
    {colour:'#7c8d43',height:.117*annual,priority:-3})
  path([[1857,-866],[1856,-818],[1858,-783]],4.1,fringe)
  path([[2114,-757],[2117,-709],[2123,-667]],6.14,fringe)
  path([[2111,-927],[2190,-945],[2229,-950]],3.78,fringe)
}

// OS 25-inch, Headington 879–882 and 1043–45. School and memorial
// postdate 1913 (Headington History, The development of New Marston).
// Orchard standards and the plantation are already in magdalenLandscape.
// Leave the long grass between the headland and the fruit walk.
function southernCloses(){
  meadow([[1850,-452],[1964,-468],[2076,-478],[2131,-483],[2140,-370],
    [1858,-362]],-.087,hay,9.81)
  parcel([[1859,-361],[2138,-368],[2143,-226],[2080,-230],[1999,-245],
    [1856,-262]],grazed)
  parcel([[1857,-259],[2002,-244],[2078,-228],[2139,-223],[2082,-166],[2017,-134],
    [1952,-127],[1864,-129]],ley)
  // The tree symbols along the division south of 881 are far enough
  // apart to leave the approach to the hill visible between the boles.
  path([[1859,-261],[1936,-250],[1999,-245],[2080,-230],[2143,-226]],4.2,fringe)
  parcel([[1713,-104],[1774,-98],[1759,62],[1690,75],[1707,22]],
    {colour:'#7c8947',height:.17*annual,priority:-4})
  parcel([[1781,-122],[1842,-118],[1820,35],[1770,35]],grazed)
  path([[1777,-117],[1771,-50],[1761,49]],3.1,fringe)
  if(current.day<166||current.day>222)return
  // Partial first cut and the cart turn beside it. Measured wedge
  // between the William gardens and the transverse fence. Scythe
  // passes and a small rick interpreted from POX0111458, not a dated
  // record of haymaking in this particular close.
  parcel([[1863,-439],[1989,-451],[1998,-382],[1870,-377]],cut)
  for(let i=0;i<6;i++){
    const a=1875+i*4.67,b=-431-i*.42
    path([[a,b],[a+1.9,b+18],[a+2.34,b+33],[a+4.3,b+47-i*.48]],
      1.05+.12*Math.sin(i),{colour:'#c3ae63',height:.22*annual,priority:-3})
  }
  path([[1857,-402],[1871,-404],[1893,-407],[1908,-404],[1926,-398]],3.39,
    {colour:'#9f9953',height:.041,priority:-2})
  rick(1912,-391,1921,-391.7)
}

function fieldTrees(s){
  for(const [a,b,h] of [
    [2247,-1103,12],[2280,-1078,11],[2237,-1038,8],[2277,-1030,9],
    [1873,-260,9],[1892,-258,11],[1912,-253,10],[1930,-251,8],
    [1973,-245,10],[2004,-244,9],[2041,-238,11],[2080,-236,10],
    [2136,-443,9],[2140,-418,8],[1871,-1051,9],[1818,-717,7]
  ])broadleaf(s,a,b,h,h>9)
  // Pollard stools stand landward of the brook, well clear of the
  // pecked path. The longer gap across Ferry preserves the view down
  // the two successive fields. Species and height are estimates.
  for(const [a,b,h] of [
    [1257,-784,6.5],[1263,-809,8.1],[1286,-866,7.3],[1302,-885,6.6],
    [1352,-927,8.7],[1411,-964,7.2],[1444,-984,8.3],[1482,-1007,6.1],
    [1314,-505,7.6],[1329,-494,6.3],[1379,-466,7.3],[1438,-437,8.4],
    [1464,-426,6.9],[1528,-390,8.6],[1543,-380,6.4]
  ])willow(s,a,b,h)
  for(const [a,b,h] of [
    [1259,-769,1.93],[1288,-758,2.14],[1360,-698,1.44],[1374,-690,1.7],
    [1456,-638,1.36],[1459,-636,1.93],[1523,-591,1.5],[1561,-562,2.36],
    [1293,-513,2.51],[1296,-511,1.56],[1332,-490,1.87],[1379,-466,1.6],
    [1431,-440,1.94],[1435,-438,2.31],[1502,-403,1.53],[1537,-381,2.03],
    [1986,-246,2.4],[2036,-239,2.7],[2039,-237,1.67],[2076,-234,2.16],
    [1802,-726,1.72],[1802,-722,1.33],[1781,-616,1.47],[1658,-681,1.25]
  ])shrub(s,a,b,h)
}

function marginsInFlower(){
  colonies('rush',[
    [1245,-735,1253,-761,2.86],[1252,-792,1261,-812,2.31],[1280,-852,1297,-883,3.54],
    [1322,-910,1338,-920,3.57],[1351,-932,1389,-951,3.02],[1407,-963,1430,-979,4.17],
    [1290,-508,1321,-494,2.95],[1331,-489,1378,-465,2.44],[1382,-463,1420,-445,2.56],
    [1450,-430,1472,-419,2.85],[1491,-408,1526,-388,3.57],[1538,-380,1550,-371,1.73],
    [1311,-738,1339,-718,1.49],[1421,-656,1454,-634,1.44]
  ])
  colonies('burnet',[
    [1325,-584,1347,-619,5.3],[1354,-627,1371,-602,5.3],[1406,-672,1436,-647,5.8],
    [1439,-730,1455,-716,3.9],[1480,-704,1521,-677,5.34],[1532,-664,1554,-647,4.22],
    [1553,-613,1592,-587,7.8],[1543,-382,1573,-351,2.77],[1602,-440,1623,-480,3.54],
    [1477,-802,1493,-841,3.09],[1517,-912,1530,-903,3.95],[1571,-1024,1590,-1055,2.8]
  ])
  colonies('dry',[
    [1864,-1036,1872,-1060,1.78],[1880,-1078,1891,-1101,1.72],
    [1825,-747,1827,-715,2.16],[1836,-651,1838,-620,1.66],
    [1567,-744,1589,-726,1.33],[1619,-706,1648,-684,1.02],
    [1671,-662,1692,-647,1.18],[1856,-445,1858,-415,2.31],
    [1860,-362,1886,-363,1.84],[1852,-292,1851,-281,1.62],[1862,-239,1866,-195,1.93],
    [1941,-249,1978,-246,3.85],[2124,-712,2120,-751,3.03]
  ])
}

export function newMarstonLand(s){
  southernCloses()
  fieldTrees(s)
  marginsInFlower()
  floodplain()
  hill()
  cultivation(s)
  margins(s)
}
