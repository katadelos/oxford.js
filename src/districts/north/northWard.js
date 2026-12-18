import {masonry} from '../west/castle.js'
import {site} from '../../core/site.js'
import {world,angle} from '../../survey/southRoads.js'
import {tree} from '../../landscape/trees.js'
import {run,face,surface,wall,pitch,sash,door,stack,opening,arch,trim,slate,iron,oak,brick,ash,sides,pi} from '../central/highSouthStone.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {lamp} from '../central/pavement.js'

// OS 25-inch, North Ward, in survey metres. The 1876 town plan stops
// short of most of the estate. Use the Edwardian layout, before the
// memorial and the larger institutional replacements along Woodstock.
export const northWardRoads=[
  [[[-453,-1034],[-414,-1037],[-380,-1040],[-353,-1047],[-322,-1059]],6.1,false],
  // OS northward inset, paired kerbs on Warnborough and beside St Margaret’s.
  [[[-289.5,-967],[-304,-1011.8],[-318.4,-1057.5],[-336,-1117],[-348,-1186]],9.2,false],
  [[[-451,-1168],[-430,-1166],[-412,-1166],[-393,-1168],[-375,-1173],[-348,-1186],[-309,-1201],[-272,-1211],[-222,-1223],[-195,-1235]],7.4,false],
  [[[-451,-1168],[-452,-1201],[-452,-1267],[-454.7,-1295.9],[-458,-1327.7],[-462.3,-1359],[-467.6,-1394],[-472,-1394]],6.5,false],
  [[[-453,-1283],[-435,-1287],[-392,-1299],[-337,-1314],[-276,-1331],[-219,-1346]],8.4,false],
  [[[-467,-1394],[-447,-1397],[-423,-1403],[-398,-1413],[-357,-1435],[-337,-1446],[-310,-1455],[-270,-1464],[-233,-1472]],8.2,false],
  [[[-357,-1435],[-372,-1471],[-383,-1517],[-391,-1562],[-397,-1630],[-406,-1690],[-409,-1722]],6.6,false],
  [[[-472,-1394],[-480,-1407],[-482,-1427],[-484,-1481],[-488,-1569],[-493,-1640],[-497,-1714]],6.3,false],
  [[[-497,-1714],[-459,-1718],[-409,-1722],[-381,-1727],[-333,-1739],[-290,-1751]],6.3,false],
  [[[-480,-1407],[-486,-1408],[-505,-1406],[-524,-1403],[-540,-1399],[-580,-1391],[-618,-1380]],4.3,false]
]
export const northWardViews=[
  ['Tackley Place',-444,-1035,84,1.7,8],
  ['Warnborough Road',-309,-1010,343,1.7,9],
  ['Farndon Road',-400,-1168,65,1.7,8],
  ['St Margaret’s Church',-454,-1281,41,1.7,13],
  ['St Margaret’s Road',-328,-1317,254,1.7,9],
  ['Wharf from the towpath',-532.7,-1435,55,1.7,4],
  ['Southmoor yard',-501,-1206,306,1.7,7],
  ['Hayfield Wharf',-500,-1479,199,2.1,1],
  ['The Anchor',-478,-1400,38,1.7,12],
  ['Hayfield Road',-485,-1496,354,1.7,9],
  ['Polstead Road',-262,-1465,257,1.7,9],
  ['Chalfont Road',-386,-1533,351,1.7,8],
  ['Frenchay Road',-453,-1719,78,1.7,7],
  ['North Ward from above',-381,-1113,356,250,-46],
  ['North Ward plan',-350,-1320,0,587,-89.95]
]

const clay='#81473d',stock='#ad9069',rust='#a8513c',cream='#dfd7c1'
const paints=[oak,'#354941','#364048','#633832']
function roofed(f,d,h,r,c,tile,style='brick'){
  masonry(f,0,(h-1.46)/2,-d/2,f.w,h+1.46,d,c,0,style)
  f.block(0,-d/2,f.w,d)
  f.box(0,h-.128,-d/2,f.w+.27,.209,d+.255,oak)
  pitch(f,0,h,-d/2,f.w,d,r,tile,c)
  return face(f,0,-d,pi)
}

function bay(f,x,w,y){
  const b=face(f,x,.852)
  b.box(0,y/2-.3,-.436,w,y+.6,.91,brick)
  for(const k of sides){
    const cheek=face(b,k*(w/2+.249),-.46,k*1.052)
    cheek.box(0,y/2-.31,-.31,1.12,y+.62,.69,brick)
    sash(cheek,0,1.85,.671,1.734,2)
  }
  sash(b,0,1.85,w-.18,1.73,3)
  for(const h of [.819,y-.114])b.box(0,h,-.32,w+1.126,.13,1.136,ash)
  b.box(0,y+.09,-.373,w+1.24,.139,1.329,slate,0,0,.264)
}

// Chalfont Road (Street View qJx7Eu7ERZRCaVmJVSjXdQ, June 2022).
// Both runs have full-height bays, continuous light bands at the
// upper lintels and wide three-light attic windows below short gables.
function chalfontBay(f,x,w,h,c,roof){
  const b=face(f,x,1.08)
  b.box(0,h/2-.34,-.592,w+.412,h+.684,1.18,c)
  for(const y of [1.896,4.982]){
    opening(b,0,y,w,1.949,3)
    for(const k of sides)opening(face(b,k*(w/2+.212),-.482,k*pi/2),0,y,.66,1.949,1)
  }
  b.box(0,h,-.469,w+.78,.219,1.47,roof,0,0,.217)
}
function frontGable(f,x,h,w,r,c,tile,wide=false){
  f.gable(x,h,-1.76,3.94,r,w,c,pi/2)
  for(const k of sides){
    f.box(x+k*w/4,h+r/2,-1.81,Math.hypot(w/2,r)+.226,.148,4.12,tile,0,-k*Math.atan2(2*r,w))
    f.beam(x+k*w/2,h,.314,x,h+r,.314,.158,cream)
  }
  if(wide)opening(face(f,x,.212),0,h+1.092,w*.661,1.423,3)
  else sash(face(f,x,.212),0,h+.92,Math.min(w*.251,1.19),1.176,2)
}

