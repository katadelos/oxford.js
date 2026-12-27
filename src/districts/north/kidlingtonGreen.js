import {tree} from '../../landscape/trees.js'
import {path,parcel,lawn,gravel,pasture} from '../../landscape/cover.js'
import {run,face,shell,pitch,wall,opening,sash,arch,door,stack,pediment,passage,slate,brick,iron,trim,pi} from '../../architecture/range.js'
import {hip} from './woodstockCentre.js'
import {hedge,fruitTrees} from './kidlingtonMargins.js'
import {house as cottage,dormer,thatch} from './wolvercotHouses.js'

// Kidlington c.1910, before the Crown cottages fire and the shop at
// 2 School Road. OS 25 inch SP 48–49 13–14. EA 1 m DSM minus DTM over
// surviving ranges guides the ridge heights. Unrecorded rear elevations,
// lost yards, fenestration, planting and shop colours are interpretations.
const stone='#bbaa8d',tiles='#825c48',slabs='#827869'
const paint='#314b40',red='#733d33',timber='#634a36',cream='#ddd3b8'

function house(a,b,A,B,d,h,r,front,roof=slabs,colour=stone,chimney=brick){
  const f=run(a,b,A,B)
  const rear=shell(f,d,h,r,colour,roof)
  for(let i=0;i<front.length;i++){
    const x=f.w*((i+.5)/front.length-.5),type=front[i]
    if(type==='d')door(f,x,1,2.24,i%2?paint:red)
    else if(type==='s')sash(f,x,1.59,1.12,1.58)
    else opening(f,x,1.49,type==='w'?1.54:1.04,1.22,type==='w'?3:2,1,cream)
    if(type==='s')sash(f,x,h-1.17,1.07,1.37)
    else if(type!=='d')opening(f,x,h-1,.99,1.09,2,1,cream)
    if(i%2===0)opening(rear,-x,1.49,1.03,1.22,2)
  }
  stack(f,.75-f.w/2,h+r-.29,-d/2,2,chimney)
  if(f.w>9)stack(f,f.w/2-.75,h+r-.26,-d/2,2,chimney)
  return f
}

function range(a,b,A,B,d,h=2.74,r=1.71,roof=tiles){
  const f=run(a,b,A,B)
  shell(f,d,h,r,stone,roof)
  const w=Math.min(3.1,f.w*.45)
  for(const k of [-1,1]){
    f.box(k*w/4,h*.46-.08,.048,w/2-.04,h*.92+.17,.11,timber)
    f.beam(k*.05,.21,.136,k*(w/2-.11),h*.83,.136,.106,'#87694f')
    if(f.w>9)opening(f,k*f.w*.36,h*.62,1.01,.78,2)
  }
  return f
}

function enclosure(points,h=1.07){
  for(let i=1;i<points.length;i++)wall(...points[i-1],...points[i],h,stone)
}
function orchard(fruit,a,b,n,m,dx,dz,skew=.35){
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const seed=(i+7)*(j+13)+Math.abs(a)
    fruit.push([a+i*dx+j*dz*skew+1.36*Math.sin(seed),b+j*dz-i*dx*skew+Math.cos(seed),4.8+seed%4])
  }
}
function inn(f,name,bg){
  f.sign(name,0,2.91,.159,Math.min(f.w-.76,6.6),.68,bg,'#f1ddaa')
  const x=f.w*.39
  f.box(x,4,.85,.092,.121,2.07,iron)
  f.beam(x,3.37,.12,x,4,.78,.092,iron)
  for(const k of [-1,1]){
    f.box(x,3.77,1.32+k*.36,.042,.47,.042,iron)
    face(f,x+k*.034,1.32,k*pi/2).sign(name,0,3.26,.017,1.24,.68,bg,'#f1ddaa')
  }
}

