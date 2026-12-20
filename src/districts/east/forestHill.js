import {gradeTerrain,heightAt} from '../../landscape/terrain.js'
import {grid,world} from '../../survey/southRoads.js'
import {hedge} from '../north/duckWest.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {parcel,path,lawn,gravel} from '../../landscape/cover.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {masonry} from '../../architecture/materials.js'
import {run,face,arch,door,opening,stack,trim,pi,sides,iron,slate} from '../../architecture/range.js'
import {shell,sash,house,outbuilding,belt,boundary,sign,gable,bay,
  brick,stone,buff,lime,tile,green} from './oldHeadingtonFabric.js'
import {forestHillChurch} from './forestHillChurch.js'

export const forestHillViews=[
  ['Forest Hill',7506,-1382,82,5],
  ['St Nicholas, Forest Hill',7246,-990,312,12],
  ['Forest Hill Manor Farm',7272,-1038,294,7],
  ['Bank Cottages, Forest Hill',7324,-1164,33,6],
  ['Forest Hill chapel',7354,-1281,105,7],
  ['King’s Arms, Forest Hill',7509,-1399,125,7],
  ['White Horse, Forest Hill',7591,-1421,230,6],
  ['Minchin Court Farm',7590,-1441,346,6],
  ['Redhill Farm',7061,-912,242,5],
  ['Forest Hill from above',7135,-820,35,-29,196]
]

// Forest Hill c.1910. NLS OS 25-inch SP 58 07 and South Oxfordshire
// DC, Forest Hill character study (1998), pp.3–5 and conservation plan 5.
// Keep the earlier walled yards and open triangle opposite the inns.
// EA composite 1 m roof sections. For lost ranges the bays, roof pitches,
// cottage finishes, garden divisions and planting remain interpretive.
const clay='#895848'

// The hill falls sharply across the long farm ranges. Bench the ground
// under the barns, blending back into the field before the next lane.
// Datum at the centre of each yard, preserving the slope between them.
export function gradeForestHill(){
  for(const [a,b,w,d] of [[7164,-1023,16,9],[7255,-947,9,7],
    [7244,-1119,14,23],[7219,-1109,12,16],[7558,-1487,14,16],
    [7519,-1357,10,6],
    [7580,-1449,9,4],[7667,-1448,14,7],[7683,-1422,12,6]]){
    const level=heightAt(...world(a,b))
    gradeTerrain(a-w-10,b-d-10,a+w+10,b+d+10,(x,z,h)=>{
      const [A,B]=grid(x,z)
      const edge=Math.max(Math.abs(A-a)-w,Math.abs(B-b)-d)
      const t=Math.max(0,Math.min(1,1-edge/10))
      return h+.84*t*t*(3-2*t)*(level-h)
    })
  }
}

