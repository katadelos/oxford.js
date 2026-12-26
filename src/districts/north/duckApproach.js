import {Color,Vector3} from 'three'
import {villageHedge} from './duckHedges.js'
import {shrub} from './ducklington.js'
import {dryWall as boundary} from './duckWalls.js'
import {building} from '../../architecture/building.js'
import {run,face,pi,sides,pitch,gradedSill} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {gableFace,wallInfill} from '../../architecture/gable.js'
import {mouldings} from '../../architecture/nearby.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {roundel} from '../../architecture/gothic/tracery.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {section} from '../../architecture/profiles.js'
import {tree} from '../../landscape/trees.js'
import {path,parcel,pasture,gravel} from '../../landscape/cover.js'
import {cottage,store,stack,villageRange,light} from './duckRanges.js'

const slab='#787164',thatch='#978565',tile='#86543e',slate='#54595e',ivory='#e7dcc5'
const trim='#dbcca9',oak='#56402c',iron='#373633',green='#354e41'
const wall=material('rubble','#beae94')

// OS 25-inch SP3507 / SP3408, c.1913. The little ranges beside the
// western lane and the individual court divisions follow the plan.
// House splits, stable uses, fenestration and roof coverings inferred.
export function approach(g){
  bellApproach()
  littleDucklington()
  cottage('lane-west',[-15731.22,-1621.43,-15707.86,-1643.49],4.31,4.52,2.21,'wdwwdwwdw','wwwwww',slate,'lcr')
  cottage('lane-east',[-15665.41,-1584.44,-15678.04,-1562.74],4.79,4.75,2.46,'wdwwdwwdw','wwwwww',slab,'lcr')
  store('lane-store',[-15690,-1589,-15680,-1577],4.31)
  path([[-15668,-1615],[-15680,-1609],[-15701,-1598],[-15710.9,-1608.1],
    [-15723.76,-1621.1],[-15727.13,-1624.84]],2.23)
  path([[-15710,-1613],[-15687,-1634],[-15683,-1643]],2.33)
  path([[-15669,-1589],[-15676,-1577],[-15690,-1573]],2.67)
  chapel()
  const shed=store('chapel-store',[-15459.74,-1443.6,-15456.6,-1450.97],4.18)
  light(shed.back,'lane',.34,1.58,.92,.81)
  witneyCottages()
  store('chapel-yard',[-15461,-1418,-15467,-1406],3.92)
  store('west-byre',[-15457,-1392,-15465,-1396],4.39)
  tristram()
  store('lane-byre',[-15433,-1377,-15429,-1387],3.71)
  cottage('witney-sash',[-15375.4,-1389.7,-15387.17,-1394.52],5.72,5.01,2.83,'sds','sss',slab)
  store('west-store',[-15386,-1350,-15382,-1358],3.99)
  store('east-store',[-15358,-1358,-15356,-1367],4.65)
  // The lost group on the back lane and its own well. The PH
  // lettering lies next to this group but belongs to 267 farther north.
  const south=cottage('court-south',[-15366,-1318.5,-15349.45,-1309.85],7.99,4.58,2.91,
    'wwdww','wwww',slab,'lr',{gableEnds:[-1]})
  light(south.gables[-1],'attic',0,5.61,.766,.91)
  const at=(x,z)=>south.survey(x,z)
  cottage('court-west',[...at(13.31,0),...at(13.31,-20.97)],3.98,4.79,2.47,'wdwwdw','wwww',slab,'lc')
  store('court-back',[...at(.41,-18.59),...at(9.33,-18.59)],2.61,2.54,1.38,slate)
  store('court-washhouse',[...at(-1.51,-11.74),...at(-5.69,-11.74)],3.75,2.48,1.41)
  store('court-well-house',[-15336.02,-1307.16,-15339.71,-1308.45],3.53,2.31,1.24,slate)
  path([[-15312,-1329],[-15328,-1327],[-15336,-1326],[-15339,-1319]],2.36)
  boundary([[-15317,-1311],[-15329,-1314],[-15342.45,-1316.7]],.83)
  store('court-store',[-15327,-1335.8,-15315,-1335.1],4.72)
  store('court-north',[-15327,-1389,-15323,-1398],3.73)
  store('benchmark-shed',[-15320.55,-1381.3,-15319.1,-1390.4],3.82,2.34,1.2,slate)
  stricklandArms()
  const opposite=cottage('inn-opposite',[-15302.17,-1324.1,-15298.24,-1349.41],6.27,4.69,2.66,'wdwwdwwdw','wwwwww',slab,'lcr',{gableEnds:[-1]})
  light(opposite.gables[-1],'end',1.32,3.47,1.07,1.18)
  light(opposite.gables[-1],'attic',0,5.46,.72,.87)
  store('opposite-stable',[-15292,-1332,-15288,-1346],4.15)
  store('opposite-shed',[-15303,-1316,-15302,-1320],5.11)
  cottage('bend-north',[-15322,-1285,-15340,-1290],4.36,4.83,2.39,'wdwwdw','wwww',slate)
  cottage('bend-middle',[-15306.71,-1258.39,-15328.68,-1271.47],4.99,4.67,2.45,'wdwwdwwd','wwwww',slab,'lcr')
  store('bend-stable',[-15330,-1264,-15336,-1254],4.23)
  store('bend-store',[-15316,-1238,-15337,-1247],4.04)
  cottage('bend-south',[-15321,-1225,-15347,-1235],5.61,4.6,2.52,'wdwwdwwdw','wwwwww',slate,'lcr')
  manorFarmhouse()
  cottage('corner-house',[-15292.7,-1255.84,-15281.66,-1244.26],5.68,4.92,2.84,'wdww','www',slab)
  store('corner-store',[-15293,-1257,-15281,-1269],3.31)
  cottage('eastern-pair',[-15261,-1235,-15248,-1250],5.04,4.81,2.58,'wwdwdw','wwww',slab)
  store('eastern-store',[-15244,-1249,-15234,-1240],4.45)
  cottage('eastern-cottages',[-15245,-1221,-15232,-1237],4.83,4.87,2.44,'wdwwdw','wwww',tile)
  cottage('southern-row',[-15290,-1197,-15276,-1217],5.62,4.92,2.64,'wdwwdwwdw','wwwwww',slab,'lcr')
  store('southern-barn',[-15275,-1215,-15263,-1211],3.72)
  store('southern-store',[-15288,-1192,-15276,-1185],4.07)
  store('southern-byre',[-15265,-1198,-15258,-1208],3.95)
  parcel([[-15348,-1318],[-15333,-1339],[-15314,-1337],[-15319,-1299]],gravel)
  parcel([[-15284,-1182],[-15256,-1208],[-15210,-1189],[-15240,-1126],[-15284,-1157]],pasture)
  westernWalls()
  boundary([[-15303,-1291],[-15300,-1312]])
  for(const p of [[-15730,-1648,8],[-15696,-1589,9],[-15620,-1559,7],[-15495,-1408,9],
    [-15411,-1404,7],[-15399,-1395,10],[-15385,-1375,9],[-15359,-1336,8],[-15322.5,-1310.1,7],
    [-15302,-1279,7],[-15342,-1246,7],[-15270,-1235,8],[-15251,-1175,9],[-15235,-1140,7]])tree(g,...p)
}

