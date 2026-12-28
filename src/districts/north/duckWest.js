import {store,villageRange} from './duckRanges.js'
import {dryWall as boundary} from './duckWalls.js'
import {run,face,gradedSill,brickHead,pitch,pi} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {standards,fieldEdge} from './duckCloses.js'
import {curbridgeTurn} from '../../survey/duckCloses.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {gardenHedge} from '../../landscape/v2/hedges.js'
import {farmTrack,gateWear} from '../../landscape/v2/wear.js'
import {workedField} from '../../landscape/v2/cultivation.js'
import {parcel,path,lawn,pasture,gravel,clay} from '../../landscape/cover.js'

// Ducklington OS 25-inch, W marks at parcels 189, 182 and 183.
// Approximate low stone wellheads with timber windlasses. No evidence
// for individual covers, bucket fittings or the type of winding gear.
function well(x,z,angle){
  const f=run(x-Math.cos(angle),z-Math.sin(angle),x+Math.cos(angle),z+Math.sin(angle))
  f.cyl(0,.31,0,.68,.72,1.06,'#ac9875',12)
  f.cyl(0,.88,0,.75,.75,.16,'#d2bf9e',12)
  f.cyl(0,.961,0,.53,.53,.01,'#302d25',12)
  for(const k of [-1,1])f.box(k*.61,1.3,0,.12,1.22,.15,'#62503b')
  f.cyl(0,1.69,0,.096,.096,1.62,'#594634',10,0,0,Math.PI/2)
  f.box(.82,1.53,0,.043,.36,.045,'#363733')
  f.box(.93,1.36,0,.27,.053,.053,'#50412f')
  f.cyl(.1,1.31,0,.022,.022,.76,'#998360',6)
  f.obstacle(0,0,1.42,1.42)
}

// The quick follows the surveyed ground. Keep short obstacle spans
// between each pair of mapped corners, including both gate stops.
export function hedge(points,h=1.22){
  gardenHedge(points,h,.79)
  for(let j=1;j<points.length;j++){
    const [a,b]=points[j-1],[x,z]=points[j]
    const n=Math.ceil(Math.hypot(x-a,z-b)/6)
    const at=i=>[a+(x-a)*i/n,b+(z-b)*i/n]
    for(let i=0;i<n;i++){
      const f=run(...at(i),...at(i+1))
      f.obstacle(0,0,f.w,.79)
    }
  }
}

// SP3408. Separate small enclosures open to the turnpike. The
// south-west corner of 214 is an elbow, not a second roof. The marks
// across the walls are braces. Positions of the openings are inferred.
function pitRoad(){
  const timber='#62513b',iron='#383833'
  const lodge=villageRange('moors-store',[-15819.76,-1962.64,-15814.11,-1965.38],
    3.27,2.54,1.33,'#795e49',{gableEnds:[-1],source:'OS SP3408 214, corner by GP.',
      inferred:'Store use, paired doors, slit in blind road end, roof pitch and materials.'})
  const sill=gradedSill(lodge,-.662,2.252)
  lodge.front.door({id:'cart',x:-.662,sill,width:2.252,height:2.1,paint:timber,kind:'boarded',paired:true})
  lodge.box(-.662,sill+2.208,.047,2.766,.192,.196,timber)
  for(const k of [-1,1]){
    for(const y of [.433,1.763])lodge.box(-.662+k*.653,sill+y,.021,.916,.061,.056,iron)
    lodge.front.opening({id:'vent-'+k,x:1.853+k*.311,y:1.65,width:.192,height:.673,kind:'fixed',lights:1,rows:1})
  }
  lodge.gables[-1].opening({id:'air',x:0,y:2.901,width:.213,height:.54,kind:'fixed',lights:1,rows:1})
  const p=(x,z)=>lodge.point(x,z)
  boundary([p(-3.146,0),p(-3.146,1.264)],.89)
  boundary([p(-3.146,4.57),p(-3.146,19.65),p(7.09,19.65),p(7.09,-3.27),p(3.146,-3.27)],.89)
  boundary([p(-3.146,5.51),p(3.72,5.51)],.79)
  path([[-15830,-1955.4],p(-5.24,2.828),p(-1.03,2.766),p(-.662,.17)],2.15,gravel)

  const byre=villageRange('gravel-byre',[-15791.53,-1899.04,-15784.60,-1903.31],
    3.71,2.57,1.56,'#777163',{gableEnds:[-1],source:'OS SP3408 213, opposite gravel pit.',
      inferred:'Stock entry, boarded loft, window and rear ventilation. Red brick repairs inferred.'})
  byre.front.door({id:'yard',x:-1.979,width:1.537,sill:gradedSill(byre,-1.979,1.537),
    height:1.995,kind:'boarded',paint:timber,paired:true})
  brickHead(byre,-1.979,2.11,1.54)
  byre.front.opening({id:'high',x:1.66,y:1.701,width:1.139,height:.762,kind:'fixed',lights:3,rows:2})
  brickHead(byre,1.66,2.085,1.14)
  byre.gables[-1].door({id:'loft',x:0,sill:2.396,width:.866,height:1.028,kind:'boarded',paint:timber})
  for(const x of [-2.84,-1.96,2.35])byre.back.opening({id:'vent-'+x,x,y:1.737,
    width:.242,height:.53,kind:'fixed',lights:1,rows:1})
  boundary([[-15788.11,-1901.15],[-15779.64,-1884.17],[-15789.35,-1878.63]],.81)
  path([[-15799,-1893],[-15792,-1893.7],byre.point(-1.979,4.31),byre.point(-1.979,.34)],2.016,gravel)

  pitShelter()
}

