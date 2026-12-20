import {lancet} from '../../colleges/collegeGothic.js'
import {run,face,door,opening,stack,trim,pi,sides,pitch,slate,iron,oak} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {house,shell,outbuilding,stone,buff,reed,tile,lime,red,brick,sash,sign,green} from './oldHeadingtonFabric.js'

const clay='#965740',white='#e6ddc6'
function dormer(f,x,h,w=1.82,roof=clay,wall=stone){
  const g=face(f,x,.12)
  g.box(0,h,-.8,w,1.61,1.6,wall)
  pitch(face(g,0,-.8,pi/2),0,h+.79,0,1.89,w,.84,roof,wall)
  opening(g,0,h+.13,w-.61,.94,2)
  for(const k of sides)g.beam(k*w*.54,h+.78,.139,0,h+1.71,.139,.136,white)
}

function stoneGable(f,x,y,w,r,d){
  const g=face(f,x,.052)
  pitch(face(g,0,-d/2,pi/2),0,y,0,d,w,r,clay,stone)
  for(const k of sides){
    g.beam(k*w*.54,y,.186,0,y+r+.17,.186,.227,trim)
    g.box(k*w*.535,y-.11,.156,.39,.24,.4,trim)
  }
  opening(g,0,y+.72,w*.392,1.08,3)
}

// Manor House, NHLE 1369289 after John Malcolm's 1885 extension.
// Earth plan, W and SSW views, EA DSM ridge c.9.3 m. The three older
// bays face the garden. The timber wing and canted bay are simplified.
function manor(){
  const g=run(6224.4,1550.7,6233.9,1558.2)
  const rear=shell(g,7.06,5.94,3.38,stone,clay)
  for(const x of [-3.94,0,3.94]){
    opening(g,x,4.51,1.73,1.59,3)
    if(x)opening(g,x,1.67,1.81,1.75,3)
  }
  door(g,0,1.22,2.42,oak)
  g.box(0,.37,0,g.w,.187,.32,buff)
  stoneGable(g,0,5.94,3.82,2.33,3.35)
  for(const k of sides){
    const x=k*5.57
    stack(g,x,9.31,-3.41,3,buff)
    const end=face(g,x*1.086,-3.53,k*pi/2)
    for(const j of sides)end.beam(j*3.7,5.92,.17,0,9.46,.17,.25,trim)
  }
  const victorian=run(6232.8,1559.5,6239.9,1565.2)
  const side=face(victorian,4.55,-4.35,pi/2)
  shell(victorian,8.92,6.09,3.31,stone,clay)
  for(const x of [-2.27,2.27]){
    stoneGable(victorian,x,6.09,4.54,2.87,4.1)
    opening(victorian,x,4.64,1.87,1.62,3)
    if(x>0)opening(victorian,x,1.76,1.87,1.71,3)
  }
  const bay=face(victorian,-2.27,1.17)
  bay.box(0,1.03,-.59,3.47,4.32,1.19,stone)
  bay.block(0,-.59,3.47,1.19)
  opening(bay,0,1.74,2.89,1.77,5)
  bay.box(0,3.25,-.58,3.84,.19,1.52,trim)
  for(const [x,z,angle] of [[0,1.21,0],[-1.66,.62,-.756],[1.66,.62,.756]]){
    const sideBay=face(side,x,z,angle)
    const w=x===0?2.26:1.71
    sideBay.box(0,2.63,-.46,w,7.23,.93,stone)
    for(const y of [1.72,4.62])opening(sideBay,0,y,w-.31,1.77,x===0?3:2)
    sideBay.box(0,6.28,-.47,w+.22,.19,1.21,trim)
  }
  side.obstacle(0,.55,4.19,1.18)
  // Rear range parallel to the road. Exposed framing on the cross wing.
  const back=run(6237.3,1534.3,6229.1,1545.1)
  shell(back,7.42,5.42,3.34,stone,clay)
  for(const x of [-4.23,0,4.23]){
    opening(back,x,1.68,1.87,1.49,3)
    opening(back,x,4.36,1.61,1.46,3)
    dormer(back,x,5.84,2.11)
  }
  const wing=run(6238.9,1532.4,6250.8,1542.9)
  shell(wing,3.98,4.53,2.11,white,clay)
  for(const x of [-5.81,-1.9,1.9,5.81])wing.box(x,2.34,.08,.16,4.52,.17,oak)
  wing.box(0,2.74,.08,15.93,.21,.166,oak)
  for(const x of [-3.83,0,3.83])opening(wing,x,3.66,1.52,1.01,2)
  opening(rear,3.94,4.31,1.55,1.49,3)

  // Manor Cottage (NHLE 1047461). HAG Images, Manor Cottage, notes
  // later enlargement. Keep the pair of old gables.
  const cottage=run(6256.8,1510.1,6245.4,1523.6)
  shell(cottage,6.11,3.51,3.22,stone,clay)
  door(cottage,-1.25,.99,2.1,green)
  for(const x of [-5.4,4.22]){
    stoneGable(cottage,x,3.51,4.23,2.22,2.9)
    opening(cottage,x,1.44,1.67,1.16,3)
    stack(cottage,x-1,6.37,-3.05,2,brick)
  }
  outbuilding(6269.6,1520.7,6279,1528,4.87,3.23)
  outbuilding(6267,1512,6261,1519,6.81,2.52)
}