// Numbers are front corners, main depth, dwellings, setback to the
// boundary and return depth. Rear wings, fenestration and garden trees
// are inferred where obscured. Split the longer terraces on the grade.
function homes(g,rows,kind){
  const cottage=kind==='cottage',terrace=kind==='terrace',plain=cottage||terrace
  for(const [a,b,A,B,d,n,setback,wing,garden=0] of rows){
    const f=run(a,b,A,B),w=f.w/n,key=Math.abs(Math.round(7*a+9*b))
    const roof=cottage||terrace&&key%3?slate:clay
    const h=cottage?5.56:terrace?6.27:kind==='small'?6.73:7.84+key%4*.267
    const r=plain?2.27:Math.min(4.19,d*.372)
    const c=terrace&&key%3?stock:[brick,rust,'#9f4937','#93523c'][key%4]
    const back=roofed(f,d,h,r,c,roof),yaw=Math.atan2(B-b,A-a)
    const bank=a<=-462&&B<b&&b>=-1680&&b<=-1222
    const chalfont=kind==='small'&&Math.abs(B-b)>Math.abs(A-a)
    // Farndon near the Kingston end, Street View April 2026
    // nBmg_xrOJkZ9qAASuzrZ5A. Retain the stone bands and door arches,
    // leaving out recent side additions and roof lights.
    const farndon=b>=-1194&&b<=-1150&&a>=-416&&a<=-370&&Math.abs(B-b)<Math.abs(A-a)
    if(chalfont||farndon){
      for(const y of [3.35,6.105])f.box(0,y,.083,f.w,.184,.209,trim)
    }
    const point=(x,z)=>world(...f.point(x,z))
    for(let i=0;i<n;i++){
      const x=w*(i+.5-n/2),k=i%2?-1:1
      const entry=x+k*w*.274,bow=x-k*w*.175
      if(chalfont){
        chalfontBay(f,bow,Math.min(2.51,w*.431),h,brick,roof)
        frontGable(f,bow,h,w*.685,r*.746,c,roof,true)
        sash(f,entry,4.81,1.047,1.685,2)
      }else if(!plain){
        bay(f,bow,Math.min(2.36,w*.281),3.29)
        if(key%3||kind==='small')frontGable(f,bow,h,w*.599,r*.944,c,roof)
        else f.box(bow,h-.53,.11,w*.417,.227,.311,ash)
        f.box(bow,3.651,.083,w*.57,.17,.34,ash)
        sash(f,entry,5.21,1.04,1.61,2)
        if(h>8.3)sash(f,entry,h-.93,.84,1.158,2)
      }else{
        sash(f,bow,1.805,Math.min(w*.329,1.638),1.654,2)
        f.box(bow,2.757,.137,w*.393,.167,.253,ash)
      }
      if(!chalfont)sash(f,bow,plain?4.448:5.254,Math.min(1.74,w*.327),plain?1.394:1.859,2)
      door(f,entry,Math.min(1.187,w*.195),2.299,paints[(key+i)%4])
      if(chalfont||farndon)arch(f,entry,2.347,.692,.592,.211,.187,trim)
      else f.box(entry,2.611,.247,1.594,.141,.649,slate,0,0,.211)
      if(!cottage||i%2===0)stack(f,x-k*(w/2-.244),h+r-.31,-d*.51,plain?2:4,c)
      if(!plain&&key%3===0)stack(f,x+k*(w*.37),h+r-.89,-d*.31,3,c)
      if(i%2===0)f.cyl(x-w/2+.114,h*.475,.124,.052,.06,h*1.065,iron,7)
      // Stone dressings above the small Hayfield windows (North
      // Oxford appraisal fig. 28). Simplify the carved leaf pattern.
      if(cottage){
        // Hayfield Rd, Street View 4R-IFFIj-MbG5_M327QnPg, Apr 2026.
        // Pairs of small upper windows over the adjoining doors, continuous
        // pale stone lintel across each pair of ground floors.
        f.box(x,2.712,.252,w+.008,.239,.166,trim)
        sash(f,entry,4.46,.61,1.34,1)
        for(const y of [2.77,5.31]){
          f.box(bow,y,.097,w*.376,.171,.269,ash)
          for(const side of sides)f.ball(bow+side*.157,y,.238,.156,.083,.065,trim)
        }
        f.box(entry,2.479,.09,w*.26,.179,.257,ash)
      }
      const offset=k*w*.179
      sash(back,-x+offset,1.686,1.017,1.486,2)
      sash(back,-x+offset,4.504,1.036,1.536,2)
      if(wing){
        const rear=face(back,-x-offset,wing)
        rear.w=w*(plain?.47:.512)
        const e=plain?3.11:5.795
        roofed(rear,wing+.092,e,Math.min(1.71,wing*.349),c,roof)
        door(rear,0,.901,2.097)
        if(!plain)sash(rear,0,4.382,1.205,1.37,2)
      }
      if(setback>.4){
        for(const side of sides){
          const z=side<0?x-w/2:entry+.64,Z=side<0?entry-.64:x+w/2
          f.box((z+Z)/2,.051,setback,Z-z,1.214,.248,c)
          f.box((z+Z)/2,.692,setback,Z-z,.137,.331,ash)
          f.obstacle((z+Z)/2,setback,Z-z,.234)
          f.box(entry+side*.641,.241,setback,.31,1.765,.33,c)
          f.box(entry+side*.64,1.147,setback,.416,.154,.427,trim)
        }
        surface(g,...f.point(entry,setback/2),1.16,setback,yaw,.047,'#bba788')
        // The appraisal (pp. 36–38, figs. 29–30) shows the line of
        // low walls behind the verge and planting shielding the bays.
        if(setback>2){
          const span=w*.54
          f.ball(bow,.682,setback-.71,span/2,.61+(key+i)%4*.16,.684,
            ['#566535','#5c6538','#455132'][(key+i)%3])
          if(i===0||!plain){
            f.box(x-w/2,.192,setback/2,.179,1.194,setback,c)
            f.box(x-w/2,.812,setback/2,.234,.118,setback,ash)
          }
          if(setback>4.8){
            surface(g,...f.point(bow,setback/2+.54),span,setback-1.34,yaw,.032,'#7c864d')
            if((i+key)%3!==0)tree(g,...point(bow,setback-1.33),4.75+key%5)
          }
          if(setback>10)tree(g,...point(x-k*w*.37,setback*.56),9.76+key%4)
        }
      }
      if(garden&&!bank){
        if(i>0||!plain||garden>10){
          const edge=x-w/2
          wall(...f.point(edge,-d),...f.point(edge,-d-garden),plain?1.42:1.18,stock)
        }
        const seed=i+key
        if(garden>10){
          const length=garden-wing
          surface(g,...f.point(x+offset,-d-wing-length/2),.79,length,yaw,.039,'#ab997e')
          for(let j=0;j<2;j++)surface(g,...f.point(x-offset,-d-wing-length*(.222+.312*j)),
            w*.39,length*.265,yaw,.035,seed%3?'#788249':'#736244')
          if(seed%4===0){
            const shed=face(f,x-offset,-d-garden+3.12)
            shed.w=Math.min(w*.43,3.78)
            roofed(shed,2.57,2.03,.77,stock,slate)
            door(shed,0,.84,1.89)
          }
          if(seed%3!==0)tree(g,...point(x+offset,-d-garden*.795),6.22+seed%6)
          if(garden>20)tree(g,...point(x-offset,-d-garden*.51),5.19+seed%4)
          f.ball(x,.793,-d-garden+.71,w*.495,.961,.842,seed%2?'#525e33':'#465831')
        }
      }
    }
    if(bank)canalGardens(g,f,d,n)
    else if(garden)wall(...f.point(-f.w/2,-d-garden),...f.point(f.w/2,-d-garden),1.45,stock)
    if(!plain)for(const k of sides){
      const end=face(f,k*f.w/2,-d/2,k*pi/2)
      sash(end,-.41,4.012,1.031,1.41,2)
      sash(end,0,h+.577,.901,1.199,2)
    }
  }
}