function manor(s){
  // Kelly's 1891, Forest Hill. Vicarage with a long northern service
  // range and the stone gate salvaged from the earlier manor (attribution
  // uncertain). The nineteenth-century farmhouse faces south by the bend.
  const v=house(7151,-1012,7163,-1012,12.7,5.84,2.64,buff,1,'villa')
  for(const x of [-4,4])sash(face(v,6,-6.35,pi/2),x,4.58,1.13)
  house(7155,-1025.3,7179,-1025.1,5.53,3.87,1.98,stone,2)
  outbuilding(7163,-1016.1,7171,-1016,4.82)
  parcel([[7125,-978],[7126,-1027],[7147,-1050],[7219,-1046],[7216,-981],[7181,-992]],lawn)
  const gate=run(7214.1,-975.8,7216.1,-979.8)
  for(const k of sides){
    gate.box(k*1.66,1.28,0,.78,3.85,.9,stone)
    gate.box(k*1.66,3.11,0,.95,.24,1.07,trim)
    gate.obstacle(k*1.66,0,.78,.9)
  }
  arch(gate,0,2.11,1.48,1.07,0,.38,buff)
  gate.box(0,3.47,0,4.29,.31,1,buff)
  boundary([[7081,-928],[7116,-942],[7148,-955],[7185,-969],[7214.3,-976.3]],1.44)
  boundary([[7219,-1018],[7181,-1023],[7181,-1047],[7192,-1044],[7197,-1063],[7238,-1055]],1.47)
  belt(s,[[7101,-940],[7152,-961],[7202,-980]],12,18)
  const f=run(7239.6,-1044.6,7258.2,-1041.2)
  shell(f,8.6,5.89,3.86,stone,tile)
  for(const k of sides){
    gable(f,k*5.92,5.85,5.91,3.39,buff,4.37)
    const end=face(f,0,.17)
    opening(end,k*5.92,1.44,2.52,1.74,4)
    opening(end,k*5.92,4.48,2.12,1.51,3)
    opening(end,k*5.92,6.97,.85,1.02,2)
    stack(f,6.37*k,9,-4.29,4,stone)
    const side=face(f,k*f.w/2,-4.3,k*pi/2)
    for(const x of [-2.3,1.98])for(const y of [1.56,4.61])opening(side,x,y,1.66,1.52,3)
  }
  door(f,0,1.24,2.54)
  opening(f,0,4.48,1.87,1.51,3)
  outbuilding(7242,-1053,7244,-1062,4.12)
  outbuilding(7262.9,-1045.7,7263.9,-1052,3.69,2.63)
  boundary([[7258,-1017],[7266,-1039],[7266.5,-1044]],1.23)
  boundary([[7266.6,-1052],[7266,-1059],[7258,-1060]],1.19)
  boundary([[7266,-1069],[7267,-1091],[7272,-1108],[7280,-1127],[7286,-1137]],1.53)
  // Parcel 209. Retain the open court around the great barn, with
  // separate ridge lines for the returns and the orchard wall.
  outbuilding(7234,-1092.5,7242.4,-1111,5.43,3.34)
  outbuilding(7246.2,-1110.3,7261,-1139.5,10.28,4.35,3.91)
  outbuilding(7240.7,-1104.1,7257.8,-1096.2,5.71,3.45)
  outbuilding(7247.5,-1108.7,7255,-1105.2,4.16)
  outbuilding(7228.5,-1099,7215.5,-1105,4.97)
  outbuilding(7210,-1098.5,7219,-1132,4.1)
  outbuilding(7227,-1139,7242,-1131.5,4.4)
  outbuilding(7231.5,-1089,7242.5,-1082,3.78)
  outbuilding(7266,-1092,7269.3,-1103,5.23)
  outbuilding(7274.6,-1112.6,7275.8,-1119.6,4.37)
  outbuilding(7290,-1140,7280,-1149,4.35)
  boundary([[7195,-1060],[7218,-1143],[7234,-1166]],1.31)
  parcel([[7224,-1081],[7237,-1112],[7265,-1103],[7261,-1060],[7242,-1062]],gravel)
  for(let i=0;i<4;i++)belt(s,[[7151+12*i,-1062],[7183+11*i,-1124]],6.1,11)
  hedge([[7246,-970],[7282,-945],[7262,-924],[7233,-946],[7240,-965]],1.07)
  hedge([[7209,-924],[7219,-948],[7227,-967]],1.17)
  hedge([[7278,-1067],[7296,-1075],[7319,-1113],[7326,-1145]],1.31)
  hedge([[7160,-1056],[7155,-1095],[7184,-1143],[7225,-1183]],1.32)
  boundary([[7212,-959],[7192,-950],[7168,-942],[7130,-927]],1.17)
  // Church Cottages below the crossroads.
  house(7258.6,-954,7250.2,-944.2,10.45,5.15,2.43,stone,2)
  house(7204.5,-955,7195.5,-952,7.82,4.14,2.63,stone,1,'thatch')
}