// WODC plan p.6, No.99 in the middle of three courts. SP3529508130
// falls on this row, not on the longer cottages west of the well.
function littleDucklington(){
  const source='OS SP3408 plot 189. WODC pp.3,6,8. NHLE 1198154 (Nos.61 and 63).'
  const f=villageRange('lane-north',[-15708.7,-1620.38,-15692.07,-1633.5],4.51,3.35,2.85,thatch,
    {source,wall:material('render','#d4c4a3'),gableEnds:sides,
      inferred:'Raised eaves retained. Door positions before C20 porches, bay depth and rear openings.'})
  // No.61 has the early C19 square tripartite sash. Each entrance is
  // against the inner bay of its house, leaving the gable hearth clear.
  f.front.bay({id:'ground-1',x:-7.14,width:2.859,projection:.882,base:-.34,top:2.317,
    y:1.431,height:1.456,lights:3,columns:2,rows:4,returnLights:0,surround:'#cdb995',trim:ivory})
  f.obstacle(-7.14,.448,2.859,.897)
  for(const [x,n,paint] of [[-4.82,2,green],[3.17,4,oak]]){
    f.front.door({id:'ground-'+n,x,height:1.961,sill:gradedSill(f,x,.974),width:.974,kind:'boarded',paint})
    f.front.box(x,2.188,.037,1.473,.152,.188,oak)
  }
  for(const x of [-7.14,-2.27])halfDormer(f,x,2)
  light(f.front,'ground-3',.81,1.327,1.162,1.121)
  light(f.front,'ground-5',7.17,1.387,1.244,1.173)
  for(const [i,x] of [1.19,7.17].entries())light(f.front,'upper-'+(i+3),x,2.737,1.104,.777)
  for(const k of sides){
    const u=k*(f.w/2-.52)
    f.box(u,6.034,-2.255,.981,1.832,.729,wall)
    f.box(u,7.151,-2.255,.838,.524,.609,material('brick','#a15f43'))
    f.box(u,7.46,-2.255,.948,.154,.748,'#965737')
    f.cyl(u,7.749,-2.255,.123,.157,.461,'#955a40',9)
    light(f.gables[k],'gable',.98,3.419,.797,1.063)
    f.back.door({id:'yard-'+(k>0?0:1),x:3.91*k,width:.896,height:1.98,kind:'boarded',paint:oak})
    light(f.back,'kitchen-'+k,7.15*k,1.403,1.158,1.053)
    light(f.back,'upper-'+k,6.54*k,2.694,.931,.773)
  }
  // The southern tier thickens at its roadside end on SP3408.
  // Continue the outer roof down over a separate single-storey bay.
  const row=cottage('lane-south',[-15682.08,-1621.89,-15705.66,-1604.2],5.08,4.88,2.56,
    '--wdwwdw','wwwwww',slab,'lcr',{gableEnds:[-1]})
  light(row.gables[-1],'road-light',.894,1.36,1.215,1.158)
  light(row.gables[-1],'attic',-.032,5.732,.672,.824)
  const left=-row.w/2
  row.back.door({id:'yard-road',x:-left-4.3,width:.917,height:1.916,kind:'boarded',paint:oak})
  const bay=villageRange('little-road-bay',[...row.point(left,1.88),...row.point(left+5.68,1.88)],
    1.88,2.33,.902,slab,{gableEnds:[-1],source:'OS SP3408 BM258.9. WODC p.6.',
      inferred:'Projection height, pair of openings and roof material.'})
  light(bay.front,'front',-1.25,1.341,1.37,1.084,false,3)
  light(bay.gables[-1],'side',0,1.375,.708,.831)
  bay.front.door({id:'entry',x:1.399,width:.932,height:1.924,kind:'boarded',paint:oak})
  path([f.point(-4.82,.27),f.point(-4.82,4.21),f.point(1.08,4.69),f.point(9.36,4.21)],1.154)
  path([f.point(3.17,.37),f.point(3.17,4.38)],1.082)
}

