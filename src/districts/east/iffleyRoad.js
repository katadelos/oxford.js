import {iffleyHenley} from './iffleyHenley.js'
import {iffleyNurseryStreets} from './iffleyNurseryStreets.js'
import {iffleySouthLanes} from './iffleySouthLanes.js'
import {iffleyRoseHill} from './iffleyRoseHill.js'
import {face,run,opening,door,slate,pi,sides,groundLevel} from '../../architecture/range.js'
import {house,shell,outbuilding,gable,boundary,belt,
  stone,buff,red} from './oldHeadingtonFabric.js'
import {parcel,path,pasture,lawn,gravel} from '../../landscape/cover.js'
import {tree,broadleaf,shrub} from '../../landscape/trees.js'

// The eastern allotments stop short of Boundary Brook. OS 25-inch
// Iffley, fields 64 and 64a. Keep the two diagonal access strips and
// the triangular grazing plot. The fence construction is inferred.
function fieldRail(a,b){
  const f=run(...a,...b),n=Math.ceil(f.w/2.69)
  const post=i=>f.w*(i/n-.5)
  let last
  for(let i=0;i<=n;i++){
    const x=post(i),y=groundLevel(f,x,0)
    f.box(x,y+.406,0,.122,1.354,.122,'#746049')
    if(i)for(const rise of [.453,.899])
      f.beam(post(i-1),last+rise,0,x,y+rise,0,.093,'#857057')
    last=y
  }
  f.obstacle(0,0,f.w,.12)
}
function marketGardens(g){
  const soil={colour:'#897250',height:.035,priority:7}
  parcel([[2009,1732],[2149,1643],[2224,1782],[2010,1906]],soil)
  parcel([[2010,1910],[2226,1786],[2248,1832],[2011,1962]],soil)
  path([[2009,1908],[2225,1784]],1.75)
  path([[2010,1810],[2185,1705]],1.54)
  fieldRail([2009,1732],[2010,1808])
  fieldRail([2010,1813],[2010,1905])
  fieldRail([2010,1911],[2011,1962])
  // Stanley Road POX0027671 and the Oxford History Howard Street
  // postcard show clipped garden shrubs breaking up the iron fronts.
  for(const [a,b,h] of [[1714,1396,2.63],[1716,1394,2.35],[1733,1423,2.13],
    [1745,1439,1.84],[1750,1445,2.21],[1752,1447,2.29],[1906,1710,2.41],
    [1909,1716,2.76],[1894,1686,2.37]])shrub(g,a,b,h)
  parcel([[1533,1706],[1643,1684],[1712,1681],[1723,1733],[1611,1804],[1533,1819]],lawn)
  house(1711,1679,1713,1706,11,7.38,3.62,red,2,'villa')
  outbuilding(1674,1768,1714,1754,5.64)
  outbuilding(1629,1799,1643,1794,6.31)
  path([[1710,1757],[1711,1732],[1696,1727],[1689,1704]],3)
  house(1857,1988,1844,1965,8.42,6.54,3.44,stone,1,'villa')
  outbuilding(1675,1965,1689,1959,6)
  outbuilding(1795,1906,1818,1895,4.99)
  parcel([[1803,1918],[1945,1844],[1987,1944],[1850,2002]],lawn)
  parcel([[1612,1837],[1777,1789],[1886,1754],[1906,1845],[1649,1975]],pasture)
  for(const points of [
    [[1488,1481],[1516,1661],[1515,1873]],
    [[1531,1688],[1633,1667],[1670,1669]],
    [[1573,2019],[1630,2136],[1675,2178]],
    [[1767,1936],[1792,1986]],[[1853,1999],[1986,1943],[1944,1849]],
    [[1957,1842],[1999,1941],[2023,2002]],
    [[2055,2072],[2074,2139]],[[2087,2164],[2106,2257],[2125,2380]],
    [[2073,2159],[1941,2167],[1851,2144]]
  ])belt(g,points,7.8,24)
  for(const [a,b,h] of [[1582,1290,10],[1623,1363,9],[1691,1402,10],[1722,1499,9],
    [1746,1533,13],[1762,1577,11],[1799,1603,9],[1847,1693,10],[1900,1757,9],
    [1878,1794,12],[1669,1722,14],[1704,1729,12],[1895,1923,17],[1813,1928,11]])
    broadleaf(g,a,b,h)
}
function roseHill(g){
  // Rose Hill, Oxfordshire Historic Churches Trust. Methodist chapel
  // built for H. T. Leake in 1835. Side lights and door are inferred.
  const chapel=run(2498,2608,2508,2603)
  shell(chapel,13.65,5.06,3.23,stone,slate)
  for(const k of sides){
    const f=face(chapel,5*k,-6.8,k*pi/2)
    for(const x of [-4,0,4])opening(f,x,2.61,1.41,2.77,2,3)
    opening(chapel,k*3,2.48,1.21,2.47,2)
  }
  door(chapel,0,1.24,2.76)
  gable(chapel,0,3.44,3.02,1.24,buff,1.81)
  parcel([[2492,2610],[2509,2604],[2516,2617],[2496,2623]],gravel)
  iffleyRoseHill()
  for(const [a,b] of [[2378,2500],[2429,2528],[2473,2568],[2533,2652],[2545,2723],[2544,2770]])
    tree(g,a,b,12)
  boundary([[2481,2579],[2493,2612],[2497,2630]],1.25)
}
export function iffleyRoad(g){
  iffleyHenley()
  iffleyNurseryStreets()
  iffleySouthLanes()
  marketGardens(g)
  roseHill(g)
}