// Isolated square hatch clear of the 268 boundary. Set the wider
// open bay towards the pit and the lock-up to the road end. Only the
// footprint survives on the plan. Shelter, bin and uses inferred.
function pitShelter(){
  const f=run(-15676,-1692,-15671,-1695)
  const h=2.68,d=4.49,edge=f.w/2,post=.599,timber='#6b533c'
  const rubble=material('rubble','#b9aa91'),plank=material('wood','#715944')
  const model=building(f,{id:'ducklington/sand-pit-shelter',period:1913,
    width:f.w,depth:d,eaves:h,wall:rubble,roof:{rise:1.774,cover:'#6b706d'},
    source:'OS SP3408 plot 268, sand pit.',inferred:'Open front, lock-up, timber bin, materials.'})
  f.footprint(0,-d/2,f.w,d)
  const rear=model.elevation('rear',face(f,0,-d,pi),{base:-.71,skin:true})
  rear.opening({id:'air',x:-1.63,y:2.039,width:.63,height:.425,kind:'fixed',lights:2,rows:1})
  f.box(0,.985,-d+.213,f.w,h+.71,.125,rubble)
  f.obstacle(0,-d+.14,f.w,.28)
  for(const k of [-1,1]){
    f.box(k*(edge-.143),.985,-d/2,.286,h+.71,d,rubble)
    f.obstacle(k*(edge-.143),-d/2,.286,d)
  }
  const width=edge-post-.286
  const end=model.elevation('lock-up',face(f,post+width/2,-.19),{base:-.23,skin:true,width,wall:plank})
  end.door({id:'store',x:.083,width:1.038,height:1.976,sill:gradedSill(end,.083,1.038),paint:'#493928',kind:'boarded'})
  f.box(post+width/2,.985,-d/2-.07,width,h+.71,d-.545,plank)
  f.obstacle(post+width/2,-d/2,width,d)
  f.box(post,h/2,-.184,.178,h,.184,timber)
  f.box(post,.095,-.184,.319,.691,.318,'#c7b497')
  f.obstacle(post,-.184,.319,.318)
  f.box(0,h-.118,-.158,f.w,.241,.211,timber)
  f.beam(post,1.753,-.158,post-.923,h-.101,-.158,.154,timber)
  f.beam(-edge+.101,1.942,-.158,-edge+.91,h-.101,-.158,.141,timber)
  pitch(f,0,h,-d/2,f.w,d,1.774,'#6b706d',rubble)
  for(const k of [-1,1])f.box(-1.002+k*1.11,.344,-3.25,.134,1.243,1.706,timber)
  for(let i=0;i<4;i++)f.box(-1.002,.099+.183*i,-2.41,2.263,.175,.13,'#846041')
  f.box(-1.002,.211,-3.18,2.207,.879,1.414,'#a38b5f')
  f.obstacle(-1.002,-3.25,2.364,1.71)
}