function chapel(){
  // Wesleyan chapel and Parish Room either side of the well. Chapel
  // gable faces the lane. Its door and glazing predate the residential
  // conversion but their exact pattern has not been established.
  const f=run(7364,-1275,7379,-1272.8)
  const back=shell(f,5.76,3.92,2.14,brick,slate)
  for(const x of [-5,0,5])for(const side of [f,back])lancet(side,x,1.05,1.31,2.39,2,.6)
  const front=face(f,-7.58,-2.88,-pi/2)
  door(front,0,1.16,2.34)
  arch(front,0,2.44,.79,.54,.18,.18,trim)
  for(const k of sides)lancet(front,k*1.87,1.08,.69,2.16,1,.4)
  front.sign('WESLEYAN CHAPEL',0,3.61,.12,3.04,.41,trim,iron)
  front.cyl(0,4.55,.1,.36,.36,.21,iron,16,0,pi/2)
  path([[7357,-1277],[7364,-1278]],1.8)
  const room=run(7339,-1272,7350,-1267)
  shell(room,5.21,3.42,2.21,stone,slate)
  door(room,-3.96,1,2.17)
  for(const x of [-1.47,1.38,4.08])opening(room,x,1.69,1.39,1.95,3,3)
  stack(room,4.87,5.27,-2.6,2,brick)
  boundary([[7350,-1271],[7341,-1276],[7332,-1260],[7351,-1251]],.85)
  const well=run(7348,-1282,7350,-1281)
  well.cyl(0,.24,0,.86,.89,1.09,stone,12)
  well.cyl(0,.795,0,.61,.61,.06,iron,12)
  well.obstacle(0,0,1.71,1.71)
  for(const k of sides)well.box(k*.7,1.58,0,.14,1.77,.16,'#725135')
  well.box(0,1.72,0,1.9,.13,.13,iron)
  for(const k of sides)well.box(0,2.49,k*.43,2.15,.12,1.11,clay,0,0,k*.55)
}

function village(s){
  // Bank Cottages, nos 1–4, the pound and the plots between the
  // chapel and the fork. Party walls change direction below plot 282.
  house(7349,-1196,7336,-1169,5.97,4.65,2.46,stone,4)
  outbuilding(7360,-1188,7353.8,-1190.9,4.15)
  house(7363,-1227,7362,-1218,5,4.41,2.35,buff)
  house(7397,-1219,7387,-1221,6.7,4.17,2.26,stone)
  house(7382,-1253,7381,-1241,7.64,5.14,2.74,brick,1,'bay')
  outbuilding(7400,-1231,7399,-1239,4.8)
  boundary([[7363,-1233],[7368,-1233],[7368,-1229],[7363,-1229]],1.14)
  boundary([[7365,-1234],[7406,-1236],[7408,-1266],[7382,-1271]],1.16)
  house(7336.5,-1255.5,7348.5,-1250.5,6.7,4.3,2.35,stone,2)
  house(7344.5,-1282,7356.5,-1292,6.49,4.35,2.81,stone,2,'thatch')
  house(7356.5,-1292,7361.6,-1296.3,6.37,4.68,2.25,lime)
  house(7390,-1304.5,7374,-1292.5,7.85,4.24,3.2,stone,2)
  house(7393,-1321,7400,-1326,4.96,4.08,2.54,buff,1,'thatch')
  house(7430,-1332,7414,-1321,4.8,4.7,2.42,stone,2)
  outbuilding(7419.4,-1314.2,7413.7,-1320.3,4.33)
  outbuilding(7429,-1304,7421,-1313,4.39)
  house(7415,-1333.6,7429,-1344,6,4.55,2.62,stone,2)
  house(7436,-1348,7453,-1356,7,5.15,2.77,brick,3)
  house(7453,-1356,7476,-1367,7.6,5.07,2.78,stone,4)
  outbuilding(7434,-1352,7427,-1362,5.35)
  house(7448,-1341,7432,-1333,5.35,4.91,2.21,stone,2)
  house(7478,-1354,7460,-1345,4.82,4.48,2.54,lime,2)
  house(7488,-1396.6,7497.5,-1405,7.23,4.96,2.63,stone)
  outbuilding(7492,-1411,7484,-1419,4.33)
  house(7498,-1387.5,7506,-1394.5,6.85,5.52,2.68,buff)
  boundary([[7406,-1316],[7412,-1320]])
  boundary([[7480,-1356],[7495,-1365],[7502,-1369]],1.21)
  boundary([[7476,-1367],[7489,-1374],[7505,-1383]],1.58)
  // Plot 212 and terraces below the northern fork. Leave breaks at
  // the pump, the chapel and the two public footpaths.
  hedge([[7342,-1166],[7358,-1151],[7388,-1164],[7402,-1200],[7362,-1214]],1.31)
  hedge([[7360,-1218],[7361,-1232]],1.03)
  hedge([[7374,-1289],[7403,-1280],[7408,-1266]],1.24)
  hedge([[7448,-1338],[7460,-1314],[7470,-1288],[7498,-1310]],1.41)
  hedge([[7468,-1311],[7472,-1288],[7441,-1270],[7414,-1298]],1.22)
  hedge([[7479,-1352],[7501,-1314],[7511,-1317],[7521,-1331]],1.19)
  hedge([[7503,-1421],[7531,-1449],[7541,-1456]],1.28)
  hedge([[7411,-1344],[7421,-1358],[7440,-1375],[7464,-1385]],1.2)
  boundary([[7360,-1294],[7349,-1307],[7334,-1296]],1.27)
  boundary([[7396,-1324],[7404,-1330],[7411,-1335]],.72)
  for(const [a,b,h] of [[7354,-1163,8],[7407,-1225,10],[7389,-1279,8],[7396,-1291,6],
    [7430,-1360,8],[7466,-1317,7],[7498,-1328,8],[7462,-1383,7],[7481,-1397,9]])
    broadleaf(s,a,b,h)
  chapel()
}

