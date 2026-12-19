import {run} from '../central/highSouthStone.js'
import {parcel,path,pasture,lawn} from '../../landscape/cover.js'
import {tree,willow} from '../../landscape/trees.js'
import {emmasDike} from '../../survey/windrush.js'

// NLS OS 25-inch SP3508–3608, parcels 219–240 and 318–336.
// Delineate narrow grips as damp grass and silt rather than grading
// them as broad streams. Species, cutting cycle and hedge heights
// inferred. The two main channels are graded by water/valley.
const wet={colour:'#677b46',height:.34}
const rush={colour:'#5e6e3f',height:.47}
const silt={colour:'#504f36',height:.04}
const hay={colour:'#9b9856',height:.26}
const trodden={colour:'#aa9b70',height:.041,priority:12}
const oak='#65543c',iron='#4d4c46',ash='#afa085'
function grip(points,w=1.59){
  path(points,w+2.7,wet)
  path(points,w+.92,rush)
  path(points,w,silt)
}
function hedge(points){
  for(let j=1;j<points.length;j++){
    const [x,z]=points[j-1],[X,Z]=points[j],n=Math.ceil(Math.hypot(X-x,Z-z)/6)
    const at=t=>[x+t*(X-x),z+t*(Z-z)]
    for(let i=0;i<n;i++){
      const f=run(...at(i/n),...at((i+1)/n)),r=Math.sin(i*6.91+x)
      f.box(0,.28,0,f.w+.09,1.39,1.11,'#4e5833')
      f.ball(0,.93,.13*r,f.w*.63,.42+.17*r,.75,r>0?'#626d37':'#5d6536')
      f.obstacle(0,0,f.w,.94)
    }
  }
}

// Low timber footboards at the F.B. marks. A single rail on the
// upstream side. Width and carpentry are not resolved by the plate.
function plank(a,b,A,B){
  const f=run(a,b,A,B),n=Math.ceil(f.w/.25)
  for(const k of [-1,1])f.box(0,-.092,k*.53,f.w,.23,.14,oak)
  for(let i=0;i<n;i++)f.box(f.w*((i+.5)/n-.5),.069,0,f.w/n-.01,.118,1.52,'#98805b')
  for(const x of [-f.w*.45,0,f.w*.45])f.box(x,.41,.69,.128,1.39,.13,oak)
  f.box(0,1.06,.69,f.w,.129,.12,oak)
  f.obstacle(0,.69,f.w,.15)
}

// East Gloucestershire Branch crossing immediately below the bend
// at field 332. Main-line datum shared with witneyStation. Plate
// girders, riveting and facing stones inferred from span and loading.
function railBridge(){
  const f=run(-14880.92,-2240.22,-14859.08,-2227)
  const y=14.75-f.height
  f.box(0,y-.44,0,f.w,.34,4.18,iron)
  for(const k of [-1,1]){
    f.box(k*10.35,y-2.16,0,3.6,3.22,5.86,ash)
    f.box(k*10.35,y-.77,0,4,.29,6.29,'#cfc0a4')
    f.box(0,y+.07,k*1.96,f.w,1.48,.12,iron)
    for(const h of [-.66,.78])f.box(0,y+h,k*1.96,f.w,.1,.34,iron)
    for(let i=-8;i<=8;i++){
      f.box(i*1.5,y+.07,k*2.06,.11,1.36,.13,iron)
      for(const h of [-.47,.64])f.ball(i*1.5,y+h,k*2.14,.048,.048,.037,'#77746a')
    }
  }
}

// Damp strips just above the channel, interrupted at the bridges.
// SP3508–3509. Only the more wooded field divisions carry pollards.
// The width and height of the sedges are estimates.
function dikeBanks(g){
  for(let i=1;i<emmasDike.length;i++){
    const [x,z,w=3.47]=emmasDike[i-1],[X,Z,W=3.47]=emmasDike[i]
    if(z< -2600||Math.hypot(X-x,Z-z)<20)continue
    const f=run(x,z,X,Z)
    for(const k of [-1,1]){
      const a=k*(w/2+.46),b=k*(W/2+.46)
      const at=t=>f.point(f.w*(t-.5),a+t*(b-a))
      path([at(.08),at(.92)],2.15,wet)
      for(let j=0;j<3;j++){
        const t=.12+.263*j+.038*Math.sin(i*j+k)
        path([at(t),at(t+.11+.052*Math.cos(i+j*k))],1.24,rush)
      }
    }
  }
  for(const p of [[-15619,-2383,7.4],[-15595,-2346,6.5],[-15569,-2270,8.1],
    [-15539,-2189,6.9],[-15527,-2154,7.2],[-15529,-2126,5.8],
    [-15517,-2090,7.3],[-15508,-2061,6.2],[-15480,-2027,7.6],
    [-15449,-1963,5.9],[-15379,-1892,7.9],[-15344,-1853,6.1],
    [-15244,-1729,7.3],[-15187,-1671,6.4]])willow(g,...p)
}