// Cherwell, Kidlington Conservation Area Appraisal (May 2009), pp.37,
// 40–41, 79, 82. KDHS views up to the High Street and west along
// Chapel Road. A short hipped corner, then No.4 and the former smithy.
function chapelRoad(g){
  const corner=run(-1589,-7731.9,-1594.7,-7735.3)
  corner.box(0,1.94,-4.33,corner.w,6.61,8.66,stone)
  corner.block(0,-4.33,corner.w,8.66)
  hip(corner,corner.w,8.66,5.25,2.01,slate)
  const end=face(corner,corner.w/2,-4.33,pi/2)
  door(corner,0,1,2.23,paint)
  for(const x of [-2.42,2.42]){
    opening(corner,x,1.51,1.29,1.36,3,2)
    opening(corner,x,4.04,1.19,1.26,2,2)
    opening(end,x,1.54,1.23,1.31,3,2)
  }
  stack(corner,2.48,6.61,-3,2,brick)
  house(-1582,-7727.7,-1589,-7731.9,6.1,4.82,2.12,'cdw',tiles)
  range(-1577.2,-7724.2,-1581.7,-7727.5,5.36,2.68,1.69,tiles)
  // Nos.6–12 are set behind the chapel. The projecting return of
  // No.99 Green Road closes the old workhouse court (NHLE 1210431).
  house(-1579.6,-7709.3,-1589.2,-7712.7,6.3,4.6,2.39,'cdwc')
  house(-1569.3,-7705.7,-1579.6,-7709.3,6.8,5.03,2.31,'sdcs',slate,brick)
  const former=house(-1553.3,-7700.2,-1569.3,-7705.7,5.87,4.72,2.72,'cdccdc')
  opening(former,-3.98,3.71,1,1.08,2)
  house(-1559.1,-7683.8,-1554.8,-7694.5,5.1,4.69,2.36,'cdc')
  // United Methodist church. The KDHS photograph shows a gabled
  // entrance flanked by tall windows. The west elevation is inferred.
  const chapel=run(-1558,-7709.7,-1572.1,-7718.8)
  const side=shell(chapel,5.48,4.46,2.74,'#c2b196',slate)
  const gable=face(chapel,-chapel.w/2,-2.74,-pi/2)
  function light(f,x,y,h){
    opening(f,x,y,.84,h,2,4)
    f.cyl(x,y+h/2,.026,.43,.43,.08,'#364247',16,0,pi/2)
    arch(f,x,y+h/2,.51,.51,.15,.15)
  }
  for(const k of [-1,1])light(gable,k*1.66,2.34,2.64)
  for(const s of [chapel,side])for(const x of [-5.84,-2.14,2.14,5.84])light(s,x,2.33,2.59)
  door(gable,0,1.38,2.39,paint)
  light(gable,0,4.34,1.52)
  for(const k of [-1,1])gable.beam(k*2.88,4.5,.1,0,7.27,.1,.18,trim)
  enclosure([[-1572,-7719.4],[-1560,-7711.6]],.9)
  enclosure([[-1556,-7708.7],[-1551,-7706],[-1550,-7691]],.9)
  for(const [a,b] of [[-1560,-7711.6],[-1556,-7708.7]]){
    const pier=run(a-.25,b,a+.25,b)
    pier.box(0,.61,0,.51,1.75,.51,stone)
    pier.box(0,1.55,0,.61,.17,.61,trim)
  }
  path([[-1545,-7712],[-1552,-7710],[-1557.2,-7710.4],[-1559.5,-7707.4]],1.83)
  enclosure([[-1587,-7718],[-1597,-7695],[-1608,-7641]],1.26)
  enclosure([[-1549,-7687],[-1546,-7659],[-1544,-7638],[-1575,-7643]])
  tree(g,-1577,-7696,11)
  tree(g,-1588,-7661,9)
  tree(g,-1535,-7700,13,0,true)
  tree(g,-1531,-7702,12,1,true)
}

// School on the former green, plot 177. The plan gives the cross
// wings and projecting entry. Elevations, bell and playground details
// are conjectural. Appraisal §§4.3.11, 6.1 and 6.3.
function school(g){
  parcel([[-1590,-7751],[-1485,-7886],[-1442,-7852],[-1515,-7721],[-1540,-7720]],lawn)
  parcel([[-1511,-7719],[-1481,-7767],[-1454,-7751],[-1476,-7710]],gravel)
  const hall=run(-1491.6,-7743.9,-1468.6,-7730.1)
  const back=shell(hall,12.7,4.75,3.97,stone,slate)
  for(const f of [hall,back])for(const x of [-10.15,-7.36,7.36,10.15]){
    opening(f,x,2.74,1.64,2.82,3,4)
    arch(f,x,4.17,.92,.29)
  }
  for(const k of [-1,1]){
    const end=face(hall,k*hall.w/2,-6.35,k*pi/2)
    for(const x of [-2,0,2]){
      opening(end,x,3.07,1.57,x?3.22:4.13,3,5)
      arch(end,x,x?4.71:5.17,.91,.54)
    }
    for(const x of [-5.4,5.4])end.box(x,1.82,.24,.61,5.51,.65,'#b5a081')
    for(const j of [-1,1])end.beam(j*6.59,4.72,.11,0,8.82,.11,.22,trim)
    stack(hall,k*4.61,8.36,-6.35,2,brick)
  }
  const cross=run(-1468.2,-7748.8,-1478.8,-7755.2)
  shell(cross,3.57,4.08,2.14,stone,slate)
  for(const x of [-4.59,-1.56,1.56,4.59])opening(cross,x,2.26,1.63,2.49,3,4)
  const entry=run(-1485.6,-7735.1,-1480.3,-7731.9)
  entry.box(0,1.45,-2.24,entry.w,5.74,4.48,stone)
  entry.block(0,-2.24,entry.w,4.48)
  pitch(face(entry,0,-2.98,pi/2),0,4.32,0,5.96,entry.w,2.51,slate,stone)
  door(entry,0,1.68,2.84,paint)
  arch(entry,0,2.92,1.01,.65,.21,.26)
  entry.sign('NATIONAL SCHOOL',0,3.93,.21,4.19,.54,'#a48c68','#413b30')
  for(const k of [-1,1])entry.box(k*.69,7.35,-2.43,.25,2.63,.73,stone)
  entry.cyl(0,7.97,-2.43,.05,.05,1.46,iron,8)
  entry.cyl(0,7.66,-2.43,.24,.43,.56,'#6b5941',12)
  entry.box(0,8.71,-2.43,1.91,.24,.99,slate)
  range(-1478,-7759,-1464,-7751,3.39,2.44,1.24,slate)
  enclosure([[-1510,-7720.6],[-1481,-7767],[-1454,-7751],[-1476,-7711],[-1487,-7714]])
  enclosure([[-1510,-7720.6],[-1491,-7715.2]])
  hedge(g,[[-1502,-7738],[-1468,-7795],[-1448,-7834]],1)
  hedge(g,[[-1442,-7832],[-1406,-7804],[-1385,-7788]],1)
  for(const p of [[-1457,-7834,10],[-1438,-7822,13],[-1424,-7810,10],[-1412,-7804,8]])tree(g,...p)
  path([[-1488,-7710],[-1484,-7727],[-1483,-7733]],2.35)
  tree(g,-1506,-7724,13)
  tree(g,-1498,-7724,10)
  tree(g,-1478,-7716,14)
  // Allotments between the school and Mill Street, OS plot 179.
  for(let j=0;j<8;j++){
    const a=-1465+j*6.6,b=-7709+j*1.9
    path([[a,b],[a+33,b-62]],4.8,{colour:['#7c6c46','#677339','#908759'][j%3],height:.23})
  }
}

