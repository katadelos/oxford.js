import {lancet} from '../../colleges/collegeGothic.js'
import {broadleaf} from '../../landscape/trees.js'
import {parcel,path,lawn,pasture,gravel} from '../../landscape/cover.js'
import {run,face,pitch,door,opening,stack,trim,slate,iron,oak,pediment,pi,sides} from '../../architecture/range.js'
import {house,outbuilding,sash,shell,gable,boundary,belt,brick,red,lime,green,buff,stone,sign} from '../east/oldHeadingtonFabric.js'
import {hedge} from '../north/duckWest.js'
import {masonry} from '../../architecture/materials.js'

const tiles='#834e41'

// Berkshire 25-inch SU 49 97. West of the turnpike the malt house
// runs right up to the pavement, the oast and service wings behind.
// The ventilator, cart entries and exact malthouse section are inferred.
function maltings(){
  house(-1417.3,9246.2,-1426.3,9234.6,7.76,6.49,3.35,brick,2)
  house(-1426.3,9234.6,-1434.2,9223.1,9.31,5.63,2.79,lime,2)
  const f=run(-1470,9229.5,-1435.7,9221.4)
  shell(f,9.2,5.91,3.04,red,tiles)
  for(let i=-5;i<=5;i++){
    if(i===0)door(f,0,2.71,2.87,oak)
    else f.box(i*3,1.92,.068,1.32,.75,.145,iron)
    opening(f,i*3,4.42,1.03,.94,2)
  }
  const end=face(f,f.w/2,-4.6,pi/2)
  for(const y of [1.74,4.32])for(const k of sides)opening(end,k*1.94,y,1.29,1.08,2)
  end.box(0,7,.08,1.46,2.21,.17,oak)
  for(let i=0;i<2;i++){
    f.cyl(-11+i*8,9,-4.6,.81,.81,1.98,iron,8)
    f.cyl(-11+i*8,10.52,-4.6,.19,1.08,1.27,slate,8)
  }

  // No 64, four-light windows, plain pediment and four narrow
  // pilasters (NHLE 1048925). Approximate early brick colour.
  const g=run(-1440.4,9209.2,-1447.7,9196.4)
  shell(g,7.21,5.79,2.8,brick,tiles)
  g.box(0,5.98,-.04,g.w,.45,.37,brick)
  for(const y of [2.97,5.7,6.21])g.box(0,y,.086,g.w+.18,.15,.33,red)
  for(const x of [-4.9,0,4.9])opening(g,x,4.35,2.14,1.42,4)
  for(const x of [-2.95,4.88])opening(g,x,1.53,1.98,1.42,4)
  door(g,0,1.14,2.34,green)
  door(g,-5.84,.94,2.1,oak)
  for(const k of sides)for(const x of [.76,.99])g.box(k*x,1.3,.171,.124,2.59,.24,trim)
  pediment(g,0,2.64,2.34,.53)
  stack(g,5.31,7.87,-3.82,3,red)

  for(const row of [
    [-1439,9236,-1465,9244,4.2],[-1439,9249,-1440,9244,10],
    [-1415,9251,-1421,9254,4],[-1420,9260,-1428,9262,4.7],[-1463,9238,-1452,9235,3.51],
    [-1457,9213.8,-1446,9210,4.32],[-1466,9252,-1450,9249,3.19]
  ])outbuilding(...row,3.59,1.75,brick)
  path([[-1413,9252],[-1420,9255],[-1453,9263]],3.12)
}

