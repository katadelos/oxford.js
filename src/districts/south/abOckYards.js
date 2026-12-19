import {face,run,opening,trim,oak,iron,slate,pi,sides} from '../central/highSouthStone.js'
import {house,shell,boundary,belt,outbuilding,lime,brick,red,buff} from '../east/oldHeadingtonFabric.js'
import {tree} from '../../landscape/trees.js'
import {parcel,path,lawn,gravel} from '../../landscape/cover.js'

// Abingdon c.1910, OS 25-inch. Long ranges house oast floors, stabling,
// stores and workshops. Industrial elevations, flues and stack heights
// reconstructed where only outlines and divisions survived.
function works(a,b,A,B,d,h,r,levels,c=red){
  const f=run(a,b,A,B),n=Math.max(2,Math.round(f.w/4.03))
  const rear=shell(f,d,h,r,c,slate)
  for(const wall of [f,rear])for(let j=0;j<n;j++){
    const x=((j+.5)/n-.5)*f.w
    for(let k=0;k<levels;k++){
      const y=h*(k+.56)/levels
      if(k===0&&j%5===1){
        const w=Math.min(2.75,f.w/n-.47),height=h/levels*.85
        wall.box(x,height*.44,.06,w,height*1.15,.16,oak)
        for(const t of sides)wall.beam(x,0,.19,x+t*w*.48,height,.19,.13,'#78614a')
        wall.box(x,height+.09,.1,w+.28,.18,.22,trim)
      }else opening(wall,x,y,1.14,Math.min(1.52,h/levels*.44),2,2)
    }
  }
  return f
}

function chimney(a,b,h){
  const f=run(a-1.4,b,a+1.4,b)
  f.box(0,2,0,2.8,5.8,2.8,red)
  f.block(0,0,2.8,2.8)
  f.box(0,4.98,0,3.03,.21,3.03,brick)
  f.cyl(0,h/2+2.55,0,.91,1.32,h-5,red,12)
  for(const y of [h-1.56,h-1.08,h-.24])f.cyl(0,y,0,1.05,1.09,.22,brick,12)
  f.cyl(0,h,0,.81,.81,.13,iron,12)
}

// B Hedge, The 1904 Malthouse on Morlands Ock Street Site (2015),
// pp.1–2, citing Brewers' Journal 5 Sep 1905. J D Wood's two growing
// and two storage floors on a 12-bay grid between three kilns. Gangway
// over the 13-foot interval to the old 1716 malting at the north end.
// Pyramidal caps and louvres interpret the kiln machinery.
function maltings(){
  const f=run(-1479,9597,-1484,9637.2)
  const rear=shell(f,15,9.49,3.45,red,slate)
  for(const wall of [f,rear]){
    for(let j=0;j<12;j++){
      const x=(j-5.5)*f.w/12
      for(let k=0;k<4;k++)opening(wall,x,1.64+2.25*k,1.1,.69,2,0)
      wall.box(x-1.53,4.5,.06,.34,9.58,.21,brick)
    }
    for(const y of [2.39,4.71,6.94,9.13])wall.box(0,y,.08,f.w,.16,.28,brick)
  }
  for(const [x,z] of [[-26,-3.95],[26,-3.95],[26,-11.85]]){
    f.box(x,4.61,z,11.53,10.72,7.89,brick)
    f.block(x,z,11.53,7.89)
    f.box(x,9.76,z,11.97,.41,8.19,red)
    f.cyl(x,12.31,z,1.26,6.18,5.13,slate,4,0,0,pi/4)
    for(let j=0;j<6;j++)f.cyl(x,14.81+.23*j,z,1.21,1.39,.24,j%2?iron:slate,10)
    f.cyl(x,16.43,z,.23,1.72,1.11,slate,10)
    f.cyl(x,17.23,z,.044,.074,.95,iron,8)
  }
  f.box(-26,4.61,-11.8,11.53,10.71,7.79,red)
  f.block(-26,-11.8,11.53,7.79)
  f.box(-26,10.16,-11.8,11.84,.44,8.12,slate)
  for(const k of sides)for(let j=0;j<3;j++){
    const end=face(f,k*31.8,-7.9,k*pi/2)
    opening(end,4*(j-1),4.82,1.05,1.38,2)
    opening(end,4*(j-1),7.54,1.05,1.38,2)
  }
  f.box(-25,5.47,-17.41,3.82,3.21,5.09,umber)
  f.box(-25,7.2,-17.41,4.37,.34,5.55,slate)
  works(-1458.7,9588,-1463,9628,7.1,5.38,2.85,2,brick)
  works(-1443.9,9592,-1449,9629,9.48,6.31,3.17,2)
  outbuilding(-1436,9584,-1419,9586,5.41)
  outbuilding(-1419,9586,-1399,9588,4.6)
}