// The backs of the north Leckford pairs step out around Tackley Place.
// See Oxford City Council North Oxford Appraisal, pp.34–35 and the
// entry for 47–53 Leckford Road. Grey plots on the later OS inset
// are not a reason to fill their intervening gardens.
function leckford(g){
  homes(g,[
    [-406,-891,-398,-898,9,2,5,4],[-398,-898,-381,-911,9,4,5,3.5],
    [-381,-911,-365,-923,9.6,4,5,3.6],[-364,-924,-347,-937,9.7,4,5,4],
    [-347,-937,-339,-943,9.6,2,5,4],[-336,-945,-327,-953,10,2,6,4],
    [-412,-1048,-399,-1049,10.5,2,6,4,18],[-396,-1050,-384,-1051,11,2,6,4,19],
    [-381,-1052,-369,-1055,10.6,2,6,4,19],
    [-386,-1028,-408,-1025,8.15,4,6.2,3.4,25],[-358,-1035,-382,-1029,8,4,6.6,3.8,26],
    [-405,-1153,-416,-1152,9.74,2,6,4,27],[-389,-1155,-401,-1154,8.4,2,6,3.5,27]
  ],'terrace')
  homes(g,[
    [-282,-992,-267,-997,9.6,2,7,3.1,9],
    [-258,-1005,-245,-1011,9.6,1,7,4],[-240,-1014,-228,-1019,10.5,1,7,4],
    [-307,-968,-311,-980,12.3,1,7,3],[-315,-992,-318,-1003,12.4,1,7,3,9],
    [-321,-1010,-325,-1024,11.2,1,7,3.4,16],[-326,-1028,-330,-1043,9,2,6,3],
    [-292,-1023,-289,-1012,11,1,7,3,10],[-291,-1027,-288,-1015,9.8,2,8,4,24],
    [-298,-1042,-294,-1029,10.4,1,6,3.6,24],[-305,-1061,-301,-1046,11.6,2,7,4,29],
    [-310,-1079,-306,-1065,11.1,2,7,3.4,28],[-315,-1094,-312,-1084,10.6,1,8,4,28],
    [-318,-1117,-315,-1102,9.9,2,7,4,30],[-322,-1136,-319,-1121,9.2,2,7,3,29],
    [-326,-1155,-323,-1139,9.1,2,7,3.1,29],
    [-339,-1066,-342,-1077,9.4,1,7,3.1,24],[-345,-1087,-348,-1097,8.9,1,6,3,24],
    [-347,-1101,-350,-1112,9.7,1,7,3,27],[-350,-1120,-353,-1132,9.5,1,6.3,3,26],
    [-354,-1136,-356,-1149,10.8,1,6.6,4,23],[-359,-1155,-361,-1167,10.7,1,7,4,21],
    [-315,-1181,-330,-1176,9,2,7,3,14],[-292,-1189,-308,-1186,10,2,8,3,31],
    [-272,-1196,-288,-1192,10,2,8,3,32],
    // East end of Leckford: long return running across the plot
    // between the school and the last pair, and its two short wings.
    [-222,-1047,-228,-1064,6,1,0,0],
    // The long detached plots west of Woodstock Road.
    [-171,-1042,-178,-1058,12.7,1,15,4,25],[-183,-1062,-186,-1076,11.1,1,14,4,28],
    [-191,-1089,-195,-1099,11,1,16,4,29],[-198,-1112,-200,-1126,13.1,1,17,4,31],
    [-203,-1132,-207,-1152,11.4,2,16,4,39],[-210,-1161,-212,-1174,12.2,1,14,4,32],
    [-215,-1195,-219,-1215,11.5,1,17,4,33]
  ],'villa')
}

