import {site} from '../../core/site.js'
import {broadleaf} from '../../landscape/trees.js'
import {parcel,path,lawn,pasture,gravel} from '../../landscape/cover.js'
import {run,face,oak,iron,trim,pi,sides} from '../../architecture/range.js'
import {boundary,brick,house,outbuilding,stone} from './oldHeadingtonFabric.js'
import {estatePlanting} from '../north/blenheimWoods.js'
import {horspathRoads} from '../../survey/horspath.js'
import {southeastRoads} from '../../survey/southeast.js'
import {horspathGardens} from './wheatleyLanes.js'
import {horspathRail} from './horspathRail.js'
import {horspathChurch} from './horspathChurch.js'
import {churchRoad,farms,greenHouses} from './horspathHouses.js'

// Horsepath c.1910 (village spelling changed in 1912). OS 25-inch
// SP5704, two greens and the recreation ground. Horspath Archaeology
// and History Group, Images, Village Green c.1900 from the embankment,
// caption describing laundry poles. Lines, washing and fingerboard
// lettering inferred. Keep the G.P. separate from the later memorial.
function green(){
  parcel([[6147,1769],[6154,1762],[6196,1790],[6204,1799],[6150,1797],[6144,1795]],lawn)
  parcel([[6101,1685],[6135,1732],[6136,1709],[6141,1692],[6123,1697]],lawn)
  parcel([[6008,1741],[6082,1707],[6127,1780],[6101,1852],[6062,1891]],lawn)
  parcel([[6151,1726],[6164,1730],[6186,1755],[6172,1763],[6143,1742]],gravel)
  const post=site(0,0,6154.7,1767.4)
  post.box(0,1.14,0,.16,3.24,.16,'#e3dac2')
  post.obstacle(0,0,.17,.17)
  for(const [name,turn,h] of [['OXFORD',-2.01,1.84],['CUDDESDON',-.57,2.18],['WHEATLEY',1.31,2.52]]){
    const f=face(post,0,0,turn)
    f.box(.85,h,0,1.76,.287,.084,trim)
    for(const k of sides)f.sign(name,.87,h,.048*k,1.5,.239,trim,iron,k===1?0:pi)
  }
  for(const [a,b,A,B] of [[6154,1782,6168,1787],[6160,1774,6179,1786],[6178,1793,6192,1795]]){
    const f=run(a,b,A,B)
    for(const k of sides){
      f.box(k*f.w/2,1.06,0,.101,2.76,.107,oak)
      f.obstacle(k*f.w/2,0,.12,.12)
      f.beam(k*f.w/2,2.28,0,0,2,0,.022,iron)
    }
    if(a===6178)continue
    for(let i=-3;i<=3;i++){
      const x=i*1.73,y=2+Math.abs(x)*.56/f.w,h=1.18+.38*Math.cos(a+i)
      f.box(x,y-h/2,0,1.4,h,.036,i%3?'#e4ddc8':'#bebbac',0,.035*Math.sign(i),.067*Math.sin(a+i))
      for(const k of sides)f.box(x+k*.56,y,.019,.033,.125,.041,oak)
    }
  }
  // W.T. at the farm-road junctions. Stone water troughs, approximate.
  for(const [a,b,turn] of [[6081,1650,-.1],[6071,1512,.56],[6190,1562,.28]]){
    const f=site(0,0,a,b,turn)
    f.box(0,.06,0,2.12,.93,.85,stone)
    f.box(0,.545,0,2.21,.132,.95,trim)
    f.box(0,.614,0,1.95,.016,.682,'#546665')
    f.obstacle(0,0,2.12,.85)
  }
}