// No.18, The Dog (NHLE 1210428), before conversion to a house in
// 1934. Keep its grass verge, trees, gate and long rear service bay.
function dog(g){
  const pub=house(-1512.7,-7695.1,-1530.3,-7695,4.96,4.88,2.52,'wcdcw')
  inn(pub,'THE DOG','#3e4435')
  house(-1511.5,-7682,-1511.6,-7690.1,5.98,4.65,2.31,'dww',slabs)
  range(-1510.5,-7674,-1510.8,-7681.8,5.9)
  house(-1505.3,-7705.9,-1514.1,-7705.6,8.36,4.84,2.46,'cdc')
  enclosure([[-1538,-7703],[-1535,-7706],[-1526,-7707]],.93)
  enclosure([[-1523,-7707],[-1516,-7708]],.93)
  path([[-1524,-7713],[-1524,-7706],[-1521,-7695]],1.67)
  tree(g,-1518,-7703,12)
  range(-1518,-7664,-1504,-7663,3.78)
  range(-1525,-7645,-1529,-7633,4.2)
  // Alma Cottage behind the workhouse (97 Green Road), still one
  // house. Front elevation inferred from the appraisal, appendix 3.
  const alma=house(-1552,-7645.5,-1551.5,-7652.4,8.56,5.34,2.57,'sds',slate)
  alma.box(0,2.79,.45,1.79,.19,1.06,trim)
  range(-1567,-7647,-1560.8,-7646.6,4.59)
}

// Appraisal pp.39–40 and 82. Casements at 20–22, the short stretch
// of iron on a brick dwarf wall at 28 and the sash terrace at 36–40.
function lowerGreen(g,fruit){
  house(-1490,-7704.8,-1503.1,-7708.6,5.95,4.82,2.76,'cdwdwc')
  range(-1489,-7692.1,-1477,-7690,6.4)
  range(-1481,-7654.3,-1464,-7656,3.7)
  house(-1454.1,-7693.4,-1463.6,-7696.6,8.62,5.16,2.43,'sdcs',slate)
  const rail=wall(-1466,-7698,-1460,-7696,.42,brick)
  for(let x=-2.98;x<3.1;x+=.19)rail.box(x,.93,0,.036,.84,.036,iron)
  for(const y of [.61,1.24])rail.box(0,y,0,rail.w,.055,.058,iron)
  enclosure([[-1457,-7695],[-1440,-7690],[-1428,-7686]],.91)
  enclosure([[-1490,-7703],[-1494,-7671],[-1482,-7669],[-1474,-7700]],.98)
  const row=house(-1414,-7678,-1436,-7684.7,5.61,5.44,2.1,'sdsdsds',slate)
  for(const x of [-6.28,0,6.28]){
    arch(row,x,2.31,.59,.51)
    row.box(x,2.49,.051,.86,.29,.069,'#485354')
    sash(row,x,4.24,1,1.38)
  }
  stack(row,1.78,7.24,-2.8,2,stone)
  range(-1433.3,-7670,-1428,-7668.5,7.62,3.79,2.14)
  range(-1423.5,-7669,-1418.7,-7667.6,5.7)
  range(-1416.4,-7670,-1406.2,-7667,7.19,3.02,2.17)
  path([[-1427,-7691],[-1425,-7684],[-1425,-7681]],2.36)
  for(const p of [[-1496,-7687,7],[-1480,-7640,7],[-1503,-7635,6],[-1439,-7660,9],[-1441,-7645,7]])tree(g,...p)
  hedge(g,[[-1441,-7690],[-1451,-7638],[-1385,-7631],[-1383,-7642]])

  // The former farmhouses set well back from Mill Street. NHLE 1220538
  // and 1220541 and appraisal pp.75–76. Omit the later dormers at 40.
  const hazel=house(-1364.5,-7663.3,-1381.1,-7666.6,5.74,4.95,2.89,'wdw')
  opening(hazel,0,3.96,1.46,1.09,3)
  arch(hazel,-5.53,2.16,.89,.21,.15,.13,brick)
  house(-1374.6,-7654,-1366.8,-7652.5,5.25,4.51,2.41,'cdc')
  range(-1360.3,-7640,-1383.8,-7641.9,5.12,3.27,2.32)
  const wars=house(-1312.3,-7658.1,-1326.8,-7660.5,6.72,5.16,3.12,'wdw',slabs,stone,stone)
  opening(wars,0,4.12,1.12,1.22,2)
  wars.box(0,2.63,.38,1.92,.16,1.16,slabs,0,0,.22)
  opening(face(wars,wars.w/2,-3.36,pi/2),0,6.16,.86,1.21,2)
  house(-1317,-7641.7,-1315.3,-7651.7,6.14,4.62,2.63,'cwc')
  range(-1325,-7631,-1315,-7629,5.14)
  range(-1312,-7625,-1304,-7607,3.45)
  parcel([[-1404,-7696],[-1347,-7705],[-1283,-7716],[-1265,-7686],
    [-1305,-7658],[-1365,-7670],[-1381,-7667]],pasture)
  orchard(fruit,-1379,-7781,4,7,9.3,10.3,-.47)
  tree(g,-1413,-7706,6)
  orchard(fruit,-1355,-7625,3,5,10.9,10.5)
  hedge(g,[[-1424,-7694],[-1382,-7791]],1)
  hedge(g,[[-1376,-7704],[-1348,-7764]],1)
  enclosure([[-1383,-7667],[-1373,-7665]])
  enclosure([[-1364,-7663],[-1360,-7664],[-1360,-7635],[-1327,-7631]])
}