// Secondary ranges and garden ends on the inset. The former school
// plot and the service court behind Leckford have no confirmed tenants.
function returns(g){
  for(const [a,b,A,B,d,h] of [
    [-228,-1037,-231,-1046,5.7,4.13],[-234,-1065,-237,-1074,4.22,3.16],
    [-193,-1058,-196,-1061,5.33,4.41],[-192,-1075,-185,-1077,5.03,3.26],
    [-300,-1259,-294,-1260,7.33,4.49],[-293,-1260,-285,-1262,8.33,4.86],
    [-284,-1259,-276,-1261,6.83,4.38],[-284,-1234,-281,-1229,3.56,2.33],
    [-278,-1249,-280,-1253,4.22,2.58],[-280,-1277,-272,-1279,2.78,2.49],
    [-287,-1454,-283,-1437,6.15,4.77],[-286,-1404,-274,-1407,3.22,2.3],
    [-420,-1260,-419,-1264,6.6,2.32],[-410,-1334,-400,-1337,5.6,5.14]
  ]){
    const f=run(a,b,A,B)
    roofed(f,d,h,h*.342,stock,slate)
    door(f,0,1.29,2.21)
    if(f.w>6)for(const k of sides)sash(f,k*f.w*.318,1.69,1.06,1.31,2)
  }
  for(const [a,b,A,B] of [
    [-280,-1218,-289,-1255],[-274,-1278,-227,-1290],[-276,-1278,-270,-1256],
    [-268,-1247,-218,-1260],[-259,-1218,-253,-1194],[-251,-1189,-246,-1167],
    [-246,-1167,-232,-1113],[-232,-1113,-244,-1109],[-259,-1056,-247,-1014],
    [-236,-1065,-220,-1021],[-255,-1544,-320,-1527],[-265,-1581,-327,-1564],
    [-277,-1638,-327,-1625],[-292,-1684,-333,-1674]
  ])wall(a,b,A,B,1.17,stock)
  for(const p of [[-297,-1249],[-272,-1240],[-257,-1264],[-263,-1273],[-245,-1237],
    [-266,-1140],[-239,-1145],[-245,-1127],[-249,-1076],[-261,-1048],[-231,-1029],
    [-207,-1043],[-203,-1082],[-234,-1090],[-381,-1096],[-383,-1079],[-399,-1087],
    [-310,-1540],[-304,-1561],[-315,-1583],[-328,-1610],[-318,-1632],[-328,-1651],
    [-338,-1674],[-345,-1687],[-314,-1578],[-301,-1523],[-316,-1602],[-300,-1600]]){
    tree(g,...world(...p),8.61+Math.abs(p[1])%6)
  }
}

// North Oxford appraisal pp.36–38, fig.29: paired red brick houses,
// clay roofs and trees in the verges on both east-west streets.
function margaret(g){
  homes(g,[
    [-439,-1190,-438,-1179,9,2,6.4,5.5,18],[-439,-1206,-439,-1191,9,3,6.4,5.4,18],
    [-440,-1220,-439,-1207,9,3,6.4,5.7,18],[-440,-1244,-440,-1221,9,4,6.3,5,18],
    [-441,-1263,-441,-1250,11,2,6,4],[-462,-1178,-463,-1191,9.1,2,4.3,4.9,22],
    [-462,-1194,-463,-1205,9,2,4,4.9,22],[-463,-1210,-463,-1220,9,2,4,5,19],
    [-463,-1222,-463,-1253,8,6,4,8],[-465,-1257,-465,-1263,7.1,1,4,7],
    [-465,-1268,-465,-1280,8,2,4,3,39],[-465,-1290,-466,-1303,8,2,4,3,38],
    [-467,-1306,-469,-1319,8.7,2,4,3,37],[-469,-1322,-471,-1334,9,2,4,3,37],
    [-471,-1338,-473,-1352,9,2,4,3,37],[-473,-1354,-475,-1366,9,2,4,3,35],
    [-475,-1368,-477,-1378,9,2,4,3,33],[-478,-1381,-479,-1391,10,2,4,3],
    [-450,-1348,-448,-1336,10,2,2.3,3],[-452,-1362,-451,-1351,10,2,2.3,3],
    [-454,-1374,-453,-1365,11,2,2.3,3],[-457,-1387,-455,-1377,12,2,2.3,4]
  ],'terrace')
  homes(g,[
    // Farndon north: kink opposite Warnborough and the narrower
    // four pairs west of it. The two eastern grounds run to Woodstock.
    [-410,-1180,-399,-1181,10,2,7,3,30],[-396,-1183,-384,-1186,10.6,2,7,4,27],
    [-382,-1188,-370,-1192,10.9,2,7,5,26],[-368,-1194,-357,-1199,11,2,7,5,24],
    [-355,-1203,-337,-1210,10.1,2,7,4,23],[-331,-1214,-320,-1218,9.4,2,8,4,21],
    [-315,-1220,-302,-1223,10,2,8,4,22],[-297,-1226,-284,-1229,9.7,2,8,3,22],
    // St Margaret's south. The building line follows the south kerb
    // closely, breaking opposite the east end of the churchyard.
    [-406,-1273,-416,-1270,10.6,2,7,3,22],[-382,-1280,-400,-1275,10.3,3,7,4,24],
    [-366,-1285,-378,-1281,10.1,2,7,3,24],[-351,-1289,-363,-1286,10.5,2,7,3,24],
    [-335,-1294,-347,-1291,10.4,2,7,4,24],[-314,-1300,-328,-1296,12.3,2,7,4,23],
    [-288,-1308,-300,-1305,10,1,8,4,18],
    [-396,-1311,-383,-1315,10.6,2,7,3,30],[-380,-1315,-368,-1319,10,2,7,4,29],
    [-365,-1320,-352,-1324,10,2,7,4,29],[-350,-1324,-337,-1328,11,2,7,4,31],
    [-333,-1328,-318,-1332,11.3,2,7,4,32],[-315,-1333,-300,-1337,11,2,7,4,31],
    [-298,-1337,-282,-1341,12,2,7,4,29],[-280,-1342,-268,-1345,11.7,1,7,4,27],
    [-418,-1392,-431,-1389,11,2,6,4,23],[-400,-1399,-415,-1394,11,2,7,4,23],
    [-385,-1404,-397,-1401,11,2,7,4,23],[-369,-1410,-382,-1406,11.2,2,7,4,23],
    [-353,-1417,-367,-1412,13.5,2,7,4,25],[-332,-1426,-350,-1419,12.5,2,7,4,25],
    [-318,-1433,-331,-1428,12.34,2,7,3.6,26],
    [-299,-1439,-315,-1436,12.4,2,7,4,29],
    [-439,-1414,-431,-1416,12.3,1,6.7,3,25],[-429,-1417,-419,-1420,12,1,7,3.4,25],
    [-417,-1421,-405,-1426,11.2,2,7,3.8,24],[-401,-1427,-391,-1432,11,1,7,4,24],
    [-388,-1435,-372,-1442,14.8,2,4,4,27],[-349,-1457,-334,-1461,13,2,7,4,21],
    [-332,-1462,-317,-1467,11.3,2,7,4,27],[-315,-1468,-301,-1472,11,2,7,3,27],
    [-223,-1240,-228,-1257,12,1,15,5,15],[-229,-1267,-232,-1281,12.2,1,17,4,18],
    [-238,-1301,-241,-1318,12.1,1,16,4,18],[-241,-1355,-244,-1368,16,1,10,4],
    [-280,-1381,-282,-1394,12.3,1,0,4],[-249,-1397,-251,-1413,14,1,15,3],[-251,-1435,-253,-1449,13,1,14,3]
  ],'villa')
  for(const [line] of [northWardRoads[4],northWardRoads[5]]){
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[X,Z]=line[i],n=Math.round(Math.hypot(X-x,Z-z)/17)
      for(let j=0;j<n;j++)for(const k of sides){
        const t=(j+.5)/n
        if(x+(X-x)*t < -402)continue
        tree(g,...world(x+(X-x)*t,z+(Z-z)*t+5.88*k),7.6+(i+j)%4)
      }
    }
  }
}

