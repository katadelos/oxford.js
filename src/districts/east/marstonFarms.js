import {planting} from './marstonFieldsGrowth.js'
import {placed} from '../../core/placement.js'
import {range,entry,light,eavesLights,cottage,barn,wagonBay,taproom} from './oldMarstonRanges.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {parcel,path,gravel,lawn} from '../../landscape/cover.js'
import {tile,lime,ash,board,stone,dress,slate,oak,brick,sides,pi,stack} from './marstonFabric.js'

// South end of Old Marston, 1913. OS 25-inch SP 527–529 082–085,
// parcels 93–100. The 1876 Oxford town plans stop short of the village.
// Oxford City Council, Old Marston draft appraisal pp.15–19, 27–30,
// especially the views along Oxford Road and of the Halford stair tower.
// Keep the old swept entrance to Boults Lane and the separate wash houses.
// The barn elevations, garden divisions, painted finishes and signs are
// interpretive. The ridge estimates use EA DSM–DTM and Earth L20.
const straw='#9a8055',green='#364d3e',cream='#eddfbf',red='#792e25'
export const farmViews=[
  ['Bishops Farm',1786,-1998,38,7],
  ['The Red Lion, Marston',1800,-1939,316,7],
  ['Primrose Cottage',1802,-1926,116,6],
  ['Boults Lane',1807,-1961,88,6],
  ['Halford House',1876,-1940,171,9],
  ['Boults Farm',1830,-1794,48,7],
  ['Oxford Road, Marston',1795,-1906,3,4],
  ['Marston farmyards',1910,-1764,327,-31,97]
]

function lintel(f,x,y,w,n=2){
  light(f,x,y,w,1.08,n)
  f.box(x,y+.68,.035,w+.42,.138,.204,oak)
}

// Historic England 1047570. A through entrance before the conversion
// to a window, two gabled dormers and a short outshut on the east.
function bishops(s){
  const f=range(s,'bishops',1795.3,-2012,13.24,5.52,.074,4.94,2.78,ash,tile,{room:true,joined:true})
  entry(f.front,0,2.14,green)
  lintel(f.front,0,3.92,.81)
  entry(f.rear,0,2.05,oak,1.13)
  eavesLights(f,[[-3.64,1.79],[3.64,1.79]])
  for(const k of sides){
    lintel(f.front,k*3.92,1.37,1.39)
    light(f.front,k*3.92,3.8,1.34,1.41)
    f.box(k*3.92,4.63,2.81,1.79,.24,.21,dress)
    stack(f,k*6.11,7.61)
    light(f.rear,-k*4,3.55,1.25,1.16)
  }
  const out=range(s,'bishops-outshut',1803.7,-2012.3,3.39,4.5,.074,2.38,1.34,lime)
  lintel(out.front,0,1.25,1.12)
  cottage(s,1798.43,-2017.48,4.53,4.57,.074,3.12)
  path([[1795.09,-2014.76],[1794.8,-2018],[1794,-2022]],1.43)
  // The smithy and sheds form the north side of the working yard.
  const smithy=range(s,'smithy',1784.67,-2029.87,12.29,5.57,-.19,3.16,2.35,stone,tile,{room:true})
  wagonBay(smithy.front,-1.3,3.33,3.16,true)
  // The working end of the hearth is clear of the cart opening.
  smithy.box(4.57,.416,-1.61,2.47,.846,1.43,brick)
  smithy.box(4.57,1.66,-2.31,1.71,2.36,.58,'#483a30')
  smithy.box(4.57,2.49,-1.75,2.01,.46,1.44,'#413f37')
  smithy.obstacle(4.57,-1.61,2.47,1.43)
  lintel(smithy.front,3.59,1.61,2.23,4)
  stack(smithy,4.66,5.6)
  barn(s,1800.65,-2026.37,19.7,4.81,-.194,3.07)
  parcel([[1777,-2027],[1808,-2021],[1809,-2013],[1783,-2014]],gravel)
  path([[1778,-2020],[1786,-2022],[1796,-2022]],2.61)
  path([[1786,-1997],[1795,-2002],[1795.5,-2009]],1.42)
  // Opposite farmyard, OS north and south ranges and through drive.
  cottage(s,1746.35,-2053.16,12.21,7.02,1.69,5.22,'stone')
  cottage(s,1752.94,-2050,5.73,4.83,1.69,4.33,'lime')
  for(const row of [
    [1717.45,-2052.8,14.82,4.81,-.023],[1733.9,-2052.4,12.12,3.69,-.026],
    [1712.4,-2035.85,4.7,4.61,.01],[1724.8,-2035.33,7.07,5.67,.008],
    [1737.7,-2034.39,9.55,4.2,.025],[1752.36,-2038.33,10.57,3.68,1.69]
  ])barn(s,...row,3.08)
  parcel([[1710,-2050],[1742,-2049],[1749,-2044],[1746,-2036],[1711,-2039]],gravel)
  path([[1768,-2045],[1757,-2044],[1748,-2045],[1732,-2044]],3.04)
}