// Charles Bell, 1885–86. Historic England Research Record 1057799,
// Town Council, John Creemer Clarke, and Kelly's Berkshire (1899).
// Rubble below hanging tile, two storeys, low link facing the road.
// Elevation and porch rhythm inferred as the site has been rebuilt.
function hospital(s){
  const f=run(-1495,9198.1,-1468.4,9191.4)
  shell(f,10.25,6.19,3.93,stone,tiles)
  for(const [g,w] of [[f,f.w],[face(f,0,-10.25,pi),f.w],
    [face(f,f.w/2,-5.125,pi/2),10.25],[face(f,-f.w/2,-5.125,-pi/2),10.25]]){
    g.box(0,4.73,.043,w,2.86,.12,tiles)
    g.box(0,3.24,.073,w+.17,.16,.33,trim)
    for(let i=1;i<12;i++)g.box(0,3.24+.242*i,.112,w,.029,.04,red)
    if(g===f)continue
    for(const k of sides)for(const y of [1.64,4.67])opening(face(g,0,.143),k*2.17,y,2.16,1.66,3)
  }
  for(const k of sides){
    gable(f,k*9.69,6.58,6.19,3.81,tiles,5.67)
    opening(face(f,0,.16),k*9.69,7.16,1.46,1.36,2)
    stack(f,k*6.2,9.56,-5.2,4,red)
    for(const x of [4.11,9.69])for(const y of [1.69,4.68])
      opening(face(f,0,.16),k*x,y,x>5?3.56:2.02,1.74,x>5?4:3)
  }
  const porch=face(f,0,1.16)
  porch.box(0,1.18,-.64,3.53,3.37,1.28,stone)
  porch.block(0,-.63,3.53,1.26)
  gable(porch,0,3.54,2.88,1.39,lime,1.48)
  door(porch,0,1.24,2.54,oak)
  sign(porch,'COTTAGE HOSPITAL',3.06,3.02)
  sash(face(f,0,.17),0,4.91,1.4,1.61)
  const wing=run(-1468.8,9184.2,-1460.1,9181.6)
  shell(wing,5.64,3.52,2.23,stone,tiles)
  for(const k of sides)opening(wing,k*2.06,1.76,2.46,1.88,3)
  outbuilding(-1469,9176,-1491,9180.5,3.5,3.1,1.72,red)
  parcel([[-1507,9178],[-1461,9167],[-1447,9195],[-1500,9212]],lawn)
  path([[-1447,9188],[-1473,9195],[-1484,9199],[-1496,9202]],2.54)
  path([[-1476,9196],[-1474,9202],[-1477,9206],[-1481,9206],[-1484,9201],[-1484,9199]],1.64)
  boundary([[-1453,9185],[-1462,9169],[-1506,9179],[-1500,9212],[-1467,9205],[-1451,9196]],.67,true)
  for(const [a,b,h] of [[-1487,9167,10],[-1472,9159,12],[-1480,9138,14],[-1490,9133,9],[-1508,9139,12],
    [-1519,9169,11],[-1536,9167,13],[-1542,9152,10],[-1539,9128,11],[-1546,9109,10]])broadleaf(s,a,b,h)
  house(-1530,9124,-1504,9113,6.9,5.05,2.69,brick,2)
  boundary([[-1463,9168],[-1481,9124],[-1502,9080]],1.84)
  path([[-1479,9107],[-1498,9116],[-1519,9127]],2.5)
}