// North Oxford appraisal p.36: eight cottages per block, paired doors,
// slate roofs. Rear outshots alternate on the old wharf plots.
function hayfield(g){
  homes(g,[
    [-490.8,-1487,-491,-1501,7.13,3,0,3,26],
    [-491,-1501,-492,-1541,7.13,8,0,3,25],
    [-492,-1542,-494,-1583,7.24,8,0,3.2,23],
    [-494,-1585,-496,-1625,7.45,8,0,2.9,21],
    [-496,-1626,-499,-1667,7.08,8,0,2.9,18],
    [-499,-1668,-500,-1680,7.13,2,0,3,18],
    [-489,-1680,-487,-1641,7.9,8,0,3.2,36],
    [-487,-1639,-484,-1600,7.9,8,0,3.2,34],
    [-484,-1599,-482,-1559,7.9,8,0,3.2,32],
    [-482,-1558,-480,-1518,7.9,8,0,3.2,30],
    [-480,-1517,-478,-1478,7.9,8,0,3.2,29],
    [-478,-1477,-476,-1455,7.9,4,0,3.2,27],
    [-476,-1453,-476,-1443,8,2,0,4,22]
  ],'cottage')
  homes(g,[
    [-388,-1479,-390,-1489,11,1,7,4,23],[-391,-1495,-393,-1506,11,2,7,4,24],
    [-395,-1509,-397,-1520,11,2,7,4,22],[-398,-1522,-400,-1533,9,2,7,3,23],
    [-400,-1535,-402,-1546,9,2,7,4,23],[-402,-1548,-403,-1558,9,2,7,4,22],
    [-403,-1560,-404,-1571,10,2,7,4,21],[-404,-1574,-405,-1584,9,2,7,3,20],
    [-405,-1587,-406,-1597,10,2,7,3,19],[-406,-1598,-407,-1611,10,2,7,3,18],
    [-407,-1612,-409,-1625,11,2,7,3,17],[-409,-1626,-410,-1640,11,2,7,4,17],
    [-410,-1642,-412,-1654,10,2,7,5,17],[-413,-1656,-415,-1668,10,2,7,5,16],
    [-415,-1670,-416,-1681,10,2,7,5,16],[-416,-1684,-417,-1696,10,2,7,5,15],
    [-418,-1701,-420,-1713,10,2,7,4,12],
    [-384,-1672,-383,-1658,10,2,8,8,23],[-383,-1656,-380,-1643,10,2,8,5,25],
    [-380,-1641,-378,-1626,10,2,8,7,25],[-378,-1625,-376,-1611,10,2,8,8,25],
    [-378,-1609,-377,-1597,10,2,7,8,24],[-376,-1595,-375,-1581,11,2,7,6,23],
    [-374,-1579,-372,-1566,11,2,7,6,23],[-371,-1564,-369,-1550,11,2,7,6,22],
    [-370,-1548,-367,-1535,11,2,7,6,22],[-367,-1533,-364,-1521,11,2,7,5,24],
    [-364,-1519,-360,-1506,11,2,7,6,24],
    [-387,-1716,-398,-1714,16,2,6,3],[-372,-1720,-385,-1717,17,2,6,3],[-357,-1724,-369,-1721,16,2,5,3],
    [-441,-1733,-430,-1735,14,2,6,4],[-428,-1735,-414,-1737,14,2,6,4],
    [-412,-1737,-400,-1740,14,2,6,4],[-398,-1740,-385,-1743,14,2,6,4],
    [-384,-1743,-371,-1746,14,2,6,4],[-370,-1746,-356,-1749,14,2,6,4]
  ],'small')
  homes(g,[
    [-259,-1481,-262,-1492,13,1,18,4,26],[-263,-1494,-265,-1506,13,1,18,4,24],
    [-265,-1507,-268,-1519,13,1,18,4,26],[-265,-1521,-267,-1533,13,1,15,4,26],
    [-268,-1535,-270,-1546,13,1,15,4,25],[-271,-1548,-274,-1560,13,1,15,4,23],
    [-275,-1562,-277,-1575,13,1,15,4,23],[-273,-1577,-276,-1590,14,1,15,4,23],
    [-276,-1592,-279,-1605,14,1,15,4,23],[-280,-1606,-283,-1619,14,1,15,4,23],
    [-284,-1620,-288,-1634,14,1,15,4,23],[-288,-1635,-292,-1649,14,1,15,4,23],
    [-291,-1651,-295,-1664,14,1,15,4,23],[-295,-1666,-299,-1681,14,1,13,4,23],
    [-299,-1682,-303,-1697,14,1,13,4,23],[-303,-1699,-307,-1713,14,1,13,4,22],
    [-307,-1716,-312,-1731,14,1,15,4,16],
    [-315,-1751,-320,-1767,12,1,15,4,12]
  ],'villa')
}