// The Banbury turnpike. Compare the view past the inns looking north
// in J. Amor, Kidlington Past and Present, reproduced in the Kidlington
// Framework Masterplan (Dec 2016), fig.2.6, p.8. Keep the unevenly
// recessed fronts and alternating low and two-storey service ranges.
function turnpike(g,fruit){
  // The pair flanking the P mark north of BM 216.3. The precise
  // form of pump, sheds and roadside cottage is uncertain.
  house(-2221,-7841,-2217.6,-7836.2,7.25,4.48,2.61,'dw',slabs)
  range(-2204,-7831,-2197,-7834,2.1,2.23,1.06)
  const pump=run(-2218,-7833,-2216.7,-7834)
  pump.cyl(0,.58,0,.128,.191,1.61,paint,9)
  pump.ball(0,1.41,0,.18,.16,.18,paint)
  pump.box(0,1.03,.21,.11,.12,.57,iron)
  pump.beam(.08,1.35,0,.45,.76,0,.05,iron)
  pump.obstacle(0,0,.47,.51)
  hedge(g,[[-2224,-7844],[-2198,-7859],[-2186,-7844],[-2214,-7829]],1.06)
  house(-2203.5,-7780.7,-2208.1,-7787.4,7.82,5.15,2.41,'sdw',slate,brick)
  range(-2216,-7783,-2219,-7787,2.31)
  range(-2190,-7755,-2194,-7761,5.11)
  hedge(g,[[-2191,-7750],[-2215,-7780],[-2221,-7789],[-2212,-7794]])
  path([[-2200,-7788],[-2206,-7784]],1.61)
  house(-2161.6,-7721.8,-2173,-7737,5.59,4.82,2.64,'cdwcdc')
  house(-2137.8,-7690,-2151,-7707.4,6.9,5.32,2.23,'sdsdsdss',slate,brick)
  house(-2133.3,-7683,-2137.6,-7689,6.56,5.29,2.26,'sd',slate,brick)
  range(-2140,-7681,-2152,-7696,2.72)
  house(-2118.6,-7662,-2124.8,-7670.6,6.4,5.24,2.3,'sds',slate)
  house(-2111.3,-7652.3,-2116.8,-7660,7.4,5.11,2.38,'wdw')
  // PO is marked opposite the Black Horse on the survey. Interior,
  // painted lettering and mail aperture are period interpretations.
  const post=house(-2103,-7640.1,-2108.5,-7648,8.65,5.43,2.42,'ssd',slate,brick)
  post.sign('POST OFFICE',0,2.98,.17,5.33,.63,red,cream)
  post.box(1.66,1.07,.087,.61,.92,.21,'#983728')
  post.box(1.66,1.34,.201,.46,.09,.06,iron)
  house(-2099.7,-7635,-2103,-7640,10.22,5.45,2.44,'sd',slate,brick)
  range(-2102.5,-7626.5,-2105.8,-7631.3,5.8)
  house(-2085,-7614.2,-2090.3,-7622,8.86,5.3,2.57,'sds',tiles,brick)
  house(-2081.6,-7609.4,-2085,-7614.2,11.3,4.96,2.47,'sd',slate)
  range(-2070.2,-7596,-2080,-7608.4,5)
  house(-2060,-7583,-2066,-7590,10.44,5.41,2.43,'sds',slate,brick)
  house(-2050.1,-7574.2,-2059,-7583,7.5,5.13,2.61,'csds')
  range(-2079.2,-7565,-2063.4,-7573,3.31)
  range(-2069,-7577,-2071.6,-7581,4.34)
  enclosure([[-2197,-7776],[-2161,-7723],[-2156,-7716]],.93)
  enclosure([[-2148,-7692],[-2141,-7681],[-2136,-7673],[-2120,-7654]])
  hedge(g,[[-2136,-7672],[-2182,-7642],[-2157,-7602],[-2110,-7584],[-2096,-7605]])
  orchard(fruit,-2188,-7636,3,5,13,11)
  orchard(fruit,-2151,-7646,3,6,11,10,.42)
  for(const p of [[-2190,-7750,9],[-2180,-7739,7],[-2164,-7716,9],[-2111,-7621,12],[-2109,-7606,15]])tree(g,...p)

  // East side, including the narrower entrances to the rear courts.
  house(-2110.6,-7684,-2103.8,-7673.5,8.46,5.4,2.45,'sds',slate,brick)
  range(-2096.2,-7677.4,-2083,-7685,5.8)
  house(-2097.2,-7671.7,-2091.3,-7662.5,10.65,5.4,2.63,'sdss',slate,brick)
  house(-2091.3,-7662.5,-2084.8,-7652.3,10.6,5.54,2.41,'sdss',slate,brick)
  range(-2082.1,-7668.1,-2073,-7673,4.32)
  house(-2082.4,-7646.2,-2077.9,-7640.3,9.54,5.1,2.1,'sd',slate)
  range(-2068,-7646,-2055,-7654,3.68)
  house(-2061.7,-7617,-2056.4,-7610,10.47,5.23,2.26,'sds',slate,brick)
  house(-2056.4,-7610,-2051.1,-7602.5,9.1,5.17,2.13,'sdw',tiles,brick)
  range(-2043.4,-7607,-2038,-7610.5,5.72)
  path([[-2059,-7596],[-2050,-7596],[-2025,-7607]],3.27)
  range(-2016,-7594,-2004,-7599,9.12)
  range(-2020,-7607,-2014,-7609,7.54)
  enclosure([[-2036,-7598],[-2029,-7602],[-2022,-7605]])
  hedge(g,[[-2095,-7694],[-2050,-7700],[-2020,-7650],[-2013,-7632]])
  orchard(fruit,-2038,-7713,5,6,10,11,.61)
  for(const p of [[-2011,-7647,8],[-2015,-7656,10],[-2022,-7671,8],[-1993,-7627,8],[-1990,-7640,7]])tree(g,...p)
}

