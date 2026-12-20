import {millWalk} from '../../survey/marstonSurvey.js'
import {tree,willow} from '../../landscape/trees.js'
import {placed} from '../../core/placement.js'
import {masonry} from '../../architecture/materials.js'
import {parcel,gravel,path} from '../../landscape/cover.js'
import {stone,dress,oak,sides,house,ash,pi,brick,slate,plot,stack,window,door,pitch,iron} from './marstonFabric.js'
import {oldMarston,oldMarstonViews} from './oldMarston.js'
import {marstonChurch,marstonChurchViews} from './marstonChurch.js'
import {newMarston,newMarstonViews} from './newMarston.js'
import {marstonFarms,farmViews} from './marstonFarms.js'
import {marstonFields} from './marstonFields.js'
import {marstonHill,hillViews} from './marstonHill.js'

export const marstonViews=[
  ...oldMarstonViews,...marstonChurchViews,...farmViews,...newMarstonViews,...hillViews,
  ['Northern Meadow Farm',615,-2512,312,6],
  ['Marston meadow bridge',790,-2472,50,4],
  ['Trinity cricket ground',1806,-360,130,5],
  ['Trinity lawn tennis',1610,-363,310,1],
  ['Marston brook',1789,-1362,320,2],
  ['King’s Mill Farm',1734,-167.5,158,5],
  ['Mesopotamia footbridge',1502,-375.9,129,2]
]

