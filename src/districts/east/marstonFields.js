import {house,pitch,plot,brick,dress} from './marstonFabric.js'
import {broadleaf,willow} from '../../landscape/trees.js'
import {parcel,path} from '../../landscape/cover.js'

// OS 25-inch, Marston 116–119, Cherwell 121–124 and 146–147.
// Follow the solid field divisions, leaving the pecked meadow paths
// open. Hedge heights, species and breaks for field access are inferred.
const enclosures=[
  [[1591,-1740],[1552,-1560]],
  [[1675,-1740],[1632,-1555]],
  [[1550,-1506],[1632,-1555],[1697,-1594]],
  [[1550,-1478],[1642,-1290]],
  [[1747,-1781],[1727,-1717],[1709,-1650],[1699,-1597],[1716,-1533]],
  [[1724,-1510],[1758,-1403],[1766,-1384]],
  [[1755,-1760],[1733,-1682],[1724,-1637],[1721,-1602],[1729,-1574]],
  [[1731,-1566],[1733,-1558]],
  [[1741,-1536],[1741.5,-1533],[1789,-1386]],
  [[1732,-1567],[1833,-1561],[1916,-1555],[1933,-1458]],
  [[1833,-1561],[1860,-1739]],
  [[1842,-1745],[1903,-1742],[1920,-1740],[2013,-1718],[2120,-1685]],
  [[1920,-1740],[1906,-1611],[2055,-1576]],
  [[1968,-1477],[2071,-1392]],
  [[1791,-1371],[1805,-1352],[1813,-1345],[1888,-1303],[1975,-1262]],
  [[1791,-1347],[1807,-1331],[1874,-1294]],
  [[1882,-1290],[1937,-1263],[1969,-1248],[1924,-1152]],
  [[1790,-1347],[1771,-1324],[1702,-1215],[1660,-1150]],
  [[1950,-1183],[1987,-1248],[2004,-1241]],
  [[2020,-1236],[2118,-1201]],
  [[1995,-1256],[2061,-1368],[2082,-1391],[2120,-1397]]
]

function quickset(s,line){
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[x,z]=line[i],dx=x-a,dz=z-b
    const length=Math.hypot(dx,dz),n=Math.ceil(length/4.5),yaw=Math.atan2(-dz,dx)
    for(let j=0;j<n;j++){
      const u=(j+.5)/n,X=a+u*dx,Z=b+u*dz
      const k=Math.sin(.28*X+.33*Z),h=1.1+.27*k+.2*Math.sin(Z-X)
      s.box(X,.35*h,Z,length/n+.04,.88*h,1.04,'#576337',yaw)
      s.ball(X,.8*h,Z,length/n*.67,.4+.14*k,.72,k>.1?'#657039':'#556336',yaw)
    }
  }
}

// The two pecked divisions through allotment 122 give the alignments.
// Individual strips, cultivation and fruit bushes are conjectural.
function allotments(s){
  const soil={colour:'#816744',height:0,priority:8}
  const greens={colour:'#647843',height:.26,priority:8}
  for(const [a,b,n] of [[1791,-1337,8],[1882,-1283,7]]){
    for(let i=0;i<n;i++){
      const x=a+10.25*i,z=b+5.4*i
      const length=123-1.8*i
      for(let j=0;j<4;j++){
        const X=x-15*j,Z=z+28*j
        const l=Math.min(26,length-j*32)
        parcel([[X,Z],[X+8.9,Z+4.7],[X+8.9-l*.535,Z+4.7+l],[X-l*.535,Z+l]],(i+2*j)%5<2?soil:greens)
        if((i+j)%3===1)for(let k=0;k<5;k++)s.ball(X+k*1.6,.41,Z+k*.84,.88,.65,.6,'#66763d')
      }
    }
  }
  path([[1876,-1292],[1809,-1171]],2.2)
  path([[1704,-1215],[1809,-1171],[1916,-1142]],1.5)
}

// Cherwell sheet, beside BM 193.1. L-shaped range, small shed across
// the lane and a long gridded rectangle interpreted as a glasshouse.
// No occupier or elevation known. The potting beds are illustrative.
function glasshouse(s){
  house(s,1716.3,-1519.4,8.5,4.2,1.91,2.53,'barn')
  house(s,1739.5,-1547.8,15.8,3.33,-1.31,3.24,'lime')
  house(s,1744.6,-1544.1,6.21,3.6,1.83,2.47,'barn')
  const g=plot(s,1751.5,-1553.2,1.77)
  g.block(0,0,20.9,4.28)
  g.box(0,-.04,0,20.9,1.53,4.28,brick)
  g.box(0,1.36,0,20.9,1.3,4.22,'#7a908c')
  pitch(g,20.9,4.25,2.01,1.09,'#8ca3a3','#769598')
  for(const k of [-1,1]){
    g.box(0,2,k*2.14,21.04,.12,.12,dress)
    g.box(0,.76,k*2.14,21.04,.11,.12,dress)
    for(let i=-9;i<=9;i++){
      const x=i*1.16
      g.box(x,1.37,k*2.14,.083,1.34,.1,dress)
      g.beam(x,2.04,k*2.25,x,3.21,0,.095,dress)
    }
  }
  const soil={colour:'#735239',height:0,priority:8}
  for(let i=0;i<5;i++){
    const x=1758+2.7*i
    parcel([[x,-1561],[x+2,-1561],[x+5,-1545],[x+3,-1545]],soil)
    for(let j=0;j<8;j++)s.ball(x+1.2+j*.37,.17,-1560+2*j,.71,.45,.79,i%2?'#506838':'#788746')
  }
}

export function marstonFields(s){
  glasshouse(s)
  for(const line of enclosures)quickset(s,line)
  allotments(s)
  for(const [x,z,h] of [
    [1582,-1698,9],[1651,-1637,7],[1614,-1544,11],[1667,-1575,6],
    [1731,-1727,8],[1711,-1662,10],[1726,-1642,7],[1702,-1587,8],
    [1741,-1566,7],[1785,-1563,9],[1850,-1673,8],[1915,-1685,10],
    [1933,-1468,8],[1741,-1454,10],[1761,-1460,6],[1778,-1418,8],
    [1687,-1190,7],[1740,-1275,8],[1825,-1322,7],[1851,-1324,9],
    [1895,-1300,8],[1911,-1276,7],[1944,-1276,10],[1958,-1224,8],
    [1930,-1164,6],[2018,-1295,10],[2071,-1379,8],[2112,-1381,7],[2118,-1352,8]
  ])broadleaf(s,x,z,h)
  // Cherwell inset, SP 526 077 to 531 081. Stagger the willows on
  // alternate banks, retaining views across the bridge and footbridge.
  for(const [x,z,h] of [
    [1568,-1251,8],[1596,-1271,7],[1624,-1292,10],[1652,-1284,7],
    [1687,-1323,8],[1726,-1330,8],[1748,-1347,7],[1805,-1389,7],
    [1824,-1387,9],[1843,-1417,7],[1872,-1413,9],[1910,-1430,8],
    [1943,-1454,8],[1971,-1476,7],[2011,-1487,10],[2048,-1534,8],
    [2083,-1571,6],[2112,-1619,7]
  ])willow(s,x,z,h)
}
