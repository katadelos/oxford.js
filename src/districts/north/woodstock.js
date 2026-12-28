import {surveyVilla} from './bradmore.js'
import {canterbury,stMargaret,rawlinson,linton,northmoor} from '../../survey/northStreetSurvey.js'
import {banburyNorth,churchWalk,winchester} from '../../survey/manorRoads.js'
import {woodstock} from '../../survey/gilesSurvey.js'
import {placed} from '../../core/placement.js'
import {shrub,tree} from '../../landscape/trees.js'
import {gardenHedge} from '../../landscape/v2/hedges.js'
import {fieldHedges} from '../../landscape/v2/fieldHedges.js'
import {face,shell,pitch,pane,door,sash,stack,trim,slate,oak,ash,pi,sides,iron} from '../../architecture/range.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {lamp} from '../central/pavement.js'

// North Oxford c.1905. Building centres, widths and returns from the OS
// North Ward inset, grouped by frontage bearing. Ridge estimates from
// EA 1 m DSM minus terrain around each centre, checked against Earth
// at (-84,-1090) and (-96,-1420). Use neighbours for trees and lost
// buildings. Compare North Oxford Victorian Suburb appraisal pp. 36–43
// and Oxford History's Banbury and Woodstock Road numbering tables.
// Bay divisions, brick colours, minor rear ranges and trees are inferred.
const stock='#b8976f',red='#9c5741',buff='#cba882',cream='#d9caad'
const plots=[
  [woodstock,1.22,[
    [-137,-1091,16,14,13.5],[-95,-1008,14,13,13.5],[-83,-970,14,12,14.3],
  ]],
  [woodstock,1.38,[
    [-157,-1197,12.4,10.5,13.5],[-161,-1218,13.4,11,13.5],[-165,-1240,12.4,10,13.5],
    [-171,-1274,15,13.4,14.9],[-182,-1321,17,14.2,14.5],
  ]],
  [woodstock,1.495,[
    [-191,-1381,14.6,14.5,13.5],[-201,-1433,12.4,13.5,11.3],[-203,-1451,10.4,13.1,13.5],
    [-205,-1470,11.1,12.5,13.5],[-205,-1488,14,14,13.5],
  ]],
  [woodstock,1.36,[
    [-221,-1582,18,13,13.5],[-227,-1609,9.2,14.4,13.5],[-231,-1622,10.5,15,13.5],
    [-234,-1634,10.7,14.2,13.5],[-252,-1672,12.1,11,13.5],[-255,-1707,12.4,16,12.0],
  ]],
  [banburyNorth,-1.78,[
    [53,-1208,13.8,14,13.5],[50,-1229,13,13.9,13.5],
  ]],
  [banburyNorth,-1.68,[
    [11,-1439,16.1,15,11.7],[8,-1468,13.7,14.6,12.1],[6,-1492,16.3,12.2,13.5],
    [2,-1516,14.8,13.1,11.6],[-1,-1540,16.8,13.8,11.9],[-10,-1588,16.5,15.3,12.0],
    [-12,-1609,13,13.8,12.2],[-16,-1634,14.3,13.1,12.2],[-43,-1690,17.5,17.8,13.5],
    [-49,-1728,19.5,16.6,13.5],
  ]],
  // East side opposite Rawlinson, up to the Linton Road junction.
  // North Oxford appraisal, Norham Manor. Keep the gaps on the 25-inch
  // plan. Building returns after the 1910s are omitted.
  [banburyNorth,1.405,[
    [61,-1539,13.5,16,11.1],[58,-1563,14.1,14.8,11.9],[54,-1587,14.6,15.5,11.6],
    [49,-1606,12.4,12.8,13.3],[42,-1653,13.4,14.6,14.4],[36,-1674,15.7,16.9,11.1],
    [30,-1703,19.8,13.4,11.9],[26,-1732,13.5,15.6,11.2],[21,-1749,12.7,14.7,11.1]
  ]],
  [northmoor,-1.67,[
    [151,-1578,20.3,14.4,12.7],[151,-1600,12.4,12.6,12.4]
  ]],
  [linton,2.79,[
    [99,-1626,13.9,14,11.1],[116,-1632,13.9,12,11.1],[131,-1638,13.1,14.3,13.6],
    [148,-1648,15.2,11.1,12.1]
  ]],
  [linton,-.36,[[101,-1678,12.6,12,12.5],[120,-1681,16.4,12.9,11.5]]],
  [canterbury,-.35,[
    [-39,-1173,12.9,11.5,12.1],
    [-25,-1178,14.7,11.5,11.8],[-8,-1186,14.2,11.9,11.7],[7,-1190,13.8,11.1,13.5],
    [20,-1196,11.2,10.8,13.5],
  ]],
  [canterbury,2.78,[
    [-106,-1107,13.4,12.7,13.5],[-85,-1113,11.1,12.5,13.8],[-70,-1119,16.5,13.1,11.5],
    [-33,-1134,14.9,11.7,15.9],[-16,-1140,10.6,12,13.1],[-5,-1142,10.1,11.3,12.8],
    [11,-1147,14.9,10.5,13.5],
  ]],
  [churchWalk,-.394,[
    [-78,-1054,11.7,12.6,13.2],[-61,-1063,12.1,10.7,13.1],[-49,-1068,11.3,10.4,13.2],
  ]],
  [churchWalk,2.744,[
    [-58,-1028,11.7,10.8,13.1],[-46,-1033,10.4,11.8,13.5],[-36,-1038,9.3,10.8,13.1],
  ]],
  [winchester,-1.88,[
    [-22,-999,13.8,11.6,13.7],[-16,-982,12.7,10.9,13.4],
  ]],
  [winchester,1.26,[
    [17,-1009,11.4,10.9,13.5],[25,-994,12,11.1,13.6],[35,-978,11.8,10.6,13.4],
    [43,-963,13,11.7,13.1],[48,-944,13.9,12,13.2],
  ]],
  [stMargaret,-.242,[
    [-162,-1390,13.7,12.5,11.8],[-139,-1395,14.2,12.3,11.6],[-124,-1399,12.7,12.6,11.6],
    [-108,-1405,12.9,13.4,13.5],[-92,-1410,12.6,12.7,11.4],[-74,-1413,14.6,15,11.3],
    [-56,-1419,14.7,12.8,11.4],[-37,-1424,16.4,14,11.8],
  ]],
  [stMargaret,2.89,[
    [-137,-1343,12.7,12,12.7],[-122,-1347,12.3,12.6,13.5],[-106,-1351,11.8,12.1,11.3],
    [-89,-1356,14,12.6,13.5],
  ]],
  [rawlinson,2.88,[
    [-169,-1495,13.4,13.3,13.5],[-152,-1499,14.8,15,13.5],[-132,-1505,16.3,13.9,13.5],
    [-114,-1512,12.7,15,13.5],[-99,-1517,13.4,13.8,13.5],[-82,-1521,14.1,13.8,13.5],
    [-62,-1527,14.8,15,12.4],[-49,-1530,10.2,12.4,11.8],
  ]],
  [rawlinson,-.25,[
    [-214,-1535,15.6,12,11.5],[-194,-1541,14.7,13.2,13.5],[-174,-1547,12.6,11.9,13.5],
    [-153,-1552,12.9,11.8,13.5],[-130,-1561,14,11.5,11.6],[-112,-1566,13.4,13,11.4],
    [-95,-1571,11.8,12.8,11.3],[-84,-1576,10,12,13.5],[-62,-1581,12,13.9,12.2],
  ]],
]