// Kelly's Oxfordshire, Horsepath p.118, Leicester 307684, names both
// inns. No landlord names projected to 1910. Horspath Village Archive,
// K. Brooks, Queen's Head 1930 looking downhill, before the thatch fire.
// HAG Images, Church Road postcard c.1900 and Chequers 1970s captions.
// Chequers centre gable and roof from Earth SSW, omitting later wings.
function inns(){
  const q=run(6188.4,1587.6,6175.1,1611.6)
  shell(q,5.03,3.82,2.83,lime,reed)
  for(const k of sides){
    q.box(0,3.77,-2.515+k*2.57,q.w+.44,.46,.74,reed)
    q.box(0,6.52,-2.515+k*.23,q.w+.33,.32,.86,'#a88b57',0,0,k*.67)
    stack(q,k*8.65,6.36,-2.51,2,brick)
    door(q,k*5.63,.92,1.99,oak)
  }
  for(const x of [-11.14,-8.04,-2.89,.28,3.14,8.22,11.03]){
    opening(q,x,1.51,1.09,1.09,2,2,white)
    if(Math.abs(x)<11)opening(q,x,3.02,.83,.77,2,1,white)
  }
  for(const y of [2.87,3.31])q.box(.99,y,.73,.061,.08,1.49,iron)
  const board=face(q,.99,1.07,pi/2)
  board.box(0,2.69,0,.92,1.12,.123,green)
  for(const k of sides){
    const panel=face(board,0,k*.066,k>0?0:pi)
    panel.sign("QUEEN'S",0,2.84,.01,.86,.296,green,trim)
    panel.sign('HEAD',0,2.53,.01,.86,.281,green,trim)
  }
  outbuilding(6191.4,1593.3,6195.4,1595.3,3.94,2.67)
  // Low forge and the framing set opposite the hanging sign.
  const forge=run(6181.9,1584.6,6186.9,1570.8)
  shell(forge,5.72,3.85,2.77,lime,reed)
  for(const y of [.49,2.4,3.71])forge.box(0,y,.061,forge.w,.14,.13,oak)
  for(let j=-4;j<=4;j++)forge.box(j*1.68,2,.073,.124,3.81,.148,oak)
  for(const x of [-4.19,2.54])opening(forge,x,1.48,1.12,1.27,3,2,lime)
  door(forge,-.84,1.19,2.1,oak)
  stack(forge,-5.2,6.54,-2.9,3,brick)
  outbuilding(6171.6,1583.8,6178.9,1587.9,4.08,3.12)

  const c=run(6168,1743.3,6185.7,1753.3)
  shell(c,6.47,5.44,2.94,brick,slate)
  for(const x of [-7.12,-3.71,0,3.71,7.12]){
    sash(c,x,4.14,1.33,1.46)
    if(x)sash(c,x,1.48,1.42,1.53)
  }
  door(c,0,1.17,2.25,green)
  const g=face(c,0,.148)
  pitch(face(g,0,-1.68,pi/2),0,5.41,0,3.58,4.78,2.79,slate,brick)
  for(const k of sides){
    g.beam(k*2.48,5.38,.191,0,8.34,.191,.148,lime)
    stack(c,k*6,8.03,-3.23,3,red)
  }
  g.sign('1624',0,6.21,.072,.84,.45,buff,iron)
  sign(c,'THE CHEQUERS',4.38,2.89)
  outbuilding(6164.9,1741.7,6168.9,1743.95,3.7,2.85)
  outbuilding(6174.5,1735.5,6182.5,1738.5,3.11,2.5)
  outbuilding(6187.6,1738.7,6191.6,1730.7,4.16,2.58)
}

