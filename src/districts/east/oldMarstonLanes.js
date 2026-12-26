import {Color} from 'three'
import {material} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {groundLevel} from '../../architecture/range.js'
import {mitres} from '../../survey/streetProfile.js'
import {oxfordRoad,church,oldLanes} from '../../survey/oldMarston.js'
import {parcel,path,gravel} from '../../landscape/cover.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {planting} from './marstonFieldsGrowth.js'
import {plot,oak,iron,sides} from './marstonFabric.js'

// The darker shoulders are worn turf, not a second run of kerbs.
// The drained ridge pales towards Mill Lane. Both brook approaches
// lie on low, damp ground. The surfacing mix and wheel ruts are inferred.
const chalk={colour:'#bcae91',height:0,priority:23}
const shingle={colour:'#aea086',height:0,priority:22}
const clay={colour:'#958361',height:.016,priority:19}
const margin={colour:'#978957',height:.042,priority:14}
const wet={colour:'#737749',height:.27,priority:12}
const grass={colour:'#818542',height:.126,priority:11}
const limestone=material('rubble','#b7a88e')
const caps=['#bdad90','#b0a185','#ccba9e','#bcac94','#ad9b80'].map(c=>new Color(c))

// The survey fixes the hard edge, the enclosing wall or ditch fixes
// the other. Lift a low turf lip between them. End the bank flush with
// the worn ground at foot doors and dropped cart entrances. Inferred
// sections from POX0013394, 0013388 and the church path in POX0550066.
function grassBanks(s,rows){
  const turf=['#817947','#838941','#919046','#848848','#808643'].map(c=>new Color(c))
  function bank(line){
    const [a,b]=line[0],f=plot(s,a,b),draw=mouldings(f,145)
    let prev
    for(let i=1;i<line.length;i++){
      const p=line[i-1],q=line[i],n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/1.79)
      for(let j=i===1?0:1;j<=n;j++){
        const [x,z,X,Z,h]=p.map((u,k)=>u+(q[k]-u)*j/n)
        const ridge=[[0,-.044],[.127,h*.66],[.394,h],[.8,h*.72],[1,-.048]].map(([t,lift])=>{
          const u=x+(X-x)*t-a,v=z+(Z-z)*t-b
          return [u,groundLevel(f,u,v)+lift,v]
        })
        if(prev)for(let k=0;k<4;k++){
          draw(turf[k===0?0:1+(i+j+k)%4],prev[k],ridge[k],ridge[k+1],prev[k+1])
        }
        prev=ridge
      }
    }
    rows.fringe('bank',line.map(([x,z,X,Z])=>[x*.32+X*.68,z*.32+Z*.68]),.65)
  }
  bank([[1655.7,-2291,1652.6,-2291,0],[1653.78,-2299,1650,-2299,.156],
    [1652.95,-2304.87,1649.28,-2304.15,0]])
  bank([[1652.47,-2307.09,1648.82,-2306.36,0],[1651.7,-2312,1648,-2311,.146],
    [1650.49,-2320,1645.88,-2319,.169],[1649,-2326,1643.74,-2325,.015]])
  bank([[1663.1,-2286,1665.42,-2286,0],[1658.7,-2302,1662.14,-2302,.173],
    [1657.48,-2312,1661.77,-2312,.22],[1657.8,-2318,1663.58,-2318,.139],
    [1663,-2321.46,1665.32,-2320.33,.071],[1676,-2323.8,1676,-2321.1,0]])
  bank([[1781,-2016,1783,-2016,.012],[1783,-2009,1785,-2009,.21],
    [1786,-2002,1789,-2003,.193],[1788,-1998,1792,-2000,.014]])
  bank([[1790,-1994,1793,-1997,0],[1793,-1989,1800,-1992,.22],
    [1800,-1981,1810,-1986,.186],[1815,-1972,1818,-1976,0]])
  bank([[1798,-1970,1801,-1972,0],[1797,-1976,1805,-1978,.21],
    [1793,-1984,1796,-1980,.123],[1789,-1990,1790,-1988,0]])
  bank([[1803,-1967,1804,-1969,0],[1811,-1966,1812,-1969,.187],
    [1820,-1966,1820,-1969,.153],[1824,-1966,1824,-1968,.032]])
  bank([[1802,-1959,1805,-1959,0],[1802.5,-1957,1805,-1957,.133],
    [1802.6,-1953,1805,-1953,.041],[1802.65,-1946,1805,-1946,.149],
    [1802.6,-1941,1805,-1941,.04],[1802.4,-1936,1805,-1936,.19],
    [1802.3,-1930,1805,-1930,.14],[1801.7,-1923,1804,-1923,.02]])
  for(const k of sides){
    const x=1719.5+k*.98
    bank([-2337,-2339,-2348,-2354,-2363,-2365].map((z,i)=>[x,z,x+k*2.87,z,[0,.127,.187,.14,.098,0][i]]))
  }
}