const umber='#654737'
function casks(a,b,n){
  const f=run(a,b,a+1,b)
  for(let j=0;j<n;j++){
    const x=(j%4)*.87,z=Math.floor(j/4)*.96
    f.cyl(x,.29,z,.38,.31,.67,umber,10)
    f.cyl(x,.92,z,.31,.38,.6,umber,10)
    for(const y of [.17,.52,.74,1.1])f.cyl(x,y,z,.39,.39,.06,iron,10)
  }
  f.obstacle(1.29,.4,3.61,1.73)
}

function breweries(s){
  parcel([[-1581,9489],[-1520,9480],[-1512,9557],[-1543,9579],[-1576,9574]],gravel)
  parcel([[-1474,9508],[-1438,9510],[-1447,9569],[-1511,9560],[-1510,9520]],gravel)
  parcel([[-1494,9578],[-1418,9583],[-1443,9636],[-1503,9655]],gravel)
  // Morland's United Brewery. Parallel ranges leave a clear cart entry
  // beside the old tap. The brewhouse dominates the west yard.
  works(-1574,9485,-1573,9508,6.73,6.09,2.53,2,brick)
  works(-1559,9527,-1559,9511,19.87,12.69,3.85,4)
  works(-1560,9560,-1560,9527,16.78,7.47,3.05,2,brick)
  works(-1564,9578,-1561,9560,13,6.04,3.33,2)
  chimney(-1558.3,9536,28)
  works(-1547,9524,-1547,9570,11.4,7.17,3.43,2)
  works(-1550,9514,-1532,9514,4.54,5.82,2.51,2,brick)
  works(-1532,9512,-1527,9481,7.37,6.54,2.35,2)
  outbuilding(-1523,9529,-1526,9565,5.35)
  outbuilding(-1573,9591,-1551,9594,10.4,4.17,2.53,red)
  outbuilding(-1469,9515,-1462,9516,4.36)
  casks(-1543,9507,7)
  casks(-1534,9556,8)
  casks(-1555,9573,6)
  // Long service court west of Winsmore Lane.
  works(-1436.8,9569,-1437.2,9530,6.78,5.54,2.21,2,brick)
  outbuilding(-1437.2,9524,-1436.9,9512,6.55)
  outbuilding(-1451,9578,-1435,9580,6.1)
  belt(s,[[-1543,9582],[-1521,9600]],7,7)
  belt(s,[[-1424,9614],[-1418,9665]],8.2,9)
  belt(s,[[-1399,9614],[-1399,9667]],7.1,12)
  maltings()
  // Tower Brewery, mapped behind 176. The long north store and
  // detached riverside tower are separated by a dray entrance.
  parcel([[-1999,9588],[-1898,9597],[-1898,9610],[-1946,9647],[-1980,9614]],gravel)
  works(-1994,9602,-1947,9605,9.32,5.94,2.74,2,brick)
  works(-1945,9608,-1944,9646,10.04,8.39,3.78,3)
  works(-1918,9609,-1932,9610,12.62,13.34,3.57,4,brick)
  works(-1922,9606,-1896,9607,9.63,6.43,2.43,2)
  chimney(-1952,9633,22.3)
  outbuilding(-1989,9614,-1959,9615,5.21)
  outbuilding(-2046,9594,-2020,9594,7.87)
  casks(-1931,9627,8)
  belt(s,[[-1926,9633],[-1914,9645]],9,8)
}