// OS plots 28, 82 and 293. Kelly's p.118, 1858 National School and
// original 1871 chapel. Horspath Archaeology and History Group, TL6,
// chapel opening February 1910. Former chapel becomes Reading Room.
// Elevations and inscription treatments inferred.
function institutions(){
  const school=run(6247,1464.1,6264.9,1475)
  shell(school,6.1,4.19,3.05,red,slate)
  for(let i=-2;i<=2;i++)opening(school,i*3.87,2.34,2.02,2.67,3,2,lime)
  const end=face(school,school.w/2,-3.05,pi/2)
  lancet(end,0,1.21,2.21,3.87,3,1.041)
  end.box(0,5.71,.03,.94,.37,.11,trim)
  end.sign('1858',0,5.72,.097,.78,.28,trim,iron)
  school.box(0,7.48,-3.05,1.14,.39,1.05,lime)
  for(const k of sides)school.box(k*.421,8.04,-3.05,.131,.88,.93,lime)
  school.cyl(0,8,-3.05,.142,.294,.418,'#786647',12)
  school.cyl(0,8.87,-3.05,.024,.98,.97,slate,4,0,0,pi/4)
  house(6232,1455.7,6247,1464.1,8.45,5.49,3.14,brick)
  outbuilding(6223,1463,6229,1455,3.86,2.62)
  const chapel=run(6118.3,1799.3,6129.7,1791.3)
  shell(chapel,6.31,4.19,2.95,brick,slate)
  const front=face(chapel,chapel.w/2,-3.155,pi/2)
  for(const k of sides)lancet(front,k*1.95,1.2,.71,2.81,1,.81)
  door(front,0,1.41,2.52,green)
  front.cyl(0,4.9,.061,.69,.69,.14,trim,18,0,pi/2)
  front.cyl(0,4.9,.14,.52,.52,.065,'#464849',18,0,pi/2)
  front.sign('WESLEYAN',0,3.36,.058,2.27,.41,trim,iron)
  front.sign('1910',0,3.81,.058,1.03,.32,trim,iron)
  for(const x of [-4.61,-1.52,1.52,4.61])lancet(chapel,x,1.18,1.15,2.61,2,.6)
  const room=run(6119.5,1833.9,6123.4,1828.7)
  shell(room,10.38,3.18,1.99,stone,tile)
  door(room,0,1.09,2.18,oak)
  sign(room,'READING ROOM',3.34,2.83)
  for(const k of sides)opening(room,k*2.1,1.54,1.12,1.46,2)
}