// Kidlington Town Council, heritage walk 2, The Ancient Crossroads,
// and Pubwiki Kidlington, Black Horse (1901 census). The Red Lion is
// the 1840s inn against the bend. Bull Inn follows the survey name.
// Sign layouts and the precise fenestration of the inns are inferred.
function crossroads(g,fruit){
  const horse=house(-2069.8,-7638.5,-2058.4,-7619.7,5.84,5.07,2.77,'wcdwcwdw',slabs)
  inn(horse,'BLACK HORSE','#2e3832')
  stack(horse,-1.21,7.52,-2.92,3,brick)
  range(-2055.1,-7634.5,-2060.2,-7643.2,4.64,3.5,2.26,slabs)
  range(-2046.4,-7626,-2050.5,-7632.4,4.64)
  range(-2052.7,-7622.2,-2050.5,-7623.5,2.47)
  parcel([[-2080,-7638],[-2067,-7644],[-2052,-7621],[-2067,-7616]],gravel)
  path([[-2083,-7629],[-2066,-7629],[-2053,-7644]],3.86)
  enclosure([[-2053,-7646],[-2045,-7632],[-2038,-7628],[-2029,-7633]],.95)
  // The Bull has its narrow gable to the turnpike and the long
  // three-bay elevation toward the triangular forecourt.
  const bull=house(-2028.4,-7578.7,-2019.7,-7586.2,8.18,5.58,2.7,'sds',slate,brick)
  inn(bull,'BULL INN','#2d3735')
  sash(bull,0,4.39,1.1,1.44)
  const end=face(bull,-bull.w/2,-4.09,-pi/2)
  end.sign('BULL INN',0,2.94,.175,4.98,.68,'#2d3735',cream)
  for(const x of [-2.08,2.08]){
    sash(end,x,1.49,1.21,1.55)
    sash(end,x,4.34,1.09,1.36)
  }
  door(end,0,1.04,2.34,red)
  parcel([[-2045,-7592],[-2022,-7599],[-2010,-7565],[-2018,-7562],[-2038,-7578]],gravel)
  enclosure([[-2025,-7602],[-2021,-7591],[-2017,-7580],[-2011,-7565]])
  const lion=house(-1977.4,-7543.6,-1968.4,-7538.3,10.03,5.35,2.38,'sds',slate)
  inn(lion,'RED LION',red)
  sash(lion,0,4.14,1.01,1.38)
  const north=face(lion,-lion.w/2,-5.01,-pi/2)
  for(const x of [-2.52,2.52]){
    opening(north,x,1.51,1.24,1.43,3)
    sash(north,x,4.14,1.1,1.44)
  }
  range(-1967.9,-7539.2,-1963.7,-7536.8,5.15,4.15,2.42,slate)
  range(-1956,-7539,-1952,-7549,3.42)
  range(-1956,-7567,-1962,-7564.6,11.21,3.27,2.2)
  parcel([[-2000,-7551],[-1982,-7559],[-1965,-7563],[-1954,-7548],[-1966,-7534]],gravel)
  enclosure([[-1965,-7535],[-1954,-7539],[-1949,-7550],[-1937,-7547],[-1940,-7529]])
  // South side of High Street, then the fruit grounds numbered 207
  // and 205. A gap separates the two blocks of cottages on the sheet.
  house(-1931,-7576,-1939,-7573,9.28,5.49,2.14,'sds',slate,brick)
  house(-1918,-7580.9,-1931,-7576,8.36,5.3,2.53,'sdssds',slate,brick)
  house(-1901,-7587.3,-1918,-7580.9,9.07,5.1,2.52,'sdwcds',tiles)
  range(-1910,-7565,-1906,-7558,4.61)
  orchard(fruit,-1863,-7595,2,6,13,11)
  orchard(fruit,-1720,-7628,6,7,11,12)
  orchard(fruit,-1632,-7691,2,5,11,12)
  hedge(g,[[-1946,-7550],[-1936,-7548],[-1890,-7564],[-1899,-7587]])
  hedge(g,[[-1730,-7634],[-1654,-7664],[-1612,-7564],[-1687,-7536],[-1730,-7634]])
  hedge(g,[[-1884,-7593],[-1851,-7534],[-1816,-7542],[-1847,-7609]])
  hedge(g,[[-1767,-7639],[-1713,-7659],[-1654,-7684],[-1621,-7709]],1.04)
}