function bounds(s,line,h,wall=false){
  for(let j=1;j<line.length;j++){
    const [a,b]=line[j-1],[x,z]=line[j],len=Math.hypot(x-a,z-b),yaw=Math.atan2(b-z,x-a)
    const n=Math.ceil(len/(wall?6:4.8))
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,X=a+t*(x-a),Z=b+t*(z-b)
      if(wall){
        s.box(X,h/2-.16,Z,len/n+.04,h+.32,.46,stone,yaw)
        s.box(X,h+.045,Z,len/n+.05,.14,.55,dress,yaw)
      }else{
        const k=Math.sin(X*3+Z)
        s.box(X,h*.36,Z,len/n+.08,h*(.82+k*.06),1.23,'#5f673a',yaw)
        s.ball(X,h*.77,Z,len/n*.66,.45+k*.18,.87,k>0?'#696e3a':'#5b6533',yaw)
        if((i+3*j)%11===4)tree(s,X,Z,6.7+k*2)
      }
    }
  }
}
// HE 1047222. The 1857 Jackson’s Oxford Journal sale notice describes
// the mill as a cottage (Headington History, King’s Mill House).
// OS SP 526 066 shows the race and footbridges.
// L20 plan and 20:30 oblique at SP 52664 06676, EA 1 m DSM and DTM.
// Slate, three-light casements and attic lights follow the listing.
// The mill-race gearing and farm buildings are reconstructed.
function mill(s){
  const f=plot(s,1663.25,-175.44,.094)
  const w=8.45,d=5.68,h=5.03
  f.block(0,0,w,d)
  masonry(f,0,h/2-.8,0,w,h+1.6,d,stone,0,'rubble')
  pitch(f,w,d,h,2.15,slate,stone)
  for(const k of sides){
    const end=placed(f,k*w/2,0,k*pi/2,0)
    window(end,.07,5.84,0,1.04,.87,1,2)
    window(end,-.4,3.87,0,1.47,1.2,1,3)
    for(let i=0;i<14;i++)for(const j of sides){
      const dx=i%2?.55:.29,dz=i%2?.31:.56
      f.box(k*(w-dx)/2,.17+i*.352,j*(d-dz)/2,dx+.068,.315,dz+.068,dress)
    }
    for(const y of [1.37,3.85]){
      window(f,k*2.49,y,-d/2,1.62,1.32,-1,3)
      if(y>2||k>0)window(f,k*2.49,y,d/2,1.61,1.31,1,3)
    }
  }
  stack(f,-3.43,7.11)
  const porch=placed(f,-1.74,d/2+1.18,0,0)
  porch.block(0,0,3.94,2.36)
  porch.box(0,1.1,0,3.94,4.26,2.36,ash)
  porch.box(0,3.54,0,4.25,.141,2.84,slate,0,0,.35)
  door(porch,0,1.19,2.09,'#2c4b39')
  window(placed(porch,1.97,0,pi/2,0),-.25,1.46,0,1.12,.91,1)
  house(s,1657.5,-185.8,7.3,3.3,-1.07,2.63,'barn')
  const sill=s.level(1671,-177),sluice=placed(sill,1671,-177,0,-8.97-sill.height)
  for(const k of sides){
    sluice.box(3.1*k,0,0,.35,3.91,.36,oak)
    sluice.box(3.1*k,2.04,0,.51,.25,.49,dress)
    sluice.cyl(k*1.53,1.13,0,.057,.062,2.37,iron,9)
    sluice.box(k*1.53,2.18,0,.79,.081,.09,iron)
    sluice.box(k*1.53+.38,2.26,0,.067,.17,.074,iron)
  }
  sluice.box(0,1.67,0,6.5,.27,.32,oak)
  for(let j=0;j<14;j++)sluice.box(-2.73+j*.42,.13,0,.407,1.89,.15,'#756149')
  for(const y of [.16,.84])sluice.box(0,y,.13,6.17,.14,.12,oak)

  // King’s Mill Farm, OS SP 527 066. Census household of George
  // Baker, cowman, at King’s Mill Cottage by 1906 (Headington History,
  // Herbert Baker). Long north ranges, cattle yard and glasshouse beds.
  const cottages=house(s,1725,-155.8,11.9,5.8,.09,4.96,'stone',2)
  for(const k of sides){
    window(placed(cottages,k*5.95,0,k*pi/2,0),.25,3.68,0,1.39,1.19,1,3)
    cottages.box(k*2.71,2.39,3.23,1.88,.136,1.08,slate,0,0,.38)
  }
  house(s,1736,-155.4,8.8,5.2,.24,4.54,'lime')
  house(s,1752,-157.48,22.9,4.88,3.21,3.58,'barn')
  house(s,1734.6,-142.4,10.5,8,1.32,3.35,'barn')
  house(s,1750,-139.45,17.76,3.7,.1,2.84,'barn')
  house(s,1761.35,-144,10.5,3.67,1.54,3.03,'barn')
  const byre=plot(s,1749.16,-152.41,.066)
  byre.box(0,2.94,0,16.22,.19,4.92,'#78564a',0,0,.213)
  byre.box(0,2.36,2.17,16.24,.22,.18,oak)
  for(let i=-3;i<=3;i++){
    const x=i*2.62
    byre.box(x,.98,2.17,.22,2.96,.22,oak)
    byre.obstacle(x,2.17,.22,.22)
    for(const k of sides)if(Math.abs(i+k)<=3)byre.beam(x,1.78,2.17,x+k*.57,2.38,2.17,.106,oak)
  }
  parcel([[1712,-164],[1768,-166],[1766,-136],[1713,-132]],gravel)
  path([[1710,-167],[1712,-161],[1715,-146],[1722,-133]],2.91)
  path([[1776,-169],[1774,-140],[1771,-121]],2.43)
  // Keep both entries into the yard open along the south edge of the lane.
  bounds(s,[[1685,-161],[1706,-162]],1.09,true)
  bounds(s,[[1716,-163],[1768,-165]],1.02,true)
  bounds(s,[[1780,-166],[1846,-169]],1.08,true)
  bounds(s,[[1681,-159],[1679,-121],[1701,-118]],1.31)
  const beds=plot(s,1755.38,-115,-.117)
  for(let i=0;i<4;i++){
    const v=i*4.91-7.4
    beds.box(-8.63,.08,v,15.41,.49,2.43,'#62402d')
    for(let j=-4;j<=4;j++)beds.ball(-8.63+j*1.73,.4,v,.88,.31,.93,i%2?'#577042':'#82914b')
  }
  for(const k of sides){
    const g=placed(beds,k*3.04+8.39,0,pi/2,0)
    g.block(0,0,17.64,5.78)
    g.box(0,.1,0,17.64,.83,5.78,brick)
    g.box(0,.91,0,17.55,.99,5.67,'#6f827c')
    pitch(g,17.69,5.8,1.42,1.33,'#778e8b','#8e9e96')
    for(let j=-6;j<=6;j++)for(const t of sides){
      g.box(j*1.46,.94,t*2.86,.091,1.14,.12,dress)
      g.beam(j*1.46,1.45,t*3.04,j*1.46,2.89,0,.09,dress)
    }
  }
  for(const [x,z,h] of [[1633,-194,10],[1651,-177,8.7],[1677,-187,7.65],[1680,-113,9.5]])willow(s,x,z,h)
  for(let i=1;i<21;i++){
    if(i===12||i===13)continue
    const [a,b]=millWalk[i-1],[x,z]=millWalk[i],len=Math.hypot(x-a,z-b)
    for(let j=6;j<len;j+=12.5){
      const offset=3.41+Math.sin(j*i)*.58
      const u=a+((x-a)*j-(z-b)*offset)/len,v=b+((z-b)*j+(x-a)*offset)/len
      tree(s,u,v,6.65+1.55*Math.sin(i+j))
    }
  }
  for(const [x,z,h] of [[1652,-188,8],[1649,-176,7],[1637,-178,10],[1685,-187,7],[1692,-144,8],[1715,-151,6],[1782,-131,7],[1808,-128,8],[1830,-146,10]])tree(s,x,z,h)
  for(let i=0;i<21;i++){
    const t=i/22
    tree(s,1825-16*t+Math.sin(i)*2,4+161*t,8.2+2.6*Math.sin(i*1.3))
  }
}
export function marston(s){
  mill(s)
  marstonFarms(s)
  marstonFields(s)
  newMarston(s)
  marstonHill(s)
  oldMarston(s)
  marstonChurch(s)
  for(const line of [
    [[1774.6,-2336],[1784,-2336],[1834,-2338]],
    [[1682,-2250],[1697,-2254],[1699,-2260]],
    [[1693,-2178],[1704,-2163],[1683,-2153],[1649,-2146]],[[1736,-2168],[1762,-2175],[1778,-2177]],
    [[1693,-2128],[1701,-2118],[1739,-2127]],[[1765,-2102],[1770,-2075],[1810,-2087]],
    [[1757,-2049],[1753,-2069],[1747,-2091]],[[1756,-2040],[1758,-2032],[1761,-2025]],
    [[1781.5,-2019],[1784.3,-2012],[1789,-2003]],[[1790.5,-1970],[1781.7,-1989]],
    [[1805,-1959],[1805,-1955]],[[1805,-1950],[1805,-1944]],
    [[1805,-1938],[1805,-1934]],[[1805.6,-1931],[1804.78,-1925]],
    [[1803,-1919],[1801,-1914]],[[1812,-1958],[1820,-1959]],[[1840,-1952],[1860,-1943]],
    [[1880,-1934],[1887,-1930]],[[1894,-1926],[1907,-1921],[1905,-1916]],
    [[1748,-2421],[1801,-2434]]
  ])bounds(s,line,1.09,true)
  for(const line of [
    [[1576,-2401],[1587,-2280],[1597,-2195],[1612,-2119],[1646,-2047],[1711,-2049]],
    [[1604,-2412],[1580,-2480],[1660,-2497],[1679,-2548],[1755,-2558],[1804,-2440],[1848,-2406]],
    [[1856,-2338],[1877,-2362],[1899,-2347],[1903,-2326]],[[1876,-2317],[1865,-2258],[1805,-2241],[1777,-2090]],
    [[1599,-2197],[1652,-2203]],[[1720,-2120],[1745,-2113]],[[1749,-2097],[1760,-2061]],
    [[1767,-2032],[1767,-1994],[1740,-1992],[1595,-1998],[1485,-2011]],
    [[1740,-1937],[1655,-1939],[1656,-1819]],[[1608,-1801],[1554,-1800],[1499,-1792],[1389,-1770]],
    [[1859,-180],[1950,-195],[2074,-218],[2140,-247]],
    [[1271,-766],[1410,-671],[1569,-559],[1691,-494],[1829,-469]],
    [[1312,-839],[1463,-753],[1500,-724]],
    [[1511,-859],[1652,-757]],
    [[1335,-984],[1504,-911],[1622,-853],[1742,-802]],
    [[1287,-509],[1322,-485],[1372,-458],[1456,-424],[1532,-380],[1584,-336]],
    [[1704,-2030],[1702,-1992],[1734,-1987],[1762,-1986]],
    [[1740,-1961],[1742,-1934],[1750,-1914],[1755,-1862]],
    [[1796,-1876],[1829,-1869],[1843,-1864],[1854,-1896]],
    [[1859,-1943],[1847,-1902],[1843,-1869],[1827,-1845],[1797,-1797]],
    [[1747,-1781],[1701,-1793],[1677,-1798],[1643,-1803]],
    [[1757,-1804],[1777,-1859],[1783,-1872]],
    [[1887,-1861],[1903,-1857],[1899,-1825],[1897,-1807],[1886,-1782]],
    [[1873,-1822],[1845,-1831],[1827,-1842]]
  ])bounds(s,line,1.45)
  for(const [x,z,n,m] of [[1609,-2179,4,5],[1651,-2248,2,3],[1660,-2480,3,5],[1813,-2215,5,5],[1854,-2378,4,3],[1787,-2280,3,3],[1712,-2195,1,1]]){
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const a=x+9*i+Math.cos(j)*2,b=z+10*j+Math.sin(i)*2
      if(s.free(a,b))tree(s,a,b,4.1+Math.cos(i+j)*1.2)
    }
  }
}