function wear([line,,,sections],finish,outer,ruts=false){
  const offsets=mitres(line)
  const edge=(k,extra)=>line.map(([x,z],i)=>{
    const [a,b]=offsets[i],w=k*(sections[i].width/2+extra)
    return [x+w*a,z+w*b]
  })
  const band=(m,d)=>parcel([...edge(-1,d),...edge(1,d).reverse()],m)
  band(outer,.48)
  band(finish,0)
  if(ruts)for(const k of sides){
    const rut=line.map(([x,z],i)=>{
      const [a,b]=offsets[i],w=k*Math.min(.77,sections[i].width*.263)
      return [x+w*a,z+w*b]
    })
    path(rut,.43,{colour:'#ad9974',height:0,priority:21})
  }
}

// The blocks follow grade, including the low bedding under upright
// coping. The narrow joint on each stone returns over the crown.
// POX0013419 (Mill Lane), 0013394 (Cross), 0013085 (school approach).
export function wall(s,line,h=1.18,high=false){
  let station=0
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[X,Z]=line[i],a=X-x,b=Z-z,l=Math.hypot(a,b)
    const f=plot(s,(X+x)/2,(Z+z)/2,Math.atan2(-b,a)),draw=mouldings(f,90)
    const n=Math.ceil(l/3.1),step=l/n,d=high?.48:.412
    f.obstacle(0,0,l,d)
    let y=groundLevel(f,-l/2,0)
    for(let j=0;j<n;j++){
      const u=step*j-l/2,Y=groundLevel(f,u+step,0)
      const tilt=Math.atan2(Y-y,step),length=Math.hypot(step,Y-y)
      f.box(u+step/2,(y+Y+h)/2-.27,0,length+.028,h+.54,d,limestone,0,tilt)
      f.box(u+step/2,(y+Y)/2+h-.026,0,length+.031,.115,d+.04,'#b1a489',0,tilt)
      const count=Math.round(step/(high?.196:.273))||1
      for(let m=0;m<count;m++){
        const t=(m+.5)/count,joint=(step/count-.009)/2
        const hue=caps[(m+2*j+station)%caps.length]
        const rise=(high?.195:.117)+.019*Math.sin((m+j*count)*2.51+station)
        const p=(k,q,v)=>[u+step*t+k*joint,y+h+(Y-y)*(t+k*joint/step)+v,q]
        const edge=d/2+.028
        for(const k of sides){
          draw(hue,p(-1,k*edge,0),p(1,k*edge,0),p(1,k*edge,.067),p(-1,k*edge,.067))
          draw(hue,p(-1,k*edge,.067),p(1,k*edge,.067),p(1,0,rise),p(-1,0,rise))
        }
        for(const k of sides)if(m===0||m===count-1)
          draw(hue,p(k,-edge,.067),p(k,edge,.067),p(k,0,rise))
      }
      y=Y
    }
    station+=n
  }
}

// A five-bar gate folded into the field, with a hanging stile and
// two crooks carried by the heel post. Keep the cart line open.
export function gate(s,[x,z],[X,Z],side=1,plank=false){
  const w=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x)
  const h=plank?1.67:1.24
  for(const [u,v] of [[x,z],[X,Z]]){
    const p=plot(s,u,v,a)
    p.box(0,h/2-.12,0,.213,h+.37,.212,oak)
    p.gable(0,h+.065,0,.224,.095,.212,oak)
    p.obstacle(0,0,.22,.22)
  }
  const f=plot(s,x,z,a-side*1.47),b=w-.22
  const dy=Math.max(0,groundLevel(f,b,0))
  for(const u of [.16,b]){
    f.box(u,h/2+.09+dy,0,.119,h-.09,.13,'#736046')
  }
  if(plank){
    const n=Math.ceil(b/.18)
    for(let i=0;i<n;i++)f.box(.16+(i+.5)*(b-.16)/n,h/2+.09+dy,-.053,(b-.16)/n-.008,h-.09,.067,oak)
  }
  for(const t of plank?[.21,.77]:[.1,.26,.44,.65,.88])f.box((b+.16)/2,dy+.11+t*h,0,b-.16,.096,.064,'#857359')
  f.beam(.16,.21+dy,.063,b,h-.09+dy,.063,.084,oak)
  for(const y of [.29,h-.15]){
    f.cyl(.102,dy+y,0,.039,.039,.203,iron,7)
    f.box(.349,y+dy,.079,.556,.074,.024,iron)
  }
  f.obstacle((b+.1)/2,0,b-.1,.145)
}