// Horse & Jockey, 47 Bath Street, NHLE 1048918. The broad left
// gable, two groups of sashes and the narrower right gable straddle
// the flat-headed carriage entry. Omit the later projecting oriel.
function horse(){
  const f=run(-1433.1,9203.85,-1426.9,9214.25),w=f.w,d=8.63
  masonry(f,0,4.42,-d/2,w,2.64,d,lime)
  for(const [lo,hi] of [[-w/2,-.31],[2.52,w/2]]){
    const u=hi-lo,x=(hi+lo)/2
    masonry(f,x,1.16,-d/2,u,4.04,d,stone)
    f.block(x,-d/2,u,d)
  }
  for(const [x,wg] of [[-2.61,6.86],[3.47,5.18]]){
    pitch(face(f,x,-d/2,pi/2),0,5.68,0,d,wg,3.47,tiles,lime)
    for(const k of sides)f.beam(x+k*wg/2,5.76,.145,x,9.24,.145,.145,trim)
    opening(f,x,6.83,1.23,1.34,2)
  }
  for(const x of [-4.72,-1.84,4.31]){
    sash(f,x,4.42,1.12,1.42)
    sash(f,x,1.52,1.67,1.49,3)
  }
  stack(f,4.31,8.74,-3.73,4,buff)
  f.box(0,3.15,.078,w,.27,.27,trim)
  sign(f,'HORSE & JOCKEY',5.55,3.08,-3.18)
  door(face(f,2.52,-1.75,-pi/2),0,1.1,2.3,green)
  path([[-1433,9215],[-1412,9203],[-1398,9198]],2.75)
  for(const row of [
    [-1420,9207,-1407,9200,5.83],[-1416,9197,-1401,9189,4],
    [-1399,9190,-1393,9201,4.2],[-1417,9221,-1401,9214,4.6],
    [-1398,9216,-1394,9229,4.8],[-1384,9205,-1378,9225,8.37]
  ])outbuilding(...row,3.59,1.84,brick)
}

function terrace(){
  // Main range at the Fitzharris wall, smaller cottage behind its
  // garden, two stucco fronts then the red terrace (AAAHS p.12).
  const old=house(-1470,9123,-1464,9136,13.29,5.97,3.91,lime)
  for(const x of [-3.19,3.19]){
    gable(old,x,6.12,5.89,3.71,lime)
    opening(face(old,0,.16),x,6.89,1.54,1.49,3)
    for(const k of sides)old.beam(x+k*2.89,5.98,.224,x,9.61,.224,.14,oak)
  }
  old.box(0,3.31,.071,old.w,.21,.23,oak)
  house(-1450,9132,-1443,9148,5.36,4.17,2.47,stone)
  house(-1455.3,9156,-1448.3,9175.2,7.93,5.69,2.81,brick,3)
  house(-1444.2,9176,-1437.3,9190.1,10.7,7.3,3.11,red)
  house(-1438.3,9194.3,-1433.1,9203.85,7.12,5.85,2.46,lime,2)
  house(-1426.9,9214.25,-1415.4,9231.7,7.71,5.92,2.42,brick,4)
  house(-1415.4,9231.7,-1410,9238.9,9.92,6.17,2.91,red)
  house(-1406,9243.3,-1399.4,9251.7,8.16,6.12,2.78,brick,2)
  boundary([[-1463,9137],[-1456,9155]],.63,true)
  boundary([[-1446,9176],[-1438,9192]],.42,true)
}