function garden(g,x,z,w,d,turn){
  g.box(x,-.092,z,w,.229,d,'#858e53',-turn)
}
// Sep 2024 panorama D2hzMJ7ZYUG6EszH3e55wg. Half timbering on
// the north side, above the paired bay. Decorative divisions estimated.
function timberedGable(f,w,h){
  const x=w,b=h-4.16,c='#47362b'
  f.gable(x,b,.53,.11,3.96,w-.16,trim,pi/2)
  for(let j=-2;j<=2;j++){
    const rise=3.81-Math.abs(j)*1.24
    f.box(x+j*w/6,b+rise/2,.619,.107,rise,.083,c)
  }
  for(const k of sides)f.beam(x+k*w/2,b,.65,x,h,.65,.167,c)
  f.box(x,b,.65,w,.213,.17,c)
  sash(face(f,0,.68),x,b+1.12,1.68,1.59,3)
  for(const k of sides){
    f.box(x+k*1.29,5.38,1.46,.131,3.56,.141,c)
    f.box(x,5.27+k*1.53,1.46,2.68,.152,.137,c)
  }
}
function villas(g){
  for(const [road,angle,buildings] of plots){
    for(const [x,z,w,d,h] of buildings){
      const seed=Math.abs(x+3*z),hand=x===-112&&road===rawlinson?1:seed%2?1:-1
      const c=road===rawlinson||z< -1420||x===-165?red:[stock,red,buff,stock,cream][seed%5]
      const n=w>15?4:3
      // Street View, Woodstock at Polstead (Mar 2026), Banbury at
      // Linton (Mar 2026), Rawlinson (Sep 2024). Low brick boundaries,
      // inset drives, clipped privet and taller specimens behind the gates.
      const avenue=road===woodstock||road===banburyNorth
      const entry=hand>0?1:n-2
      // At the northern joins the garden piers and the return of each
      // hedge stand inside the plot, clear of both street corners.
      const privet=points=>fieldHedges(g,[{points,management:'trimmed',species:'privet',
        width:.84,height:1.705+seed%4*.08,obstacle:false}],false)
      const frontage={half:w/2+(road===woodstock&&z===-1707?.45:avenue?2.55:.68),
        verge:avenue&&z<=-1650?.94:0,offset:(entry-(n-1)/2)*w/n,
        hedge:road===rawlinson||seed%3?privet:null}
      const gable=seed%4||z< -1420?hand:0
      const f=surveyVilla(g,road,x,z,angle,w,d,h,c,gable,n,entry,frontage)
      if(road===rawlinson&&x===-112)timberedGable(f,w/3,h)
      if(avenue||road===rawlinson||road===stMargaret||road===linton){
        const [u,v]=f.point(-hand*(w*.5+.58),avenue?5.1:2.57)
        tree(g,u,v,avenue?9.7+seed%7:6.71+seed%4,seed,seed%7===0)
        gardenHedge([f.point(w*.5+.54,-d),f.point(w*.5+.54,avenue?6:3)],1.62,.53)
        for(const k of sides){
          const [a,b]=f.point(k*(w*.5-1.58),avenue?4.71:2.56)
          shrub(g,a,b,1.29+seed%4*.17)
        }
      }
      const gardenLength=road===churchWalk||road===winchester?9:road===woodstock&&z> -1120?13:18
      garden(g,...f.point(0,-d-gardenLength/2),w+.8,gardenLength,angle)
      gardenHedge([f.point(-w/2-.36,-d),f.point(-w/2-.36,-d-gardenLength)],1.28,.53)
      if(seed%3!==1)tree(g,...f.point(w*.28,-d-gardenLength*.81),5.73+seed%6)
      // The yard building behind the last Banbury pair is separate
      // on the survey. It is placed in estates below.
      if(w>11.2&&seed%4!==2&&!(road===banburyNorth&&z===-1703)){
        const side=face(f,hand*(w*.5-2.31),-d-4.66,pi)
        side.w=4.51
        const rear=shell(side,4.71,5.78,1.91,c,slate)
        sash(side,0,1.75,1.28,1.63)
        sash(side,0,4.47,1.23,1.63)
        for(const k of sides)sash(face(rear,k*2.26,-2.34,k*pi/2),0,1.87,1.21,1.72)
      }
    }
  }
}