// OS 75–78, 82–84, 100–103 and 109. Appraisal p.48 records
// the sweep of high wall and plank door at Barns Hay. Recover the
// green on the meadow side of the orchard, also the worn line inside
// the farm walls. The inherited east-west hedges across the green by
// 100 and 98 interrupt the mapped through line. Stop short of each.
const back=[
  [[1581,-2408],[1580,-2401],[1583,-2364],[1587,-2320],[1588,-2301],
    [1589,-2283],[1594,-2234],[1598,-2203]],
  [[1575,-2411],[1573,-2401],[1576,-2368],[1580,-2321],[1583,-2283],[1588,-2235],
    [1590,-2202.49],[1595,-2168],[1605,-2128],[1610,-2116],[1620,-2089],
    [1628,-2060],[1636,-2042],[1652,-2038],[1667,-2034],[1667,-1999]],
  [[1667,-1992],[1668,-1957],[1666,-1943]],
  [[1666,-1935],[1664,-1924],[1665,-1890],[1667,-1833],[1661,-1810],[1656,-1804]]
]

function backLane(s){
  for(const reach of back){
    path(reach,4.4,grass)
    path(reach,2.26,clay)
  }
  // Hedge banks return on either side of the pecked route to the
  // meadows at the south end of 78. Leave the foot of the stile open.
  const rows=planting(s)
  for(const points of [
    [[1571,-2400],[1573,-2368],[1577,-2323],[1579,-2281],[1584,-2235],[1586,-2221]],
    [[1586,-2219],[1586.7,-2205]],
    [[1587,-2200],[1591,-2166],[1601,-2127],[1607,-2115],[1617,-2088],[1625,-2059],
      [1632,-2040],[1651,-2034],[1663,-2031],[1663,-2000]],
    [[1663,-1993],[1663,-1957],[1662,-1948]],
    [[1672,-1992],[1672,-1960],[1670,-1942]],
    [[1670,-1936],[1669,-1923],[1670,-1890],[1671,-1831],[1666,-1811]]
  ]){
    laidHedge(s,points,1.42,{width:1.16,management:'laid',species:{hawthorn:.59,hazel:.23,blackthorn:.18}})
    rows.fringe('bank',points,1.63)
  }
  // The enclosure symbols do not fix each stem. Concentrate the
  // higher crowns over the narrow north run (appraisal pp.46–48).
  // Leave the meadow sightline clear at the break south of 78.
  plantStand(s,[
    [1571,-2394,9.2],[1579,-2381,10.8],[1573,-2369,12.6],[1573.8,-2362,8.4],
    [1581,-2347,11.8],[1582,-2339,9.3],[1577,-2326,13.7],[1584.9,-2318,9.7],
    [1578.6,-2297,8.6],[1586.4,-2290,12.5],[1582,-2258,11.3],[1592,-2245,7.7],
    [1585,-2228,9.4],[1597,-2191,11.4],[1589,-2180,8.7],[1598,-2151,10.1],
    [1602,-2127,12.5],[1617,-2092,8.37],[1631,-2041,10.8],[1663.4,-2015,9.7],
    [1671,-1962,9.2],[1671,-1908,12.49],[1670.2,-1844,9.87]
  ].map(([a,b,height],i)=>({a,b,height,species:i%3?'oak':'ash',seed:7800+i})))
  for(const line of [[[1575,-2400],[1585.7,-2282],[1594,-2216]],[[1597,-2189],[1610,-2119],[1644,-2046]]]){
    rows.fringe('bank',line,1.42)
  }
  rows.finish()
  path([[1588,-2297],[1594,-2297],[1606,-2295],[1621,-2296]],3.22)
  wall(s,[[1588.9,-2335],[1590.5,-2317],[1591,-2307],[1591.47,-2298.74]],1.79,true)
  wall(s,[[1591.7,-2295.53],[1592.2,-2281],[1592.61,-2276],[1593.7,-2272.4],
    [1595.34,-2271],[1598,-2270],[1617,-2269.94],[1632,-2270],[1653,-2271]],1.72,true)
  gate(s,[1591.47,-2298.74],[1591.7,-2295.53],-1,true)
  wall(s,[[1591,-2307],[1595,-2309.17]],1.54)
  wall(s,[[1593.41,-2264],[1595.17,-2244],[1597,-2220],[1599,-2208]],.87)
  wall(s,[[1601,-2199],[1605.8,-2178],[1610.4,-2152]],.98)
  for(const [x,z,X,Z] of [[1582.7,-2399,1585.2,-2370],[1609.3,-2150,1613,-2134],
    [1646,-2050,1653,-2045.7],[1669,-2024,1669,-1998],[1663,-1946,1661,-1926]]){
    const l=Math.hypot(X-x,Z-z),n=Math.ceil(l/2.34),a=Math.atan2(z-Z,X-x)
    for(let j=0;j<=n;j++){
      const f=plot(s,x+(X-x)*j/n,z+(Z-z)*j/n,a)
      f.box(0,.482,0,.139,1.26,.147,oak)
      f.obstacle(0,0,.135,.14)
      if(j<n)for(const y of [.39,.78,1.04])f.beam(0,y,0,l/n,y+groundLevel(f,l/n,0),0,.081,'#806e58')
    }
  }
}