// The little terrace on the green. Appraisal p.17 describes one ground
// floor light and one half-dormer per dwelling, including nos.47–53.
// Rear stacks and the differing bar patterns are reconstructed.
function smallHouses(s,x,z,w,d,a,n,h,roof){
  const f=range(s,'green/'+x,x,z,w,d,a,h,2.43,stone,roof,{joined:true}),bays=[]
  for(let i=0;i<n;i++){
    const u=w/n,c=(i+.5)*u-w/2,k=i%2?1:-1
    entry(f.front,c+k*u*.259,1.91,[green,'#61503c','#41535b'][i%3])
    lintel(f.front,c-k*u*.153,1.26,1.43,3)
    light(f.rear,-c,1.28,1.23,1.09)
    bays.push([c-k*.28,1.65,2,1.07,.77])
    if(i%2===0)stack(f,c+u/2-.35,h+2.45)
    path([f.point(c+k*u*.259,d/2),f.point(c+k*u*.259,d/2+3.4)],.93)
  }
  eavesLights(f,bays)
}
function greenCottages(s){
  smallHouses(s,1826.25,-1950.31,17.96,6.52,-1.423,4,3.26,tile)
  smallHouses(s,1828.75,-1936.41,9.91,7.46,-1.423,2,3.43,slate)
  for(const [x,z,a] of [[1834.2,-1954.4,.38],[1835.2,-1949.16,.26],[1836.65,-1943.1,.09],[1837.34,-1936.37,.37],[1825.5,-1914.62,.69]]){
    const wash=range(s,'wash/'+x,x,z,3.61,2.92,-1.57+a,2.21,1.07,ash,slate)
    entry(wash.front,-.51,1.84,oak)
    light(wash.front,.83,1.39,.53,.67)
    stack(wash,1.26,3.12)
  }
  // HE 1369228, No.65. The single tiled northern bay was a separate
  // cottage. Headington History, Primrose Cottage, gives the separate
  // numbers and identifies the detached wash house behind No.63.
  const a=-2.204,f=range(s,'primrose',1818.21,-1919.18,9.45,5.42,a,3.98,2.93,lime,straw)
  for(const k of sides){
    lintel(f.front,k*2.56,1.27,1.34)
    light(f.front,k*2.59,3.18,k<0?1.15:1.58,.94,k<0?2:3)
    light(f.rear,-k*2.71,1.31,.97,.91)
    f.box(0,3.98,k*2.72,9.88,.37,.55,straw)
  }
  entry(f.front,.16,1.93,green)
  stack(f,3.81,6.92)
  const g=range(s,'primrose-north',...f.point(-6.7,0),3.94,5.39,a,4.16,2.29,stone,tile)
  for(const y of [1.23,3.19]){
    light(g.front,.62,y,1.22,1.01)
    for(const k of sides)g.box(.62+k*.734,y,2.741,.164,1.31,.092,brick)
  }
  entry(g.front,-.91,1.93,'#605035')
  stack(g,-1.5,6.44)
  smallHouses(s,...f.point(8.84,0),8.17,5.46,a,2,3.17,slate)
  cottage(s,1803.54,-1909.02,8.83,4.78,-1.72,4.28,'lime')
  parcel([[1805,-1959],[1820,-1956],[1825,-1933],[1802,-1910],[1800,-1911],[1805,-1937]],lawn)
  for(const z of [-1956,-1949,-1941,-1935])path([[1804.69,z],[1821.7+(z+1950)*.15,z+1.11]],1.03)
  path([[1801,-1922],[1809,-1920],[1816,-1921]],1.08)
  // The appraisal records post-and-rail divisions on the triangular
  // green. Keep the central path open past the long beds and fruit trees.
  const rows=planting(s)
  for(const [x,z,X] of [[1806,-1953.1,1821.2],[1806,-1945.1,1822.5],[1805,-1937.8,1823.46],[1805,-1932,1824.21]]){
    const length=X-x,n=Math.ceil(length/2.8)
    const rail=placed(s,x,z,-.068,0)
    for(let j=0;j<=n;j++)rail.box(length*j/n,.46,0,.131,1.14,.131,'#73604a')
    for(const y of [.41,.86])rail.box(length/2,y,0,length,.091,.081,'#8a7251')
    rail.obstacle(length/2,0,length,.12)
    parcel([rail.point(2,.16),rail.point(length-2,.16),rail.point(length-2,.99),rail.point(2,.99)],
      {colour:'#856848',height:0})
    rows.line(x===1805?'haulm':'leaf',rail.point(2,.58),rail.point(length-2,.58))
  }
  rows.finish()
  broadleaf(s,1815,-1951,7.6,true)
  broadleaf(s,1808,-1927,7.47,true)
  broadleaf(s,1797,-1988.4,9.11,true)
  for(const [x,z] of [[1807,-1953],[1814,-1945],[1809,-1933],[1817,-1932],[1804,-1916],[1812,-1902]]){
    broadleaf(s,x,z,4.24+1.16*Math.sin(x))
  }
}

