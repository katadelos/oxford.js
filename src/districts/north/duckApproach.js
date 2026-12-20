import {villageHedge} from './duckHedges.js'
import {shrub} from './ducklington.js'
import {dryWall as boundary} from './duckWalls.js'
import {building} from '../../architecture/building.js'
import {run,face,pi,sides,pitch} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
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
  cottage('lane-south',[-15682.08,-1621.89,-15705.66,-1604.2],5.08,4.88,2.56,'wdwdwwdw','wwwwww',slab,'lcr')
  cottage('lane-north',[-15708.7,-1620.38,-15692.07,-1633.5],4.51,4.56,2.32,'wdwdw','wwww',tile)
  cottage('lane-west',[-15731.22,-1621.43,-15707.86,-1643.49],4.31,4.52,2.21,'wdwwdwwdw','wwwwww',slate,'lcr')
  cottage('lane-east',[-15665.41,-1584.44,-15678.04,-1562.74],4.79,4.75,2.46,'wdwwdwwdw','wwwwww',slab,'lcr')
  store('lane-store',[-15690,-1589,-15680,-1577],4.31)
  path([[-15668,-1615],[-15680,-1609],[-15701,-1598],[-15729,-1626]],2.23)
  path([[-15710,-1613],[-15687,-1634],[-15683,-1643]],2.33)
  path([[-15669,-1589],[-15676,-1577],[-15690,-1573]],2.67)
  chapel()
  const shed=store('chapel-store',[-15459.74,-1443.6,-15456.6,-1450.97],4.18)
  light(shed.back,'lane',.34,1.58,.92,.81)
  witneyCottages()
  store('chapel-yard',[-15461,-1418,-15467,-1406],3.92)
  store('west-byre',[-15457,-1392,-15465,-1396],4.39)
  cottage('lane-thatch',[-15448.67,-1388.48,-15443.35,-1400.22],6.31,4.66,3.29,'wdww','www',thatch,'l')
  cottage('lane-pair',[-15439.38,-1383.44,-15433.22,-1398],5.27,4.58,2.71,'wwdwdw','wwww',slab)
  store('lane-byre',[-15433,-1377,-15429,-1387],3.71)
  cottage('witney-sash',[-15375.4,-1389.7,-15387.17,-1394.52],5.72,5.01,2.83,'sds','sss',slab)
  store('west-store',[-15386,-1350,-15382,-1358],3.99)
  store('east-store',[-15358,-1358,-15356,-1367],4.65)
  // 267. The hatched ranges turn back from the road, with a
  // through yard towards the rear lane. Door positions inferred.
  cottage('court-west',[-15344.04,-1349.12,-15338.6,-1370.7],4.54,4.79,2.47,'wdwwdw','wwww',slab,'lc')
  cottage('court-south',[-15349,-1345.1,-15333,-1340.83],4.61,4.88,2.46,'wwdww','wwww',slate,'r')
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
  cottage('bend-pair',[-15305.85,-1204.9,-15320.85,-1213.9],5.46,4.72,2.65,'wwdwdw','wwww',slab)
  store('bend-shed',[-15322,-1220,-15310,-1215],4.14)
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
    [-15411,-1404,7],[-15399,-1395,10],[-15385,-1375,9],[-15359,-1336,8],[-15317,-1322,7],
    [-15302,-1279,7],[-15342,-1246,7],[-15270,-1235,8],[-15251,-1175,9],[-15235,-1140,7]])tree(g,...p)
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
  boundary([[-15329.1,-1362.9],[-15332.3,-1354.1],[-15334.6,-1347.4]],.81)
  boundary([[-15348.8,-1344.4],[-15351.8,-1334.1],[-15355.8,-1332.5]],.87)
  boundary([[-15351.8,-1334.1],[-15362.1,-1331.3],[-15367.2,-1326.2]],.87)
  boundary([[-15362.1,-1331.3],[-15366.8,-1339.1]],.8)
  boundary([[-15347.8,-1339.2],[-15338,-1338.8],[-15336.4,-1340.7]],.79)
  boundary([[-15332.5,-1331.2],[-15329.4,-1340.5]],.83)
  boundary([[-15333.7,-1320.1],[-15330.4,-1320.3],[-15325,-1320.2]],.75)
  boundary([[-15334.3,-1313.6],[-15336.7,-1305.7]],.79)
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
  boundary([[-15321.6,-1218.7],[-15327.4,-1207.7],[-15312.5,-1198.6]],.84)
  boundary([[-15308.2,-1217.2],[-15299.9,-1211.6]],.77)
}

