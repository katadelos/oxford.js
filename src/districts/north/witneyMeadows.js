import {run} from '../../architecture/range.js'
import {parcel,path,lawn} from '../../landscape/cover.js'
import {fieldTrees} from '../../landscape/v2/fieldTrees.js'
import {habits} from '../../landscape/v2/stand.js'
import {recordMargins} from '../../landscape/v2/groundRegion.js'
import {workedField} from '../../landscape/v2/cultivation.js'
import {farmTrack} from '../../landscape/v2/wear.js'
import {current} from '../../landscape/v2/season.js'
import {moorsCloses,railToe} from '../../survey/millMargins.js'
import {millStand,thorn} from './millBanks.js'
import {osier} from './millOsier.js'
import {emmasDike} from '../../survey/windrush.js'

// NLS OS 25-inch SP3508–3608, parcels 219–240 and 318–336.
// Delineate narrow grips as damp grass and silt rather than grading
// them as broad streams. Species, cutting cycle and hedge heights
// inferred. The two main channels are graded by water/valley.
const wet={colour:'#677b46',height:.34*current.growth,priority:2}
const rush={colour:'#5e6e3f',height:.47*current.growth,priority:3}
const silt={colour:'#504f36',height:.04,priority:4}
const oak='#65543c',iron='#4d4c46',ash='#afa085'
function grip(points,w=1.59){
  path(points,w+2.7,wet)
  path(points,w+.92,rush)
  path(points,w,silt)
  recordMargins([{points,kind:'ditch'}])
}

function standards(g,trees){
  const stems=trees.map(([a,b,height,species])=>{
    const h=habits[species],width=height*h.width*2
    const seed=(Math.imul(a,73856093)^Math.imul(b,19349663))>>>0
    g.block(a,b,height*h.diameter,height*h.diameter,false)
    return {a,b,height,width,species,seed}
  })
  fieldTrees(g,stems,[],{worldSpace:false})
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
  standards(g,[[-15619,-2383,7.4,'willow'],[-15595,-2346,6.5,'alder'],[-15569,-2270,8.1,'alder'],
    [-15539,-2189,6.9,'pollard'],[-15527,-2154,7.2,'willow'],[-15529,-2126,5.8,'pollard'],
    [-15517,-2090,7.3,'alder'],[-15508,-2061,6.2,'pollard'],[-15480,-2027,7.6,'alder'],
    [-15449,-1963,5.9,'pollard'],[-15379,-1892,7.9,'willow'],[-15344,-1853,6.1,'pollard'],
    [-15244,-1729,7.3,'alder'],[-15187,-1671,6.4,'pollard']])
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
  // OS XXXI.12. Paired marks track a single, tree-lined grip, not
  // two hedges. Keep both ends of the central footboard in sunlight.
  // Individual stools, age since cutting and interruptions inferred.
  millStand(g,[
    ['pollard',-15641,-1655,5.4],['alder',-15623,-1666,7.2],
    ['willow',-15602,-1686,8.1],['alder',-15598,-1688,6.7],['pollard',-15577,-1707,4.6],
    ['pollard',-15549,-1730,6.6],['pollard',-15540,-1738,5.9],
    ['alder',-15516,-1759,7.8],['willow',-15509,-1764,6.7],
    ['alder',-15487,-1781,8.2],['pollard',-15466,-1800,5.3],
    ['willow',-15425,-1836,8.9],['alder',-15416,-1844,7],['pollard',-15398,-1859,6.8]
  ])
  osier(g,-15573,-1711,1.16,2.24,222)
  osier(g,-15570,-1713,1.11,1.54,223)
  osier(g,-15553,-1725,1.03,1.2,224)
  osier(g,-15551,-1727,1.33,1.77,225)
}