export function duckWest(g){
  westernFields(g)
  pitRoad()
  // SP3408. EA DTM and DSM checked against the OS cottage courts.
  // Small hatched returns are interpreted as stores and washhouses.
  store('lane-washhouse',[-15709,-1615,-15705,-1618],2.52,2.12,1.05)
  store('lane-outbuilding',[-15664,-1566,-15659,-1561],3.36,2.42,1.43,'#746957')
  parcel([[-15734,-1624],[-15695,-1654],[-15674,-1619],[-15709,-1596]],lawn)
  workedField({use:'pasture',points:[[-15695,-1592],[-15674,-1612],[-15655,-1581],[-15674,-1565]]})
  boundary([[-15733,-1620],[-15711,-1598],[-15695,-1582]],.88)
  boundary([[-15716,-1604],[-15712.31,-1606.88]],.77)
  boundary([[-15709.44,-1609.31],[-15705,-1613]],.77)
  fieldEdge(g,[[-15735,-1628],[-15710,-1649],[-15699,-1656]],1.05)
  fieldEdge(g,[[-15677,-1562],[-15648,-1539],[-15622,-1521]])
  for(const p of [[-15722,-1626.1,-.66],[-15699,-1624.65,-.66],[-15694,-1605.1,.71],
    [-15668,-1571,.71],[-15473,-1424,.37],[-15441,-1409,.39],[-15382,-1382,.4],
    [-15336.33,-1312,.4],[-15337.2,-1275.8,.4]])well(...p)

  // Gardens divided by the two lanes through the chapel plots.
  store('chapel-north',[-15448,-1471,-15439,-1467],4.3,2.32,1.57)
  store('chapel-west',[-15469,-1398,-15463,-1395],3.46,2.34,1.13)
  store('manor-yard',[-15366,-1357,-15362,-1355],3.14,2.33,1.11)
  parcel([[-15485,-1438],[-15424,-1413],[-15436,-1374],[-15497,-1402]],lawn)
  parcel([[-15417,-1411],[-15391,-1401],[-15405,-1365],[-15430,-1374]],pasture)
  boundary([[-15490,-1438],[-15498,-1400],[-15473,-1390]],.92)
  boundary([[-15420,-1410],[-15429,-1389]],.79)
  fieldEdge(g,[[-15392,-1396],[-15403,-1362],[-15423,-1371]],.98)
  fieldEdge(g,[[-15495,-1464],[-15489,-1462]],.91)
  path([[-15449,-1441],[-15458,-1426],[-15460.55,-1419.55],[-15459.8,-1418.65],
    [-15456.55,-1417.25],[-15457,-1409],[-15449,-1404]],1.46)
  path([[-15470,-1431],[-15474,-1421],[-15488,-1407]],1.32)
  for(let i=0;i<6;i++)path([[-15488+i*2,-1414+i*.4],[-15491+i*2,-1405+i*.4]],1.17,
    {colour:i%2?'#756344':'#667337',height:i%2?0:.26})

  // Gravel and sand pits, narrow meadows and drains west of The Moors.
  // The sheet records the edges, not the excavation depths or hedge species.
  for(const points of [
    [[-15850,-1927],[-15834,-1917],[-15824,-1905],[-15837,-1901],[-15848,-1911]],
    [[-15759,-1712],[-15744,-1721],[-15748,-1696],[-15763,-1685]],
    [[-15712,-1733],[-15704,-1725],[-15708,-1707],[-15717,-1719]]
  ])parcel(points,clay)
  workedField({use:'pasture',points:[[-15785,-1898],[-15674,-1968],[-15626,-1913],[-15753,-1826]]})
  workedField({use:'hay',edge:0,priority:-1,points:[[-15716,-1748],[-15545,-1878],[-15502,-1834],[-15684,-1668]]})
  for(const line of [
    [[-15836,-1959],[-15814,-1910],[-15796,-1871],[-15757,-1793]],
    [[-15752,-1784],[-15731,-1739]],[[-15712.5,-1714],[-15689.1,-1664]],
    [[-15811,-1882],[-15784,-1821],[-15756,-1762]],
    [[-15740,-1729],[-15702,-1649]],
    [[-15773,-1908],[-15673,-1974],[-15613,-2011]],
    [[-15748,-1826],[-15629,-1917],[-15519,-1997]],
    [[-15706,-1761],[-15605,-1839]],[[-15597,-1841],[-15549,-1877]],
    [[-15682,-1663],[-15574.8,-1750.28]],[[-15554,-1768],[-15490,-1821]],
    [[-15677,-1642],[-15653,-1593],[-15641,-1574]],
    [[-15632,-1577],[-15575,-1616]],[[-15561,-1626],[-15519,-1656]],
    [[-15635,-1569],[-15582,-1516]],
    [[-15644,-1574],[-15561,-1504]],[[-15551,-1499],[-15502,-1479]],
    [[-15598,-1459],[-15615,-1420]],[[-15619,-1411],[-15642,-1346],[-15664,-1297]],
    [[-15612,-1454],[-15623,-1432]]
  ])fieldEdge(g,line,1.22,1,'laid',.79)
  standards(g,[[-15839,-1948,8],[-15823,-1925,6],[-15776,-1851,9],[-15762,-1838,7],
    [-15756,-1828,6,'birch'],[-15726,-1718,7],[-15699,-1661,9],[-15717,-1611,5],
    [-15663,-1618,8],[-15651,-1591,6],[-15635,-1583,9],[-15626,-1589,5],
    [-15617,-1598,8],[-15589,-1613,10,'oak'],[-15562,-1636,7],[-15588,-1525,6],[-15642,-1545,7],[-15594,-1499,8],[-15558,-1499,5],[-15489,-1413,5],
    [-15418,-1394,6],[-15414,-1389,5],[-15410,-1384,6],[-15395,-1410,7]])
}