function pickets(a,b,A,B){
  const f=run(a,b,A,B)
  for(let x=.1-f.w/2;x<f.w/2;x+=.187)f.box(x,.5,0,.104,1.31,.065,cream)
  for(const y of [.21,.94])f.box(0,y,-.066,f.w,.077,.085,cream)
  f.obstacle(0,0,f.w,.15)
}

// Appraisal pp.48–52, incl. the 1875 plan, two early C20 postcards
// looking up the lane and details of the little brick arch to 36–38.
function crown(g){
  house(-2055,-7483.1,-2056.6,-7488.4,11.1,4.86,2.42,'wd')
  house(-2050.3,-7473.9,-2053.4,-7483.7,11.14,4.91,2.46,'wdc')
  range(-2066,-7478,-2082,-7474,4.53)
  range(-2081,-7478,-2086,-7476,3.85)
  range(-2088,-7477,-2100,-7475,3.55)
  range(-2105,-7474,-2122,-7471,4)
  house(-2077.2,-7496.2,-2090,-7493.6,6.81,4.94,2.5,'sdcs',slate)
  range(-2100,-7487,-2090,-7491,2.27)
  const pair=house(-2039.4,-7453,-2045.1,-7469.1,7.35,5.57,2.58,'cwddwc',tiles)
  for(const x of [-4.26,4.26]){
    arch(pair,x,2.19,.89,.21,.14,.16,brick)
    arch(pair,x,5.19,.63,.13,.12,.14,brick)
  }
  range(-2037,-7442,-2044,-7441.4,3.63)
  house(-2032,-7423,-2033.3,-7438.5,5,4.88,2.38,'dwwd',slabs)
  range(-2031,-7410.3,-2031.6,-7421.1,3.26)
  house(-2031.2,-7396.4,-2031.5,-7410.3,6.12,4.75,2.61,'cdwdc')
  house(-2046,-7400.4,-2037.5,-7400.4,6.48,4.67,2.55,'wdw')
  range(-2053,-7389,-2053,-7402,5.14)
  pickets(-2029.3,-7401,-2029.5,-7409)
  enclosure([[-2032,-7439],[-2031,-7431],[-2030.5,-7428]],.71)
  enclosure([[-2030.4,-7426],[-2029.5,-7412]],.79)
  const row=run(-2039.45,-7370.3,-2039.45,-7389.1)
  passage(row,5.46,4.93,2.48,.91,2.09,.47,stone)
  arch(row,0,2.09,1.01,.53,.224,.21,brick)
  for(const x of [-7.64,-4.88,-2.5,0,4,7.12])opening(row,x,3.89,1.18,1.13,2)
  for(const x of [-5.86,-1.98,2.19])door(row,x,1,2.24,paint)
  for(const x of [-7.83,-3.93,4.48,7.42])opening(row,x,1.48,1.33,1.29,2)
  for(const x of [-8.6,-3.08,5.84])stack(row,x,7.18,-2.73,2,brick)
  house(-2058.1,-7374.5,-2058,-7384.7,6.58,5.08,2.23,'dwwd',slate)
  path([[-2025,-7379.7],[-2058,-7379.7]],1.53)
  range(-2075,-7380,-2075,-7391,7.18)
  enclosure([[-2053,-7389],[-2030,-7390],[-2029.8,-7381.2]])
  enclosure([[-2029.8,-7378.4],[-2029.9,-7371],[-2039,-7371]])
  parcel([[-2030,-7390],[-2030,-7370],[-2039,-7370],[-2039,-7390]],lawn)

  // Exeter House, NHLE 1291049, appraisal pp.51,79. Double depth,
  // shallow pitched slate behind the parapet, before the surgery.
  const exeter=house(-2035.7,-7349.8,-2035.5,-7359.4,10.57,6.43,2.78,'sds',slate,stone,stone)
  sash(exeter,0,5.23,1.1,1.44)
  exeter.box(0,2.77,.54,2.1,.22,1.19,trim)
  exeter.box(0,2.49,.14,1.03,.31,.08,'#445056')
  for(const k of [-1,1]){
    exeter.beam(k*.83,2.16,.12,k*.83,2.66,.86,.173,stone)
    exeter.box(k*4.01,9.38,-5.28,.96,.65,.76,brick)
  }
  for(const y of [3.2,6.29,6.85])exeter.box(0,y,.05,9.83,.2,.29,trim)
  exeter.box(0,6.54,-.08,9.61,.55,.33,stone)
  for(const x of [-3.2,0,3.2])for(const y of [2.53,6.07])exeter.box(x,y,.136,.24,.31,.27,trim)
  range(-2056.7,-7353.1,-2046.4,-7353,5.45)
  range(-2052,-7360.1,-2052,-7369.8,5.33)
  path([[-2025,-7354],[-2036,-7354.6]],1.93)
  parcel([[-2030,-7370],[-2030,-7340],[-2057,-7342],[-2057,-7369]],lawn)
  enclosure([[-2029.9,-7368],[-2029.9,-7356]],1.35)
  enclosure([[-2029.9,-7352.6],[-2030,-7340],[-2056,-7342],[-2056,-7352]],1.29)
  for(const p of [[-2040,-7496,8],[-2044,-7476,7],[-2048,-7449,8],[-2043,-7415,8],[-2035,-7386,7],
    [-2033,-7365,9],[-2058,-7347,9],[-2079,-7357,8],[-2091,-7349,9]])tree(g,...p)
}