// OS XXXI.12. Keep the path clear of the open drains beside parcels
// 219–221. The crossings of Emma's Dike itself belong to ducklington.
function moors(g){
  grip([[-15847,-2070],[-15707,-2099],[-15532,-2136]])
  for(const line of [
    [[-15808,-1907],[-15669,-1983],[-15514,-2082]],
    [[-15751,-1821],[-15621,-1908],[-15485,-2014]],
    [[-15713,-1742],[-15598,-1833],[-15444,-1962]],
    [[-15689,-1675],[-15575,-1769],[-15407,-1913]],
    [[-15657,-1638],[-15565,-1720],[-15377,-1882]],
    [[-15654,-1634],[-15561,-1714],[-15374,-1879]],
    [[-15631,-1575],[-15568,-1618],[-15445,-1702]],
    [[-15670,-1967],[-15621,-1911],[-15570,-1864],[-15501,-1783],[-15415,-1664]]
  ])grip(line,1.09)
  // F.B. marks on the 25-inch plan. The 1900 six-inch XXXI.SE also
  // shows the crossing pair on either side of the tree-lined drain.
  for(const p of [
    [-15588.8,-1934,-15583.2,-1938],
    [-15621,-1911,-15619.25,-1904.35],[-15598.5,-1828.65,-15601,-1835],
    [-15576.1,-1771.8,-15574.45,-1766.3],[-15565.58,-1722.84,-15565,-1720],
    [-15565,-1720,-15561,-1714],[-15561,-1714,-15561.75,-1711],[-15568.4,-1621,-15568,-1615]
  ])plank(...p)
  // Leave a gap either side of the crossing between fields 222 and 226.
  for(let i=0;i<22;i++){
    if(i===6||i===7)continue
    willow(g,-15637+12.1*i,-1653-10.52*i,5.1+1.17*Math.sin(4*i))
  }
}