// WODC No.93 spans the lane, not the two slighter back wings. The
// paired C20 doors and concrete tiles postdate this reconstruction.
function tristram(){
  const source='OS SP3507 plot 182. WODC plan p.6. NHLE 1183405, HW/1676 and late C19 returns.'
  const options={source,inferred:'Paired entries, joinery and stone slates before C20 alterations. Rear use inferred.'}
  const pair=villageRange('lane-pair',[-15448.67,-1388.48,-15434.04,-1383.51],
    4.98,4.74,2.586,slab,{...options,gableEnds:sides})
  for(const k of sides){
    const x=4.352*k
    pair.front.door({id:'ground-'+(k<0?3:5),x:k*.702,width:.959,height:1.977,
      sill:gradedSill(pair,k*.702,.959),kind:'boarded',paint:k<0?oak:green})
    light(pair.front,'ground-'+(k<0?1:6),x,1.391,1.571,1.195,false,3)
    light(pair.front,'upper-'+(k<0?1:4),x,3.618,1.277,1.182)
    light(pair.gables[k],'attic',-.24,5.486,.677,.767, false,1)
    const u=k*(pair.w/2-.58)
    pair.box(u,7.319,-2.49,.873,2.243,.688,material(k<0?'render':'brick',k<0?'#c0b59f':'#97583e'))
    pair.box(u,8.505,-2.49,.985,.177,.804,k<0?trim:'#9d5840')
    pair.cyl(u,8.837,-2.49,.139,.163,.522,'#9e583b',9)
    light(pair.back,'chamber-'+k,1.342*k,3.741,1.174,1.123)
    pair.back.door({id:'yard-'+(k<0?0:1),x:1.348*k,width:.849,height:1.918,kind:'boarded',paint:oak})
  }
  pair.front.box(0,2.217,.048,2.975,.209,.261,oak)
  pair.front.box(0,3.341,.038,.822,.551,.162,trim)
  pair.front.sign('HW 1676',0,3.33,.125,.717,.222,trim,'#8e785b')
  const p=(u,v)=>pair.point(u,v)
  const wing=villageRange('lane-thatch',[...p(-3.656,-4.98),...p(-3.656,-13.36)],
    4.069,2.617,1.74,slab,{...options,gableEnds:[1]})
  wing.front.door({id:'ground-2',x:-1.63,width:.935,height:1.981,kind:'boarded',paint:oak})
  light(wing.front,'ground-1',-3.139,1.438,.862,1.012)
  light(wing.front,'ground-3',1.39,1.438,1.134,1.121)
  light(wing.gables[1],'ground-4',-.34,1.437,1.177,1.077)
  stack(wing,3.546,4.357,-2.035,true)
  const back=villageRange('peartree-rear',[...p(4.901,-10.723),...p(4.901,-4.98)],
    2.823,2.446,1.036,tile,{...options,gableEnds:[-1]})
  back.front.door({id:'service',width:.846,height:1.923,x:1.24,kind:'boarded',paint:green})
  light(back.front,'yard',-1.115,1.566,.904,.789)
  const out=villageRange('peartree-outshut',[...p(5.396,2.26),...p(7.723,2.26)],
    2.26,2.427,1.097,slab,{...options,gableEnds:[-1]})
  out.front.door({id:'entry',width:.927,height:1.921,kind:'boarded',paint:oak})
  light(out.gables[-1],'side',0,1.292,.864,.874)
  path([p(0,.152),p(.12,6.71)],1.61)
}

// WODC 18/94 and SP3569007715 locate Manor Farmhouse on the south
// side of the bend, gable to the road. Distinct from the Manor House.
function manorFarmhouse(){
  const options={source:'OS SP3507 plot 181, NHLE 1368257 (late C17 and late C19 work). WODC p.7.',
    inferred:'Bay stations, outshut depth, service fenestration and gabled hood construction.'}
  const f=villageRange('bend-pair',[-15305.85,-1204.9,-15320.85,-1213.9],
    5.46,5.056,3.043,slab,{...options,gableEnds:sides})
  for(const [i,x] of [-5.031,.047,4.81].entries()){
    const width=i===2?1.216:1.72,n=i===2?2:3
    light(f.front,'ground-'+(2+i),x,1.44,width,1.377,false,n)
    light(f.front,'upper-'+(1+i),x,3.862,width,1.279,false,n)
  }
  for(const k of sides){
    const x=k*6.986
    f.front.door({id:'entry-'+k,x,width:1.067,height:2.053,sill:gradedSill(f,x,1.067),kind:'glazed',paint:green})
    const hood=face(f,x,.48,pi/2)
    pitch(hood,0,2.398,0,1.029,1.846,.637,slab,oak,[-1])
    f.box(x,2.306,.111,1.928,.18,.295,oak)
    for(const j of sides){
      f.box(x+j*.762,2.327,.476,.128,.133,.984,oak)
      f.beam(x+j*.762,1.767,.063,x+j*.762,2.303,.809,.101,oak)
    }
    stack(f,k*(f.w/2-.575),8.099,-2.73)
    stack(f,k*2.796,8.099,-2.73,true)
    light(f.gables[k],'gable',-.27,5.965,.74,.917,false,1)
    const g=face(f,k*4.744,-.346),w=1.521
    const a=f.front.elevation('attic-'+k,g,{width:w,base:5.317,top:6.661,skin:true})
    g.box(0,5.989,-.768,w,1.344,1.216,wall)
    pitch(face(g,0,-.817,pi/2),0,6.661,0,1.864,w+.086,.642,slab,wall,[-1])
    a.opening({id:'casement',x:0,y:5.977,width:1.097,height:.947,lights:2,rows:3,kind:'casement'})
    light(f.back,'upper-'+k,4.713*k,3.758,1.193,1.196)
    path([f.point(x,.18),f.point(x,2.21),f.point(-5.82,3.519)],1.023)
  }
  const at=(x,z)=>f.point(x,z)
  path([at(-5.82,3.519),at(-10.5,3.51)],1.023)
  const wing=villageRange('bend-shed',[...at(8.36,-8.18),...at(-.64,-8.18)],2.72,2.684,1.204,slab,options)
  wing.front.door({id:'yard-0',width:1.091,height:1.957,kind:'boarded',paint:oak})
  for(const k of sides){
    stoneWindow(wing.front,k*2.833)
    wing.front.beam(k*.586,2.031,.072,0,2.352,.072,.127,trim)
    wing.front.box(k*.616,1.011,.058,.146,2.15,.196,trim)
  }
  function stoneWindow(side,x){
    side.opening({id:'mullions-'+x,kind:'square',width:1.445,height:1.111,x,y:1.406,lights:3,rows:4,bars:0})
    side.box(x,2.076,.071,1.86,.131,.233,trim)
    for(const k of sides)side.box(x+k*.861,1.981,.084,.137,.273,.226,trim)
  }
  const out=villageRange('manor-farm-outshut',[...at(-.64,-7.2),...at(-6.17,-7.2)],
    1.74,2.365,.817,slate,options)
  out.front.door({id:'yard',x:.93,width:.929,height:1.921,kind:'boarded',paint:oak})
  light(out.front,'kitchen',-1.426,1.371,.973,.969)
}