// Independent skins let the chapel light both sides of the meeting
// room. Keep the corners in the front and rear faces.
function landmark(id,ends,depth,eaves,rise,roof,source,inferred,cross=false){
  const f=run(...ends),width=f.w,base=-1.5
  const b=building(f,{id:'ducklington/'+id,width,depth,eaves,base,wall,period:1913,source,inferred})
  f.block(0,-depth/2,width,depth)
  f.box(0,(eaves+base)/2,-depth/2,width-.32,eaves-base,depth-.32,wall)
  f.front=b.elevation('front',f,{skin:true})
  f.back=b.elevation('rear',face(f,0,-depth,pi),{skin:true})
  f.ends=sides.map(k=>b.elevation(k<0?'left':'right',face(f,k*width/2,-depth/2,k*pi/2),
    {width:depth-.32,skin:true}))
  const ridge=cross?face(f,0,-depth/2,pi/2):face(f,0,-depth/2)
  pitch(ridge,0,eaves,0,cross?depth:width,cross?width:depth,rise,roof,'#beae94')
  return f
}

function chapel(){
  const f=landmark('baptist-chapel',[-15484.47,-1454.8,-15479.26,-1452.68],6.12,4.13,2.71,slate,
    'OS 25-inch Baptist Chapel. WODC Ducklington Conservation Area appraisal p.4 dates it to 1868.',
    'Gable entry, lancets, dressings, name board and roof pitch.',true)
  f.front.door({id:'entry',width:1.33,height:2.2,paint:oak,paired:true})
  for(const k of sides){
    f.front.opening({id:'light-'+k,kind:'pointed',x:k*1.64,y:2.37,width:.72,height:2.08,lights:1,rise:.61})
    f.beam(k*2.88,4.13,.107,0,6.94,.107,.138,ivory)
    f.box(k*2.57,2.05,.048,.32,4.18,.14,trim)
  }
  for(const end of f.ends){
    for(const x of [-1.43,1.43])
      end.opening({id:'light-'+x,kind:'pointed',x,y:2.38,width:1.19,height:2.25,lights:2,rise:.68})
    end.box(0,4.02,.05,6.18,.15,.21,iron)
  }
  for(const k of sides)f.back.opening({id:'rear-'+k,kind:'pointed',x:k*1.08,y:2.55,
    width:.79,height:1.94,lights:1,rise:.55})
  f.sign('BAPTIST CHAPEL',0,4.44,.195,2.25,.429,trim,iron)
}

