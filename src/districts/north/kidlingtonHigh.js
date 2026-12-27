import {fruitTrees} from './kidlingtonMargins.js'
import {site} from '../../core/site.js'
import {tree} from '../../landscape/trees.js'
import {parcel,path,oval,gravel,clay,lawn} from '../../landscape/cover.js'
import {run,face,shell,pitch,opening,sash,door,stack,arch,pediment,wall,pi,sides,trim,slate,oak,brick} from '../../architecture/range.js'

// Kidlington c.1910. OS 25-inch SP 49 14, before the 1913 Mill
// Street fire. EA 1 m DSM minus DTM on the surviving houses.
// Page numbers below refer to Cherwell District Council, Kidlington
// Conservation Area Appraisal (May 2009). Lost farm ranges, garden
// planting, cottage openings and the inn fittings are approximate.
const stone='#bca988',pale='#d0bc98',wash='#dbd3bd',tiles='#83624f'
const stoneSlate='#746b58',thatch='#89704e',green='#39483b',paint='#e0d9bd'

function walls(line,h=1.3){
  for(let i=1;i<line.length;i++)wall(...line[i-1],...line[i],h)
}

function dormer(f,x,h,c=stoneSlate,hipped=false){
  const d=face(f,x,-.61)
  d.box(0,h+.53,-.76,1.49,1.22,1.53,pale)
  opening(d,0,h+.54,1.08,.88,2,1,paint)
  if(hipped)d.cyl(0,h+1.42,-.76,.04,1.38,.61,c,4,0,0,pi/4)
  else pitch(face(d,0,-.78,pi/2),0,h+1.12,0,1.8,1.55,.56,c,pale)
}

function gable(ends,d,h,r,col=stone,roof=stoneSlate,lights=3){
  const f=run(...ends)
  f.box(0,h/2-.64,-d/2,f.w,h+1.28,d,col)
  f.block(0,-d/2,f.w,d)
  pitch(face(f,0,-d/2,pi/2),0,h,0,d,f.w,r,roof,col)
  for(const y of [1.51,h-1.19])opening(f,0,y,Math.min(.69*lights,f.w*.64),1.39,lights,1)
  return f
}

function shed(ends,d,h=2.85,r=1.62,roof=stoneSlate){
  const f=run(...ends)
  shell(f,d,h,r,stone,roof)
  const n=Math.max(1,Math.floor(f.w/5))
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5),w=Math.min(f.w/n*.64,2.37)
    if(i%2)opening(f,x,1.61,1.09,.72,2,0)
    else{
      f.box(x,h*.39,.055,w,h*.82,.13,oak)
      for(const k of sides)f.box(x+k*w*.25,h*.39,.14,w*.46,h*.78,.08,'#695342')
      f.box(x,h*.81,.1,w+.37,.17,.21,oak)
    }
  }
  return f
}

function cottages(ends,d,n=1,h=4.65,r=2.25,roof=slate,col=stone){
  const f=run(...ends),back=shell(f,d,h,r,col,roof)
  const w=f.w/n
  for(let i=0;i<n;i++){
    const x=(i+.5)*w-f.w/2,k=i%2?-1:1
    door(f,x-k*w*.245,1,2.24,i%3?green:oak)
    opening(f,x+k*w*.19,1.35,Math.min(w*.35,1.71),1.21,w>6?3:2,1,paint)
    opening(f,x+k*w*.13,h-1.07,1.28,1.17,2,1,paint)
    if(w>7.4)opening(f,x-k*w*.26,h-1.07,1.08,1.17,2,1,paint)
    opening(back,x,h-1.1,1.28,1.1,2,1)
    if(i%2===0)stack(f,x-w/2+.45,h+r-.37,-d/2,2,brick)
  }
  stack(f,f.w/2-.45,h+r-.37,-d/2,2,brick)
  return f
}

function canopy(f,x,y=2.51){
  for(const k of sides)f.box(x+k*.84,y/2,1.11,.122,y,.122,oak)
  pitch(face(f,x,.57,pi/2),0,y,0,1.56,2.12,.71,tiles,pale)
}

function portico(f,x){
  for(const k of sides){
    f.cyl(x+k*.96,1.36,1.24,.119,.155,2.78,trim,10)
    for(const y of [.12,2.7])f.box(x+k*.96,y,1.24,.405,.24,.405,trim)
  }
  f.box(x,2.91,.83,2.49,.31,1.8,trim)
  f.box(x,3.09,.86,2.75,.13,1.95,stoneSlate)
}

function bay(f,x){
  const b=face(f,x,.91)
  opening(b,0,1.73,1.83,1.98,2,1,paint)
  b.box(0,.36,-.45,2.11,1,1.02,pale)
  b.box(0,2.95,-.4,2.46,.22,1.34,trim)
  for(const k of sides){
    const e=face(b,k*1.36,-.4,k*.91)
    opening(e,0,1.73,.81,1.97,1,1,paint)
    e.box(0,.36,0,1.15,1,.17,pale)
    e.box(0,2.95,0,1.28,.23,.36,trim)
  }
}

