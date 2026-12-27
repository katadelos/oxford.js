import {profiledStreet} from '../../survey/streetProfile.js'
import {run,face,wall,shell,pitch,arch,stack,opening,sash,door,pediment,slate,brick,cream,oak,stone,trim,sides,pi} from '../../architecture/range.js'
import {stClementsCrossPembroke} from './stClementsCrossPembroke.js'
import {jeuneStreet,bathHouses} from './stClementsJeuneBath.js'
import {princesStreet} from './stClementsPrinces.js'
import {cottages,common,stock as yellow} from './stClementsHouses.js'
import {cherwellHouses} from './stClementsCherwell.js'
import {tree} from '../../landscape/trees.js'

// NLS OS 25-inch. The revision changes in the middle of this block.
// Follow the older Cross Street plots and the pre-Morrell Avenue glebe.
// Pembroke Street was renamed Rectory Road in 1959.
const path=(w,...points)=>[points,w,false]
export const clementRoads=[
  // East and Headington plates meet just east of Pembroke Street.
  // Keep its stagger at Cross Street and the bend around the chapel.
  // Footway widths are inferred between the fence and the kerb.
  profiledStreet([
    [1632.33,494.33,6.3,1.7,1.6],[1640.5,518,6.2,1.8,1.8],
    [1647,550.6,6.2,1.65,1.9],[1656.2,591.4,6.1,1.8,1.8],
    [1666.9,640.3,6,1.7,1.9],[1667.3,654.9,6,1.7,1.9],
    [1665.4,681.7,6.2,1.8,1.8],[1657.35,715.28,6.4,1.8,2]
  ],true),
  profiledStreet([
    [1741.33,486.67,6.6,1.7,1.7],[1747.6,510,6.6,1.7,1.8],
    [1754.7,527.6,6.7,2,1.9],[1766,574.1,6.4,1.8,1.8],
    [1773.3,608.8,6.5,2,1.8],[1774.19,625.6,6.4,1.9,1.9],
    [1772,646.4,6.5,1.8,2],[1766.2,669,6.6,2,2],
    [1733.5,750.8,6.8,2,2.1]
  ],true),
  profiledStreet([
    [1647,550.6,6.1,1.8,1.9],[1707.5,537.8,6.3,2,2],
    [1754.7,527.6,6.4,2,2],[1816.45,510.21,6,1.5,1.7]
  ],true),
  profiledStreet([
    [1563.3,544,5.4,1.5,1.6],[1576.6,594,5.6,1.6,1.8],
    [1588.2,628.4,5.8,1.8,1.7],[1596,650.4,5.9,1.7,1.8],
    [1597.42,685.08,6,1.9,1.9]
  ],true),
  path(2.78,[1641,522],[1563.3,544],[1552.7,515.6],[1586,506.54]),
  path(2.46,[1563.3,544],[1530,552.4],[1518.2,553.9]),
  path(2.54,[1550.1,350.3],[1532,363],[1517,373]),
  path(2.67,[1562.1,370.4],[1543.6,381.77]),
  path(2.54,[1570.35,384],[1557.7,392.56]),
  path(2.42,[1578.5,397],[1568.44,403.7]),
  path(2.41,[1545.33,341.33],[1525.06,311.03]),
  path(2.08,[1525.06,311.03],[1514.83,292.6],[1512.63,283.3]),
  path(2.11,[1633,183.65],[1611,175.2],[1583,164.07],[1531.3,141.86]),
  path(2.14,[1627.66,213.66],[1635,193],[1633,183.65]),
  path(2.61,[1574.67,285],[1545,305],[1545.33,341.33]),
  path(1.64,[1615,246],[1629,236.6],[1639,213.8]),
  path(2.41,[1464.85,356.19],[1479,345],[1502,329.5],[1523,317]),
  path(1.95,[1569,466.1],[1580.11,461.6],[1589,490.5],[1578,494.7])
]

const red='#9f563e',buff='#ba9161',stock='#b8a180',tile='#854532',timber='#836a4c',green='#354338'
export function stClements(s){
  south()
  chapels(s)
  bathStreet(s)
  cherwellStreet(s)
  bathing(s)
  parkEdge(s)
}