export function churchRoad(){
  manor()
  inns()
  institutions()
  // The 1866 Vicarage and Old Malthouse. NHLE 1369290 and HAG
  // Images, The Malthouse. Three households in 1901, adjoining doors.
  const v=house(6143.5,1580.5,6162.1,1586.2,8.13,5.79,3.63,stone)
  for(const x of [-5,3.8])stoneGable(v,x,5.78,5.37,3.16,4.04)
  house(6146.5,1573.2,6148.6,1568.8,4.54,4.53,2.78,stone)
  const m=run(6119.7,1645.6,6120,1629.6)
  shell(m,5.87,3.51,3.15,stone,clay)
  for(const x of [-.67,.67])door(m,x,.96,2.04,green)
  for(const x of [-5.12,4.83]){
    opening(m,x,1.36,1.45,1.17,2)
    dormer(m,x,3.74)
    stack(m,x*.97,6.42,-2.9,2,brick)
  }
  house(6108.4,1634.8,6114.1,1634.8,5.93,3.82,2.83,stone)
  house(6173,1616.1,6169.4,1624,4.43,3.47,2.67,stone,1,'thatch')
  house(6188,1620.7,6177.1,1616.5,4.28,3.64,2.66,stone,2,'thatch')
  house(6182.5,1633.9,6168.9,1628.7,5.27,4.73,2.65,stone,2)
  house(6190.6,1549.9,6198,1552.4,6.4,4.64,2.71,brick)
  outbuilding(6169,1547,6188,1550,4.96,3.1)
}

// Farmyards and cottages. OS individual divisions and bends control
// the lengths. Where no surviving elevation was identified, the
// number of doors, the exact thatch distribution and uses are inferred.
export function farms(){
  // Rectory Farmhouse at Vicarage Farm, NHLE 1047459.
  const r=run(6337.7,1470.8,6345.1,1458.7)
  shell(r,6.31,5.19,2.72,stone,clay)
  door(r,0,.98,2.1,green)
  for(const x of [-4.51,0,4.51]){
    if(x)opening(r,x,1.51,1.44,1.31,x<0?3:2)
    opening(r,x,4.09,1.44,1.23,x?3:2)
  }
  for(const k of sides){
    dormer(r,k*3.98,5.54,2.21)
    for(const z of [-3.64,-2.91])masonry(r,k*6.63,7.93,z,.52,2.73,.52,brick,pi/4,'brick')
  }
  house(6346.7,1474,6353,1477,11,4.8,2.75,stone)
  house(6334.4,1443.9,6344.2,1436.1,6.49,4.51,2.72,stone)
  house(6344.2,1436.1,6350.2,1430.9,6.49,4.2,2.73,stone)
  outbuilding(6350.2,1430.9,6366.1,1445.4,7.14,4.21)
  outbuilding(6315.5,1483.4,6299,1488.3,4.61,3.34)
  outbuilding(6378.8,1503.7,6374,1490.9,4.62,3.31)
  house(6371.3,1511.7,6362,1517.7,5.18,4.28,2.76,stone)
  outbuilding(6355,1504.4,6361.7,1513.6,4.17,2.94)
  outbuilding(6358.2,1500.5,6363.3,1506.4,4.89,2.99)
  house(6391.4,1547,6405,1534.3,6.09,4.38,2.42,brick,2)

  // Manor Farm and long cowhouse, NHLE 1369291. Stable doors
  // offset from the ridge, hayloft above. Infer yard finishes.
  const cow=run(6029.2,1447.9,6060.2,1452.5)
  shell(cow,6.19,3.41,3.11,stone,clay)
  door(cow,1.3,1.53,2.29,oak)
  for(const x of [-6.2,6.4])opening(cow,x,1.55,1.08,1.16,2)
  for(const x of [-9.18,9.71])dormer(cow,x,3.55,2.09)
  cow.box(9.71,3.62,.31,1.34,1.42,.093,oak)
  outbuilding(6056.1,1471.1,6061.8,1453.9,5.52,3.1)
  house(6061,1483.2,6073.5,1486.4,8.48,5.24,3.13,stone)
  outbuilding(6081.4,1482.3,6085.9,1460.9,5.52,3.31)
  outbuilding(6080.5,1459.3,6067,1455.2,6.13,3.21)
  outbuilding(6064.4,1435.3,6066.7,1420.6,5.78,2.64)
  house(6100,1469,6110.3,1464.7,6.91,4.68,3.03,stone)
  outbuilding(6105,1459,6100,1438,4.82,3.27)
  outbuilding(6106,1480.7,6118.1,1475.8,4.54,2.57)

  // Western yards and College Farm. No 18 Manor Farm Road,
  // NHLE 1047463, has the door on its return.
  const no18=run(6075.6,1528.7,6073.5,1537.2)
  shell(no18,5.63,3.51,2.87,stone,clay)
  opening(no18,-2.13,1.31,1.46,1.14,3)
  opening(no18,2.13,1.36,1.19,1.03,3)
  dormer(no18,-2.13,3.69)
  door(face(no18,no18.w/2,-2.85,pi/2),0,.93,2.04,green)
  stack(no18,-3.59,6.26,-2.84,2,red)
  house(6056.6,1541.9,6055,1526.6,6.98,4.39,2.97,stone,2)
  outbuilding(6087.6,1536.4,6089.7,1525.4,5.61,2.79)
  outbuilding(6090,1535.2,6101.7,1537.4,4.23,2.76)
  house(6090.4,1517.4,6094.1,1505.2,4.54,4.34,2.44,stone)
  house(6065.9,1636.8,6064.5,1623.3,6.71,4.31,2.69,stone,2)
  house(6044.1,1646.7,6066.3,1643.3,4.51,3.76,2.13,stone,3,'thatch')
  house(6055.9,1673.7,6031,1679.9,5.38,4.67,2.17,stone,4)
  house(6079.8,1688.9,6071.6,1670.9,6.02,4.67,2.56,stone,2,'thatch')
  house(6088,1704,6081.4,1687.9,6.8,5.14,3.03,stone)
  for(const row of [
    [6026,1458,6022,1441,6.01,4.03],[6029,1456,6029,1478,6.87,3.68],
    [5992,1464,6012,1466,4.52,2.91],[5999,1486,6029,1494,4.3,3.32],
    [5994,1492,5983,1514,5.74,3.54],[5985.2,1521.4,6011.75,1532.3,6.26,3.24],
    [6020,1535.2,6028.6,1508,8.6,4.09],[6059,1575.5,6058,1566.5,6,2.88],
    [6054,1711.2,6028.7,1693,6.31,3.55],[6061.4,1714.7,6077.1,1709.1,8.73,3.69],
    [5969,1539.6,5994.2,1553,4.6,3.02],[6053,1732.9,6069.1,1724.9,4.07,3.19]
  ])outbuilding(...row)
  house(6125.4,1654.1,6113.4,1656,3.97,3.19,2.21,stone,2)
  outbuilding(6142,1672,6121.6,1675,6.58,3.41)
}