// The listed front looks out on the back lane. Geograph 2967694
// looks across the yard at the other face and the lower slate gables.
function stricklandArms(){
  const f=landmark('strickland-arms',[-15366,-1318.5,-15349.45,-1309.85],6.36,3.35,3.7,thatch,
    'NHLE 1052427, C17 through-passage, unequal ground lights, C19 half-dormers. Geograph 2967694, yard.',
    'Door before C20 porch, dormer cheeks, court openings, sign and paint.')
  f.front.door({id:'passage',width:1.03,height:2.02,paint:green})
  f.front.opening({id:'left',kind:'casement',x:-5.87,y:1.35,width:1.52,height:1.26,lights:2,rows:3})
  f.front.opening({id:'right',kind:'sash',x:5.87,y:1.42,width:1.12,height:1.56,lights:3,rows:4})
  f.back.door({id:'yard',width:1.01,height:2,paint:oak})
  for(const k of sides){
    stack(f,k*(f.w/2-.63),7.09,-3.18)
    if(k<0)f.back.opening({id:'yard-'+k,kind:'casement',x:k*3.95,y:1.38,width:1.36,height:1.22,lights:2,rows:3})
    const side=k>0?f.front:f.back
    side.box(0,3.24,.115,f.w+.24,.38,.42,thatch)
    side.box(0,3.09,.109,f.w+.23,.13,.36,'#776448')
  }
  f.box(0,7.04,-3.18,f.w+.27,.22,.55,thatch)
  for(const x of [-5.87,0,5.87]){
    halfDormer(f,x,3)
    f.box(x,2.33,.06,x===-5.87?1.91:1.5,.16,.19,oak)
  }
  // Shallow projection behind the passage, distinct from the longer
  // slate return. Match the two long edges to the skew lane boundary.
  const out=villageRange('strickland-outshut',[...f.survey(-.8,-8.66),...f.survey(-6.28,-8.66)],
    2.3,2.51,1.02,slate,{source:'NHLE 1052427, rear outshut. Geograph 2967694.',
      inferred:'Length, yard entry and sash proportions.'})
  light(out.front,'yard',.97,1.39,1.08,1.16,true)
  out.front.door({id:'service',x:-1.56,width:.88,height:1.91,kind:'boarded',paint:oak})
  light(f.ends[0],'lane',.83,1.51,1.11,1.17)
  // The ends of the yard elevation abut the inn and stable. Keep
  // both party walls solid and place the service door between them.
  const wing=villageRange('strickland-wing',[...f.survey(f.w/2+3.96,0),...f.survey(f.w/2+3.96,-21.2)],
    3.96,4.11,2.53,slate,{source:'NHLE 1052427 c.1850 wing. Geograph 2967694.',
      inferred:'Yard elevation, door positions, stack and sign.'})
  wing.front.door({id:'entry',width:1.04,height:2.05,paint:green})
  for(const x of [-8.47,-4.18,4.17,8.38]){
    light(wing.front,'ground-'+x,x,1.37,1.22,1.14)
    light(wing.front,'upper-'+x,x,3.24,1.09,1.01)
  }
  wing.back.door({id:'service',x:-1.78,width:.92,height:1.96,kind:'boarded',paint:oak})
  for(const x of [-5.32,1.92]){
    light(wing.back,'court-'+x,x,1.39,1.07,1.05)
    light(wing.back,'upper-'+x,x,3.21,1.04,.99)
  }
  stack(wing,10.03,6.64,-1.98)
  wing.sign('STRICKLAND ARMS',0,2.52,.092,4.69,.392,green,trim)
  const bench=face(wing,-4.21,.81)
  for(const k of sides){
    bench.box(k*1.04,.164,0,.17,.61,.38,oak)
    bench.box(0,.503,k*.112,2.53,.127,.207,'#786049')
  }
  bench.obstacle(0,0,2.52,.47)
  const stable=store('strickland-stable',[...f.survey(.41,-18.59),...f.survey(f.w/2,-18.59)],2.61,2.54,1.38,slate)
  for(const x of [-2.81,2.81])stable.back.opening({id:'air-'+x,kind:'fixed',x,y:1.92,
    width:.41,height:.48,lights:1,rows:2})
  parcel([[-15349,-1332],[-15317,-1334],[-15321,-1306],[-15352,-1321]],gravel)
  path([[-15312,-1329],[-15328,-1327],[-15336,-1326],[-15339,-1319]],2.36)
  boundary([[-15317,-1311],[-15329,-1314],[-15342.45,-1316.7]],.83)
  const sign=run(-15322.3,-1322,-15320.3,-1322)
  sign.box(0,1.68,0,.17,4.17,.17,oak)
  sign.box(.72,3.63,0,1.87,.14,.13,oak)
  sign.beam(0,3.15,0,.55,3.63,0,.089,oak)
  for(const x of [.53,1.33])sign.box(x,3.43,0,.035,.4,.035,iron)
  sign.box(.93,2.8,0,1.34,.95,.118,green)
  for(const k of sides){
    sign.sign('STRICKLAND',.93,2.97,k*.069,1.23,.29,green,trim,k>0?0:pi)
    sign.sign('ARMS',.93,2.64,k*.069,.86,.25,green,trim,k>0?0:pi)
  }
  sign.obstacle(0,0,.19,.19)
}

function halfDormer(f,x,lights){
  const dormer=face(f,x,.46),w=lights===3?2.06:1.57
  const light=f.front.elevation('attic-'+x,dormer,{width:w,base:2.86,top:4.52,skin:true})
  dormer.box(0,3.69,-.98,w,1.66,1.64,wall)
  pitch(face(dormer,0,-1.23,pi/2),0,4.52,0,2.51,w+.05,.91,thatch,'#beae94')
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