function south(){
  // South side between Stone's Hospital and the Port Mahon.
  cottages({id:'st-clements/port-mahon-west',period:1899,source:'OS 25-inch East, SP5206.',
    inferred:'Houses between the hospital and inn. Sashes, heights and service bays.',
    from:[1561.83,476.2],to:[1531.49,484.24],count:5,wall:yellow,depth:7.93,eaves:8.16,
    head:'stone',upper:2,rows:4,wing:3.24,yard:8})
  stClementsCrossPembroke()
  princesStreet()
  // Jeune Street is later than the adjoining Cowley Road houses.
  jeuneStreet()
}

// Gardner's Directory (1852), transcribed in Headington History,
// St Joseph's School. Keep the 1829 presbytery until the new school
// in 1909. The school used the chapel itself in the intervening years.
function chapels(s){
  const f=run(1578.49,485.29,1583.26,504.42)
  const rear=shell(f,9.16,6.67,3.13,stone,tile)
  for(const a of [f,rear])for(const i of [-1,0,1]){
    opening(a,i*5.28,3.38,2.13,3.29,3,4,cream)
    arch(a,i*5.28,5.11,1.187,.565,.212,.151,trim)
  }
  const end=face(f,f.w/2,-4.58,pi/2)
  door(end,0,1.69,2.79,oak)
  arch(end,0,2.83,.95,.607,.219,.163)
  opening(end,0,5.01,1.64,1.88,3,2)
  for(const k of sides)end.beam(k*4.76,6.63,.103,0,9.86,.103,.17,trim)
  end.box(0,10.41,.063,.149,1.53,.132,stone)
  end.box(0,10.66,.063,.991,.164,.143,stone)
  const presbytery=run(1594.4,470.53,1581.19,473.54)
  shell(presbytery,9.12,8.71,2.99,buff)
  for(const y of [1.91,4.69,7.41])for(const x of [-4.14,0,4.14])
    sash(face(presbytery,0,-9.12,pi),x,y,1.46,1.77)
  door(presbytery,0,1.45,2.56,green)
  pediment(presbytery,0,2.77,2.41,.537)
  for(const k of [-1,0,1])for(const y of [1.86,4.65,7.34])if(k||y>2)sash(presbytery,k*4.28,y,1.45,1.83)
  for(const k of sides)stack(presbytery,k*5.78,11.04,-4.51,3,brick)
  const rectory=run(1613.08,480.67,1607.41,462.01)
  shell(rectory,10.41,7.04,3.41,stock)
  for(let j=-2;j<=2;j++)for(const y of [1.83,5.07])if(j||y>2)sash(rectory,j*3.46,y,1.53,1.88)
  door(rectory,0,1.32,2.83,green)
  for(const k of sides)stack(rectory,k*7.99,10.42,-5.22,3,red)
  wall(1619.98,477.6,1632.17,515.91,1.58)
  wall(1632.17,515.91,1583.58,529.15,1.54)
  wall(1583.58,529.15,1578.21,499.18,1.33)
  for(const [x,z,h] of [[1604,499,7],[1614,506,8],[1620,515,6],[1591,522,5],[1572,510,7]])tree(s,x,z,h)
  wall(1562.11,491.15,1575.97,487.38,1.47)
  wall(1562.11,491.15,1569.83,520.69,1.47)
  wall(1569.83,520.69,1580.87,517.83,1.47)
  wall(1593.14,480,1598.32,497.92,1.42)
  wall(1598.32,497.92,1622.15,491.05,1.42)
  tree(s,1569,494,6)
  tree(s,1575,512,5)
  // Primitive Methodist chapel and school (1875–1953), City of Oxford
  // Archaeological Resource Assessment, Modern period, p.22.
  hall(1621.84,588.96,1646.14,582.81,11.44,6.32,3.21,red,5)
  hall(1609.87,590.71,1620.56,588.12,9.22,4.29,2.63,buff,3)
}
function hall(x,z,X,Z,d,h,r,c,n){
  const f=run(x,z,X,Z)
  const rear=shell(f,d,h,r,c)
  for(const p of [f,rear])for(let i=0;i<n;i++){
    const u=f.w*((i+.5)/n-.5)
    opening(p,u,h*.506,1.54,h*.528,2,3)
    arch(p,u,h*.783,.85,.573,.221,.154)
  }
  const e=face(f,f.w/2,-d/2,pi/2)
  door(e,0,1.47,2.44)
  arch(e,0,2.61,.86,.66,.172,.192)
  for(const k of sides){
    opening(e,k*d*.318,h*.51,1.37,h*.528,2,2)
    e.box(k*(d/2-.18),h/2,.171,.43,h+.33,.573,trim)
    e.beam(k*(d/2+.151),h,.16,0,h+r+.164,.16,.19,trim)
  }
  opening(e,0,h*.879,2.12,2.03,3,2)
  arch(e,0,h*.879+1.09,1.192,.65,.173,.178)
  return f
}