// Appraisal pp.18 and 28. The Red Lion consists of several ranges.
// Face the street with stone below, a colourwashed upper storey and a
// set-back end bay. Reconstruct the projecting board from the sightline.
function lion(s){
  const f=range(s,'red-lion',1792.14,-1950.44,15.29,4.98,1.59,5.39,2.11,stone,slate,{room:true})
  f.front.course({y:3.97,height:2.73,depth:.096,material:'#cfbe98'})
  for(const x of [-5.84,-1.48,3.45,6.09]){
    lintel(f.front,x,1.37,1.48,x<0?3:2)
    light(f.front,x-.11,4.04,1.11,1.33)
    f.box(x-.11,4.847,2.61,1.48,.134,.185,oak)
    light(f.rear,-x,1.33,1.26,1.1)
  }
  for(const x of [-3.75,1.12])entry(f.front,x,2.08,green)
  for(const x of [-6.23,2.29])stack(f,x,7.46)
  taproom(f,-.36,4.12,-1)
  board(f,5.39,2.51,4.57,'RED LION',red)
  f.sign('THE RED LION',-.18,2.793,2.64,4.83,.53,red,cream)
  cottage(s,1782.45,-1958.12,15.1,5.97,.084,4.71,'stone')
  barn(s,1774.11,-1962.58,7.29,4.2,.115,3.05)
  barn(s,1787.36,-1947.93,5.45,3.85,.02,3.03)
  barn(s,1792.79,-1937.15,10.71,4.56,1.58,2.89)
  barn(s,1791.25,-1925.25,12.32,6.01,1.7,3.1)
  parcel([[1761,-1952],[1790,-1955],[1790,-1923],[1761,-1925]],gravel)
  path([[1798,-1915],[1787,-1923],[1782,-1930],[1783,-1947]],2.89)

  // Fruit trees screen the inn yard from the west. Keep a gravel
  // strip between the outbuildings and the grass beyond the yard.
  for(const [x,z,h] of [[1767,-1947,7.4],[1775,-1948,6.85],[1770,-1938,5.91],[1782,-1937,5.2],[1773,-1924,7.45]])
    broadleaf(s,x,z,h)
  parcel([[1764,-1951],[1778,-1952],[1776,-1926],[1768,-1926]],lawn)

  // Mixed roof at No.38. Retain the attached thatched barn.
  const thatched=range(s,'no-38',1773.9,-1974.6,8.13,5.94,-.691,2.81,2.16,ash,tile)
  lintel(thatched.front,-2.14,1.18,1.51,3)
  lintel(thatched.front,2.42,1.18,1.34)
  entry(thatched.front,.14,1.99,green)
  stack(thatched,-3.61,4.96)
  const attached=range(s,'no-38-barn',...thatched.point(7.21,0),6.21,5.98,-.691,2.65,2.69,stone,straw,{room:'barn'})
  wagonBay(attached.front,0,2.42,2.65,true)
  // A detached brick cottage and its range at the south end.
  cottage(s,1785.7,-1909.31,8.19,4.71,1.731,5.17,'brick')
  barn(s,1784.14,-1890.63,19.57,5.58,1.766,3.16)
  barn(s,1763.62,-1928.73,8.37,5.36,1.57,3.05)
  barn(s,1751.48,-1928.67,9.39,4.65,-1.57,3.28)
}