// Dick Barnes, Fitzharris Manor pp.18–21, plan p.19, details of the
// 1912 sale and west verandah. The Tudor level is partly below the
// lawn. Principal floor reached by the outside stair. Three floors
// under the attics, lower Gothic Revival wing to the east. Lost
// roof breaks, stair rise and lattice pattern approximated.
function manor(){
  const f=run(-1370.3,8992.5,-1361.9,9014.85)
  shell(f,11.62,8.42,3.59,lime,tiles)
  f.box(0,.47,.039,f.w,2.59,.14,stone)
  for(const k of sides){
    const x=k*6.44
    f.box(x,2.04,.79,5.42,5.67,1.57,buff)
    opening(face(f,0,1.59),x,.76,4.41,1.34,5)
    opening(face(f,0,1.59),x,3.39,4.51,2.11,5)
    for(const j of sides){
      const end=face(f,x+j*2.72,.81,j*pi/2)
      opening(end,0,.76,.94,1.31,2)
      opening(end,0,3.39,.96,2.03,2)
      sash(f,x+j*1.66,6.66,1.33,1.74,3)
    }
    f.box(x,4.85,.74,5.88,.21,1.98,trim)
    stack(f,x,11.69,-5.79,5,red)
    const end=face(f,k*f.w/2,-5.81,k*pi/2)
    for(const y of [3.49,6.61])for(const j of sides)opening(end,j*2.73,y,1.71,1.72,3)
    opening(end,0,9.45,1.49,1.46,2)
  }
  f.box(0,1.77,1.57,f.w,.24,3.25,stone)
  f.box(0,5.38,1.54,f.w+.67,.15,3.68,slate,0,0,.19)
  for(let i=-4;i<=4;i++){
    const x=i*2.81
    if(i!==0)f.box(x,3.5,3.11,.14,3.32,.14,lime)
    if(Math.abs(i)<2)continue
    for(const k of sides)for(let j=0;j<4;j++){
      const y=1.88+j*.74
      f.beam(x+k*.31,y,3.13,x-k*.31,y+.74,3.13,.055,lime)
    }
  }
  f.box(0,3.22,.04,1.62,3.41,.22,green)
  pediment(f,0,4.85,2.46,.64)
  sash(f,0,6.72,1.4,1.76)
  for(let i=0;i<11;i++)f.box(0,.057+i*.083,6.23-i*.29,2.96,.18+i*.166,.321,buff)
  for(const k of sides)f.beam(k*1.49,.92,6.29,k*1.49,2.74,3,.083,iron)
  const wing=run(-1355,8996,-1349,8994)
  shell(wing,7.32,5.16,2.45,buff,slate)
  for(const k of sides)lancet(wing,k*1.34,1.01,1.71,3.31,2,.83)
}

function estate(s){
  parcel([[-1540,8973],[-1435,8899],[-1354,8959],[-1340,9003],[-1488,9082]],lawn)
  path([[-1545,8972],[-1504,8946],[-1456,8915],[-1431,8900],[-1416,8909],
    [-1392,8930],[-1375,8947],[-1353,8981],[-1368,8986],[-1371,8997],[-1370,9012],
    [-1385,9023],[-1433,9048],[-1491,9085]],3.34)
  path([[-1370,8988],[-1390,8991],[-1418,8974],[-1429,8963],[-1440,8961]],2.05)
  const lodge=house(-1556,8963,-1552,8969.6,5.1,3.47,2.57,stone)
  gable(lodge,0,5.13,3.38,2.68,lime)
  for(const [a,b] of [[-1549,8968],[-1544,8976]]){
    const p=run(a,b,a+.95,b)
    p.box(0,1.17,0,1,3.41,1,buff)
    p.box(0,2.86,0,1.34,.25,1.34,trim)
    p.ball(0,3.34,0,.43,.43,.43,buff)
    p.obstacle(0,0,1,1)
    const leaf=face(p,2.12,-1.39,.57)
    for(let j=-8;j<=8;j++)leaf.box(j*.201,1.15,.05,.046,2.23,.047,iron)
    for(const y of [.17,1.71,2.1])leaf.box(0,y,0,3.5,.061,.062,iron)
  }
  boundary([[-1544,8976],[-1512,9033],[-1486,9079],[-1456,9067],[-1395,9037]],1.86)
  boundary([[-1548,8964],[-1572,8935],[-1593,8902]],1.45)
  for(const row of [
    [-1507,8960,-1482,8945,5.77],[-1480,8949,-1466,8940,6.28],
    [-1482,8963,-1465,8953,3.52],[-1466,8938,-1462,8945,4.17]
  ])outbuilding(...row,3.87,2.14,red)
  belt(s,[[-1536,8973],[-1512,9013],[-1485,9069],[-1448,9054],[-1391,9023]],13,13)
  belt(s,[[-1463,8925],[-1426,8910],[-1380,8952],[-1367,8980]],12,10)
  for(const [a,b] of [[-1492,9007],[-1461,9020],[-1468,8976],[-1437,9044],[-1418,9034],[-1482,9041]]){
    broadleaf(s,a,b,15,true)
  }
  // The pleasure ground south of the house extends down to Broad St.
  parcel([[-1486,9090],[-1395,9048],[-1286,9107],[-1288,9182],[-1382,9201],[-1415,9120]],pasture)
  path([[-1372,9247],[-1382,9170],[-1393,9133],[-1386,9127],[-1319,9110],[-1311,9116],
    [-1293,9197],[-1317,9216],[-1367,9227],[-1372,9247]],2.34)
  boundary([[-1472,9122],[-1417,9110],[-1336,9089],[-1264,9074]],1.65)
  belt(s,[[-1378,9184],[-1392,9146],[-1396,9122],[-1321,9106]],11,14)
}