// G. E. Street, SS Philip and James, 1860–66 (HE 1047073). See also
// the north Oxford appraisal fig. 36 and the 1876 plan references in
// Oxford History. Anchor the crossing in the 25-inch footprint, not the
// displaced modern DSM peak. Bell openings and clock faces simplified.
function church(g){
  const a=-105.5,b=-1056.8,s=placed(g.level(a,b),a,b,.385,0)
  const wall='#b9ab90',dress='#d6c6a8',roof='#645951'
  function range(x,z,w,d,h,r){
    const f=face(s,x,z+d/2)
    f.w=w
    shell(f,d,h,r,wall,roof)
    return f
  }
  range(-15.4,0,22.71,10.45,10.44,6.61)
  range(6.09,0,5.53,9.5,8.22,5.17)
  s.cyl(8.69,3.34,0,4.78,4.78,9.71,wall,10)
  s.cyl(8.69,10.81,0,.17,5.04,5.33,roof,10)
  s.block(10.27,0,5.57,7.77)
  for(let j=-2;j<=2;j++){
    const u=j*pi/5
    const chapel=face(s,8.69+4.55*Math.cos(u),4.55*Math.sin(u),pi/2-u)
    lancet(chapel,0,2.45,1.2,4.52,1,.98)
    chapel.box(1.41,3.77,.21,.48,8.01,.81,ash)
  }
  for(const k of sides){
    const f=face(s,-15.39,k*8.52,k===1?0:pi)
    f.box(0,1.84,-1.85,22.71,6.37,3.71,wall)
    f.block(0,-1.85,22.71,3.71)
    f.box(0,6.24,-1.76,22.95,.21,4.65,roof,0,0,.611)
    for(let j=-2;j<=2;j++){
      const x=j*4.503
      for(const u of [-.73,.73])lancet(f,x+u,1.34,.96,2.97,1,.78)
      const upper=face(f,x,-3.29)
      lancet(upper,0,7.83,1.51,2.16,2,.68)
      f.box(x-2.16,1.82,.21,.556,5.67,.904,ash)
      f.box(x-2.16,4.62,.28,.628,.23,1.08,dress,0,0,.43)
    }
    f.box(0,.67,.087,22.93,.21,.35,dress)
    const porch=face(f,k*-6.9,3.16)
    porch.w=4.58
    porch.box(0,1.86,-1.53,4.58,5.32,3.19,wall)
    porch.block(0,-1.53,4.58,3.19)
    pitch(face(porch,0,-1.62,pi/2),0,4.51,0,3.56,4.58,2.78,roof,wall)
    lancet(porch,0,.01,2.88,4.08,1,1.34)
    door(porch,0,2.12,2.68,oak)
  }
  const west=face(s,-26.78,0,-pi/2)
  // Woodstock Road, Street View Apr 2026 UV31sMwxs4_OMJBAUmOchw.
  // Three equal lancets, quatrefoil and a projecting gabled porch.
  for(let i=-1;i<=1;i++)lancet(west,i*2.34,5.72,1.16,4.47,1,1.08)
  for(const h of [3.26,5.47,9.29,10.66])west.box(0,h,.028,9.95,.168,.127,'#96664b')
  function roundel(x,y,r){
    west.cyl(x,y,.081,r,r,.14,dress,24,0,pi/2)
    west.cyl(x,y,.162,r*.83,r*.83,.069,pane,24,0,pi/2)
  }
  roundel(0,12.61,1.97)
  west.cyl(0,12.61,.24,1.64,1.64,.11,wall,24,0,pi/2)
  for(let j=0;j<4;j++){
    const a=pi*j/2
    west.cyl(.79*Math.cos(a),12.61+.79*Math.sin(a),.31,.69,.69,.074,pane,16,0,pi/2)
  }
  const entry=face(west,0,2.07)
  entry.box(0,1.32,-1.08,4.26,4.29,2.18,dress)
  entry.block(0,-1.08,4.26,2.18)
  pitch(face(entry,0,-.94,pi/2),0,3.43,0,2.58,4.54,2.36,roof,dress)
  lancet(entry,0,.08,2.52,3.93,1,1.32)
  door(entry,0,1.84,2.64,oak)
  entry.cyl(0,4.64,.466,.316,.316,.1,pane,12,0,pi/2)
  for(const k of sides)roundel(k*6.82,4.76,.547)
  // The two small transepts project either side of the crossing.
  for(const k of sides){
    const f=face(s,0,k*9.41,k>0?0:pi)
    f.box(0,3.54,-2.54,8.57,9.62,5.19,wall)
    f.block(0,-2.54,8.57,5.19)
    pitch(face(f,0,-2.61,pi/2),0,8.35,0,5.49,8.67,4.48,roof,wall)
    lancet(f,0,2.08,4.81,7.48,3,2.46)
  }
  for(const k of sides){
    const rail=face(west,k*5.23,5.96)
    rail.box(0,.12,0,7.51,1.55,.43,wall)
    rail.box(0,.91,0,7.59,.13,.52,dress)
    rail.box(-k*3.74,.45,0,.68,2.08,.69,wall)
    rail.box(-k*3.74,1.53,0,.796,.159,.8,dress)
    rail.obstacle(0,0,7.71,.46)
  }
  const [u,v]=west.survey(0,4.51)
  g.box(u,.009,v,2.84,.091,5.27,'#b8a58b',west.yaw)
  for(const k of sides){
    west.box(k*4.71,4.78,.225,.823,11.54,1.45,ash)
    west.box(k*4.71,10.47,.31,.914,.27,1.5,trim,0,0,.47)
    lancet(west,k*6.81,1.51,1.13,2.85,1,.76)
  }
  s.box(0,11.64,0,8.51,25.54,8.51,wall)
  s.block(0,0,8.51,8.51)
  for(let j=0;j<4;j++){
    const turn=j*pi/2,f=face(s,4.26*Math.sin(turn),4.26*Math.cos(turn),turn)
    for(const h of [1,8.34,14.14,19.31,23.97,24.34])f.box(0,h,.063,8.83,.246,.47,dress)
    for(const k of sides){
      f.box(k*3.78,10.93,.153,.93,23.93,.75,ash)
      lancet(f,k*1.43,19.84,1.99,3.55,2,1.03,true)
      for(let i=0;i<7;i++)f.box(k*1.43,20.14+i*.29,.21,1.77,.084,.146,iron)
    }
    f.cyl(0,16.79,.166,1.83,1.83,.32,dress,26,0,pi/2)
    f.cyl(0,16.79,.35,1.48,1.48,.083,iron,32,0,pi/2)
    for(let i=0;i<12;i++){
      const t=i*pi/6
      f.box(1.27*Math.sin(t),16.79+1.27*Math.cos(t),.419,.064,.21,.044,trim,0,-t)
    }
    f.beam(0,16.79,.45,.54,17.44,.45,.105,dress)
    f.beam(0,16.79,.45,-1.04,17.18,.45,.084,dress)
  }
  s.cyl(0,26.25,0,4.21,6.19,3.87,roof,4,0,0,pi/4)
  s.cyl(0,34.75,0,.065,4.81,19.46,'#716b64',8,0,0,pi/8)
  for(let j=0;j<8;j++){
    const a=(j+.5)*pi/4
    s.beam(4.7*Math.sin(a),25.49,4.7*Math.cos(a),0,44.53,0,.118,ash)
  }
  for(const h of [29.7,35.23,40.61]){
    const r=(44.55-h)*.247
    s.cyl(0,h,0,r,r+.097,.189,ash,8,0,0,pi/8)
  }
  s.cyl(0,44.62,0,.055,.067,2.06,iron)
  s.box(0,45.08,0,1.04,.097,.098,iron)
  for(const [x,z,h] of [[-136,-1077,9],[-118,-1034,9],[-88,-1059,8],[-105,-1085,13],[-98,-1047,7],[-131,-1083,8]])
    tree(g,x,z,h)
}