function bathStreet(s){
  // Bath Square, the infants' school and the short returns down
  // New Street. Oxford History, Schools list, St Clement's (1874).
  bathHouses()
  tree(s,1510,323,5)
  tree(s,1539,324,5)
  const school=hall(1527.44,315.61,1540.16,332.43,10.69,5.52,3.68,buff,5)
  const bell=face(school,-4.32,-5.32)
  bell.box(0,9.54,0,1.37,1.45,1.37,red)
  for(const k of sides)for(let j=0;j<4;j++)bell.box(0,9.55+j*.149,k*.711,1.04,.088,.147,oak)
  bell.cyl(0,10.94,0,.01,1.34,1.58,slate,4,0,0,pi/4)
  wall(1546,327,1555,321,1.34)
  wall(1555,321,1543,304,1.34)
  wall(1531,311,1543,304,1.34)
  // Back courts, perpendicular to the grain of the surviving terraces.
  for(const [x,z,X,Z] of [[1561,407,1548,415],[1566,415,1555,424],[1570,425,1557,433],
    [1578,434,1568,441],
    [1634,389,1620,398],
    [1627,379,1614,387],[1598,379,1611,371],[1575,362,1588,354],[1614,289,1632,314],
    [1604,302,1620,291],[1603,323,1628,307],[1611,337,1639,320],[1616,344,1645,327]])
    wall(x,z,X,Z,1.29,stock)
  for(const [x,z,h] of [[1550,318,5],[1564,426,5],
    [1608,404,6],[1614,412,7],[1599,342,5],[1622,311,6]])tree(s,x,z,h)
}

function cherwellStreet(s){
  cherwellHouses()
  const house=run(1737.48,266.69,1749.23,270.99)
  shell(house,13.33,7.21,3.26,brick)
  door(house,0,1.51,2.64)
  for(const k of sides){
    stack(house,k*4.16,9.87,-6.59,3,red)
    for(const y of [1.83,5.4])sash(house,k*3.26,y,1.62,2.07)
    const side=face(house,k*house.w/2,-6.67,k*pi/2)
    for(const x of [-3.88,0,3.88])for(const y of [1.76,5.29])sash(side,x,y,1.39,1.83)
  }
  // The two garden exits serve the bathing path and the short cross path.
  for(const [x,z,X,Z] of [[1622,211,1626.39,212.86],[1629.08,214.01,1635.91,216.91],
    [1638.79,218.13,1728,256],[1728,256,1732,245],[1732,245,1761,256],
    [1732,300,1718,288],[1726,307,1711,294],
    [1719,314,1703,302],[1711,322,1696,310],[1703,330,1688,316],[1695,338,1685,329]])
    wall(x,z,X,Z,1.31,stock)
  for(const [x,z,h] of [[1685,225,6],[1706,231,8],[1743,251,5],[1639,226,5],[1714,256,5]])tree(s,x,z,h)
}