function house(ends,d,h,r,n,col,roof){
  const f=run(...ends),rear=shell(f,d,h,r,col,roof)
  for(let i=0;i<n;i++){
    const x=((i+.5)/n-.5)*f.w
    sash(f,x,h>7?4.66:h-1.44,1.19,1.65)
    if(h>7)sash(f,x,h-1.25,1.18,1.37)
    if(i===Math.floor(n/2)){
      door(f,x,1.21,2.47,green)
      arch(f,x,2.55,.66,.36)
    }else sash(f,x,1.7,1.28,1.78)
    opening(rear,x,h-1.29,1.15,1.31,2,1)
  }
  for(const k of sides)stack(f,k*(f.w/2-.48),h+r-.24,-d/2,3,brick)
  return f
}

function parapet(f,h,col){
  f.box(0,h+.31,-.06,f.w,.91,.46,col)
  f.box(0,h+.77,-.06,f.w+.16,.16,.58,trim)
  f.box(0,h-.17,.16,f.w+.24,.17,.44,trim)
}

function inn(f,name){
  f.sign(name,0,2.86,.17,Math.min(f.w-.4,5.55),.57,green,'#eed698')
  const x=f.w*.38
  f.box(x,4.91,.89,.103,.097,2.07,oak)
  f.beam(x,4.9,1.84,x,4.21,0,.083,oak)
  f.box(x,4.12,1.24,.121,1.3,1.1,green)
  for(const k of sides)f.sign(name,x+k*.073,4.13,1.24,.98,.31,green,trim,k*pi/2)
}

// West of The Hill, the long courts and runs of farm buildings on
// OS plots 208 and 214 precede the modern commercial centre.
function lowerHigh(){
  cottages([-2010,-7587,-1998,-7591],9,2,4.8,2.89,stoneSlate)
  cottages([-1997,-7600,-1985,-7605],5.5,2,4.38,2.24,tiles)
  shed([-1980,-7600,-1963,-7606],4.6)
  cottages([-1945,-7611,-1930,-7616],6.11,4,4.1,2.21)
  shed([-1931,-7682,-1926,-7673],5)
  cottages([-1919,-7646,-1901,-7652],5.8,2,4.66,2.41,stoneSlate)
  gable([-1899,-7628,-1892,-7631],14,4.8,2.62)
  cottages([-1880,-7633,-1866,-7638],9.35)
  shed([-1896,-7694,-1890,-7685],5.87,3.1,2.3)
  cottages([-1869,-7659,-1864,-7640],5,3,4.48,2.04,slate,pale)
  shed([-1876,-7696,-1869,-7672],5.6,2.72)
  cottages([-1861,-7666,-1837,-7673],5.6,4,4.41,2.09,tiles)
  shed([-1846,-7658,-1839,-7639],4)
  shed([-1835,-7658,-1830,-7644],3.7)
  shed([-1826,-7640,-1812,-7644],4.1,4.2,1.73)
  shed([-1818,-7647,-1824,-7661],5.24)
  shed([-1817,-7700,-1827,-7722],5.54)
  shed([-1805,-7682,-1796,-7660],5.7,3.84,2.08,tiles)
  shed([-1812,-7706,-1804,-7685],6.91,4.15,2.49)
  shed([-1809,-7716,-1799,-7725],6.1)
  cottages([-1791,-7679,-1774,-7684],8,2,4.95,2.62,stoneSlate)
  shed([-1771,-7669,-1777,-7683],5.25)
  shed([-1778,-7659,-1782,-7668],4)
  for(const line of [
    [[-1970,-7577],[-1986,-7614],[-2002,-7610]],
    [[-1937,-7588],[-1947,-7617]], [[-1903,-7601],[-1916,-7644]],
    [[-1875,-7613],[-1881,-7632]], [[-1852,-7622],[-1864,-7661]],
    [[-1847,-7624],[-1824,-7632],[-1832,-7667]],
    [[-1807,-7640],[-1786,-7648],[-1796,-7677]],
    [[-1762,-7657],[-1770,-7678],[-1736,-7693]]
  ])walls(line,1.09)
  for(const line of [
    [[-1996,-7564],[-2005,-7588]], [[-1930,-7588],[-1939,-7614]],
    [[-1880,-7607],[-1889,-7636],[-1897,-7653]], [[-1854,-7617],[-1869,-7655]],
    [[-1810,-7632],[-1820,-7669],[-1831,-7693]], [[-1774,-7644],[-1788,-7677]]
  ])path(line,2.71,clay)
}