// Earlier estates before the 1913 demolition of The Mount. Oxford
// Archaeology, OXCHIN12, WSI p.5 (2.1.4–8); Oxford History nos 85–89;
// North Oxford appraisal p.6. The Mount and its lodge are conjectural
// within the plot, as the later inset shows the 1916 St Hugh's building.
function estates(g){
  function house(road,x,z,turn,w,d,h){
    const f=surveyVilla(g,road,x,z,turn,w,d,h,cream,0,5,2,9)
    for(const k of sides){
      f.box(k*(w/2-.28),4.56,.081,.55,10.22,.29,trim)
      f.cyl(k*1.49,1.63,1.84,.127,.179,3.27,trim,10)
      f.box(k*1.49,3.18,1.84,.49,.24,.49,trim)
    }
    f.box(0,3.43,1.01,4.14,.29,2.43,trim)
    f.box(0,3.61,1.03,4.29,.107,2.59,slate)
    return f
  }
  const lawn=house(banburyNorth,10,-1246,-1.99,16.23,15.68,13.24)
  const shrubbery=house(woodstock,-136,-1189,1.16,18.65,15.33,13.84)
  // Long east service range, with a break before the nursery.
  const wing=placed(g.level(-119,-1197),-119,-1197,.4,0)
  wing.w=17.61
  shell(wing,8.16,6.13,2.82,stock)
  for(let j=-2;j<=2;j++){
    sash(wing,j*3.3,4.57,1.35,1.71)
    if(j)sash(wing,j*3.3,1.72,1.24,1.58)
    else door(wing,0,1.18,2.27)
  }
  const mount=house(null,-19,-1337,-.27,23.79,15.81,14.21)
  for(const [s,x,z,d,w] of [[lawn,-1,-15,12.51,9.34],[shrubbery,6,-15,6.61,6.32],[mount,7,-15.6,8.2,8.91]]){
    const side=face(s,x,z)
    side.w=w
    shell(side,d,6.48,2.76,stock)
    for(const k of sides)for(const y of [1.94,4.79])sash(face(side,k*w/2,-d/2,k*pi/2),0,y,1.37,1.74)
    stack(side,0,9.17,-d/2,3,stock)
  }
  for(const [x,z,turn] of [[35,-1326,-1.77],[-32,-1244,-.42]]){
    const f=placed(g.level(x,z),x,z,-turn,0)
    f.w=8.95
    shell(f,6.74,3.73,2.84,stock,slate)
    door(f,0,1.13,2.52)
    for(const k of sides)sash(f,k*2.89,1.86,1.14,1.73)
  }
  for(const path of [
    [[-170,-1167],[-100,-1197],[-45,-1225],[34,-1260],[61,-1278]],
    [[-66,-1378],[-54,-1312],[-38,-1250],[16,-1274],[61,-1294]],
    [[-181,-1284],[-91,-1307],[-54,-1312]],
    [[-177,-1257],[-76,-1284],[-55,-1225]],
    [[-165,-1202],[-145,-1210],[-126,-1217],[-85,-1235],[-39,-1254]],
    [[-205,-1411],[-140,-1428],[-26,-1455],[29,-1467]],
    [[-212,-1441],[-139,-1458],[-82,-1474],[-26,-1490]],
    [[-227,-1563],[-155,-1578],[-71,-1601],[-24,-1612]]
  ])gardenHedge(path,1.28,.53)
  // Boundaries crossing the long plots behind Woodstock Road. The
  // route from the lodge to The Mount is conjectural.
  for(const [x,z,X,Z] of [
    [-183,-1224,-91,-1247],[-154,-1231,-149,-1214],[-150,-1264,-143,-1234],
    [-125,-1323,-92,-1210],[-92,-1306,-70,-1235],[-142,-1334,-136,-1296],
    [-112,-1343,-104,-1303],[-97,-1346,-87,-1307],
    [-173,-1382,-184,-1416],[-148,-1386,-157,-1421],[-114,-1395,-121,-1432],
    [-79,-1407,-88,-1441],[-47,-1414,-56,-1448]
  ])gardenHedge([[x,z],[X,Z]],1.09,.53)
  const approach=[[54,-1326],[41,-1320],[22,-1318],[0,-1320],[-12,-1323],mount.point(0,1)]
  for(let i=1;i<approach.length;i++){
    const [x,z]=approach[i-1],[X,Z]=approach[i]
    g.box((x+X)/2,.006,(z+Z)/2,Math.hypot(X-x,Z-z)+.92,.082,3.07,'#bca787',Math.atan2(z-Z,X-x))
  }
  // Small detached yard buildings shown on the inset at the feet of
  // the long gardens. Roofs, materials and uses are conjectural.
  for(const [x,z,w,d,b] of [[-84,-1260,12.3,4.5,-.27],[-87,-1255,9.7,2.97,-.27],
    [-90,-1202,4.3,5.38,-.34],[-148,-1351,5.51,4.21,-.25],[-118,-1313,4.41,4.84,-.26],
    [-77,-1317,6.83,3.14,-.25],[-181,-1415,4.56,8.61,-.25],[-34,-1467,7.69,3.12,-.25],
    [-34,-1514,11.54,6.22,-.2],[-152,-1611,7.91,4.05,-.23],[-198,-1691,6.29,6.09,-.27],
    [41,-1698,6.31,3.65,-.27],[49,-1640,7.81,3.47,-.36]]){
    const f=placed(g.level(x,z),x,z,-b,0,0,-d/2)
    f.w=w
    shell(f,d,2.89,1.36,stock)
    door(f,0,1.84,2.18,oak)
    if(w>6)for(const k of sides)sash(f,k*w*.332,1.66,.91,1.12)
  }
  // Glasshouses in the nursery between The Shrubbery and Codd's houses.
  for(const [x,z,d] of [[-82,-1175,35.12],[-74,-1179,31.86],[-70,-1195,12.74]]){
    const f=placed(g.level(x,z),x,z,-1.25,0)
    f.box(0,1.09,0,d,2.33,6.6,'#6d8584')
    pitch(f,0,2.26,0,d,6.61,1.53,'#809693','#819394')
    f.block(0,0,d,6.6)
    for(let i=-d/2;i<d/2;i+=1.52)for(const k of sides){
      f.box(i,1.14,k*3.31,.063,2.29,.091,trim)
      f.beam(i,2.31,k*3.36,i,3.83,0,.093,trim)
    }
  }
  for(const [x,z,h] of [[-144,-1161,13],[-140,-1183,9],[-119,-1161,10],[-99,-1170,6],[-124,-1231,9],
    [-95,-1286,12],[-73,-1231,8],[-46,-1216,8],[-3,-1220,7],[38,-1249,12],[17,-1303,9],
    [-176,-1261,7],[-133,-1278,10],[-111,-1250,12],[-107,-1297,8],[-83,-1272,7],
    [-36,-1309,12],[-29,-1292,9],[-19,-1287,11],[10,-1295,7],[33,-1309,10],
    [-58,-1343,11],[-41,-1322,8],[24,-1352,12],[-69,-1324,14],[-166,-1332,9],[-95,-1303,6]])
    tree(g,x,z,h)
  for(let i=0;i<9;i++)tree(g,-35+10.12*i,-1255-4.28*i,6.2+(i*7)%5)
}