// SP3408 and SP3507. The plan records the enclosure lines, not their
// fabric. Low rubble walls and breaks at the service paths are inferred.
function westernWalls(){
  // 189. The pump court opens towards the road, with a narrow garden
  // above the top row. Keep both diagonals past the washhouse clear.
  boundary([[-15713.8,-1637.1],[-15710.2,-1632.4]],.83)
  boundary([[-15707.5,-1633.5],[-15694.5,-1643.8]],.86)
  boundary([[-15719.6,-1622.6],[-15716.1,-1623.4],[-15712.3,-1619.5]],.87)
  boundary([[-15683,-1629.4],[-15680.7,-1623.4]],.86)
  boundary([[-15694.9,-1582.1],[-15688.6,-1575.9]],.81)
  boundary([[-15684.6,-1572.1],[-15677.4,-1565.2]],.82)
  boundary([[-15666.6,-1571.6],[-15663.9,-1569.4],[-15659.2,-1575.1]],.86)

  // Chapel strip. The small intervening courts are
  // entered separately from the lane. South of it the two wells and
  // the back passage through plot 182 stay on the garden side.
  boundary([[-15479,-1452.5],[-15475.2,-1451.1],[-15473.1,-1457.8]],.86)
  boundary([[-15469.1,-1456.1],[-15471.6,-1448.6],[-15465.4,-1446]],.78)
  boundary([[-15447.7,-1439.35],[-15443,-1437.7],[-15438.1,-1445.5]],.81)
  boundary([[-15434.8,-1434.8],[-15418.1,-1428.6],[-15413.7,-1439.9]],.87)
  boundary([[-15489.1,-1437.2],[-15473.6,-1430.3]],.89)
  boundary([[-15468.2,-1428.1],[-15460.15,-1424.1],[-15462.6,-1418.2]],.84)
  boundary([[-15470.1,-1418.6],[-15464.8,-1418.6]],.77)
  boundary([[-15450.1,-1407.9],[-15447.8,-1413.4]],.83)
  boundary([[-15467.4,-1404.2],[-15461.2,-1401.7],[-15456.5,-1401.1]],.79)
  boundary([[-15453.8,-1401.2],[-15450.7,-1402.3]],.79)
  // The enclosure skirts the byres with openings to the back lane.
  boundary([[-15473,-1390],[-15458.6,-1384.6]],.89)
  boundary([[-15455.3,-1383.3],[-15442,-1378.3]],.87)
  boundary([[-15439.5,-1377.4],[-15434.1,-1375.2]],.87)
  boundary([[-15427.1,-1372.4],[-15423,-1371]],.9)

  // 183 and 267. Short cross walls separate the two pump yards. Leave
  // the cart entry to 267 and the inn forecourt open to Witney Road.
  boundary([[-15392,-1396],[-15389.5,-1395.1]],.81)
  boundary([[-15374,-1390.6],[-15369.3,-1388.8],[-15358.2,-1383.5]],.85)
  boundary([[-15357.2,-1383],[-15362.1,-1369.4]],.92)
  boundary([[-15362.9,-1366.7],[-15365.1,-1362.2]],.92)
  boundary([[-15361.9,-1373.8],[-15355.9,-1373.6],[-15354.4,-1379.3]],.87)
  boundary([[-15396,-1361],[-15388.4,-1355.1]],.83)
  boundary([[-15385.7,-1360.2],[-15369.2,-1351.9],[-15364.9,-1362.1]],.88)
  boundary([[-15369.2,-1351.9],[-15359.4,-1351.9]],.88)
  boundary([[-15355.8,-1379.9],[-15343.7,-1373.9]],.82)
  boundary([[-15329.1,-1362.9],[-15320.1,-1356.4],[-15315.4,-1350.4]],.81)
  boundary([[-15329.1,-1362.9],[-15332.3,-1354.1],[-15333.54,-1348.86]],.81)
  boundary([[-15348.8,-1344.4],[-15351.8,-1334.1],[-15355.8,-1332.5]],.87)
  boundary([[-15351.8,-1334.1],[-15362.1,-1331.3],[-15367.2,-1326.2]],.87)
  boundary([[-15362.1,-1331.3],[-15366.8,-1339.1]],.8)
  boundary([[-15347.8,-1339.2],[-15345.13,-1339.1]],.79)
  boundary([[-15343.16,-1339.03],[-15338,-1338.8],[-15336.4,-1340.7]],.79)
  boundary([[-15332.5,-1331.2],[-15329.4,-1340.5]],.83)
  boundary([[-15333.7,-1320.1],[-15330.4,-1320.3],[-15325,-1320.2]],.75)
  boundary([[-15334.3,-1313.6],[-15336.02,-1307.16]],.79)
  boundary([[-15325.8,-1312.8],[-15328.4,-1302.3],[-15321.2,-1300.4]],.78)

  // 180 and 181. Follow the stepped rear edges and turn back to the
  // east end of the lower pair, away from the widened fork.
  boundary([[-15344.6,-1285.4],[-15338.4,-1284.4],[-15345.2,-1257.1],
    [-15337.4,-1253.7]],.87)
  boundary([[-15345,-1237],[-15337.8,-1250.6]],.83)
  boundary([[-15338.4,-1252.3],[-15327.5,-1250.4],[-15320.5,-1249.5]],.77)
  boundary([[-15312.5,-1254.3],[-15316.4,-1247.9]],.79)
  boundary([[-15347.4,-1235.9],[-15345.6,-1239.9]],.84)
  boundary([[-15326.3,-1234.5],[-15321.5,-1232.1],[-15320,-1230.6]],.84)
  boundary([[-15321.6,-1218.7],[-15328.1,-1206.9],[-15311.8,-1197.18]],.84)
  boundary([[-15308.2,-1217.2],[-15299.9,-1211.6]],.77)
}