// The 1910 field book IR 58/64929, discussed in AAAHS, Ock Street,
// shows dwellings behind 135–141 entered through Court 15. The OS
// divisions are much tighter than the main fronts. Court numbers,
// tenancy, laundry and garden planting are uncertain.
function northYards(s){
  outbuilding(-2147.9,9520,-2149,9510,2.59,3.4,1.7,brick)
  outbuilding(-2131,9539,-2134,9508,3.5,3.47,2.1,red)
  outbuilding(-2065,9523,-2055,9522,22.12,5.21,2.33,brick)
  // Victoria Road and the courts behind the north frontage.
  house(-2023,9520,-2027,9486,6.7,5.63,2.41,red,7)
  house(-2016,9468,-2011,9508,6.8,5.66,2.52,brick,8)
  house(-2011,9510,-2009.6,9522,8,5.34,2.58,buff,2)
  outbuilding(-2049,9523,-2045,9510,5.2)
  outbuilding(-1989,9528,-1990,9511,2.55)
  outbuilding(-1977,9521,-1948,9522,4.02)
  house(-1871.9,9515,-1878,9473,6.94,5.13,2.41,red,8)
  house(-1870.6,9473,-1864.73,9511.1,6.4,5.14,2.31,brick,8)
  house(-1828.7,9505,-1835,9461,6.4,5.48,2.6,brick,8)
  house(-1815,9478,-1812.2,9495,7.09,5.11,2.41,buff,3)
  house(-1748.3,9492.6,-1756,9461,5.21,4.86,2.34,red,6)
  house(-1645,9470,-1655,9437,6.74,5.5,2.79,buff,5)
  house(-1622,9457,-1627,9441,5.84,5.42,2.41,brick,3)
  outbuilding(-1636,9436,-1620,9430,4.36)
  outbuilding(-1610,9449,-1615,9427,6.22)
  outbuilding(-1595,9448,-1598,9423,6.31)
  outbuilding(-1581,9447,-1584,9427,4.74)
  outbuilding(-1573,9447,-1576,9417,4.21)
  const club=house(-1540,9437,-1525,9433,12.25,6.27,2.87,brick)
  club.sign('CLUB',0,3.07,.2,2.2,.46,oak,lime)
  works(-1503,9416,-1499,9433,9.11,7.01,3.24,2)
  works(-1516,9395,-1509,9416,12.1,6.42,2.94,2,brick)
  outbuilding(-1484,9423,-1488,9404,4.2)
  house(-1461.3,9426.4,-1465,9408,5.6,5.26,2.81,buff,4)
  outbuilding(-1433,9419,-1436,9405,5.39)
  for(const row of [
    [[-2110,9533],[-2120,9505]],[[-2083,9539],[-2086,9504]],
    [[-2077,9504],[-2071,9536]],[[-2051,9536],[-2055,9498]],
    [[-1988,9518],[-1990,9497],[-1946,9490],[-1937,9527]],
    [[-1929,9519],[-1934,9488],[-1887,9475]],
    [[-1852,9509],[-1855,9468]],[[-1843,9517],[-1845,9464]],
    [[-1800,9500],[-1802,9462]],[[-1783,9501],[-1787,9461]],
    [[-1763,9499],[-1768,9461]],[[-1736,9492],[-1744,9461]],
    [[-1694,9495],[-1686,9493],[-1693,9461]],
    [[-1679,9484],[-1683,9460]],[[-1667,9484],[-1672,9460]],
    [[-1635,9433],[-1637,9425],[-1600,9420]],[[-1558,9387],[-1539,9384],[-1530,9418]],
    [[-1491,9404],[-1497,9389],[-1463,9380],[-1454,9408]],
    [[-1454,9380],[-1442,9377],[-1436,9402]]
  ])boundary(row,1.43)
  for(const [a,b,h] of [[-2110,9516,8],[-2081,9512,6],[-1962,9504,8],[-1905,9490,9],[-1844,9486,7],[-1780,9473,6],[-1732,9469,7],[-1691,9468,7],[-1674,9471,8],[-1574,9400,11],[-1477,9399,9],[-1436,9386,11]])tree(s,a,b,h)
}