// Low stone churchyard wall, and recessed brick panels bounding the
// nursery. Street View Woodstock at Church Walk UV31sMwxs4_OMJBAUmOchw
// and Canterbury Road 3Ep6p1FHix8jFuCjgGgwMw (Apr 2026). Boundaries
// follow the earlier plot lines, including the gap for the Shrubbery.
function enclosures(g){
  function wall([a,b],[A,B],h,c,spacing){
    const w=Math.hypot(A-a,B-b),n=Math.ceil(w/spacing)
    const f=placed(g,(a+A)/2,(b+B)/2,Math.atan2(b-B,A-a),0)
    f.box(0,h/2-.26,0,w,h+.52,.39,c)
    f.box(0,h,0,w+.05,.113,.49,c===stock?ash:'#793d31')
    f.obstacle(0,0,w,.39)
    for(let i=0;i<=n;i++){
      const x=(i/n-.5)*w
      f.box(x,h/2-.18,0,.54,h+.58,.58,c)
      f.box(x,h+.13,0,.62,.13,.66,c===stock?trim:'#793d31')
    }
  }
  for(const [a,b] of [
    [[-155,-1097],[-150,-1081]],[[-148,-1077],[-138,-1053]],
    [[-132,-1036],[-127,-1025.6]],[[-127,-1025.6],[-94,-1038.6]],
    // OS northward inset. Return the Church Walk wall behind the east kerb.
    [[-121,-1013],[-107,-981]],[[-104,-974],[-94,-952]],
    [[-92,-947],[-86,-934]],[[-121,-1013],[-100,-1022]],
    [[-92,-1025],[-74,-1032]]
  ])wall(a,b,.91,stock,9.76)
  for(const [a,b] of [
    [[-155,-1111],[-114,-1128]],[[-114,-1128],[-62,-1155]],
    // OS 25-inch, east boundary interrupted at the drive.
    [[-155,-1111],[-170,-1164]],[[-171.4,-1172],[-179,-1205]],
    [[-193,-1251],[-199,-1275]],[[-204,-1295],[-212,-1338]],
    [[29,-1630],[50,-1638]],[[31,-1616],[52,-1624]],
    [[71,-1632],[84,-1637]],[[60,-1304],[50,-1351]],
    [[48,-1357],[39,-1409]],[[39,-1409],[-42,-1388]]
  ])wall(a,b,1.44,red,5.69)
  for(const [x,z,h] of [[-150,-1119,15],[-131,-1132,12],[-118,-1133,17],
    [-81,-1153,10],[-70,-1157,12],[-143,-1141,14],[-167,-1170,16],
    [-151,-1191,10],[-112,-1169,9],[-100,-1156,11],[-93,-1148,8],
    [-136,-1081,12],[-126,-1029,8],[-108,-1040,8],[-85,-1028,9],
    [-117,-1003,15],[-108,-982,13],[-98,-951,10],[-73,-974,13],
    [-89,-985,11],[-53,-1014,10],[-60,-1039,8],[-14,-1054,9],
    [42,-1616,15],[62,-1625,11],[37,-1639,15],[60,-1650,10],
    [77,-1653,13],[142,-1658,14],[159,-1627,9],[160,-1598,13],
    [-11,-1629,11],[-36,-1657,14],[-9,-1686,16],[-4,-1661,17],
    [62,-1254,16],[58,-1279,12],[55,-1284,14],[56,-1301,10],
    [53,-1310,15],[50,-1331,13],[41,-1356,14],[36,-1371,16],[32,-1401,12]]){
    tree(g,x,z,h,0,h>=15)
    if(h>10)for(const k of sides)shrub(g,x+k*1.069,z+k*1.73,1.48+.08*(h-10))
  }
  // Bedding and frames alongside the long glasshouses. The OS gives
  // the perimeter and glazed ranges, not individual nursery rows.
  const nursery=placed(g,-108,-1164,.41,0)
  for(let j=-3;j<=3;j++){
    const x=j*2.79
    nursery.box(x,.008,0,2.11,.116,17.7,'#775a3d')
    for(let i=-5;i<=5;i++)shrub(g,...nursery.point(x,i*1.53),.84+.09*Math.abs(j))
  }
}

export function woodstockVillas(g){
  villas(g)
  church(g)
  estates(g)
  enclosures(g)
  for(const p of [[-142,-1052],[-92,-1138],[-36,-1150],[31,-1170],[-47,-1046],
    [-160,-1354],[-52,-1396],[-128,-1527],[-11,-1568],[72,-1250]])lamp(p)
}
