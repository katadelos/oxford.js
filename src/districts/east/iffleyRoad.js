import {face,run,stack,opening,door,trim,oak,iron,slate,pi,sides} from '../central/highSouthStone.js'
import {house,shell,outbuilding,sign,sash,bay,gable,boundary,belt,
  stone,buff,brick,red,lime} from './oldHeadingtonFabric.js'
import {parcel,path,pasture,lawn,gravel} from '../../landscape/cover.js'
import {tree,broadleaf} from '../../landscape/trees.js'

// Iffley Road, Oxford History, Iffley Road: nineteenth-century terraces
// identified, pp.3–4. Match the post-1892 sequence from Henley Street to
// Howard Street to the OS 25-inch footprints. Back elevations, glazing, colour,
// side street divisions and individual roof heights are interpretations.
function row(a,b,A,B,n,c=red,h=5.82,d=8.4,bays=false){
  const pt=i=>[a+(A-a)*i/n,b+(B-b)*i/n]
  for(let j=0;j<n;j+=2){
    const end=Math.min(j+2,n),f=run(...pt(j),...pt(end)),w=f.w/(end-j)
    const back=shell(f,d,h,2.68,c,slate)
    f.box(0,2.84,.035,f.w,.132,.148,c===red?buff:trim)
    f.box(0,h-.24,.067,f.w,.16,.201,trim)
    for(let i=j;i<end;i++){
      const x=w*(i-j+.5)-f.w/2,k=i%2?1:-1,entry=x+k*w*.271,light=x-k*w*.155
      f.box(entry,.984,.069,1.12,2.71,.17,['#405140','#643437','#493d34','#3a4a52'][(i+n)%4])
      f.box(entry,2.05,.175,.853,.346,.077,'#3d4444')
      f.box(entry,2.394,.123,1.34,.14,.308,trim)
      f.box(entry,.05,.18,1.22,.19,.414,stone)
      if(bays)bay(f,light,2.78,2.14)
      else sash(f,light,1.46,1.21,1.47)
      sash(f,light,4.26,1.21,1.39)
      if(w>4.83)sash(f,entry,4.26,.928,1.39)
      if(h>7.4){
        sash(f,light,6.96,1.04,1.15)
        if(w>5.6)sash(f,entry,6.96,.97,1.15)
      }
      if(i%2||i===end-1)stack(f,i%2?x-.43*w:x,h+2.33,-d/2,3,brick)
      for(const y of [1.35,4.21])opening(back,-light,y,1.12,1.31,2)
    }
  }
}
function arms(){
  // No.243 turns the corner onto Magdalen Road. OS labels both inns.
  const f=run(1781,1500,1789.7,1514.6)
  shell(f,11.41,6.98,3.28,red,slate,true)
  const corner=face(f,-f.w/2,-5.705,-pi/2)
  for(const [p,w] of [[f,f.w],[corner,11.41]]){
    p.box(0,1.38,.077,w,3.34,.21,'#394239')
    const n=p===f?5:3
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      if(i===(n-1)/2)door(face(p,0,.174),x,1.32,2.58,oak)
      else opening(face(p,0,.175),x,1.58,2.36,1.86,3)
      sash(p,x,5.18,1.33,1.77)
    }
    sign(p,'MAGDALEN ARMS',w-.31,3.42)
  }
  for(const k of sides)stack(f,5.04*k,9.72,-5.71,4,brick)
  const chester=house(1532,1438,1519,1446,10.1,6.78,3.1,red,1,'villa')
  sign(chester,'CHESTER ARMS',8.23,2.94)
}
function avenue(){
  // The paired runs differ on either side of the street. High sets
  // around Henley Street, then a broken line of villas towards Stanley.
  row(1588,1202,1605,1232,6,red,8.21,9.14,true)
  row(1614,1249,1627,1272,4,brick,6.45,9,true)
  row(1627,1272,1653,1317,8,red,7.89,8.74,true)
  const villa=house(1672,1341,1679,1353,10.54,6.41,3.4,red,1,'villa')
  gable(villa,-3.42,4.66,6.33,2.49,brick)
  villa.sign('1886',-3.42,7.23,.24,1.13,.46,buff,iron)
  row(1681,1355,1691,1368,3,brick,8.05,9.7,true)
  house(1702,1383,1709,1391,9.14,6.88,3.21,buff,1,'villa')
  house(1744,1436,1750,1444,9.21,6.42,3.19,brick,1,'villa')
  house(1765,1465,1773,1478,10.21,6.95,3.63,stone,1,'villa')
  row(1789.7,1514.6,1811,1548,7,red,6.14,8.7,true)
  row(1814,1551,1821,1562,2,brick,6.1,8.76,true)
  house(1825,1566,1832,1576,10.71,6.47,2.97,brick,1,'villa')
  row(1850,1606,1877,1650,8,brick,6.23,8.9,true)
  // Nos.281–295, with the shop windows returning either side of
  // Belmont Villa. No proprietor or precise stock is established.
  for(const [a,b,A,B,n] of [[1889,1672,1897,1689,4],[1897,1689,1904,1704,4]]){
    const f=run(a,b,A,B)
    shell(f,8.6,5.99,2.62,red,slate)
    for(let i=0;i<n;i++){
      const w=f.w/n,x=w*(i+.5)-f.w/2
      const paint=[oak,'#334338','#533f39','#363b42'][i]
      f.box(x,1.1,.053,w,3.12,.188,paint)
      f.box(x+w*.3,1.13,.191,.88,2.43,.109,oak)
      opening(face(f,0,.137),x-w*.146,1.58,w*.53,1.62,3,0,trim)
      f.box(x,2.8,.158,w,.38,.271,paint)
      f.box(x,3.05,.156,w,.142,.457,trim)
      sash(f,x,4.39,1.29,1.47)
      if(i%2)stack(f,x-w*.43,8.26,-4.3,3,brick)
    }
  }
  house(1923,1744,1928,1756,9.75,6.12,2.93,buff,1,'villa')
  // West of the road. Nursery, detached pairs and gardens, with much
  // longer gaps than on the side facing them.
  house(1590,1258,1584,1249,11.44,5.48,2.63,brick)
  for(const [a,b,A,B] of [[1629,1314,1624,1305],[1638,1330,1632,1320],
    [1648,1344,1642,1335],[1662,1387,1656,1378]])
    house(a,b,A,B,9,5.66,2.59,brick,2,'bay')
  row(1725,1452,1693,1413,7,red,6.04,9.3,true)
  row(1741,1474,1727,1455,4,brick,5.93,9.4,true)
  arms()
}
function sideStreets(){
  // OS Oxford East Ward. Chester, Argyle and Parker behind the
  // nursery, then the grid below Magdalen Road. Keep the gaps at
  // the back lanes and the undeveloped plots at Fairacres.
  row(1501,1440,1571,1399,14,red)
  row(1581,1393,1603,1380,5,brick)
  row(1577,1410,1544,1430,7,red)
  row(1528,1487,1510,1461,6,red)
  row(1547,1515,1530,1490,6,brick)
  row(1567,1545,1548,1517,6,red)
  row(1594,1408,1608,1431,5,brick)
  row(1619,1447,1635,1472,5,red)
  row(1638,1477,1651,1497,4,brick)
  row(1653,1499,1667,1519,4,red)
  row(1658,1531,1647,1514,3,brick)
  row(1620,1479,1604,1456,5,red)
  row(1753,1685,1741,1651,7,brick)
  row(1842,1738,1821,1749,4,red)
  row(1815,1749,1788,1763,6,brick)
  row(1757,1952,1783,2006,12,red)
  row(1873,1426,1804,1480,16,brick)
  row(1942,1367,1908,1399,8,red)
  row(1827,1442,1869,1408,8,red)
  row(1907,1409,1943,1482,16,red)
  row(1891,1541,1853,1567,8,brick)
  row(1942,1531,1848,1594,20,red)
  row(2010,1487,1962,1519,10,brick)
  row(1944,1627,1901,1656,9,red)
  row(2005,1588,1978,1606,9,brick)
  row(1893,1646,1948,1609,14,brick)
  row(1998,1684,1926,1733,16,red)
  row(2123,1601,1998,1684,28,brick)
  row(2205,1546,2138,1591,14,red)
  row(2265,1506,2205,1546,13,brick)
  row(2339,1458,2265,1506,15,red)
}
function marketGardens(g){
  parcel([[1533,1706],[1643,1684],[1712,1681],[1723,1733],[1611,1804],[1533,1819]],lawn)
  house(1711,1679,1713,1706,11,7.38,3.62,red,2,'villa')
  outbuilding(1674,1768,1714,1754,5.64)
  outbuilding(1629,1799,1643,1794,6.31)
  path([[1710,1757],[1711,1732],[1696,1727],[1689,1704]],3)
  house(1931,1839,1920,1822,9.44,5.93,3.88,brick,1,'villa')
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
    [1746,1533,13],[1781,1562,11],[1814,1589,11],[1866,1681,10],[1900,1757,9],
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
  house(2540,2633,2534,2622,7.44,5.3,2.57,brick,2)
  house(2551,2672,2543,2655,9,5.36,2.48,brick,3)
  house(2560,2704,2555,2690,9.4,5.53,2.84,red,2)
  house(2546,2751,2542,2735,10.32,6.15,2.86,buff,1,'villa')
  for(const [a,b] of [[2378,2500],[2429,2528],[2473,2568],[2533,2652],[2545,2723],[2544,2770]])
    tree(g,a,b,12)
  boundary([[2481,2579],[2493,2612],[2497,2630]],1.25)
}
export function iffleyRoad(g){
  avenue()
  sideStreets()
  marketGardens(g)
  roseHill(g)
}