export function greenHouses(){
  house(6150.9,1721.9,6163.7,1725.4,8.3,5.41,2.76,lime)
  house(6153.5,1707.5,6166.9,1710.3,5.73,4.53,2.14,brick,2)
  house(6197.1,1765,6186.3,1760.1,13.09,4.75,2.99,brick,2)
  house(6207.7,1771.3,6197.9,1767.1,13.06,4.64,2.9,stone,2)
  house(6225,1770.1,6216.1,1767.6,8.57,4.59,2.91,brick)
  house(6236,1769.1,6260.7,1790.5,6.99,4.69,2.94,stone,4,'thatch')
  house(6168.4,1801.2,6158.3,1801.6,7.56,4.76,2.92,brick)
  // No 7, Bankside Cottage, NHLE 1181941.
  house(6182,1805.8,6171,1804.1,4.58,3.8,3.02,stone)
  house(6142.2,1809,6138.8,1822.4,5.17,4.88,2.63,brick)
  house(6131.9,1839.6,6132,1850.8,7.66,4.64,2.98,stone)
  house(6180.7,1839.9,6181,1852.2,5.96,4.71,2.48,brick)
  house(6105.1,1854,6090,1874.1,4.53,4.44,2.87,stone,3)
  outbuilding(6206,1713.6,6214,1718.7,5.62,3.01)
  outbuilding(6220.9,1733.7,6226.4,1737.4,6.57,3.12)
  outbuilding(6122.9,1808.8,6128.2,1803.1,3.66,2.56)
}