// Oxford History, St Margaret's Church: pre-war view and Picture Oxon
// 0251516. Jackson's Oxford Journal, 13 Oct 1883, for the 112 by 51 ft
// interior, Gibraltar stone and Broseley tiles. West glazing, fence
// and unfinished SW tower follow the photographs, without the memorial.
function church(g){
  const pale='#ccbd9e',stone='#ae9f82'
  const s=run(-440,-1304.1,-405.46,-1313.58)
  roofed(s,9.63,9.77,5.08,stone,clay,'rubble')
  const west=face(s,-s.w/2,-4.815,-pi/2)
  const east=face(s,s.w/2,-4.815,pi/2)
  for(const f of [west,east]){
    lancet(f,0,2.61,6.49,9.18,5,3.62)
    for(const k of sides){
      f.beam(k*5.04,9.76,.187,0,15.06,.187,.297,pale)
      f.box(k*4.154,4.58,.307,.728,10.45,.848,stone)
      for(const y of [1.79,5.44,8.34,9.72])f.box(k*4.154,y,.387,.852,.224,1.13,pale)
    }
    f.box(0,15.44,.097,.144,1.184,.169,ash)
    f.box(0,15.56,.097,.728,.159,.169,ash)
  }
  for(const k of sides){
    const w=k===1?24.13:32.24,aisle=face(s,-1.81+(32.24-w)/2,-4.82+k*8.46,k===1?0:pi)
    aisle.box(0,2.898,-1.91,w,8.31,3.87,stone)
    aisle.block(0,-1.91,w,3.87)
    aisle.box(0,7.352,-1.891,w+.12,.184,4.11,'#76737a',0,0,.231)
    for(const y of [1.07,6.69])aisle.box(0,y,.077,w+.14,.23,.419,pale)
    for(let i=-3;i<=3;i++){
      const u=i*4.43-(32.24-w)/2
      if(k===1&&i< -1)continue
      lancet(aisle,u,2,2.616,4.12,3,1.57)
      aisle.box(u-2.156,2.78,.298,.61,7.01,.786,stone)
      for(const y of [1.13,4.811,6.312])aisle.box(u-2.156,y,.367,.723,.247,.923,pale)
    }
  }
  const base=face(s,-14.12,6.616)
  base.w=7.52
  roofed(base,7.28,8.53,1.743,trim,slate,'ashlar')
  for(const f of [base,face(base,-3.76,-3.64,-pi/2)]){
    for(const k of sides){
      f.box(2.871*k,3.87,.28,.962,9.304,.784,pale)
      for(const y of [1.54,7.96,8.42])f.box(2.871*k,y,.31,1.14,.177,.93,trim)
    }
    if(f===base)door(f,0,2.148,3.131)
    else lancet(f,0,2.73,2.459,4.389,2,1.38)
  }
  // Timber palings and stone gateposts on the old entrance line.
  for(const [a,b,A,B] of [[-448,-1316,-447,-1308],[-446,-1304,-443,-1296],
    [-443,-1296,-433,-1298],[-429,-1299,-401,-1307]]){
    const f=wall(a,b,A,B,.442,stone)
    const n=Math.ceil(f.w/.206)
    for(let j=0;j<n;j++)f.box((j+.5-n/2)*f.w/n,1.11,0,.154,1.457,.111,'#7c6c50')
    for(const k of sides){
      f.box(k*f.w/2,.773,0,.61,2.955,.61,pale)
      f.box(k*f.w/2,2.296,0,.794,.177,.794,ash)
    }
  }
  lamp([-447.94,-1290.23])
  homes(g,[[-409,-1325,-413,-1339,10.18,1,5,3]],'villa')
  for(const p of [[-410,-1307],[-420,-1303]])tree(g,...world(...p),7.29)
}