function inns(){
  // King's Arms, NHLE 1047624, Kelly's 1891. Use the central entry
  // before blocking, stepped external stacks and a projecting right bay.
  const k=run(7532.2,-1387.7,7518.5,-1377.7)
  shell(k,7.44,5.21,2.83,stone,clay)
  const right=face(k,4.48,.27)
  masonry(right,0,2.15,-.19,7.84,6,.39,stone)
  right.obstacle(0,-.16,7.84,.34)
  for(const x of [-3.76,3.76])for(let i=0;i<13;i++)
    right.box(x,.2+i*.397,.02,i%2?.46:.29,.34,.16,buff)
  door(k,-.32,1.08,2.29,green)
  opening(k,-4.42,1.37,1.6,1.34,2)
  sash(k,-4.69,4.1,1.19,1.35)
  opening(right,0,1.39,1.86,1.43,2)
  opening(right,-.37,4.05,1.32,1.28,2)
  sign(k,'KING’S ARMS',3.74,3,-.47)
  for(const j of sides){
    const g=face(k,j*k.w/2,-3.7,j*pi/2)
    masonry(g,0,2.34,.39,1.81,6.93,.78,stone)
    masonry(g,0,6.08,.23,1.27,1.93,.46,stone)
    g.obstacle(0,.39,1.81,.78)
    stack(g,0,7.83,.2,3,brick)
  }
  house(7534.8,-1379.2,7542.8,-1369.2,4.93,4.66,2,stone)
  house(7515,-1376,7502,-1367,5.73,4.93,2.39,buff,2)
  outbuilding(7524,-1365,7511,-1355,6.11)
  outbuilding(7525.3,-1363.6,7535,-1352,3.8)
  outbuilding(7541.5,-1348,7555.5,-1334,4.14)
  outbuilding(7546,-1390.5,7542,-1395.5,5.08)
  outbuilding(7507,-1363,7497,-1356,4.11)
  boundary([[7496,-1364],[7498,-1365],[7500,-1367]],1.27)
  boundary([[7547,-1394],[7563,-1401],[7576,-1405]],.83)
  hedge([[7558,-1361],[7577,-1313],[7605,-1254]],1.13)
  // White Horse, NHLE 1047594. Limewash, two gabled dormers and
  // off-centre lobby. Omit the later porch. Approximate the clipped hip.
  const w=run(7577,-1427.7,7556.6,-1412.1)
  shell(w,6.06,3.41,2.86,lime,clay)
  door(w,-2.42,1.07,2.15,green)
  opening(w,-7.49,1.45,2.13,1.12,4,2)
  for(const x of [2.62,7.56,10.75])opening(w,x,1.38,x>6?1.31:1.94,1.19,x>6?2:3)
  for(const x of [-6.37,3.41]){
    const dormer=face(w,x,-.23)
    dormer.box(0,3.91,-.71,1.96,1.41,1.51,lime)
    gable(dormer,0,1.99,4.62,.87,lime,1.61)
    opening(face(dormer,0,.11),0,3.99,1.26,.92,2)
  }
  stack(w,-2.42,6.19,-3,4,brick)
  sign(w,'WHITE HORSE',3.63,2.85,-2.42)
  outbuilding(7578,-1417,7575,-1414.7,2.7)
  outbuilding(7586,-1417,7581,-1423,4.8)
  parcel([[7549,-1414],[7579,-1437],[7584,-1418],[7562,-1412]],gravel)
  const post=run(7510,-1398,7511,-1398)
  post.box(0,1.32,0,.16,3.26,.16,lime)
  for(const [x,y,name] of [[-.75,2.65,'OXFORD'],[.75,2.29,'WHEATLEY']]){
    post.box(x,y,0,1.56,.31,.09,lime)
    post.sign(name,x,y,.06,1.36,.26,lime,iron)
  }
  post.obstacle(0,0,.18,.18)
}