// Kelly's Directory 1914, Marston (parish transcription p.7) locates
// a cross cut into a roadside wall at the turning. The stone, size
// and cut are uncertain. Choose the high return by Cross Farm, just
// below eye level. Four arrises meet the V at the centre of the cut.
function crossStone(s){
  const f=plot(s,1645.965,-2319.545,Math.atan2(3.89,-1.01))
  const face=.278,root=.259,r=.014,h=1.288
  const colour='#b8a787',shade=new Color('#78694f'),light=new Color('#d5c2a0')
  const cut=mouldings(f,90)
  function bed(x,X,y,Y){
    f.box((x+X)/2,h+(y+Y)/2,.248,X-x,Y-y,.06,colour)
  }
  for(const k of sides){
    const [x,X]=k<0?[-.196,-r]:[r,.196]
    bed(x,X,-.183,-r)
    bed(x,X,r,.134)
    bed(k<0?-.196:.096,k<0?-.096:.196,-r,r)
  }
  bed(-r,r,-.183,-.148)
  bed(-r,r,.097,.134)
  for(const k of sides){
    const u=k*.096,v=k<0?-.148:.097
    for(const j of sides){
      const a=[0,h,root],b=[k*r,h+j*r,face]
      cut(j>0?shade:light,a,[u,h,root],[u,h+j*r,face],b)
      cut(k>0?shade:light,a,b,[k*r,h+v,face],[0,h+v,root])
    }
    cut(shade,[u,h-r,face],[u,h+r,face],[u,h,root])
    cut(shade,[-r,h+v,face],[r,h+v,face],[0,h+v,root])
  }
}

function corners(s){
  // Parker, Architectural Antiquities (1846), pp.185–88, records
  // both stone crosses dismantled around 1830. Leave the GP clear.
  // Cross Farm's lawn is open. Opposite it the wall makes the turn
  // under a large tree, only a wicket away from the two gables.
  wall(s,[[1667.58,-2275.21],[1663.4,-2293],[1662.15,-2299],[1661.73,-2303],
    [1661.88,-2307.1],[1661.4,-2313.8],[1662.5,-2317],[1664.51,-2320.29]],1.09)
  wall(s,[[1654.28,-2328.11],[1657.64,-2329.69],[1662.32,-2331.76],[1666.51,-2332.5],
    [1673.28,-2333.03],[1686,-2334.08]],1.18)
  wall(s,[[1654.28,-2328.11],[1652.84,-2331.5],[1652.56,-2333.45]],1.18)
  wall(s,[[1639.37,-2312.94],[1645.38,-2314.23],[1646.57,-2314.88],
    [1646.47,-2317.6],[1645.46,-2321.49],[1643,-2327.4]],1.93,true)
  crossStone(s)
  wall(s,[[1643,-2327.4],[1637,-2330.71],[1630.7,-2330.65]],1.07)
  wall(s,[[1652.78,-2290],[1655.7,-2277.87],[1656.5,-2271.91]],1.17)
  parcel([[1650,-2327],[1655,-2330],[1665,-2329],[1664,-2325],[1653,-2320]],shingle)
  parcel([[1643,-2315],[1652,-2314],[1650,-2324],[1645,-2322]],grass)
  // Entrance to the lower court off Mill Lane. The opening between
  // the thatch and the croft follows the old lip of the pond (p.41).
  wall(s,[[1636,-2332],[1632,-2332.5],[1628,-2333],[1625,-2333.8]],.41)
  path([[1641,-2337],[1632,-2338],[1626,-2337]],1.38)
  wall(s,[[1624.42,-2406],[1626.42,-2406.53]],1.16)
  wall(s,[[1623.28,-2397.18],[1625,-2391],[1627.48,-2381.64],[1631.5,-2370.34]],1.12)
  wall(s,[[1631.91,-2389],[1637.9,-2373.15],[1641.08,-2364.91]],.98)
  path([[1622,-2403],[1614,-2409],[1613.6,-2413]],1.62)
}