function southYards(s){
  outbuilding(-2131,9581,-2130,9569,7.41)
  outbuilding(-2146,9579,-2138,9579,5.1)
  outbuilding(-2101,9568,-2100,9582,4.8)
  house(-2034,9580,-2034,9561,5.64,4.87,2.34,red,3)
  house(-2012.7,9580,-2012,9559,5.22,4.76,2.29,buff,4)
  outbuilding(-2003,9576,-1991,9576,5.88)
  house(-1968,9587,-1967,9564,5.15,4.81,2.21,brick,5)
  house(-1940,9558,-1940,9590,5.52,4.98,2.35,red,5)
  house(-1914,9590,-1914,9557,4.13,4.77,2.16,buff,7)
  house(-1896,9555,-1894,9588,4.9,4.59,2.17,brick,6)
  house(-1885,9555,-1884,9589,4.55,4.97,2.43,red,7)
  outbuilding(-1852,9552,-1847,9579,4.31)
  outbuilding(-1838,9554,-1821,9552,3)
  house(-1776,9538,-1775,9560,5.47,4.82,2.27,buff,4)
  house(-1740,9576,-1742.2,9531,4.39,4.86,2.32,brick,9)
  house(-1734,9531,-1730,9579,5.06,4.84,2.15,red,10)
  house(-1719.7,9555,-1723.9,9527,4.04,4.97,2.38,buff,5)
  works(-1695,9529,-1668,9524,7.3,5.44,2.72,2)
  house(-1619,9558,-1625,9516,5.96,4.89,2.73,brick,8)
  house(-1608,9515,-1601,9550,5.66,4.77,2.47,lime,7)
  outbuilding(-1598,9495,-1591,9521,6.92)
  outbuilding(-1584,9490,-1583,9518,5.23)
  house(-1551,9481,-1549,9508,5.4,4.74,2.23,brick,5)
  outbuilding(-1543,9499,-1538,9498,5.56)
  // Clock court, cooperage and the east side of Winsmore Lane.
  house(-1460,9497,-1461,9467,5.43,5.42,2.38,red,6)
  outbuilding(-1435,9491,-1436,9465,7.65)
  outbuilding(-1427,9505,-1402,9507,6)
  house(-1427,9461,-1426,9486,7.33,5.76,2.54,brick,4)
  house(-1410,9482,-1412,9458,6.4,5.17,2.6,buff,4)
  outbuilding(-1427,9516,-1414,9519,4.71)
  for(const row of [
    [[-2086,9565],[-2085,9581]],[[-2071,9564],[-2071,9580]],
    [[-2058,9563],[-2057,9580]],[[-2027,9579],[-2027,9561]],
    [[-1997,9571],[-1994,9555]],[[-1988,9584],[-1984,9555]],
    [[-1955,9587],[-1953,9556]],[[-1948,9588],[-1948,9558]],
    [[-1905,9555],[-1903,9591]],[[-1872,9553],[-1871,9588]],
    [[-1862,9553],[-1860,9589]],[[-1840,9546],[-1834,9589]],
    [[-1819,9546],[-1812,9588]],[[-1800,9543],[-1795,9585]],
    [[-1767,9537],[-1762,9580]],[[-1759,9537],[-1751,9576]],
    [[-1716,9525],[-1712,9582]],[[-1709,9527],[-1702,9586]],
    [[-1693,9537],[-1687,9586]],[[-1660,9515],[-1653,9589]],
    [[-1647,9515],[-1635,9584]],[[-1626,9513],[-1616,9577]],
    [[-1604,9501],[-1599,9585]],[[-1587,9526],[-1586,9590]],
    [[-1551,9583],[-1555,9606],[-1525,9612]],
    [[-1494,9478],[-1493,9506],[-1481,9511]],
    [[-1451,9465],[-1452,9499],[-1437,9501]],
    [[-1428,9521],[-1404,9523]],[[-1433,9631],[-1432,9675]]
  ])boundary(row,1.55)
  parcel([[-1687,9538],[-1659,9534],[-1655,9585],[-1681,9585]],lawn)
  belt(s,[[-1682,9542],[-1677,9583]],7,10)
  belt(s,[[-1667,9540],[-1663,9582]],6,10)
  for(const [a,b] of [[-2076,9574],[-2066,9573],[-2045,9572],[-1867,9578],[-1831,9573],[-1821,9578],[-1784,9562],[-1767,9563],[-1750,9556],[-1703,9567],[-1648,9565],[-1632,9559],[-1591,9551],[-1494,9534],[-1474,9546],[-1415,9542]])tree(s,a,b,7.6)
  path([[-1739,9543],[-1735,9543]],1.4)
}

export function ockYards(s){
  breweries(s)
  northYards(s)
  southYards(s)
}