function wootton(s){
  // Larkhill, Summerfield and the four plots on Wootton Road.
  house(-1623,8924.5,-1612,8925,9.52,5.19,2.3,red,2)
  house(-1594,8902,-1590,8909,5.36,4.12,2.37,stone)
  house(-1690.2,8866.6,-1692,8853,7.07,6.3,3.27,brick,1,'villa')
  house(-1704,8879,-1691,8876,8.54,6.48,3.04,brick,1,'bay')
  house(-1652,8790,-1654,8782,16,6.18,3.01,red,1,'villa')
  house(-1670,8797,-1663,8796,6.5,6.21,2.61,red)
  house(-1632,8627,-1630,8617,8.04,5.71,2.42,brick,1,'villa')
  for(const [x,y] of [[-1632,8633],[-1634,8651],[-1636,8666]]){
    house(x-1.54,y+13,x,y,7.43,5.84,2.51,brick,2,'bay')
    outbuilding(x-8,y+10,x-18,y+9,5.32,3.06,1.84,brick)
  }
  hedge([[-1640,8609],[-1681,8603],[-1690,8673],[-1635,8680]],1.08)
  for(let j=0;j<6;j++)hedge([[-1682-j,8621+9*j],[-1652-j,8624+9*j]],.92)
  hedge([[-1650,8920],[-1658,8845],[-1668,8780],[-1728,8791]],1.16)
  path([[-1633,8772],[-1654,8774],[-1669,8778],[-1669,8786]],2.78)
  path([[-1673,8928],[-1681,8881],[-1689,8874]],2.79)
  belt(s,[[-1602,8894],[-1616,8856],[-1624,8782]],11,19)

  // Fitzharris Farm on the OS 25-inch SU 49 98, parallel open yards.
  parcel([[-1703,8466],[-1636,8450],[-1622,8506],[-1699,8519]],gravel)
  house(-1623,8523,-1625,8511,8.3,5.02,2.46,brick,2)
  for(const [a,b,A,B,d,h,r] of [
    [-1682,8487,-1630,8479,6.71,4.37,2.38],[-1670,8507,-1673,8486,6.76,4.12,2.62],
    [-1652,8503,-1656,8484,4.37,3.86,2.27],[-1629,8484,-1626,8500,4.4,4.26,1.96]
  ])outbuilding(a,b,A,B,d,h,r,brick)
  path([[-1614,8505],[-1629,8506],[-1667,8511]],4)
  hedge([[-1700,8519],[-1708,8460],[-1631,8447]],1.3)
  hedge([[-1706,8254],[-1676,8325],[-1635,8423]],1.04)
  belt(s,[[-1681,8313],[-1704,8256],[-1738,8221]],9,33)
  belt(s,[[-1652,8329],[-1410,8271],[-1314,8267],[-1112,8191]],9,20)
  belt(s,[[-1653,8345],[-1408,8288],[-1316,8285],[-1112,8209]],8,28)
  path([[-1631,8734],[-1502,8706],[-1370,8679],[-1282,8702],[-1196,8694],[-1100,8681]],1.83)
}

export function abBathNorth(s){
  maltings()
  hospital(s)
  horse()
  terrace()
  manor()
  estate(s)
  wootton(s)
}