function gardens(s,planting){
  parcel([[6121,1596],[6124,1554],[6175,1553],[6178,1568],[6164,1609]],lawn)
  parcel([[6201,1570],[6244,1526],[6268,1547],[6222,1610],[6191,1581]],lawn)
  parcel([[6117,1639],[6073,1645],[6064,1519],[6117,1528]],pasture)
  parcel([[5998,1477],[6015,1436],[6085,1453],[6072,1487]],gravel)
  parcel([[5996,1490],[6027,1497],[6013,1526],[5983,1510]],gravel)
  parcel([[6335,1441],[6357,1431],[6371,1446],[6359,1466],[6349,1460]],gravel)
  parcel([[6222,1464],[6235,1449],[6266,1470],[6259,1490]],gravel)
  path([[6155,1651],[6133,1651],[6113,1655]],1.54)
  path([[6176,1593],[6160,1586],[6153,1583]],1.63)
  path([[6268,1483],[6252,1472],[6241,1464]],1.74)
  path([[6138,1793],[6129,1788]],1.64)
  parcel([[6158,1831],[6151,1802],[6189,1805],[6197,1830]],lawn)
  parcel([[6132,1839],[6175,1835],[6177,1854],[6142,1849]],lawn)
  parcel([[6132,1786],[6111,1803],[6105,1791],[6128,1772]],lawn)
  parcel([[6158,1748],[6194,1773],[6262,1787],[6217,1746],[6187,1722]],lawn)
  path([[6129,1836],[6121,1831]],1.58)
  path([[6063,1662],[6075,1686],[6082,1691]],1.7)

  // Boundary breaks on the approach to the two public houses, the
  // schoolyard and the manor. Wall heights and gate leaves inferred.
  for(const line of [
    [[6128,1782],[6091,1719],[6085,1709]],
    [[6134,1802],[6127,1818],[6125,1825]],[[6108,1828],[6068,1781]],
    [[6145,1806],[6144,1815],[6135,1836]],[[6138,1835],[6174,1833],[6208,1832],[6230,1821]],
    [[6156,1810],[6163,1832]],[[6179,1813],[6181,1832]],[[6192,1809],[6197,1831]],
    [[6137,1852],[6164,1858],[6172,1875]],[[6197,1780],[6214,1790],[6226,1793]],
    [[6161,1754],[6179,1766]],[[6192,1750],[6202,1734],[6224,1750]],
    [[6115,1837],[6101,1854],[6092,1863]],
    [[6153,1701],[6147,1691],[6153,1665],[6157,1654],[6165,1659]],
    [[6168,1626],[6159,1647],[6198,1660]],
    [[6166,1612],[6174,1595]],
    [[6189,1585],[6219,1601],[6260,1558]],
    [[6193,1580],[6211,1557]],[[6216,1551],[6223,1545]],
    [[6237,1530],[6242,1524]],[[6258,1505],[6263,1499]],
    [[6221,1463],[6261,1489],[6266,1482]],
    [[6270,1477],[6276,1466],[6236,1444]],
    [[6104,1659],[6117,1667],[6125,1690],[6130,1695],[6137,1694],[6146,1662]],
    [[6067,1519],[6090,1522],[6117,1526],[6147,1540]],
    [[6056,1521],[6059,1570],[6061,1601],[6064,1620]],
    [[6054,1494],[6011,1481],[5996,1477]],
    [[6086,1464],[6090,1437],[6129,1444]]
  ])boundary(line,1.03)

  // Orchard symbols, fields 24, 49 and 58. Tree counts are indicative.
  for(const [a,b,n,d,r] of [[5964,1406,3,3,.12],[5970,1559,4,3,.21],
    [6257,1575,4,3,.62],[6316,1498,2,2,.68],[6409,1427,3,2,-.59]]){
    for(let j=0;j<d;j++)for(let i=0;i<n;i++){
      const x=a+14*i*Math.cos(r)-15*j*Math.sin(r),z=b+14*i*Math.sin(r)+15*j*Math.cos(r)
      planting.stand(x,z,5.3+1.35*Math.sin(x+z),false,4,true,'orchard')
    }
  }
  for(const row of [
    [6107,1798,7],[6122,1819,6],[6188,1821,8],[6182,1831,6],[6160,1823,6],[6146,1855,8],
    [6096,1804,10],[6074,1814,7],[6146,1691,7],[6151,1688,8],[6235,1783,6],
    [6104,1816,10],[6090,1839,7],[6131,1782,6],[6127,1756,9],[6127,1699,7],
    [6177,1716,9],[6201,1733,6],[6191,1816,9],[6214,1823,9],[6221,1813,10],
    [6157,1675,7],[6124,1601,11],[6142,1595,8],[6158,1593,13],[6203,1583,12],
    [6225,1576,9],[6251,1550,9],[6306,1451,8],[6293,1408,10],[6283,1440,7],
    [6041,1481,8],[6076,1482,6],[6070,1560,8],[6050,1613,9],[6089,1644,7],
    [6078,1664,7],[6026,1647,8],[6403,1623,11],[6374,1653,9],[6346,1677,8]
  ])broadleaf(s,...row,true)
}