// The Hill, pp.36–41,78–81. Early C20 views across Chapel Road
// (KDHS, pp.37,41). Numbering follows the appraisal at 93/95.
function theHill(){
  // Home Close, NHLE 1291051. Ashlar double pile and older west wing.
  const home=house([-1719,-7694,-1703,-7700],10.4,5.87,2.87,3,pale,stoneSlate)
  portico(home,0)
  bay(home,5.1)
  gable([-1725,-7692,-1719,-7694],13,5.36,2.43,wash,slate)
  shed([-1728,-7715,-1720,-7718],10.8,3.78,2.13)
  shed([-1714,-7732,-1708,-7717],5.7)
  parcel([[-1737,-7681],[-1725,-7711],[-1703,-7702],[-1691,-7675],[-1719,-7663]],lawn)
  path([[-1704,-7676],[-1711,-7697]],2.5)

  // Hill Farm, NHLE 1220331. The circular stair is behind the ridge.
  const hill=run(-1691,-7710,-1676,-7718)
  shell(hill,7.6,5.03,3.14,stone,stoneSlate)
  for(const x of [-6,-2,2.14,6.55]){
    opening(hill,x,3.99,1.68,1.23,3,1)
    if(x!==2.14)opening(hill,x,1.45,1.83,1.41,3,1)
  }
  door(hill,2.14,1.12,2.27)
  arch(hill,2.14,2.37,.79,.36,.25,.21)
  stack(hill,-7.9,7.8,-3.8,3,stone)
  stack(hill,.73,7.86,-3.8,3,brick)
  hill.cyl(-1,2.39,-7.97,1.74,1.74,6.05,stone,14)
  hill.cyl(-1,6.8,-7.97,.05,2,2.83,stoneSlate,14)
  hill.block(-1,-8,3.1,3.1)
  shed([-1701,-7730,-1692,-7738],6)
  cottages([-1687,-7736,-1679,-7743],5.97,1,4.22,2.24,tiles)
  // The long barn turns out toward High Street.
  shed([-1672,-7740,-1647,-7724],5.58,3.42,2.15,tiles)
  shed([-1648,-7720,-1641,-7715],6.72)
  path([[-1672,-7689],[-1682,-7709],[-1691,-7730]],2.43)

  // Hill House, NHLE 1291050. Two late Victorian canted bays.
  const hillHouse=house([-1643,-7732,-1636,-7747],9.3,8.02,2.42,3,stone,stoneSlate)
  for(const k of sides)bay(hillHouse,k*5.31)
  canopy(hillHouse,0)
  cottages([-1636,-7747,-1633,-7753],7,1,5.31,2.11,tiles,wash)
  shed([-1670,-7752,-1666,-7761],4.8)
  parcel([[-1652,-7735],[-1643,-7759],[-1607,-7760],[-1631,-7720]],lawn)
  path([[-1628,-7720],[-1646,-7742]],2.12)
  // No.95 has a shallow parapeted five-bay range in front of the
  // older house. Retain the different roof heights visible on p.36.
  const front=house([-1606,-7759,-1600,-7775],6.2,8.88,1.8,5,pale,slate)
  parapet(front,8.88,pale)
  portico(front,0)
  bay(front,5.5)
  cottages([-1600,-7775,-1598,-7780],7.45,1,5.65,2.17,tiles)
  gable([-1612,-7763,-1609,-7769],7.21,5.56,2.45,pale,tiles)
  shed([-1622,-7794,-1618,-7804],5.64)
  shed([-1638,-7800,-1633,-7809],4.57)
  path([[-1594,-7751],[-1603,-7768]],2.1)

  // Tower Hill, NHLE 1220329, followed by the four cottages with
  // individual long front gardens and no.115's two rear ranges.
  const tower=house([-1584,-7800,-1579,-7812],8.41,5.95,2.74,3,stone,slate)
  pediment(tower,0,2.96,1.93,.38)
  tower.box(0,3.12,.07,tower.w,.16,.19,trim)
  for(const k of sides)for(let i=0;i<13;i++)
    tower.box(k*(tower.w/2-.18),.21+i*.43,.052,i%2?.38:.56,.41,.181,trim)
  shed([-1589,-7809,-1607,-7816],4.5,3.3,1.84,slate)
  shed([-1612,-7810,-1622,-7814],4.09)
  parcel([[-1591,-7798],[-1582,-7817],[-1560,-7807],[-1569,-7789]],gravel)
  path([[-1561,-7797],[-1581,-7805]],3)
  const row=cottages([-1586,-7819,-1575,-7842],6.05,4,4.89,2.32)
  for(const x of [-11.1,-1.58,1.59,11.1])canopy(row,x,2.36)
  const garden=[[-1586,-7819,-1557,-7807],[-1583,-7825,-1553,-7813],
    [-1581,-7830,-1548,-7820],[-1578,-7836,-1543,-7827],[-1575,-7842,-1538,-7834]]
  for(const [a,b,u,v] of garden){
    wall(a,b,u,v,.71)
    path([[a,b+1.8],[u,v+2]],1.14)
  }
  const farm=house([-1580,-7844,-1572,-7858],6.9,5.11,2.54,4,wash,stoneSlate)
  dormer(farm,-5.41,5.11)
  shed([-1585,-7846,-1608,-7858],5.05,4.5,2.18)
  shed([-1579,-7860,-1590,-7866],5.41,4.59,2.22)
  shed([-1599,-7865,-1592,-7878],4.79)
  path([[-1526,-7844],[-1561,-7865],[-1576,-7851]],2.51)
  for(const line of [
    [[-1740,-7664],[-1712,-7676]],[[-1707,-7677],[-1692,-7684],[-1700,-7707]],
    [[-1669,-7693],[-1646,-7707],[-1638,-7714]],
    [[-1627,-7726],[-1605,-7752]],[[-1595,-7757],[-1576,-7781]],
    [[-1573,-7786],[-1598,-7797]], [[-1564,-7798],[-1531,-7842]],
    [[-1525,-7851],[-1549,-7869],[-1590,-7892]]
  ])walls(line,1.21)
}