// OS plots 283, 297–298. The thatched cottages following the bend
// burnt down in 1911 (appraisal §8.2). At the Court House keep the
// two differently pitched wings and the square rear stair (§8.5).
function grove(g,fruit){
  cottage(-2041.8,-7300.6,-2034.2,-7320.8,5.31,3,3.47,stone,thatch)
  enclosure([[-2034,-7322],[-2032,-7321],[-2036,-7306],[-2038,-7301]])
  enclosure([[-2040,-7299],[-2046,-7301],[-2050,-7287],[-2042,-7286],[-2039,-7287]],1.55)
  const court=house(-2052,-7292,-2048.9,-7301.3,7.04,4.66,3.48,'wcdw',slabs)
  for(const x of [-2.6,2.6])dormer(court,x,4.66,slabs)
  const wing=house(-2078,-7308,-2055.8,-7301.5,6.45,4.57,2.97,'wcwdcw',slabs)
  wing.box(1.97,2.71,.19,1.82,.15,.58,trim)
  range(-2061.5,-7297.7,-2058.2,-7296.5,4.18,5.25,2.1,slabs)
  range(-2089.4,-7312.3,-2078.3,-7308.2,5.9,3.32,2.48)
  range(-2102,-7316.5,-2089.4,-7312.3,4.1)
  parcel([[-2090,-7312],[-2056,-7300],[-2065,-7281],[-2100,-7292]],gravel)
  range(-2099,-7293,-2095,-7304,7.1,4.02,2.92,slabs)
  range(-2107,-7294,-2103,-7310,6.89,3.78,2.68)
  range(-2073,-7281.6,-2099,-7291,3.82)
  range(-2059,-7278,-2071,-7281,3.35)
  // Grove Farm. KDHS 1916 photo (appraisal p.50) shows two pairs
  // of sashes, high end stacks, a small porched door and pale palings.
  const farm=house(-2050.2,-7260.4,-2048.7,-7271.4,6.8,5.42,2.58,'sds',slabs)
  pediment(farm,0,2.53,2.12,.61)
  for(const k of [-1,1])farm.box(k*.81,1.21,.62,.15,2.6,.15,timber)
  farm.box(0,2.48,.56,1.91,.14,1.44,slabs)
  house(-2057.3,-7260.4,-2068.7,-7262.5,5.61,4.79,2.36,'cdc')
  range(-2052,-7272,-2052,-7278,6.62)
  range(-2058,-7245.5,-2066,-7247.6,8.74,3.83,2.63,slabs)
  range(-2085,-7254,-2096,-7258,5.43)
  pickets(-2047.7,-7263.9,-2046.5,-7272)
  pickets(-2048.3,-7260.9,-2049,-7256)
  path([[-2044,-7262],[-2046.7,-7262.7],[-2049.6,-7265.9]],1.54)
  path([[-2072,-7287],[-2055,-7284]],3.21)
  parcel([[-2090,-7283],[-2050,-7273],[-2055,-7247],[-2098,-7257]],gravel)
  hedge(g,[[-2051,-7250],[-2058,-7211],[-2095,-7228],[-2089,-7256]])
  hedge(g,[[-2102,-7318],[-2112,-7277],[-2130,-7244],[-2164,-7250],[-2150,-7354],[-2098,-7346]],1.46,'overgrown',-1)
  orchard(fruit,-2143,-7344,5,6,8.8,10.3,-.21)
  for(const p of [[-2037,-7330,7],[-2044,-7287,8],[-2035,-7258,9],[-2047,-7247,8],[-2069,-7318,8]])tree(g,...p)
}