// OS marks the narrow riverside bathing enclosure immediately south
// of the footbridge. Screen, cubicles and timber deck are conjectural.
function bathing(s){
  const p=run(1630.31,194.31,1623.42,214.52)
  for(let j=0;j<9;j++){
    const u=p.w*((j+.5)/9-.5)
    p.box(u,1.04,-1.02,p.w/9-.039,2.94,2.15,timber)
    p.box(u,1.16,.093,1.59,2.17,.149,green)
    p.box(u,2.35,.087,1.79,.136,.205,trim)
    p.box(u,.14,1.09,p.w/9-.01,.176,2.37,timber)
    for(const k of sides)p.box(u+k*.88,.049,2.12,.128,2.15,.156,oak)
  }
  pitch(p,0,2.49,-1.08,p.w+.238,2.52,.76,tile,timber)
  p.block(0,-1,p.w,2.12)
  for(const k of sides){
    const a=face(p,k*5.28,2.11)
    for(let i=0;i<14;i++)a.box(0,.159-.05*i,i*.346,1.96,.157,.339,timber)
    for(const j of sides){
      a.beam(.837*j,.993,0,.837*j,.344,4.58,.087,oak)
      for(const t of [0,2.24,4.5])a.box(.837*j,.082-.143*t,t,.124,1.89,.125,oak)
    }
  }
  for(const [x,z,X,Z] of [[1601.43,199.94,1609.02,178.13],[1601.43,199.94,1608,202.3],
    [1624,214,1618.77,212.32],[1630.22,193.3,1626.41,191.61]]){
    const f=run(x,z,X,Z)
    for(let j=0;j<f.w/.33;j++)f.box(j*.33-f.w/2,1.04,0,.297,2.69,.095,oak)
    for(const y of [.43,1.97])f.box(0,y,.071,f.w,.118,.126,timber)
    f.block(0,0,f.w,.186)
  }
  for(const [x,z,h] of [[1592,252,9],[1598,235,8],[1603,222,7],[1611,155,8],
    [1648,216,6],[1652,210,7],[1659,191,8],[1660,181,8],[1655,174,6],[1546,179,9],
    [1554,154,7],[1571,163,9],[1528,191,10],[1495,217,9],[1499,256,9],
    [1474,283,7],[1451,310,8],[1511,297,7],[1555,278,7],[1574,266,7]])tree(s,x,z,h)
}

// The west boundary of the Morrell estate predates the Avenue.
// The OS shows trees against it and the triangular garden at the bend.
function parkEdge(s){
  // Harpsichord Row faced London Place towards Marston Road. Oxford
  // City Council appraisal p.14, Headington History (Headington Hill,
  // Louse Hall), Oxford City Branch (St Clement). Removed in 1929.
  // The widened junction obscures the precise frontage and house count.
  const harp={period:1899,source:'Headington History, Louse Hall. City conservation appraisal p.14.',
    inferred:'Harpsichord Row before the junction widening. Divisions, height, roof and sashes.',
    head:'plain',rows:4,upper:1}
  cottages({...harp,id:'harpsichord-row/head',from:[1750.45,328.43],to:[1735.12,347.81],
    count:5,wall:yellow,eaves:6.31,depth:6.71,ends:[-1]})
  cottages({...harp,id:'harpsichord-row/middle',from:[1735.12,347.81],to:[1719.23,367.37],
    count:5,wall:common,eaves:6.28,depth:6.54})
  cottages({...harp,id:'harpsichord-row/foot',from:[1719.23,367.37],to:[1710.14,380.94],
    count:3,wall:yellow,eaves:5.96,depth:6.28,ends:[1]})
  const points=[[1764,409],[1783.9,446.85],[1802,484.42],[1818,516.41],
    [1830,543.38],[1843,572.14],[1858,605.28],[1870,645]]
  for(let j=1;j<points.length;j++){
    const [x,z]=points[j-1],[X,Z]=points[j],n=4
    let prev=[x,z]
    for(let i=1;i<=n;i++){
      const p=[x+(X-x)*i/n,z+(Z-z)*i/n]
      wall(...prev,...p,1.83,stock)
      prev=p
      if((i+j)%3!==0)tree(s,p[0]+2,p[1],7+3*Math.cos(i+j*9))
    }
  }
  for(const [x,z,h] of [[1752,354,8],[1752,378,8],[1744,363,7],[1754,389,6],
    [1775,419,10],[1789,444,11],[1802,470,9],[1744,444,6],[1772,485,5],
    [1795,531,5],[1802,563,6],[1812,588,6],[1827,603,6],[1812,618,6],
    [1721,583,5],[1729,613,5],[1720,629,6],[1680,505,7],[1692,478,6]])tree(s,x,z,h)
  wall(1741.3,454.1,1773.74,435.68,1.29)
  wall(1704,447.2,1662.31,471.9,1.41)
  wall(1662.31,471.9,1653.9,457.6,1.41)
  wall(1703,493.61,1740,485.97,1.24)
  wall(1670.2,480.81,1677.11,511.72,1.37)
  wall(1677.11,511.72,1703.69,504.7,1.37)
}