// The Moors. Thornbury House, NHLE 1290491, faces its own
// turning circle. The garden lodge and L-plan smithy flank the drives.
function thornbury(){
  const f=house([-1674,-8030,-1666,-8046],9.8,9.08,2.67,5,wash,slate)
  parapet(f,9.08,wash)
  for(const y of [3.19,6.05])f.box(0,y,.07,f.w,.19,.21,trim)
  f.box(0,3.01,.58,2.29,.17,1.24,trim)
  for(const k of sides)f.beam(k*.83,2.54,.03,k*.83,2.93,.88,.19,trim)
  cottages([-1661.18,-8043.64,-1657.18,-8051.64],9.65,1,6.1,2.39,slate,wash)
  gable([-1709,-8043,-1704,-8046],7.32,3.16,2.41,wash,slate)
  shed([-1685,-8097,-1667,-8099],6.5)
  shed([-1667,-8099,-1666,-8085],4.76)
  shed([-1710,-8096,-1699,-8098],3.8)
  parcel([[-1703,-8044],[-1705,-8097],[-1659,-8098],[-1649,-8040],[-1660,-8017]],lawn)
  path([[-1653,-8012],[-1650,-8031],[-1653,-8035],[-1663,-8038]],3.75)
  oval(-1665,-8030,11.9,9.6,-.3,gravel,.69)
  path([[-1706,-8038],[-1701,-8051],[-1705,-8078],[-1702,-8089],[-1687,-8094],[-1674,-8093]],3.16)
  oval(-1687,-8050,2.14,2.14,0,gravel)
  const fountain=site(0,0,-1687,-8050)
  fountain.cyl(0,.23,0,1.33,1.22,.47,trim,16)
  fountain.cyl(0,.48,0,1.14,1.14,.032,'#687d74',16)
  fountain.cyl(0,.76,0,.12,.28,.66,stone,10)
  fountain.cyl(0,1.14,0,.56,.16,.29,trim,12)
  // Smithy and adjoining tenements at the end of the long plot 112.
  shed([-1644,-8032,-1624,-8027],6.1,3.75,1.91,slate)
  const forge=shed([-1623,-8033,-1619,-8057],6.2,3.2,2.1,tiles)
  stack(forge,2.4,5.25,-3,2,brick)
  cottages([-1619,-8057,-1613,-8079],5.86,3,4.32,2.11)
  shed([-1613,-8079,-1608,-8105],5.88)
  path([[-1647,-8013],[-1634,-8029]],3.11,clay)
  walls([[-1703,-8041],[-1661,-8018],[-1652,-8038]],1.26)
  walls([[-1646,-8010],[-1629,-8003],[-1623,-8029]],1.2)
}

// Houses and courts in the appraisal pp.20–21,74,80–81. Positions of
// the two tall gables south of the road inferred from the surviving pair.
function theMoors(){
  thornbury()
  cottages([-1598,-7998,-1579,-7992],6.45,2,4.95,2.51,stoneSlate)
  shed([-1599,-8019,-1597,-8032],5.7)
  cottages([-1579,-8006,-1576,-8020],6.33,3,4.7,2.3,tiles)
  shed([-1575,-8022,-1572,-8029],4.41)
  cottages([-1574,-7991,-1568,-8008],4.31,2,4.3,2.08)
  const red=house([-1568,-7971,-1560,-7968],10,5.53,2.47,3,brick,slate)
  canopy(red,0,2.83)
  shed([-1535,-7959,-1530,-7971],5.29)
  walls([[-1598,-7995],[-1587,-7990]],.83)
  walls([[-1577,-7985],[-1571,-7981]],1.02)
  walls([[-1559,-7972],[-1541,-7960]],1.02)
  // King’s Arms, OS plot 152 opposite the allotments. Stone main
  // range, side building and central entrance (Oxford Drinker 55 p.6).
  const kings=house([-1520,-7928.96,-1510,-7920.96],8.1,5.01,2.14,3,pale,tiles)
  inn(kings,"KING'S ARMS")
  shed([-1529,-7937,-1520,-7930],9.2,3.58,2.1,tiles)
  shed([-1511,-7932,-1504,-7926],5.21)
  const corner=house([-1475,-7906,-1470,-7914],13.8,5.64,2.31,3,stone,slate)
  const side=face(corner,-corner.w/2,-6.9,-pi/2)
  for(const x of [-4.3,0,4.3])for(const y of [1.56,4.07])sash(side,x,y,1.1,1.54)
  shed([-1488,-7921,-1485,-7927],4.77)
  walls([[-1509,-7923],[-1495,-7910],[-1484,-7902],[-1476,-7906]],1.06)
  // OS L.B. on the Church Street return.
  corner.box(-2.82,1.28,.172,.48,.86,.29,'#902f20')
  corner.box(-2.82,1.52,.337,.35,.08,.06,oak)
  corner.box(-2.82,1.26,.345,.29,.31,.043,paint)
  parcel([[-1532,-7932],[-1523,-7941],[-1502,-7925],[-1510,-7916]],gravel)

  for(const ends of [[-1662,-7993,-1669,-7998],[-1633,-7986,-1639,-7991]]){
    const tower=gable(ends,8.61,6.02,3.71,stone,stoneSlate)
    opening(tower,0,7.09,1.12,1.39,2,1)
  }
  shed([-1671,-7987,-1677,-7992],5.22)
  shed([-1640,-7971,-1632,-7962],4.84)
  cottages([-1599,-7960,-1607,-7965],6.52,1,4.23,2.22,stoneSlate)
  cottages([-1612,-7944,-1621,-7951],5.61,2,4.51,2.07)
  // Rose Cottage (NHLE 1210522). Low lobby entry under the ridge.
  const rose=run(-1612,-7934,-1623,-7944)
  shell(rose,5.62,2.93,3.23,stone,thatch)
  door(rose,0,1,2.25)
  for(const k of sides){
    opening(rose,k*3.42,1.36,1.55,1.16,3,1,paint)
    dormer(rose,k*3.42,2.93,thatch)
  }
  stack(rose,.38,6.05,-2.81,2,brick)
  shed([-1628.4,-7942.9,-1632.4,-7938.9],3.3,2.75,2.61,thatch)
  path([[-1661,-8013],[-1665,-7996]],2.4)
  path([[-1628,-7989],[-1640,-7975],[-1622,-7958],[-1617,-7950]],2.5,clay)
  path([[-1588,-7969],[-1600,-7957],[-1617,-7933]],2.41)
}