// Keep the corners in the front and rear faces. The chapel's street
// wall runs unbroken up to the ridge to take the round window.
function landmark(id,ends,depth,eaves,rise,roof,source,inferred,cross=false){
  const f=run(...ends),width=f.w,base=-1.5
  const b=building(f,{id:'ducklington/'+id,width,depth,eaves,base,wall,roof:{rise,cover:roof},period:1913,source,inferred})
  f.block(0,-depth/2,width,depth)
  f.box(0,(eaves+base)/2,-depth/2,width-.32,eaves-base,depth-.32,wall)
  f.front=cross?b.elevation('front',gableFace(f,{width,base,eaves,rise,wall}),{top:eaves+rise})
    :b.elevation('front',f,{skin:true})
  f.back=b.elevation('rear',face(f,0,-depth,pi),{skin:true})
  f.ends=sides.map(k=>b.elevation(k<0?'left':'right',face(f,k*width/2,-depth/2,k*pi/2),
    {width:depth-.32,skin:true}))
  const ridge=cross?face(f,0,-depth/2,pi/2):face(f,0,-depth/2)
  pitch(ridge,0,eaves,0,cross?depth:width,cross?width:depth,rise,roof,wall,cross?[1]:sides)
  return f
}

// Oxfordshire Historic Churches Trust, Ducklington, photograph
// 514719987 (online 2013), before the conversion application in 2016.
// Two bars each way within a chamfered ring. The red relieving arch
// stops on its diameter. Above it a small four-lobed vent, unglazed.
function chapelHead(f){
  const draw=mouldings(f,900),stone=stoneTrace(draw),dress=new Color(trim)
  const rebate=new Color('#968163'),paint=new Color(ivory)
  const y=4.79
  const square=(v,r)=>[[-r,v-r],[r,v-r],[r,v+r],[-r,v+r]]
  f.opening({id:'oculus',x:0,y,width:1.88,height:1.88,kind:'fixed',lights:3,rows:3},({depth})=>{
    const ring=radius=>Array.from({length:48},(_,i)=>[radius*Math.cos(i*pi/24),y+radius*Math.sin(i*pi/24)])
    const rim=ring(.934),edge=ring(.799),inner=insetContour(edge,.056),sash=insetContour(inner,.038)
    const {vertices,pose}=wallInfill(f,wall),v=new Vector3()
    stoneTrace((_,...triangle)=>{
      for(const p of triangle)v.fromArray(p).applyMatrix4(pose).toArray(vertices,vertices.length)
    }).plane(wall,0,square(y,.94),[rim])
    stone.plane(dress,.017,rim,[edge])
    stone.bevel(dress,edge,.017,inner,-.053)
    stone.bevel(rebate,inner,-.053,inner,-.091)
    stone.bevel(paint,inner,-.091,sash,-.091)
    stone.bevel(paint,sash,-.091,sash,depth)
    stoneTrace(glassFaces(f,1000)).plane(new Color('#727e81'),depth,sash)
    for(const k of sides){
      const t=k*.233,r=Math.sqrt(.709**2-t*t)
      draw(paint,[t-.012,y-r,-.095],[t+.012,y-r,-.095],[t+.012,y+r,-.095],[t-.012,y+r,-.095])
      draw(paint,[-r,y+t-.012,-.094],[r,y+t-.012,-.094],[r,y+t+.012,-.094],[-r,y+t+.012,-.094])
    }
    const p=(t,r)=>[r*Math.cos(t),y+r*Math.sin(t)]
    stone.bevel(dress,rim,.017,rim,-.007)
    for(let i=0;i<35;i++){
      const a=pi*(i+.03)/35,b=pi*(i+.97)/35
      const voussoir=[p(a,.944),p(b,.944),p(b,1.142),p(a,1.142)]
      const brick=new Color(i%3?'#a5694c':'#91573c')
      stone.plane(brick,.031,voussoir)
      stone.bevel(brick,voussoir,.031,voussoir,-.012)
    }
  })
  f.opening({id:'vent',x:0,y:6.27,width:.54,height:.54,kind:'fixed',lights:1,rows:1},({depth})=>{
    const lobes=roundel(0,6.27,.217,4),inset=insetContour(lobes,.029)
    stone.plane(dress,.018,square(6.27,.27),[lobes])
    stone.bevel(dress,lobes,.018,inset,-.021)
    stone.bevel(rebate,inset,-.021,inset,depth)
    stone.plane(new Color('#271f20'),depth,inset)
  })
}