// OS 91, 93–101. Two farm entrances face across the road but are
// displaced by a whole yard length. Keep the raised garden strips
// interrupted at the smithy, the fork and the wash-house footpath.
function southYards(s){
  for(const pts of [
    [[1761,-2037],[1759,-2015],[1754,-1997],[1741,-1997]],
    [[1741,-1997],[1737,-2012],[1727,-2012],[1711,-2013]],
    [[1780,-2022],[1780.4,-2024.4],[1781.2,-2027.62]],
    [[1782,-2017],[1784,-2009],[1789,-2001]],
    [[1790,-1998],[1805,-1989],[1812,-1985]],
    [[1775.5,-1998],[1784,-1985],[1786.2,-1973],[1788,-1964]],
    [[1776,-1961],[1768,-1959],[1744,-1959]],
    [[1790,-1918],[1774,-1918],[1759,-1918]],
    [[1800,-1901],[1804,-1899],[1820,-1897],[1823,-1912]],
    [[1807,-1971],[1810,-1969]],
    [[1830,-1959],[1837,-1955],[1844,-1951],[1852,-1947]],
    [[1859,-1944],[1865,-1941],[1875,-1936],[1876,-1931]],
    [[1881,-1934],[1888,-1930],[1885,-1922],[1884,-1918]],
    [[1895,-1927],[1909,-1919],[1904,-1912]],
    [[1889,-1917],[1886,-1908],[1885,-1905]],
    [[1877,-1914],[1874,-1905],[1867,-1905]],
    [[1888,-1872],[1894,-1871],[1899,-1863]],
    [[1827,-1802],[1833,-1804],[1837,-1815]],
    [[1842,-1793],[1854,-1798],[1860,-1810],[1874,-1811]],
    [[1759,-1785],[1771,-1784],[1779,-1781]],
    [[1784,-1780],[1791,-1779],[1788,-1763]],
    [[1759,-2131],[1782,-2136],[1786.81,-2137.34]],[[1791,-2138.5],[1800,-2141],[1816,-2144]],
    [[1778,-2147],[1779.82,-2153],[1780,-2159.87]],[[1780,-2164.11],[1780,-2167]],
    [[1797,-2150],[1797.65,-2156.8]],[[1798.44,-2160.9],[1802,-2172],[1814,-2174]]
  ])wall(s,pts,1.17)
  for(const [a,b,k] of [
    [[1758,-2046],[1758,-2041],1],[[1780,-2022],[1781.7,-2018],-1],
    [[1803,-1969],[1807,-1969],-1],[[1886,-1908],[1885,-1904],-1],
    [[1895,-1927],[1891,-1928],-1],[[1759,-1788.7],[1759,-1785],-1],
    [[1798.44,-2160.9],[1797.65,-2156.8],1],[[1780,-2167],[1779,-2171],1],
    [[1735,-2170],[1736,-2166],-1],[[1880,-1294],[1876,-1296],-1]
  ])gate(s,a,b,k)
  for(const pts of [
    [[1768,-2048],[1771,-2040],[1756,-2041],[1755,-2046]],
    [[1776,-2025],[1789,-2023],[1783,-2017],[1779,-2015]],
    [[1796,-1968],[1804,-1966],[1804,-1962],[1798,-1958]],
    [[1878,-1937],[1892,-1933],[1896,-1927],[1888,-1928]],
    [[1740,-1794],[1767,-1798],[1764,-1792],[1743,-1786]],
    [[1729,-1547],[1744,-1541],[1742,-1534],[1725,-1534]],
    [[1881,-1298],[1886,-1295],[1876,-1289],[1873,-1292]],
    [[1714,-2172],[1726,-2171],[1727,-2167],[1720,-2163]]
  ])parcel(pts,shingle)
  // Small outyards and the dogleg beyond Halford. Break the spread of
  // bare clay under the carts with a narrow crown between the ruts.
  path([[1890,-1930],[1898,-1916],[1896,-1905],[1888,-1903],[1884,-1892]],2.67,clay)
  path([[1758,-1793],[1774,-1793],[1783,-1787],[1782,-1776]],2.34,clay)
  path([[1727,-2169],[1735,-2168],[1746,-2164],[1760,-2166],[1777,-2170]],2.93)
  path([[1776,-2170],[1779,-2169],[1778,-2157],[1773,-2150]],2.63)
  // Leave the inner yard open at the pasture end. The outer
  // gate and the worn edge of the close are conjectural.
  gate(s,[1791,-2138.5],[1786.81,-2137.34],-1)
  path([[1778,-2157],[1778.1,-2162.34],[1784,-2162.08]],2.59,clay)
  path([[1790,-2132],[1789,-2138],[1787.94,-2142.5],[1790,-2153],[1792,-2160]],1.71,clay)
  path([[1791,-2161],[1798,-2159],[1799,-2158],[1800,-2154],[1803,-2153],[1807,-2154],[1810,-2155.4]],2.16)
  path([[1688,-2211],[1696,-2215],[1708,-2216]],1.94)
}