// Rectory Farm, NHLE 1220535, pp.72,75. The C16 west gable sits
// a little forward of the later hall, with diagonal shafts over it.
function rectory(){
  const hall=run(-1306,-7922,-1291,-7936)
  shell(hall,9.45,5.54,2.89,stone,stoneSlate)
  gable([-1313.68,-7921.33,-1309.21,-7925.51],8.5,5.65,3.29,pale,stoneSlate,5)
  for(const x of [-5.18,-1.55,2.7,7.21]){
    opening(hall,x,4.21,2.05,1.54,3,1)
    if(x===-5.18)door(hall,x,1.19,2.37)
    else opening(hall,x,1.61,2.41,1.58,4,1)
  }
  for(const x of [-6.2,5.44])for(const k of sides){
    hall.box(x+k*.53,8.42,-4.7,.67,3.55,.67,stone,pi/4)
    hall.box(x+k*.53,10.14,-4.7,.83,.22,.83,trim,pi/4)
  }
  shed([-1309,-7941,-1300,-7953],6.14,4.54,2.24)
  shed([-1277,-7951,-1263,-7939],6.21,3.67,2.22)
  // NHLE 1290949. Thick limestone cylinder, conical roof and
  // open lantern of the medieval dovecote beside the farmyard.
  const c=site(0,0,-1282,-7955,.58)
  c.cyl(0,2.07,0,4.04,4.08,6.07,stone,28)
  c.cyl(0,6.58,0,.49,4.24,3.07,stoneSlate,28)
  c.cyl(0,8.38,0,.51,.51,.61,oak,10)
  for(let i=0;i<8;i++)c.cyl(.57*Math.cos(i*pi/4),8.4,.57*Math.sin(i*pi/4),.052,.052,.68,trim,6)
  c.cyl(0,8.89,0,.07,.83,.42,slate,12)
  c.block(0,0,6.83,6.83)
  door(face(c,0,4),0,1.2,2.13,paint)
  parcel([[-1328,-7928],[-1297,-7975],[-1260,-7941],[-1291,-7910]],lawn)
  path([[-1296,-7904],[-1283,-7921],[-1287,-7936],[-1284,-7950]],3.41,clay)
  path([[-1285,-7928],[-1298,-7925],[-1306,-7919]],1.6)
  // Separate stable yard to the east of the track.
  shed([-1241,-7916,-1234,-7909],8.3,4.27,2.41)
  shed([-1234,-7908,-1215,-7887],6.17,3.65,2.24)
  shed([-1243,-7874,-1230,-7866],4.93)
  path([[-1256,-7944],[-1237,-7926],[-1244,-7903],[-1228,-7896]],2.84,clay)

  // The Vicarage, no.39. NHLE 1290954. Photograph of the inner
  // angle and half dormer on p.72, curved drive on OS plot 144.
  const v=run(-1316,-7843,-1303,-7834)
  shell(v,6.41,4.51,3.57,stone,stoneSlate)
  gable([-1320,-7832,-1315,-7828],12.44,5.17,3.16,pale)
  for(const x of [-3.78,1.72,5.57])opening(v,x,1.47,1.89,1.59,3,1)
  dormer(v,1.72,4.51)
  door(v,-6.31,1.14,2.41)
  arch(v,-6.31,2.53,.71,.35,.27,.17)
  stack(v,4.51,7.44,-3.35,3,stone)
  parcel([[-1345,-7805],[-1339,-7834],[-1315,-7847],[-1293,-7826],[-1310,-7800]],lawn)
  path([[-1346,-7777],[-1322,-7803],[-1320,-7820],[-1316,-7835],[-1306,-7830],
    [-1306,-7824],[-1317,-7820],[-1322,-7803]],2.86)
  // No.47, NHLE 1220517, p.75. Three little dormers, two end
  // stacks and a third between the right and central sash bays.
  const farm=run(-1296,-7792,-1283,-7780)
  shell(farm,6.35,5.25,3.03,stone,stoneSlate)
  for(const x of [-5.91,-.54,5.91]){
    sash(farm,x,3.94,1.09,1.45)
    sash(farm,x,1.5,1.14,1.47)
    dormer(farm,x,5.11,stoneSlate,true)
  }
  sash(farm,-3.13,1.5,1.01,1.43)
  for(const x of [-8.27,2.63,8.27])stack(farm,x,8.1,-3.21,2,brick)
  for(const k of sides)door(face(farm,k*farm.w/2,-3.18,k*pi/2),0,1.07,2.21)
  shed([-1293,-7797,-1288,-7802],4.67,4.79,2.41)
  shed([-1285,-7791,-1279,-7797],5.05,4.62,2.18)
  shed([-1278.57,-7810.57,-1289.57,-7799.57],4.21)
  shed([-1290,-7809,-1283,-7816],5.6)
  path([[-1330,-7760],[-1310,-7781],[-1295,-7791],[-1280,-7805]],3.28)
  path([[-1299,-7789],[-1283,-7775]],1.32)
  walls([[-1342,-7786],[-1330,-7776],[-1303,-7806],[-1281,-7825]],1.31)
  walls([[-1324,-7764],[-1301,-7747],[-1257,-7792],[-1280,-7813]],1.48)
  shed([-1261,-7810,-1255,-7817],7.4,4.19,2.37)
  shed([-1230,-7790,-1215,-7803],9.8,3.87,3.07)
}