function chapel(){
  const f=landmark('baptist-chapel',[-15485.75,-1454.93,-15479.19,-1452.81],5.49,3.34,3.62,slate,
    'OS 25-inch SP3507. WODC Ducklington appraisal p.4 (1868). OHCT 514719987, road gable.',
    'Height, side and rear windows, surviving dressings carried back to 1913. Gate at west end of wall.',true)
  const sill=gradedSill(f,0,1.05,.097),head=sill+2.08
  f.front.door({id:'entry',width:1.05,height:2.08,sill,paint:oak,trim:oak,kind:'boarded'})
  const stone=stoneTrace(mouldings(f,700)),dress=new Color('#b6a183')
  const lintel=[[-.718,head-.031],[-.718,head+.31],[0,head+.58],[.718,head+.31],
    [.718,head-.031],[.514,head-.031],[0,head+.216],[-.514,head-.031]]
  f.cut(0,head+.115,1.05,.23)
  stone.plane(dress,.088,lintel)
  stone.bevel(dress,lintel,.088,lintel,-.125)
  stone.plane(new Color(oak),.062,[[-.525,head-.043],[0,head+.23],[.525,head-.043]])
  chapelHead(f.front)
  f.box(0,3.29,.063,f.w,.173,.174,'#b6a183')
  for(const k of sides){
    const corner=k*(f.w/2-.13)
    f.beam(k*f.w/2,3.35,.052,0,7.02,.052,.124,'#a89478')
    for(let i=0;i<10;i++){
      const w=i%2?.27:.42
      f.box(k*(f.w/2-w/2),.325*(i+.5),.035,w,.317,.144,'#b6a183')
    }
    for(let i=0;i<7;i++){
      const w=i%2?.196:.273
      f.box(k*(.512+w/2),sill+2.05*(i+.5)/7,.066,w,.285,.166,'#b6a183')
    }
    f.box(corner,3.49,.032,.315,.25,.356,'#b6a183')
    f.cyl(corner,3.89,.032,.03,.201,.61,'#b6a183',4,0,0,pi/4)
  }
  f.cyl(0,7.098,.018,.215,.149,.19,'#a89376',4)
  f.cyl(0,7.33,.018,.017,.217,.298,'#b6a183',4)
  for(const end of f.ends){
    for(const k of sides)
      end.opening({id:'light-'+k*1.43,kind:'segmental',x:k*1.24,y:1.97,width:1.17,height:1.86,lights:2,rows:5})
    end.box(0,3.24,.081,5.61,.126,.154,iron)
  }
  for(const k of sides)f.back.opening({id:'rear-'+k,kind:'segmental',x:k*1.08,y:2.13,
    width:.79,height:1.66,lights:1,rows:4})
  boundary([f.point(-3.44,0),f.point(-3.44,2.56),f.point(-3.13,2.56)],.84)
  boundary([f.point(-1.64,2.56),f.point(3.44,2.56),f.point(3.44,0)],.84)
  path([f.point(-2.36,4.46),f.point(-2.36,1.56),f.point(0,1.17),f.point(0,.16)],1.06)
}