export function oldLanesAndYards(s){
  const rows=planting(s)
  grassBanks(s,rows)
  wear(oxfordRoad,chalk,margin)
  wear(church,shingle,margin)
  oldLanes.forEach((lane,i)=>{
    if(i===8||i===9)return
    const laneMetal=i===0||i===2||i===6
    wear(lane,laneMetal?shingle:clay,margin,!laneMetal&&i!==3)
  })
  // Mark both sides of the hollow way independently. Keep the
  // low swales off the hard surface and stop them at each apron.
  for(const line of [
    [[1968,-1251],[1935,-1266],[1890,-1288]],
    [[1871,-1299],[1840,-1313],[1805,-1336]],
    [[1965,-1262],[1910,-1289],[1851,-1318],[1815,-1339]],
    [[1806,-1346],[1797,-1357],[1791,-1369]],
    [[1764,-1406],[1755,-1434],[1732,-1509]],
    [[1772,-1406],[1766,-1430],[1746,-1496],[1736,-1528]],
    [[1725,-1563],[1717,-1596],[1723,-1654],[1733,-1692],[1753,-1765]],
    [[1712,-1574],[1708,-1596],[1715,-1652],[1732,-1722],[1746,-1773]],
    [[1761,-1815],[1775,-1852],[1784,-1874]],
    [[1769,-1810],[1787,-1859],[1792,-1876]],
    [[1770,-2061],[1766,-2082],[1761,-2102],[1755,-2119]],
    [[1762,-2059],[1757,-2082],[1751,-2104]],
    [[1548,-2431],[1533,-2449],[1515,-2479],[1496,-2514],[1453,-2606]],
    [[1560,-2434],[1543,-2450],[1505,-2515],[1461,-2608]],
    [[1906,-2317],[1967,-2298],[2011,-2293],[2057,-2289]],
    [[2093,-2304],[2175,-2352],[2251,-2396],[2307,-2430]]
  ]){
    path(line,2.07,wet)
    path(line,.58,{colour:'#736844',height:.077,priority:13})
    if(line[0][1]<-1500)rows.fringe('bank',line,.94)
  }
  // Rushes grow in pockets at the brook. Keep the dry approach
  // from the allotments clear between the two hawthorn divisions.
  for(const line of [
    [[1812,-1343],[1806,-1349],[1799,-1357]],
    [[1796,-1362],[1792,-1368]],[[1763,-1406],[1760,-1414]],
    [[1775,-1405],[1771,-1417],[1767,-1432]]
  ]){
    rows.fringe('rush',line,1.28)
  }
  rows.finish()
  corners(s)
  backLane(s)
  southYards(s)
}