// The triangular greens at the Curbridge turn (188) and by the
// school carry G.P. on the Ducklington plate. Destinations from
// WODC Ducklington appraisal p.2. Board design and wording inferred.
function guidePost(a,b,arms){
  const f=run(a-1,b,a+1,b)
  f.box(0,1.34,0,.198,3.51,.192,'#d2c5a9')
  f.cyl(0,3.15,0,.123,.15,.23,'#423e36',8)
  f.ball(0,3.34,0,.152,.158,.15,'#d7cbac')
  f.obstacle(0,0,.22,.22)
  for(const [i,[name,angle]] of arms.entries()){
    const board=face(f,0,0,-angle),y=2.91-i*.257
    board.box(.84,y,0,1.62,.219,.082,'#d8cdb1')
    for(const k of [-1,1])board.sign(name,.86,y,k*.046,1.41,.186,'#d8cdb1','#362f25',k>0?0:Math.PI)
  }
}

// OS 25-inch 177, 187–191 and 139–141a. Keep the long straight
// divisions of the open arable land west of the village. Crops,
// standards, access breaks and hedge versus ditch are inferred.
function westernFields(g){
  guidePost(-15575,-1490,[['WITNEY',-2.38],['CURBRIDGE',2.65],['STANDLAKE',.42]])
  guidePost(-15182,-1053,[['WITNEY',-1.88],['ASTON',2.1],['STANDLAKE',1.29]])
  workedField({use:'arable',points:[[-15952,-1624],[-15747,-1626],[-15621,-1534],[-15700,-1436]]})
  workedField({use:'arable',points:[[-15989,-1438],[-15705,-1263],[-15739,-1212],[-15989,-1207]]})
  parcel([[-15618,-1524],[-15579,-1490],[-15608,-1468],[-15629,-1421],[-15658,-1476]],lawn)
  workedField({use:'pasture',points:[[-15614,-1420],[-15591,-1471],[-15573,-1478],[-15489,-1441],[-15502,-1402]]})
  farmTrack([[-15610,-1445],[-15557,-1432],[-15514,-1424],[-15509,-1442]],1.52)
  farmTrack([[-15628,-1521],[-15620,-1507],[-15602,-1497],[-15585,-1489]],1.65)
  workedField({use:'arable',edge:6,points:[[-15713,-1206],[-15658,-1306],[-15618,-1410],[-15499,-1394],
    [-15416,-1361],[-15365,-1310],[-15361,-1228],[-15311,-1197],[-15493,-940],
    [-15640,-743],[-15780,-803],[-15940,-881]]})
  workedField({use:'stubble',points:[[-15991,-1189],[-15747,-1197],[-15819,-1068],[-15987,-865]]})
  workedField({use:'pasture',points:[[-15309,-1191],[-15296,-1163],[-15287,-1152],[-15297,-1109],
    [-15255,-1077],[-15230,-1105],[-15208,-1087],[-15252,-968],
    [-15323,-892],[-15452,-975]]})
  workedField({use:'arable',edge:4,points:[[-15460,-974],[-15324,-881],[-15445,-762],[-15488,-695],
    [-15643,-736]]})
  workedField({use:'plough',points:[[-15642,-730],[-15503,-675],[-15600,-556],[-15749,-591]]})
  // SP3507 shows a single straight line from 263 to the corner of
  // 138 and on below 133. The county ducklingtonLines owns that hedge.
  workedField({use:'arable',edge:1,points:[[-15466,-687],[-15434,-741],[-15316,-663],
    [-15227,-607],[-15132,-550],[-15477,-552]]})
  for(const line of [
    [[-15929,-1525],[-15893,-1604],[-15701,-1434],[-15622.7,-1534.4]],
    [[-15630,-1521],[-15660,-1476],[-15653,-1457],[-15629,-1419]],
    [[-15628,-1417],[-15658,-1332],[-15703,-1242],[-15727,-1211],[-15739,-1210]],
    [[-15693,-1242],[-15722,-1199],[-15739,-1199]],
    [[-15983,-1436],[-15705,-1262]],
    [[-15739,-1199],[-15818,-1069],[-15936,-940],[-15989,-899]],
    [[-15317,-1187],[-15457,-981],[-15455,-976],[-15323,-883]],
    [[-15461,-973],[-15495,-929],[-15648,-737],[-15493.9,-676.53]],
    [[-15648,-737],[-15693,-758],[-15716,-764],[-15780,-805]],
    [[-15471,-670],[-15477,-596],[-15482,-553]],
    [[-15484,-669],[-15490,-598],[-15494,-553]],
    [[-15472,-684],[-15462,-703],[-15434,-741],[-15381,-800],[-15327,-861]],
    [[-15481,-701],[-15445,-755],[-15321,-885]]
  ])fieldEdge(g,line,1.03,1,'laid',.79)
  farmlandV2(g,curbridgeTurn)
  gateWear({from:[-15743,-1210],to:[-15739,-1210]},curbridgeTurn.paths)
  gateWear({from:[-15743,-1199],to:[-15739,-1199]},curbridgeTurn.paths)
  standards(g,[[-15634,-1501,7],[-15659,-1477,9,'elm'],[-15628,-1418,8],
    [-15596,-1460,8],[-15639,-1357,7],[-15668,-1308,8],[-15719,-1223,10,'oak'],
    [-15743,-1198,8],[-15778,-1208,6],[-15807,-1197,8],[-15874,-1205,9],
    [-15943,-1207,8],[-15456,-976,9,'elm'],[-15373,-921,7],[-15321,-886,7],
    [-15481,-699,6],[-15488,-683,7],[-15469,-674,7],[-15495,-677,7],
    [-15614,-896,7,'birch'],[-15621,-892,8,'oak'],[-15624,-886,6,'hazel']])
}