function outskirts(s,planting){
  const {wood,hedge}=planting
  horspathGardens(s)
  // OS Blenheim hamlet, separate from Horsepath until the modern
  // development uphill from the school. Cottage elevations inferred.
  house(6272,1285,6272,1277.7,5.73,4.19,2.81,stone)
  house(6272,1277.7,6272,1263,5.73,4.19,2.81,stone,2)
  house(6286.6,1314.4,6291.2,1302,5.9,4.12,2.73,stone,3,'thatch')
  house(6276,1301.8,6264.1,1309.9,5.12,4.43,2.84,stone,2)
  house(6261.8,1314.7,6251.7,1329.7,5.45,4.11,2.47,stone,3)
  house(6299,1268,6306.7,1273.6,6.3,4.37,2.6,brick)
  house(6317.8,1239.1,6334.4,1254.8,4.92,4.46,2.3,brick,3)
  outbuilding(6253,1269,6253,1258,4.69,2.81)
  outbuilding(6308.4,1288.6,6298.4,1281.6,4.61,2.51)
  boundary([[6281,1255],[6281,1290],[6266,1293],[6252,1306]],.84)
  // Brasenose Farm, Bullingdon Green and the cottages at BM 226.4
  // on the Garsington road. Omit the later sidings and motor works.
  house(4617,1533,4634,1524,6.72,4.98,2.46,stone)
  outbuilding(4630,1559,4616,1536,4.84,3.61)
  outbuilding(4634,1528,4648,1548,5.49,3.81)
  outbuilding(4635,1558,4644,1552,5.14,3.13)
  house(4908,1661,4928,1676,5.76,4.57,2.64,brick,3)
  house(4931,1679,4948,1688,5.94,4.76,2.62,stone,3)
  outbuilding(4995,1671,5012,1669,6,2.91)
  house(4203,2771,4196,2767,9.16,5.25,2.63,brick)
  house(4220,2776,4208,2770,9.57,5.42,2.59,brick,2)
  house(4233,2782,4221,2776,9.55,5.29,2.65,brick,2)
  house(4240,2792,4233,2789,6.51,4.57,2.56,stone)
  house(4582,3033,4574,3025,10.14,5.24,2.72,brick)
  for(const line of [
    // The gate into White's field belongs to Cowley.
    [[3908,1699],[3934,1708]],[[4046,1744],[4214,1800]],
    [[4238,1824],[4364,1867],[4472,1904],[4590,1946]],
    [[4506,1898],[4668,1953],[4746,1980]],
    [[4806,1996],[4815,1953],[4828,1872]],
    [[4818,2018],[4947,2020],[5127,2023],[5262,2026]],
    [[4991,2005],[5129,2008]],[[5137,2008],[5166,2009]],
    [[5419,1994],[5520,1985],[5590,1987],[5758,1997]],
    [[5453,2006],[5571,2000],[5692,2009],[5769,2014]],
    [[5782,1998],[5854,1992],[5894,1983],[5946,1966]],
    [[5957,1960],[6012,1938],[6050,1911],[6077,1888]],
    [[6381,1848],[6505,1873],[6673,1921]],
    [[6390,1862],[6498,1886],[6601,1913]],
    [[4252,2771],[4372,2833],[4453,2876]],
    [[4264,2792],[4357,2841],[4430,2881]],
    [[4546,2982],[4572,3017],[4606,3057],[4682,3122]]
  ])hedge(line,1.07)
  for(const line of [
    [[4216,1796],[4308,1748],[4396,1687]],[[4611,1960],[4679,1979]],
    [[4794,2029],[4819,2124]],[[5417,1991],[5488,1982]],
    [[5757,1994],[5823,1992]],[[5909,1975],[5941,1962]],
    [[6003,1953],[6035,1937]],[[6083,1880],[6047,1828]],
    [[4378,2855],[4437,2887]],[[4516,2890],[4592,2839]],
    [[6258,1792],[6328,1711]],[[6311,1806],[6393,1712]],
    [[6488,1618],[6581,1676]],[[6299,1286],[6354,1244]]
  ])planting.line(line,19,7.8,11)
  // Thin the trees towards the open grazing on Bullingdon Green.
  wood([[4727,1014],[5016,874],[5128,887],[5307,1111],[5130,1275],
    [4944,1372],[4831,1398]],20,14,21)
  parcel([[4623,1502],[4831,1398],[4972,1371],[5340,1137],[5156,1353],
    [4996,1465],[4844,1582],[4661,1583]],pasture)
}
export function horspath(s){
  horspathRail()
  horspathChurch(s)
  churchRoad()
  farms()
  greenHouses()
  const planting=estatePlanting(s,[horspathRoads,southeastRoads])
  gardens(s,planting)
  green()
  outskirts(s,planting)
  planting.finish()
}