// The late C19 brick terraces on Lyne Road (appraisal §4.3) face
// the lane. Farther west the long courts and workshops lie at right
// angles. Their uses, subdivision and roof treatments are approximate.
function lyneRoad(g,fruit){
  house(-2112.9,-7536,-2097.1,-7538.2,8.24,5.47,2.35,'sdsdsd',slate,brick)
  house(-2092,-7538.6,-2082.5,-7539.9,9.64,5.57,2.29,'sdds',slate,brick)
  house(-2082.5,-7539.9,-2071.8,-7541.4,9.98,5.42,2.41,'sdss',slate,brick)
  for(const [a,b] of [[-2108,-7545.2],[-2101,-7546.2],[-2089,-7549],[-2077,-7551]]){
    range(a,b,a+3,b-.45,3.38,3.02,1.36,slate)
  }
  range(-2149,-7556.4,-2126,-7561.7,6.64,3.17,2.21)
  range(-2151,-7557.2,-2158,-7579.4,5.83,3.07,1.95)
  range(-2165,-7562.2,-2160,-7563.7,10.43,3.03,2.15)
  range(-2170.3,-7537.4,-2174.2,-7562.1,4.8,3.4,2.19,slate)
  range(-2192,-7573,-2184,-7539,8.08,3.54,2.49,slabs)
  range(-2201,-7540,-2202.6,-7546,6.3)
  range(-2209,-7533.7,-2215,-7566.3,6.84,3.64,2.5)
  range(-2214,-7561,-2206,-7563,6.13)
  range(-2240,-7583,-2216,-7591,6.21)
  parcel([[-2222,-7569],[-2160,-7585],[-2147,-7536],[-2211,-7532]],gravel)
  path([[-2178,-7529],[-2180,-7544],[-2186,-7577]],3.26)
  path([[-2147,-7528],[-2151,-7542],[-2158,-7560]],2.94)
  hedge(g,[[-2178,-7598],[-2228,-7582],[-2284,-7570],[-2258,-7525],[-2214,-7533]])
  orchard(fruit,-2266,-7569,4,4,9.2,10.8,.42)
  for(const p of [[-2247,-7532,9],[-2232,-7540,8],[-2225,-7550,9],[-2171,-7583,7],
    [-2162,-7587,7],[-2139,-7576,7],[-2125,-7573,11],[-2129,-7587,9]])tree(g,...p)
  // Southern court, plot 223, behind the cottages at the western end.
  house(-2235.7,-7516.1,-2257.7,-7512.6,5.63,4.69,2.43,'wddcwdcd',tiles)
  house(-2200.8,-7521.6,-2208.5,-7520.7,6.33,4.91,2.27,'cdw')
  range(-2252.6,-7491.8,-2255.4,-7505,3.27)
  range(-2237,-7493.3,-2226.2,-7496.2,4.12)
  house(-2224.8,-7493.3,-2204.6,-7497.9,9.83,5.23,2.4,'wcdcdcw',slate)
  house(-2194.8,-7493.6,-2197.4,-7503.3,6.22,4.89,2.45,'cdc')
  house(-2192,-7487,-2194.1,-7494,6.11,4.56,2.37,'wd')
  house(-2188.2,-7467.2,-2192.9,-7484.6,7.65,4.82,2.65,'cdcwdc')
  range(-2218,-7451,-2219,-7455,5.06)
  range(-2208,-7450.5,-2200,-7453.5,4.27)
  range(-2177,-7464,-2178,-7472,4.58)
  range(-2165,-7469,-2150,-7472,3.57)
  range(-2136,-7471.8,-2124,-7473.2,3.61)
  parcel([[-2201,-7511],[-2144,-7515],[-2142,-7472],[-2191,-7469]],gravel)
  hedge(g,[[-2260,-7508],[-2257,-7490],[-2260,-7460],[-2198,-7475]])
  hedge(g,[[-2200,-7454],[-2160,-7442],[-2149,-7447],[-2147,-7470]])
  path([[-2226,-7525],[-2224,-7514],[-2228,-7492]],2.15)
  // Last isolated cottage and outshot, plot 214, by the western bend.
  house(-2381,-7536,-2370,-7535.1,8.49,4.87,2.44,'cdw')
  range(-2370,-7535.1,-2362,-7534.5,4.91)
  hedge(g,[[-2394,-7543],[-2392,-7555],[-2381,-7559],[-2366,-7557],[-2339,-7542],[-2342,-7533]])
  tree(g,-2386,-7551,9)
  tree(g,-2367,-7549,11)
}

// Kidlington Green was enclosed in 1818. Across Oxford Road from
// the long orchard and the rear of the Red Lion, the small pair on
// plot 279 faces the road across short gardens.
function oldGreen(g,fruit){
  house(-1871.7,-7440.3,-1865.3,-7431,7.26,5.38,2.46,'sdds',slate,brick)
  range(-1855.7,-7447.2,-1851.1,-7440.8,4.13)
  hedge(g,[[-1875,-7444],[-1848,-7463],[-1835,-7443],[-1862,-7426]],1.05)
  path([[-1882,-7437],[-1874,-7436],[-1868,-7436]],1.87)
  tree(g,-1845,-7443,8)
  tree(g,-1876,-7469,7)
  orchard(fruit,-2038,-7520,4,4,12.2,10.84)
  parcel([[-2042,-7527],[-2001,-7537],[-1968,-7520],[-2032,-7457]],pasture)
  hedge(g,[[-2041,-7527],[-2015,-7535],[-1990,-7533],[-1974,-7520],[-2031,-7459]],1.09,'laid')
  hedge(g,[[-2039,-7515],[-2025,-7461],[-2021,-7440],[-2020,-7379]])
  hedge(g,[[-2021,-7366],[-2022,-7318],[-2026,-7299],[-1990,-7291],[-1962,-7293],[-1826,-7330]],1.23,'laid',-1)
  range(-2000,-7291,-1990,-7290,5.8,2.47,1.24)
  hedge(g,[[-1824,-7609],[-1757,-7495],[-1831,-7444],[-1886,-7534]],1.21,'laid')
  hedge(g,[[-1759,-7643.5],[-1684,-7428]],1.22,'laid',-1)
  hedge(g,[[-1620,-7611],[-1562,-7474],[-1508,-7495]],1.18,'laid')
  for(const p of [[-2016,-7448,9],[-2018,-7438,7],[-1987,-7297,8],[-2003,-7304,9],[-1605,-7488,8]])tree(g,...p)
}

export function kidlingtonGreen(g){
  const fruit=[]
  chapelRoad(g)
  school(g)
  dog(g)
  lowerGreen(g,fruit)
  turnpike(g,fruit)
  crossroads(g,fruit)
  crown(g)
  grove(g,fruit)
  lyneRoad(g,fruit)
  oldGreen(g,fruit)
  fruitTrees(g,fruit)
}