// Plot lines reach the sloping east bank, with working yards interrupting
// them at the wharf. Breaks in the wall and planting are approximate.
function canalGardens(g,f,d,n){
  const bank=[[-547,-1690],[-532,-1629],[-523,-1560],[-518,-1508],[-516,-1434],
    [-510,-1379],[-514,-1335],[-527,-1258],[-544,-1200],[-553,-1139]]
  let previous
  for(let i=0;i<=n;i++){
    const [a,b]=f.point(f.w*(i/n-.5),-d)
    const j=bank.findIndex(([,z])=>z>=b)
    const [x,z]=bank[j-1],[X,Z]=bank[j]
    const edge=x+(X-x)*(b-z)/(Z-z)
    const length=a-edge,offset=(Math.floor(-b)%3-1)*.47
    if(i)wall(...previous,edge,b,.73,brick)
    previous=[edge,b]
    if(i===n)continue
    const sections=Math.ceil(length/5.2)
    for(let k=0;k<sections;k++){
      const t=(k+.5)/sections
      const [u,v]=world(edge+length*t,b+offset*t)
      g.box(u,.206,v,length/sections+.05,1.36,.32,k%3?'#59602f':'#665c3f',-angle)
      if(k%3!==1)g.ball(u,.763,v,2.58,.426,.434,'#5c6c39',-angle)
    }
    const key=Math.floor(-b)
    if(key%3!==0)tree(g,...world(edge+3+key%8,b-f.w/n*.47),4.11+key%5)
    if(length>18){
      // OS long plots behind Hayfield. The mix of kitchen beds,
      // fallow earth and bean frames within each plot is inferred.
      for(const t of [.39,.566]){
        const u=edge+length*t,v=b-f.w/n*.47
        surface(g,u,v,length*.142,f.w/n*.635,0,.037,'#786346')
        if((key+(t>.5?1:0))%4===0)continue
        const bed=site(0,0,u,v)
        for(let j=-1;j<=1;j++){
          const x=j*length*.042
          for(let row=-2;row<=2;row++)bed.ball(x,.19,row*f.w/n*.114,.31,.234,.278,
            (j+row+key)%2?'#667b3f':'#526335')
          if(key%5===0)for(const k of sides)bed.beam(x,0,k*.82,x,1.91,-k*.16,.054,oak)
        }
        if(key%5===0)bed.box(0,1.61,0,length*.132,.066,.071,oak)
      }
      if(key%4===1){
        const shed=run(a-8.1,b-3.71,a-8.1,b-1.08)
        roofed(shed,2.42,1.946,.636,'#7d664a',slate)
        door(shed,0,.812,1.677)
      }
    }
  }
}

// Unpowered working narrowboat moored along the wharf. Its position,
// colour and load are illustrative. The hull follows the pound level.
function coalBoat(a,b,bearing,cabin){
  const f=site(0,0,a,b,bearing)
  const y=-6.632-f.height,coal='#343337',red='#91473a',ochre='#cba86d'
  for(let i=-26;i<=26;i++){
    const x=i*.39,t=Math.pow(Math.abs(i)/26,8),r=1.035-.885*t
    f.box(x,y+.104+.118*t,0,.398,1.11,2*r,iron)
    for(const k of sides){
      f.box(x,y+.658+.117*t,k*r,.401,.159,.093,oak)
      f.box(x,y+.484+.117*t,k*r,.401,.07,.064,red)
    }
  }
  f.box(-7.45,y+1.137,0,3.71,1.11,1.86,cabin)
  f.box(-7.45,y+1.73,0,3.81,.142,1.991,red)
  f.cyl(-6.63,y+2.111,-.45,.121,.129,.94,iron,9)
  for(const k of sides){
    f.box(-7.45,y+1.196,k*.939,3.19,.691,.032,ochre)
    f.box(-7.45,y+1.196,k*.962,3.074,.584,.024,red)
    f.cyl(-7.45,y+1.196,k*.994,.196,.196,.041,ochre,12,0,pi/2)
    f.beam(k*9.59,y+.812,0,k*11,y+1.042,-3.16,.049,oak)
    f.cyl(k*11,y+.141,-3.16,.137,.167,2.01,oak,8)
  }
  for(let j=-4;j<9;j++)f.ball(j,y+.555,0,1.32,.377+.07*Math.sin(j),.978,coal)
  for(const x of [-4,2,7])f.box(x,y+1.082,0,.15,.145,2.09,oak)
}