export function witneyMeadows(g){
  railBridge()
  moors(g)
  dikeBanks(g)
  // West to east from the railway embankment to the mill race.
  workedField({points:[[-15599,-2385],[-15388,-2362],[-15353,-2300],[-15518,-2264]],use:'pasture'})
  workedField({points:[[-15519,-2259],[-15459,-2281],[-15363,-2097],[-15490,-2036]],use:'hay'})
  parcel([[-15457,-2281],[-15371,-2319],[-15282,-2110],[-15361,-2098]],lawn)
  workedField({points:[[-15365,-2315],[-15114,-2334],[-15094,-2200],[-15288,-2132]],use:'pasture'})
  parcel([[-15289,-2129],[-15112,-2145],[-15118,-1896],[-15229,-1881]],wet)
  workedField({points:[[-15491,-2035],[-15378,-2092],[-15283,-2104],[-15234,-1901],[-15349,-1854]],use:'pasture'})
  workedField({points:[[-15346,-1851],[-15230,-1896],[-15206,-1818],[-15288,-1789]],use:'hay'})
  parcel([[-15225,-1879],[-15118,-1891],[-15105,-1828],[-15205,-1820]],lawn)
  workedField({points:[[-15063,-2193],[-14930,-2203],[-14926,-1799],[-15076,-1819]],use:'pasture'})
  workedField({points:[[-15047,-1795],[-14925,-1792],[-14920,-1537],[-15055,-1535]],use:'hay'})
  parcel([[-14918,-1790],[-14835,-1794],[-14838,-1743],[-14770,-1679],[-14910,-1660]],wet)
  workedField({points:[[-14907,-1658],[-14763,-1675],[-14745,-1565],[-14866,-1526]],use:'pasture'})
  // Keep openings at the footboards and the two eastern treads.
  path(railToe,1.84,rush)
  for(const line of moorsCloses)thorn(g,line)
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
    [[-15511,-1479],[-15277,-1765],'hay',174],
    [[-15465,-1462],[-15245,-1733],'pasture'],
    [[-15382,-1433],[-15196,-1672],'pasture'],
    [[-15335,-1440],[-15172,-1643],'hay',191],
    [[-15285,-1414],[-15143,-1609],'hay',181]
  ]
  for(let i=0;i<strips.length;i++){
    const [a,b,use,cutDay]=strips[i]
    if(i>0)workedField({points:[strips[i-1][0],strips[i-1][1],b,a],use,edge:0,cutDay})
    grip([a,b],1.06)
  }
  const tread=[[-15048,-2307],[-15054,-2277],[-15052,-2227],[-15055,-2162],
    [-15067,-2038],[-15072,-1930],[-15077,-1814],[-15046,-1799],
    [-14923,-1602],[-14876,-1531],[-14838,-1410]]
  farmTrack(tread,1.34)
  farmTrack([[-15283,-1787],[-15205,-1817],[-15105,-1824]],1.21)
  farmTrack([[-15336,-1850],[-15231,-1892],[-15223,-1881],[-15112,-1892]],1.19)
  // At the two marked eastern crossings the grip runs between the
  // fields. Each board follows the direction of the connecting path.
  for(const p of [
    [-15228.8,-1888.975,-15224.95,-1883.68],
    [-15212.5,-1814.12,-15207.4,-1816.08],
    [-15077.4,-1817,-15076.5,-1811.6]
  ])plank(...p)
  standards(g,[
    [-15483,-2051,7,'pollard'],[-15481,-2008,8,'willow'],[-15443,-1953,6,'alder'],[-15398,-1891,7,'alder'],
    [-15372,-1860,9,'willow'],[-15347,-1839,7,'pollard'],[-15318,-1808,8,'alder'],[-15292,-1782,7,'willow'],
    [-15234,-1896,7,'alder'],[-15217,-1820,8,'pollard'],[-15200,-1828,7,'willow'],[-15181,-1822,6,'pollard'],
    [-15165,-1841,9,'willow'],[-15121,-1910,8,'alder'],[-15110,-1898,7,'pollard'],[-15106,-1838,8,'alder'],
    [-15063,-1811,6,'pollard'],[-15037,-1812,8,'willow'],[-15014,-1817,8,'alder'],[-14981,-1815,6,'pollard'],
    [-14901,-1795,7,'willow'],[-14869,-1801,8,'pollard'],[-14847,-1806,9,'alder'],[-14828,-1727,7,'willow'],
    [-14802,-1719,8,'alder'],[-14767,-1672,7,'pollard'],[-14742,-1574,6,'pollard'],[-14736,-1563,8,'alder'],
    [-14930,-2080,7,'willow'],[-14898,-1992,6,'alder'],[-14888,-1974,8,'alder'],[-14842,-1860,8,'willow'],
    [-14824,-1956,9,'pollard'],[-14857,-2014,7,'willow'],[-15151,-1680,6,'pollard'],[-15129,-1689,7,'alder']
  ])
  standards(g,[[-15451,-2088,11,'oak'],[-15393,-2090,8,'elm'],[-15354,-2103,12,'ash'],
    [-15304,-2112,9,'ash'],[-15272,-2048,10,'elm'],[-15254,-1996,8,'ash'],[-15244,-1950,10,'oak'],
    [-15350,-1974,8,'elm'],[-15389,-1962,7,'ash'],[-15431,-1939,10,'oak'],[-15497,-1757,9,'elm'],
    [-15526,-1744,9,'elm'],[-15542,-1730,7,'ash'],[-15447,-1655,8,'ash'],[-15418,-1630,8,'elm'],
    [-14767,-1988,9,'oak'],[-14750,-1961,10,'elm'],[-14665,-1953,9,'ash'],[-14623,-1937,12,'oak']])
}