// HE 1369203. At No.8 the gabled stair projects towards the lane.
// The old principal elevation faces into the garden. The brick pentice
// is distinguished from the taller stone farm house and its tower.
function halford(s){
  const f=range(s,'halford',1876.91,-1921.68,10.19,6.52,-.086,5.56,2.87,lime,'#705849',{joined:true})
  entry(f.front,.66,2.19,green)
  for(const k of sides){
    stack(f,k*4.61,8.42)
    for(const y of [1.34,4.03])lintel(f.front,k*2.97,y,1.29)
    light(f.rear,-k*3.74,3.75,1.12,.98)
    const gEnd=f.ends[k]
    lintel(gEnd,-.25,6.38,.96)
  }
  const stair=range(s,'halford-stair',...f.point(-.26,-4.99),3.45,3.88,pi/2-.086,5.61,1.98,lime,'#705849',{joined:true})
  // The rear gable runs all the way into the higher slate field.
  roofPlanes(f,{wings:[
    {width:10.42,depth:6.79,y:5.46,rise:2.97},
    {width:6.63,depth:4.11,x:-.26,z:-3.56,yaw:pi/2,y:5.51+stair.datum-f.datum,rise:2.08}
  ],colour:'#705849',thickness:.107})
  const end=stair.ends[1]
  light(end,.05,4.77,1.31,1.65,3,oak)
  lintel(end,-.42,1.91,1.28)
  entry(stair.front,-.18,2.04,green)
  const wing=range(s,'halford-wing',...f.point(6.99,-.28),3.77,5.56,-.086,2.57,1.51,brick,tile)
  lintel(wing.front,.17,1.38,1.38)
  light(wing.rear,0,1.27,1.57,1.28,3)
  path([[1878,-1938],[1879,-1933],[1879,-1927]],1.31)
  parcel([[1869,-1920],[1885,-1917],[1880,-1899],[1863,-1906]],lawn)
  broadleaf(s,1868,-1926,7.4,true)
  broadleaf(s,1880,-1906,6.8)
  broadleaf(s,1883.2,-1924.2,6.23)
}