// Summertown & St Margaret's Neighbourhood Forum, L.1 Hayfield Road:
// Navigation House on the wharf, and the predecessor to the 1937 pub.
// The Anchor and Hayfield Wharf, named on OS. Oxford Canal Heritage
// Trail, stop 5. Ancillary sheds and coal heaps are indicative.
function wharf(g){
  const pub=run(-474.1,-1426.12,-471.14,-1413.19)
  roofed(pub,8.14,6.51,2.58,brick,slate)
  const front=face(pub,pub.w/2,-4.07,pi/2)
  for(const x of [-2.81,0,2.81]){
    sash(front,x,4.938,1.35,1.664,2)
    if(!x)door(front,x,1.136,2.37)
    else opening(front,x,1.78,1.92,1.786,3)
  }
  front.sign('THE ANCHOR',0,3.36,.239,6.235,.626,'#26403a','#f7dc9a')
  for(const x of [-4.4,-1.46,1.46,4.4]){
    sash(pub,x,4.91,1.23,1.63,2)
    opening(pub,x,1.69,1.85,1.57,3)
  }
  for(const k of sides)stack(pub,k*5.51,9.04,-4,3)
  coalBoat(-521.39,-1446,1.544,'#324939')
  coalBoat(-522.39,-1471,1.544,'#37435c')
  // Timber wharf face at the edge of the level pound.
  const quay=site(0,0,-519.97,-1459,1.541)
  const water=-6.632-quay.height
  quay.box(0,water+.18,0,57.22,1.68,.31,oak)
  quay.box(0,water+1.06,0,57.34,.161,.58,'#978364')
  for(let j=-10;j<=10;j++)quay.cyl(j*2.76,water+.23,.18,.166,.182,2.03,oak,9)
  for(let j=0;j<5;j++){
    const bin=site(0,0,-506.74-j*1.17,-1435.5-j*9.17)
    bin.obstacle(-1.84,0,10,7.28)
    // Break up the loads against the plank staithes.
    for(let i=0;i<42;i++){
      const x=Math.sin(i*4.24+j)*2.86-1.86,z=Math.cos(i*7.53+j)*2.22
      bin.box(x,1.08+(i%5)*.13,z,.46,.423,.53,i%3?'#403c39':'#524e49',i*.59,.35,.42)
    }
  }
  surface(g,-502,-1454,26.13,72,-.032,.027,'#84735d')
  const office=run(-488,-1459,-489,-1478)
  const back=roofed(office,6.77,5.934,2.421,brick,slate)
  for(const f of [office,back]){
    for(let j=-2;j<=2;j++){
      const x=j*3.35
      sash(f,x,4.433,1.137,1.637)
      if(j)sash(f,x,1.711,1.219,1.722)
      else door(f,0,1.207,2.495)
    }
    f.box(0,2.991,.086,office.w,.151,.24,ash)
  }
  for(const k of sides)stack(office,k*6.43,8.434,-3.32,2)
  for(let j=0;j<5;j++){
    const f=run(-515-j*1.17,-1432-j*9.17,-503-j*1.17,-1432-j*9.17)
    for(let n=0;n<4;n++)f.box(0,n*.363+.14,0,12,.328,.186,'#65503a')
    for(const x of [-5.91,-3,0,3,5.91])f.box(x,.377,.173,.236,2.436,.237,oak)
  }
  wall(-488,-1446,-488,-1459,1.852,brick)
  wall(-488,-1419,-487,-1411,1.46,brick)
  wall(-496,-1411,-516,-1408,1.37,brick)
  wall(-488,-1402,-505,-1399,1.35,brick)
  for(const [a,b,A,B,d] of [[-485.5,-1420,-486.6,-1446,5.08],[-505,-1411,-495,-1413,5.3],[-514,-1410,-507,-1411,4.5]]){
    const shed=run(a,b,A,B)
    roofed(shed,d,3.21,1.29,'#79523b',slate)
    for(let i=-1;i<=1;i++)door(shed,i*shed.w*.321,1.83,2.69)
  }
  // Gate out of the yard, timber barrows and sacks ready for delivery.
  for(const x of [-493,-489]){
    const pillar=site(0,0,x,-1411)
    pillar.box(0,.62,0,.68,2.99,.68,brick)
    pillar.box(0,2.139,0,.84,.16,.84,ash)
    pillar.obstacle(0,0,.68,.68)
  }
  for(const [x,z,a] of [[-497,-1454,-.52],[-500,-1436,.34]]){
    const cart=site(0,0,x,z,a)
    for(const k of sides){
      cart.box(k*.41,.61,0,.078,.127,2.54,oak)
      cart.cyl(k*.512,.36,.51,.374,.374,.112,iron,12,pi/2)
      cart.cyl(k*.512,.36,.51,.304,.304,.126,oak,12,pi/2)
      cart.box(k*.44,.29,-.58,.095,.67,.106,oak)
      cart.box(k*.56,.852,.288,.112,.582,1.18,oak)
      cart.ball(k*.239,1.017,.29,.248,.398,.331,'#8b775e')
    }
    cart.box(0,.62,.29,1.14,.134,1.24,oak)
    cart.obstacle(0,0,1.2,2.16)
  }
  for(let i=0;i<10;i++){
    const j=Math.floor(i/2),[x,z]=world(-511+i%2*4.78-j*1.17,-1436.6-j*9.17)
    g.ball(x,.12,z,3.71,1.57+i%3*.46,4.32,'#49423c')
  }
}
// The OS shows a yard at the north end of Southmoor with a wide
// entrance on the east. Street View vYMSFtVWcBRrvM0HClUxSQ and
// T3YJLoRrig4AMtT5b_kFnw (Apr 2026) show later housing and a long
// brick boundary. The earlier sheds, yard use and fittings are inferred.
function southmoorYard(g){
  surface(g,-516,-1212,42,24,.016,.029,'#a08a6b')
  surface(g,-497,-1194,4.55,25,.065,.033,'#af9b77')
  for(const [a,b,A,B,d,n] of [
    [-525,-1216,-528,-1203,8.5,3],[-525,-1220,-508,-1220,4.11,4],
    [-508,-1219,-496,-1219,5.4,3],[-496,-1203,-496,-1219,3.52,3],
    [-517,-1204,-529,-1205,3.43,3],[-512,-1209,-517,-1209,9.05,1]
  ]){
    const f=run(a,b,A,B)
    roofed(f,d,3.39,Math.min(2.1,d*.344),brick,slate)
    for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5)
      if(i%3===1)sash(f,x,1.93,1.55,1.41)
      else{
        door(f,x,2.88,2.86,oak)
        f.box(x,1.38,.277,.084,2.76,.064,iron)
      }
    }
  }
  const house=run(-511,-1187,-502,-1186)
  const rear=roofed(house,9.15,6.87,3.02,brick,slate)
  for(const f of [house,rear])for(let j=-1;j<=1;j++){
    sash(f,j*2.81,5,1.24,1.87)
    if(j)sash(f,j*2.81,1.88,1.43,1.94)
    else door(f,0,1.16,2.38)
  }
  stack(house,3.57,9.67,-4.59,3,brick)
  for(const p of [[-543,-1192,-514,-1187],[-513,-1187,-513,-1201],[-512,-1183,-500,-1181],
    [-494,-1180,-459,-1175],[-495,-1180,-493,-1203],[-502,-1185,-507,-1209],
    [-539,-1201,-511,-1199],[-531,-1224,-477,-1225]])wall(...p,1.69,brick)
  for(const p of [[-537,-1197],[-523,-1193],[-497,-1229],[-485,-1185]])tree(g,...world(...p),8.77)
}

export function northWard(g){
  leckford(g)
  returns(g)
  margaret(g)
  hayfield(g)
  church(g)
  wharf(g)
  southmoorYard(g)
}