// WODC p.7 No.96 and NHLE SP3566307846 locate the inn in 267.
// Geograph 2967694 (26 May 2012) looks SW down this narrow yard.
// The near gable stands ahead of the C19 wing, itself ahead of the
// long thatch. Omit greenhouse, skylights and C20 entrance porch.
function stricklandArms(){
  const source='OS SP3507 267. WODC p.7 No.96. NHLE 1052427. Geograph 2967694 (2012).'
  const f=landmark('strickland-arms',[-15349.125,-1345.125,-15337.188,-1341.938],5.79,3.35,3.41,thatch,
    source,'C17 through passage, unequal ground lights, C19 half-dormers. Early door, cheek profiles and paint inferred.')
  const at=(x,z)=>f.survey(x,z)
  f.front.door({id:'passage',width:1.03,sill:gradedSill(f,0,1.03),height:2.02,paint:green})
  f.front.opening({id:'left',kind:'casement',x:-3.893,y:1.35,width:1.52,height:1.26,lights:2,rows:3})
  f.front.opening({id:'right',kind:'sash',x:3.893,y:1.42,width:1.12,height:1.56,lights:3,rows:4})
  f.back.door({id:'yard',width:1.01,height:2,paint:oak})
  f.back.opening({id:'yard-chamber',kind:'casement',x:-.21,y:2.669,width:1.37,height:.673,lights:3,rows:2})
  for(const k of sides){
    stack(f,k*(f.w/2-.63),6.78,-2.895)
    const side=k>0?f.front:f.back
    side.box(0,3.24,.115,f.w+.24,.38,.42,thatch)
    side.box(0,3.09,.109,f.w+.23,.13,.36,'#776448')
  }
  f.box(0,6.764,-2.895,f.w+.27,.22,.55,thatch)
  for(const x of [-3.893,0,3.893]){
    halfDormer(f,x,3)
    f.box(x,2.33,.06,x<0?1.91:1.5,.16,.19,oak)
  }
  const options={source,inferred:'Yard openings, service uses, door positions and sign.'}
  const out=villageRange('strickland-outshut',[...at(6.18,-7.43),...at(1.82,-7.43)],1.64,2.54,1.047,slate,options)
  light(out.front,'yard',.03,1.39,1.08,1.16,true)
  out.box(2.09,1.151,.105,.101,2.659,.112,iron)
  const bake=villageRange('strickland-backhouse',[...at(9.94,-7.43),...at(6.18,-7.43)],7.43,2.43,1.277,slate,
    {...options,gableEnds:[-1]})
  light(bake.front,'sash',-.55,1.371,1.031,1.157,true)
  bake.gables[-1].door({id:'kitchen',x:1.226,width:.901,height:1.891,kind:'boarded',paint:oak})
  store('strickland-store',[...at(14.23,-2.49),...at(9.94,-2.49)],2.49,2.24,1.07,slate)
  const wing=villageRange('strickland-wing',[...at(-2.21,-5.79),...at(-2.21,-11.54)],3.97,4.26,2.39,slate,options)
  wing.front.door({id:'entry',x:-1.19,width:1.04,height:2.05,paint:green})
  light(wing.front,'ground',1.33,1.37,1.22,1.14)
  for(const x of [-1.19,1.33])light(wing.front,'upper-'+x,x,3.28,1.09,1.01)
  wing.back.door({id:'service',width:.92,height:1.96,kind:'boarded',paint:oak})
  stack(wing,2.299,6.65,-1.98)
  const stable=villageRange('strickland-stable',[...at(1.14,-11.54),...at(1.14,-28.54)],
    4.54,2.92,1.993,slate,options)
  store('strickland-coal',[...at(-7.07,-18.9),...at(-7.07,-11.54)],3.67,2.53,1.31,slate)
  for(const x of [-5.97,.14,4.461]){
    stable.front.door({id:'yard-'+x,x,width:x<0?1.23:1.74,height:2.047,kind:'boarded',paint:oak,paired:x>=0})
    stable.front.box(x,2.222,.033,2.113,.173,.163,oak)
  }
  for(const x of [-2.81,6.807])stable.front.opening({id:'air-'+x,kind:'fixed',x,y:1.819,
    width:.732,height:.71,lights:2,rows:2})
  // The slate pitch breaks above the lower service door.
  stable.box(0,2.784,.501,stable.w+.15,.121,2.215,slate,0,0,.441)
  stable.box(0,2.241,1.419,stable.w+.13,.161,.173,oak)
  for(const x of [-8.29,-3.792,2.379,8.29]){
    stable.box(x,1.036,1.391,.153,2.437,.172,oak)
    stable.obstacle(x,1.391,.171,.189)
    stable.beam(x,1.592,1.39,x,2.351,.29,.111,oak)
  }
  parcel([at(-2.21,-5.79),at(6.52,-7.43),at(7.28,-25.7),at(1.14,-28.54),at(-2.21,-11.54)],gravel)
  path([at(5.33,-30.82),at(4.67,-17.14),at(3.98,-11.36),at(2.94,-9.89),at(.34,-8.91),at(0,-6.12)],2.25,gravel)
  path([at(0,.27),at(0,8.37)],1.17,gravel)
  const sign=run(...at(7.63,-25.07),...at(5.79,-25.86))
  sign.box(0,1.68,0,.17,4.17,.17,oak)
  sign.box(.72,3.63,0,1.87,.119,.13,iron)
  const draw=mouldings(sign,195),metal=new Color(iron)
  for(const k of sides){
    const scroll=[[.89,3.985],[.89+k*.326,3.785]]
    for(let i=0;i<=15;i++){
      const t=pi*(i/10-.5),r=.184-.009*i
      scroll.push([.89+k*(.466+r*Math.cos(t)),3.889+r*Math.sin(t)])
    }
    section(scroll,[[-.022,-.021],[-.022,.021],[.022,.021],[.022,-.021],[-.022,-.021]],
      (...v)=>draw(metal,...v))
  }
  sign.cyl(.89,3.88,0,.029,.039,.511,iron,7)
  sign.ball(.89,4.158,0,.056,.089,.056,iron)
  for(const x of [.53,1.33])sign.box(x,3.43,0,.035,.4,.035,iron)
  sign.box(.93,2.8,0,1.34,.95,.118,green)
  for(const k of sides){
    sign.sign('STRICKLAND',.93,2.97,k*.069,1.23,.29,green,trim,k>0?0:pi)
    sign.sign('ARMS',.93,2.64,k*.069,.86,.25,green,trim,k>0?0:pi)
  }
  sign.obstacle(0,0,.19,.19)
}

// Hold the stone cheek against the eaves. A returned roll of thatch
// sweeps into the main plane above it. The brow profile is inferred.
function halfDormer(f,x,lights){
  const dormer=face(f,x,.378),w=lights===3?2.06:1.57
  const light=f.front.elevation('attic-'+x,dormer,{width:w,base:2.86,top:4.52,skin:true})
  dormer.box(0,3.69,-.98,w,1.66,1.64,wall)
  const draw=mouldings(dormer,1100),straw=new Color(thatch),eaves=new Color('#7d6a4c')
  const brow=Array.from({length:11},(_,i)=>{
    const t=i/5-1
    return [t*(w/2+.146),4.447+.449*(1-t*t)]
  })
  stoneTrace(draw).plane(new Color('#beae94'),-.003,brow)
  section(brow,[[0,-2.287],[0,.222],[.049,.272],[.182,.272],[.262,.196],[.262,-2.287]],
    (a,b,c,d)=>draw(a[2]===.222?eaves:straw,a,b,c,d))
  for(const k of sides){
    const x=k*(w/2+.146)
    draw(eaves,[x,4.447,.222],[x,4.447,-2.287],[x+k*.163,4.652,-2.287],[x+k*.163,4.652,.196])
  }
  light.opening({id:'casement',kind:'casement',x:0,y:3.77,width:w-.34,height:1.04,lights,rows:2})
  dormer.box(0,4.42,.089,w-.09,.129,.19,oak)
}