function wheatleyRoad(s){
  // Minchincourt Farm. Cross-passage range, low return and Victorian
  // bay wing (Historic England, Minchincourt Farmhouse). No later infill
  // north of the King's Arms. Vent Farm encloses a separate open yard.
  house(7588,-1470,7599,-1477,7.32,5.26,3.04,lime)
  const wing=house(7587.8,-1479.2,7596.8,-1485.2,7.95,5.65,3.13,stone)
  bay(wing,-2.19)
  gable(wing,-2.19,4.06,5.62,2.04,buff)
  house(7582.3,-1486,7586.8,-1489,5.85,3.71,2.23,stone)
  outbuilding(7548,-1466,7571,-1487,8.87,4.31)
  outbuilding(7550,-1496,7566,-1509,6.35)
  outbuilding(7531,-1497,7543,-1507,5.07)
  outbuilding(7572,-1439.5,7588,-1451,4.52)
  boundary([[7534,-1407],[7550,-1420],[7569,-1436],[7587,-1451]],1.03)
  belt(s,[[7552,-1425],[7566,-1437]],9,7)
  for(const [x,z,h] of [[7596,-1506,13],[7602,-1498,11],[7599,-1482,12],[7526,-1420,10],[7515,-1410,9]])
    broadleaf(s,x,z,h)
  parcel([[7599,-1417],[7589,-1434],[7611,-1450],[7631,-1411]],lawn)
  house(7598.5,-1428,7604.5,-1417,6.93,5.06,2.41,brick)
  house(7600,-1398,7579,-1401,4.87,4.41,2.49,stone,3)
  house(7637,-1379,7627,-1386,6.21,4.51,2.4,brick,2)
  house(7645,-1367,7639,-1373,4.41,4.41,1.97,lime)
  house(7671,-1377,7664,-1389,8.17,5.03,2.41,buff,1,'villa')
  outbuilding(7679,-1367,7675,-1377,4.73)
  outbuilding(7662,-1422,7656,-1445,7.51,3.67,2.53)
  outbuilding(7656,-1445,7678,-1453,6.28)
  outbuilding(7676,-1451.8,7684,-1431,5.76)
  outbuilding(7671,-1414,7693,-1424,5.15)
  house(7694.5,-1320.5,7687.5,-1331.5,4.76,4.84,2.46,stone,2)
  house(7668,-1304.5,7655,-1299.5,6.72,4.52,2.36,lime,2)
  house(7699.5,-1267.5,7690.5,-1279.5,5.61,4.91,2.4,stone,2)
  house(7782,-1229,7770,-1239,5.5,4.97,2.19,brick,2)
  house(7796,-1220,7789,-1226,6.2,4.59,2.44,stone)
  hedge([[7577,-1395],[7588,-1377],[7593,-1354],[7611,-1305]],1.31)
  hedge([[7628,-1383],[7649,-1351],[7675,-1298],[7686,-1272]],1.13)
  boundary([[7650,-1409],[7667,-1380],[7679,-1357],[7695,-1332]],.91)
}