export function witneyMeadows(g){
  railBridge()
  moors(g)
  dikeBanks(g)
  // West to east from the railway embankment to the mill race.
  parcel([[-15599,-2385],[-15388,-2362],[-15353,-2300],[-15518,-2264]],pasture)
  parcel([[-15519,-2259],[-15459,-2281],[-15363,-2097],[-15490,-2036]],hay)
  parcel([[-15457,-2281],[-15371,-2319],[-15282,-2110],[-15361,-2098]],lawn)
  parcel([[-15365,-2315],[-15114,-2334],[-15094,-2200],[-15288,-2132]],pasture)
  parcel([[-15289,-2129],[-15112,-2145],[-15118,-1896],[-15229,-1881]],wet)
  parcel([[-15491,-2035],[-15378,-2092],[-15283,-2104],[-15234,-1901],[-15349,-1854]],pasture)
  parcel([[-15346,-1851],[-15230,-1896],[-15206,-1818],[-15288,-1789]],hay)
  parcel([[-15225,-1879],[-15118,-1891],[-15105,-1828],[-15205,-1820]],lawn)
  parcel([[-15063,-2193],[-14930,-2203],[-14926,-1799],[-15076,-1819]],pasture)
  parcel([[-15047,-1795],[-14925,-1792],[-14920,-1537],[-15055,-1535]],hay)
  parcel([[-14918,-1790],[-14835,-1794],[-14838,-1743],[-14770,-1679],[-14910,-1660]],wet)
  parcel([[-14907,-1658],[-14763,-1675],[-14745,-1565],[-14866,-1526]],pasture)
  // Keep openings at the footboards and the two eastern treads.
  for(const points of [
    [[-15587,-2375],[-15532,-2211],[-15523,-2179],[-15519,-2146]],
    [[-15528,-2286],[-15474,-2292]],
    [[-15451,-2274],[-15364,-2097]],
    [[-15385,-2361],[-15300,-2159],[-15258,-2008],[-15223.3,-1883.2]],
    [[-15222.1,-1878.9],[-15206,-1821]],
    [[-15360,-2316],[-15143,-2334]],
    [[-15506,-2126],[-15483,-2048]],
    [[-15485,-2035],[-15453,-1992],[-15400,-1917],[-15340,-1851]],
    [[-15336.8,-1847.4],[-15330,-1840],[-15209,-1691],[-15097,-1560]],
    [[-15486,-2042],[-15385,-2090],[-15315,-2101]],
    [[-15306,-2104],[-15283,-2107]],
    [[-15419,-1940],[-15354,-1981],[-15345,-1966],[-15261,-1990]],
    [[-15343,-1850],[-15241,-1893]],
    [[-14922,-2195],[-14922,-1812]],
    [[-14816,-2195],[-14759,-1957],[-14665,-1953],[-14622,-1934]],
    [[-14921,-1789],[-14919.47,-1599]],
    [[-14919.43,-1594.2],[-14919,-1541]],
    [[-14908,-1659],[-14777,-1676]],
    [[-14907,-1656],[-14866,-1534],[-14828,-1406]]
  ])hedge(points)
  for(const p of [
    [[-15301,-2152],[-15277,-2075],[-15206,-1820],[-15197,-1794],[-15149,-1691]],
    [[-15292,-1786],[-15202,-1819],[-15107,-1827]],
    [[-15226,-1882],[-15114,-1895]],
    [[-15156,-1813],[-15153,-1766],[-15134,-1703],[-15112,-1621],[-15083,-1568]],
    [[-15182,-1672],[-15121,-1697],[-15077,-1785]],
    [[-15072,-2196],[-14932,-2204],[-14885,-2201]],
    [[-15073,-1815],[-15050,-1821],[-15030,-1816],[-15009,-1821],[-15008,-1802],[-14974,-1812],[-14924,-1797],[-14900,-1803],[-14839,-1799]],
    [[-15067,-1531],[-14866,-1531]],
    [[-15598,-1726],[-15340,-1522]],
    [[-15488,-1772],[-15412,-1652],[-15339,-1520]]
  ])grip(p)
  // Long strips on The Moors. Vary the sward across the separately
  // numbered parcels and carry the grips into the western boundaries.
  const strips=[
    [[-15555,-1500],[-15304,-1793]],
    [[-15511,-1479],[-15277,-1765]],
    [[-15465,-1462],[-15245,-1733]],
    [[-15382,-1433],[-15196,-1672]],
    [[-15335,-1440],[-15172,-1643]],
    [[-15285,-1414],[-15143,-1609]]
  ]
  for(let i=0;i<strips.length;i++){
    const [a,b]=strips[i]
    if(i>0)parcel([strips[i-1][0],strips[i-1][1],b,a],i%2?pasture:hay)
    grip([a,b],1.06)
  }
  const tread=[[-15048,-2307],[-15054,-2277],[-15052,-2227],[-15055,-2162],
    [-15067,-2038],[-15072,-1930],[-15077,-1814],[-15046,-1799],
    [-14923,-1602],[-14876,-1531],[-14838,-1410]]
  path(tread,1.34,trodden)
  path([[-15283,-1787],[-15205,-1817],[-15105,-1824]],1.21,trodden)
  path([[-15336,-1850],[-15231,-1892],[-15223,-1881],[-15112,-1892]],1.19,trodden)
  // At the two marked eastern crossings the grip runs between the
  // fields. Each board follows the direction of the connecting path.
  for(const p of [
    [-15228.8,-1888.975,-15224.95,-1883.68],
    [-15212.5,-1814.12,-15207.4,-1816.08],
    [-15077.4,-1817,-15076.5,-1811.6]
  ])plank(...p)
  for(const [x,z,h] of [
    [-15483,-2051,7],[-15481,-2008,8],[-15443,-1953,6],[-15398,-1891,7],
    [-15372,-1860,9],[-15347,-1839,7],[-15318,-1808,8],[-15292,-1782,7],
    [-15234,-1896,7],[-15217,-1820,8],[-15200,-1828,7],[-15181,-1822,6],
    [-15165,-1841,9],[-15121,-1910,8],[-15110,-1898,7],[-15106,-1838,8],
    [-15063,-1811,6],[-15037,-1812,8],[-15014,-1817,8],[-14981,-1815,6],
    [-14901,-1795,7],[-14869,-1801,8],[-14847,-1806,9],[-14828,-1727,7],
    [-14802,-1719,8],[-14767,-1672,7],[-14742,-1574,6],[-14736,-1563,8],
    [-14930,-2080,7],[-14898,-1992,6],[-14888,-1974,8],[-14842,-1860,8],
    [-14824,-1956,9],[-14857,-2014,7],[-15151,-1680,6],[-15129,-1689,7]
  ])willow(g,x,z,h)
  for(const [x,z,h] of [[-15451,-2088,11],[-15393,-2090,8],[-15354,-2103,12],
    [-15304,-2112,9],[-15272,-2048,10],[-15254,-1996,8],[-15244,-1950,10],
    [-15350,-1974,8],[-15389,-1962,7],[-15426,-1942,10],[-15497,-1757,9],
    [-15526,-1744,9],[-15542,-1730,7],[-15447,-1655,8],[-15418,-1630,8],
    [-14767,-1988,9],[-14750,-1961,10],[-14665,-1953,9],[-14623,-1937,12]])tree(g,x,z,h,-x)
}