// NHLE 1198138 SP3557107911 and 1368258 SP3556007919.
// The narrow break between 27 and 29 is visible on the OS south side.
// The two-unit cottage takes the longer end of the continuous range.
function witneyCottages(){
  const join=[-15446.02,-1419.99]
  for(const [n,ends,d,r] of [
    [27,[-15428.32,-1413.26,-15435.15,-1415.93],7.73,3.87],
    [29,[-15437.71,-1416.59,...join],5.31,3.01],
    [31,[...join,-15457.46,-1424.66],5.31,3.29]
  ]){
    const f=villageRange('witney-'+n,ends,d,3.35,r,thatch,{
      source:n===27?'NHLE 1198138, C19 brick arches, trellis, half dormers and end stacks':
        'NHLE 1368258, thatch, stone end stacks, one and two-unit plans',
      inferred:'Cottage division and openings before C20 replacements. Trellis pattern, rear lights and roof pitch.'})
    const offset=f.w*.296,door=n===29?-1.59:0
    f.front.door({id:'entry',x:door,width:.96,height:1.94,kind:'boarded',paint:green})
    f.back.door({id:'yard',width:.89,height:1.93,kind:'boarded',paint:oak})
    for(const k of sides){
      const x=k*offset
      if(n!==31||k===1)stack(f,k*(f.w/2-.57),3.35+r,-d/2,n!==27)
      halfDormer(f,x,2)
      f.back.opening({id:'yard-'+k,x,y:1.43,kind:'casement',width:1.03,height:1.03,lights:2,rows:3})
      if(n===29&&k<0)continue
      f.front.opening({id:'light-'+k,x,y:1.36,kind:'casement',width:1.24,height:1.13,lights:2,rows:3})
      if(n!==27)f.box(x,2.02,.03,1.61,.16,.15,oak)
    }
    if(n!==27)continue
    for(const x of [-offset,0,offset]){
      const radius=x===0?.61:.75
      for(let i=-5;i<=5;i++){
        const t=i/5
        f.box(x+t*radius,(x===0?2.14:2.01)+.13*(1-t*t),.042,radius*.192,.177,.12,'#975839',0,t*.31)
      }
    }
    for(const k of sides){
      const x=k*.78
      f.box(x,1.19,.91,.091,2.38,.091,ivory)
      for(let i=0;i<6;i++)for(const j of sides)
        f.beam(x,.37+i*.31,.11,x,.37+i*.31+j*.31,.9,.033,ivory)
    }
    pitch(face(f,0,.49,pi/2),0,2.38,0,1.03,1.79,.51,slate,ivory)
  }
}

// OS SP3507, west of the pump and the Bell's cart entrance. Simms,
// Antona 2902 front (POX0191359, undated), looking across the pond:
// the left gable stands forward of a two-storey range with end stacks.
// The low stone boundary stops short of the separate pedestrian path.
function bellApproach(){
  const source='OS 25-inch SP3507. POX0191359, Percy Simms, Antona 2902 front.'
  const inferred='Openings, roof heights, rear service use and garden access.'
  const f=villageRange('bell-approach',[-15183.64,-1120,-15176.3,-1128.65],
    3.69,4.91,2.53,slab,{source,inferred,gableEnds:[-1]})
  const at=(u,v)=>f.survey(u-f.w/2,v)
  for(const k of sides){
    stack(f,k*(f.w/2-.62),7.44,-1.845,true)
    light(f.back,'rear-'+k,k*3.62,3.84,1.09,1.12)
  }
  f.back.door({id:'yard',x:-1.88,width:.92,height:1.96,kind:'boarded',paint:oak})
  light(f.back,'kitchen',2.29,1.39,1.12,1.04)
  light(f.gables[-1],'upper',.47,3.66,.88,1.11)
  f.front.door({id:'entry',x:1.93,width:.98,height:2.04,kind:'boarded',paint:green})
  f.front.box(1.93,2.31,.051,1.43,.18,.21,oak)
  light(f.front,'garden',4.24,1.42,1.37,1.21,false,3)
  light(f.front,'chamber',3.33,3.74,1.19,1.17)

  // Carry the pitched return through the valley to the old ridge.
  // Its rendered gable is nearly blind in the photograph.
  const projection=villageRange('bell-approach-gable',[...at(6.56,2.04),...at(6.56,0)],
    5.76,4.46,2.26,slab,{source,inferred,gableEnds:[-1]})
  pitch(projection,1.92,4.46,-2.88,1.81,5.76,2.26,slab,wall,[])
  light(projection.front,'side',0,3.34,.77,1.01)
  light(projection.gables[-1],'lower',.57,1.43,1.18,1.09)
  store('bell-approach-shed',[...at(-3.36,-2.24),...at(0,-2.24)],1.56,2.16,.95,slate)

  boundary([at(-16,5.78),at(-7,5.93),at(.08,6.03),at(6.51,6.14)],.94)
  boundary([at(8.39,6.14),at(f.w,6.14)],.94)
  // Wicket laid back against the inside of the return. Opening follows
  // the path to the entry. Neither the hanging nor the leaf survives.
  for(const u of [6.51,8.39]){
    const x=u-f.w/2
    f.box(x,.413,6.14,.227,1.432,.226,oak)
    f.obstacle(x,6.14,.227,.226)
  }
  const wicket=face(f,8.32-f.w/2,5.18,pi/2)
  for(const y of [.303,.858])wicket.box(0,y,0,1.676,.121,.069,oak)
  wicket.beam(-.778,.303,0,.778,.858,0,.096,oak)
  for(let i=-4;i<=4;i++)wicket.box(.193*i,.562,.054,.106,.961,.041,'#816548')
  wicket.obstacle(0,.048,1.66,.111)
  // The broken greenery above the left wall in Geograph 2768701.
  // Keep the clipped hedge opposite distinct from this garden edge.
  villageHedge([at(-15.52,5.14),at(-11.04,5.06),at(-7.76,5.28)],1.32,.68)
  const garden=run(...at(-8,5.16),...at(6,5.16))
  shrub(garden,-6.14,-.46,1.67)
  shrub(garden,-4.79,.05,1.16)
  shrub(garden,1.23,-.14,1.31)
  path([at(-15.67,5.12),at(-7,5.19),at(-4.1,5.34),at(2.17,5.48)],.93,pasture)
  path([at(7.6,.12),at(7.5,6.16),at(7.51,7.94)],1.13)
}