function boults(s){
  // The staggered north range and the short row backing onto the lane.
  smallHouses(s,1824.32,-1979.04,13.85,5.66,-.414,3,3.81,slate)
  barn(s,1824.6,-1971.46,7.15,4.19,1.16,2.75)
  cottage(s,1832.4,-1968.65,11.32,6.4,-.439,4.66,'stone',2)
  barn(s,1842.39,-1963.05,9.98,3.61,-.48,3.3)
  halford(s)
  // Farm buildings either side of the cart road. Leave the narrow
  // through passage between the yards and the track along the brook.
  for(const row of [
    [1862.12,-1921.48,10.28,4.23,1.49,3.08],[1858.64,-1909.4,5.54,4.39,1.34,2.91],
    [1862.07,-1886.11,10.3,8.68,.29,3.91],[1873.32,-1890.91,22.43,4.82,1.24,3.67],
    [1903.61,-1907.51,10.22,4.48,-1.826,3.4],[1893.17,-1880.42,12.82,12.05,-1.78,4.47],
    [1884.1,-1854.04,12.67,5.62,1.257,3.47],[1881.07,-1843.49,7.88,3.69,1.257,3.21],
    [1876.22,-1831.83,14.57,6.18,1.249,3.24],[1901.92,-1827.62,4.05,2.57,-1.57,2.46]
  ])barn(s,...row)
  parcel([[1895,-1929],[1908,-1921],[1900,-1887],[1884,-1882],[1875,-1889],[1882,-1906]],gravel)
  path([[1881,-1907],[1892,-1902],[1894,-1889]],2.51)
  path([[1877,-1886],[1886,-1867],[1882,-1853],[1875,-1820]],2.44)
  // The large detached range on parcel 95 and its service return.
  // The exact change of use of the several Boults farmhouses is unclear.
  const farm=cottage(s,1842.88,-1803.03,14.34,10.67,-1.968,5.63,'stone')
  for(const k of sides){
    const gEnd=farm.ends[k]
    lintel(gEnd,1.67,1.48,1.61,3)
    lintel(gEnd,1.67,4.11,1.49,3)
    light(gEnd,0,6.77,1.09,1.03)
  }
  cottage(s,1845.69,-1814.86,9.28,5.94,-1.968,4.05,'lime')
  barn(s,1837.27,-1817.79,3.62,3.14,-.44,2.51)
  cottage(s,1779.39,-1772.51,13.92,6.53,-.232,4.83,'stone',2)
  cottage(s,1783.82,-1777.78,7.54,3.92,-.232,3.67,'lime')
  // The label 18.230 west of the drive is acreage on the Marston
  // sheet. Only the small outlines at the ends of the strip are roofs.
  barn(s,1742.61,-1767,8.59,4.28,1.29,2.76)
  barn(s,1676.63,-1780.8,5.37,4.86,-.255,2.74)
  parcel([[1795,-1793],[1820,-1843],[1873,-1820],[1862,-1787],[1825,-1790]],lawn)
  for(const [x,z,h] of [[1782,-1799,7.6],[1782,-1832,6.3],[1802,-1802,8.8],[1822,-1809,6.2],
    [1855,-1822,5.6],[1861,-1805,8.7],[1882,-1819,7.8],[1898,-1864,5.5],[1870,-1913,6.3],
    [1836,-1897,6.77],[1851,-1926,6.51],[1844,-1943,6.04],[1808,-1983,7.21],
    [1786,-2009,7.62],[1815,-2015,7.45],[1758,-2002,9.1],[1727,-2028,5.99]])tree(s,x,z,h)
}

export function marstonFarms(s){
  bishops(s)
  lion(s)
  greenCottages(s)
  boults(s)
  for(const [x,z,n,m,step] of [[1721,-1991,4,3,8],[1715,-1930,3,5,7.78],[1804,-1898,3,2,8.15],[1818,-1827,2,3,7.82]]){
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const a=x+i*step+Math.cos(z+j),b=z+j*step+Math.sin(x+i)
      if(s.free(a,b))broadleaf(s,a,b,3.9+Math.cos(i+3*j)*.97)
    }
  }
}