function redhill(s){
  // Redhill Farm (parcel 198) and the two detached ranges opposite.
  house(7036.5,-898,7016.5,-891,6.94,5.19,2.72,stone)
  house(7019,-884.4,7024.5,-873.4,7.14,4.98,2.61,stone)
  house(7069,-910,7052,-903,4.95,4.19,2.73,stone,2)
  house(7067,-924,7076,-927,6.56,4.03,2.27,buff)
  outbuilding(7062,-961,7065,-948,5.26)
  outbuilding(7044,-872,7038,-887,4.63)
  outbuilding(7071.5,-873.5,7065.5,-889.5,4.74)
  outbuilding(7025,-855,7034,-858,4.75)
  outbuilding(7045,-842.5,7039,-857.5,5.85)
  outbuilding(7037,-831,7048,-836,4.84)
  outbuilding(7069,-845,7080,-851,5.48)
  boundary([[7016.5,-891],[7032,-848],[7069,-863],[7086,-870]],1.06)
  for(let i=0;i<4;i++)belt(s,[[6939+i*14,-852-i*6],[6985+i*12,-804-i*5]],6,11)
  hedge([[6898,-845],[6958,-865],[7007,-885]],1.35)
  hedge([[6924,-870],[6974,-884],[7037,-909],[7055,-915]],1.29)
  hedge([[7056,-916],[7028,-1008],[7078,-992],[7153,-1023]],1.12)
  hedge([[7076,-925],[7118,-940],[7154,-955]],1.05)
  hedge([[7091,-902],[7122,-913],[7164,-929]],1.1)
  // Thornhill Farm, on the south side of the London turnpike.
  house(6188,-995,6176,-995,7.07,4.81,2.28,stone)
  outbuilding(6144,-756,6158,-789,6.62)
  outbuilding(6158,-789,6193,-777,6.41,4.1)
  outbuilding(6193,-777,6183,-750,6.61)
  outbuilding(6145,-740,6174,-730,6.21)
  outbuilding(6158,-706,6162,-723,8.5)
  belt(s,[[5500,-941],[5584,-974],[5625,-989]],9,15)
  belt(s,[[5628,-1022],[5665,-1032],[5710,-1035]],11,18)
  belt(s,[[6357,-996],[6430,-992],[6508,-1000]],8,23)
  for(const [x,z] of [[5522,-940],[5579,-997],[5641,-996],[5783,-1009],[5943,-1001],
    [6161,-992],[6198,-994],[6326,-995],[6443,-1034],[6554,-993],[6658,-985],
    [6694,-935],[6775,-926],[6885,-873],[6931,-878],[7068,-943],[7194,-945]])tree(s,x,z,11)
}

export function forestHill(s){
  forestHillChurch(s)
  manor(s)
  village(s)
  inns()
  wheatleyRoad(s)
  redhill(s)
}