// Mill Street, pp.75–77,81. The smithy on the north is reached
// through a long yard. The second is beside the pond at the Six Bells.
function millStreet(){
  const smith=shed([-1258,-7770,-1243,-7789],6.1,3.19,2.15,tiles)
  stack(smith,6,5.44,-3.11,2,brick)
  shed([-1272,-7765,-1262,-7758],7.46,3.3,1.89)
  cottages([-1256,-7754,-1242,-7743],10.57,3,4.61,2.91,stoneSlate)
  cottages([-1249,-7719,-1233,-7740],5.69,3,4.91,2.52,stoneSlate)
  path([[-1296,-7733],[-1270,-7755],[-1253,-7776]],3.21,clay)
  path([[-1269,-7714],[-1257,-7730],[-1241,-7752]],2.18)
  // 63–69, NHLE 1220461 and 1290992. The end gable, with three
  // tiers of openings, looks across the short front plot to Mill St.
  const row=cottages([-1234,-7721,-1215,-7747],5.35,3,4.96,2.77,slate)
  for(const y of [1.49,4.01,6.04])opening(face(row,-row.w/2,-2.67,-pi/2),0,y,1.13,1.21,2,1)
  row.box(10,3.01,.08,.64,.36,.15,trim)
  path([[-1245,-7696],[-1228,-7720],[-1210,-7744],[-1170,-7776]],2.9)
  walls([[-1254,-7709],[-1224,-7748],[-1202,-7765]],1.08)
  walls([[-1238,-7701],[-1221,-7724],[-1210,-7735],[-1199,-7732]],1.15)

  // Hampden Manor (79), NHLE 1290991. Late C19 rear wing, no
  // later garage. Paired dormers give way to one on the lower roof.
  const left=run(-1179,-7684,-1170,-7693),right=run(-1170,-7693,-1162,-7701)
  for(const [f,h] of [[left,5.73],[right,4.91]]){
    shell(f,7.39,h,3.31,stone,stoneSlate)
    for(const k of sides){
      sash(f,k*2.62,h-1.19,1.24,1.47,2)
      sash(f,k*2.62,1.58,1.36,1.47,2)
      f.box(k*2.62,2.42,.08,1.95,.17,.21,oak)
      if(f===left)dormer(f,k*2.62,h)
    }
  }
  stack(left,-5.7,8.54,-3.68,2,brick)
  stack(right,5.21,7.91,-3.68,2,trim)
  dormer(right,0,4.91)
  door(right,0,1.2,2.35)
  const dial=face(right,right.w/2,-3.7,pi/2)
  dial.box(0,5.67,.07,1.04,1.05,.16,pale)
  dial.beam(0,5.89,.16,0,5.64,.61,.065,oak)
  shed([-1165,-7707,-1157,-7701],6.38,4.54,2.23)
  shed([-1145,-7714,-1132,-7721],4.69)
  shed([-1148,-7728,-1137,-7734],6.38)
  shed([-1084,-7725,-1071,-7713],5.26)
  parcel([[-1200,-7694],[-1180,-7710],[-1145,-7713],[-1148,-7650],[-1184,-7669]],lawn)
  path([[-1193,-7666],[-1184,-7682],[-1166,-7692],[-1144,-7722]],2.72)
  walls([[-1234,-7698],[-1209,-7681],[-1196,-7674]],1.14)
  walls([[-1189,-7670],[-1152,-7650],[-1135,-7678]],1.11)

  // 64 Bellhangers, NHLE 1290952. C19 timber gabled porch and
  // projecting stack. Roofing before the modern concrete tiles inferred.
  const bells=run(-1240,-7648,-1253,-7648)
  shell(bells,6.05,4.62,3.07,stone,stoneSlate)
  door(bells,0,1,2.27,oak)
  canopy(bells,0,2.19)
  for(const x of [-3.28,3.42])for(const y of [1.29,3.64])opening(bells,x,y,1.26,1.16,2,1,paint)
  stack(bells,-5.92,7.5,-3,2,stone)
  shed([-1254,-7645,-1264,-7645],6.41,3.4,2.43,tiles)
  // No.70. Kelly’s 1907 via PubWiki, Six Bells, records carrier
  // F. Bowerman. Leave the L-shaped cart court accessible.
  const pub=house([-1219,-7673,-1232,-7680],6.51,4.96,2.18,3,stone,slate)
  inn(pub,'SIX BELLS')
  shed([-1225,-7669,-1229,-7662],5.06,3.85,1.86)
  cottages([-1240,-7662,-1240,-7686],8.37,3,4.41,2.38,tiles)
  shed([-1238,-7653,-1246,-7653],4.8)
  shed([-1219,-7651,-1231,-7654],4.14)
  shed([-1242,-7633,-1246,-7633],9)
  path([[-1237,-7690],[-1238,-7670],[-1234,-7656],[-1246,-7649]],2.63)
  parcel([[-1247,-7684],[-1217,-7669],[-1220,-7660],[-1246,-7667]],gravel)
  // 72–82, and the four thatched homes lost in 1913. Their
  // individual sizes and spacing in the yards remain uncertain.
  cottages([-1181,-7652,-1211,-7669],5.22,6,4.63,2.4,slate)
  for(const [a,b] of [[-1209,-7655],[-1192,-7646]]){
    const f=cottages([a+12,b+6,a,b],5.52,2,3.83,3.14,thatch)
    for(const k of sides)dormer(f,k*3.13,3.41,thatch)
  }
  path([[-1211,-7673],[-1215,-7660],[-1184,-7645]],1.73,clay)
  cottages([-1166,-7636,-1173,-7639],8.25)
  shed([-1150,-7630,-1158,-7633],6.12)
  cottages([-1169,-7612,-1164,-7629],5.63,2,4.5,2.34,tiles)
  shed([-1150,-7611,-1156,-7614],5.07)
  // No.108, NHLE 1220539. Two depths and a projecting cross wing.
  const farm=run(-1093,-7590,-1111,-7603)
  shell(farm,6.54,4.98,2.83,stone,stoneSlate)
  for(const x of [-8.6,-3,2.19,6]){
    opening(farm,x,3.93,1.59,1.24,x>0?4:2,1)
    opening(farm,x,1.54,1.98,1.44,x>0?4:3,1)
  }
  for(const x of [-8.61,-3,4.81])dormer(farm,x,4.99,stoneSlate,true)
  door(farm,-5.7,1.1,2.3)
  farm.box(-5.7,2.59,.42,1.89,.17,.98,trim)
  stack(farm,-1,7.69,-3.19,3,brick)
  gable([-1108,-7605,-1114,-7610],4.85,4.6,2.67)
  walls([[-1179,-7649],[-1186,-7603]],1.02)
  walls([[-1137,-7630],[-1150,-7574]],1.07)
}

// Mill End. Earth plan and 20°/25° view centred on the mill
// (-856,-7631). The row at 127–135 predates its shop fronts (p.81).
// Exact date of the conversions unresolved, so retain domestic openings.
function millEnd(){
  cottages([-1067,-7583,-1046,-7566],7.15,3,4.63,2.58,stoneSlate)
  shed([-1068,-7564,-1080,-7574],5.41)
  shed([-1080,-7574,-1087,-7580],5.61)
  shed([-1068,-7536,-1079,-7541],3.1)
  cottages([-1017,-7550,-992,-7540],6.49,5,4.53,2.42,stoneSlate)
  shed([-980,-7622,-976,-7617],4.21)
  // Small holding on the east of the bend before the mill.
  cottages([-914,-7535,-913,-7549],9.4,2,4.6,2.42,tiles)
  shed([-913,-7550,-912,-7559],5.25)
  shed([-908,-7561,-907,-7566],6.4)
  path([[-930,-7539],[-915,-7543]],2.41,clay)

  // Mill House. NHLE 1290988 and pp.76–77. Before the interwar
  // restoration, with the earlier raised ranges flanking the entrance.
  const f=run(-900,-7629,-892,-7625.8)
  shell(f,7.3,5.01,3.19,stone,stoneSlate)
  for(const k of sides){
    opening(f,k*2.81,1.46,1.71,1.35,3,1)
    opening(f,k*2.81,3.93,1.53,1.27,3,1)
    dormer(f,k*2.81,5.02)
  }
  door(f,0,1.19,2.42,oak)
  f.box(0,2.73,.46,2.05,.17,1.06,trim)
  for(const k of sides)f.beam(k*.78,2.36,.04,k*.78,2.73,.84,.13,oak)
  stack(f,-3.82,7.9,-3.6,3,pale)
  gable([-907,-7626,-901,-7624],11.51,5.56,2.61)
  const wing=gable([-891,-7628,-885,-7626],10.51,5.71,2.95)
  stack(wing,0,8.12,-10.15,3,stone)
  shed([-912,-7640,-894,-7634],4.34,3.75,2.61)
  shed([-915,-7638,-918,-7653],5.29)
  // Stable J.S. 1818, barn and cowhouse J.S. 1836 west of the house.
  const barn=shed([-926,-7623,-926,-7638],7.65,4.55,3.18)
  for(let i=0;i<6;i++)barn.box(-3.97+1.48*i,4.05,.051,.22,.24,.126,oak)
  shed([-926,-7638,-926,-7653],7.66,3.78,2.43)
  shed([-926,-7619,-926,-7623],8.45,3.88,2.14)
  cottages([-932,-7603,-921,-7614],5.54,2,4.25,2.44,stoneSlate)
  shed([-941,-7678,-934,-7675],5.87)
  parcel([[-934,-7653],[-912,-7655],[-903,-7631],[-906,-7607],[-930,-7613]],clay)
  walls([[-926,-7620],[-915,-7619],[-922,-7608],[-910,-7602]],1.17)
  walls([[-909,-7607],[-903,-7620],[-894,-7626]],1.02)
  path([[-902,-7608],[-914,-7614],[-918,-7635]],3.04)
  path([[-891,-7620],[-896,-7627]],1.76)
}

// Pond and orchard symbols on OS plots 183, 196 and 198. Colour
// only on the little ponds, with no measured bottom or water datum.
function ponds(){
  const water={colour:'#687754',height:0,priority:22}
  parcel([[-1301,-7677],[-1287,-7680],[-1270,-7677],[-1264,-7669],
    [-1268,-7660],[-1280,-7656],[-1298,-7659],[-1305,-7669]],lawn)
  parcel([[-1299,-7675],[-1292,-7678],[-1274,-7678],[-1266,-7675],
    [-1266,-7669],[-1271,-7661],[-1295,-7661],[-1303,-7667]],water)
  oval(-1246,-7891,5.5,4.17,.65,water)
  oval(-1116,-7735,5.06,4.38,-.4,water)
  oval(-1131,-7770,3.49,2.78,.37,water)
}

// The OS orchard symbols show the direction of the rows, rather
// than the count or variety. Allow gaps and vary the smaller crowns.
function orchard(fruit,a,b,bearing,columns,rows,spacing=10.8){
  const c=Math.cos(bearing),s=Math.sin(bearing)
  for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
    const k=Math.abs(a+13*i+47*j)
    if(k%13===0)continue
    const x=a+(i*c-j*s)*spacing+.41*(k%5-2)
    const z=b+(i*s+j*c)*spacing+.38*(k%7-3)
    fruit.push([x,z,5.35+.44*(k%8)])
  }
}

function gardens(g){
  const fruit=[]
  // Orchard closes behind High Street. The path across plots
  // 156–157 stays between the two runs of fruit trees.
  orchard(fruit,-2009,-7693,-.49,5,6)
  orchard(fruit,-1982,-7640,-.49,4,3)
  orchard(fruit,-1945,-7678,-.39,2,6)
  orchard(fruit,-1929,-7720,-.39,3,4)
  orchard(fruit,-1941,-7632,-.34,2,2)
  orchard(fruit,-1813,-7763,-.41,5,4,10.36)
  orchard(fruit,-1771,-7750,.69,4,3)
  orchard(fruit,-1712,-7812,.62,6,3)
  orchard(fruit,-1689,-7838,.54,6,3)
  orchard(fruit,-1665,-7890,.53,6,2)
  orchard(fruit,-1642,-7914,.59,5,3)
  orchard(fruit,-1608,-7883,.55,2,1)
  // The Moors and the paddocks between Rectory Farm and the Vicarage.
  orchard(fruit,-1565,-8052,.23,4,3)
  orchard(fruit,-1591,-8043,.3,2,2)
  orchard(fruit,-1370,-7967,.64,5,6,12.1)
  orchard(fruit,-1384,-7900,.69,6,4)
  orchard(fruit,-1399,-7874,.76,4,4)
  orchard(fruit,-1353,-7828,-.7,3,3)
  orchard(fruit,-1310,-7872,-.69,6,3)
  orchard(fruit,-1287,-7852,-.71,5,3)
  orchard(fruit,-1250,-7832,-.69,3,3)
  // The northward continuation of 196 is in the Church Street survey.
  orchard(fruit,-1130,-7684,.49,7,4)
  orchard(fruit,-1072,-7651,.48,3,4)
  orchard(fruit,-1199,-7693,.52,2,2)
  orchard(fruit,-1289,-7639,-.24,3,4)
  orchard(fruit,-935,-7685,.31,4,3)
  fruitTrees(g,fruit)
  for(const [a,b,h] of [
    [-1974,-7594,11],[-1950,-7607,8.3],[-1918,-7670,14],[-1885,-7706,9],
    [-1854,-7680,12],[-1840,-7691,9.4],[-1797,-7728,8.6],[-1766,-7703,12],
    [-1747,-7683,11.5],[-1725,-7674,9.5],[-1690,-7695,10.4],[-1661,-7706,13.5],
    [-1638,-7725,8.5],[-1644,-7767,11],[-1626,-7772,10.4],[-1592,-7789,9.5],
    [-1568,-7818,8.5],[-1557,-7849,10.7],[-1524,-7889,11],[-1537,-7904,9.4],
    [-1751,-8069,15.4],[-1707,-8084,11.5],[-1695,-8042,14],[-1662,-8074,13.6],
    [-1642,-8059,10.3],[-1660,-7996,11.6],[-1547,-7983,10],[-1496,-7936,8.7],
    [-1406,-7862,13.6],[-1350,-7796,12.3],[-1341,-7806,11],[-1328,-7851,10],
    [-1292,-7829,13],[-1311,-7812,8.8],[-1299,-7867,10],[-1263,-7885,10.6],
    [-1324,-7927,14.5],[-1311,-7912,12.6],[-1286,-7906,11.2],[-1260,-7962,13.3],
    [-1269,-7763,7.5],[-1221,-7786,11.3],[-1205,-7712,9.6],[-1215,-7689,9.5],
    [-1169,-7668,12],[-1124,-7656,9.7],[-1092,-7621,10],[-1023,-7561,8.8],
    [-1270,-7682,11.7],[-1262,-7667,13.5],[-1293,-7654,9],[-1295,-7683,10.7],
    [-1218,-7610,7.8],[-1144,-7613,10.5],[-1080,-7550,12],[-998,-7565,12.8],
    [-966,-7552,11.8],[-933,-7589,13.3],[-919,-7658,10],[-948,-7632,14.7]
  ])tree(g,a,b,h)
}

export function kidlingtonHigh(g){
  lowerHigh()
  theHill()
  theMoors()
  rectory()
  millStreet()
  millEnd()
  ponds()
  gardens(g)
}
