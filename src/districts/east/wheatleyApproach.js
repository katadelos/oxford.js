import {littleworthGardens} from './wheatleyLanes.js'
import {eyeHill,shotoverWoods} from './shotoverWoods.js'
import {run,face,door,oak,iron,pi} from '../../architecture/range.js'
import {house,outbuilding,brick,stone,buff,lime} from './oldHeadingtonFabric.js'

// NLS 25-inch OS SP 58 06–59 04. c.1910 plots, farm ranges, tree
// symbols and quarry margins. Lost elevations, materials, tree heights
// and divisions within the cottage rows are approximate.
function shotover({stand,line,wood}){
  house(8101,-207,8091,-212,6,3.21,2.8,stone)
  house(8009,-75,8022,-77,8,5.46,3.2,buff)
  outbuilding(8004,-83,7999,-93,5)
  outbuilding(8006,-95,8018,-98,5)
  wood([[8029,-165],[8013,-124],[7982,-94],[7958,-45],[7921,24],[7901,11],
    [7916,-51],[7960,-88],[7994,-105]],11,9,15,.12)
  wood([[7837,-698],[7800,-695],[7790,-654],[7785,-680],[7799,-707]],13,8,13)
  wood([[8249,-527],[8287,-593],[8326,-654],[8392,-690],[8420,-719],[8405,-665],
    [8354,-642],[8310,-583],[8269,-511]],14,9,15)
  wood([[8219,-389],[8240,-452],[8258,-415],[8238,-387]],11,6,11,0,'birch')
  wood([[8112,-254],[8139,-252],[8169,-231],[8125,-241]],10,6,10)
  line([[8214,-151],[8248,-81],[8271,-13],[8316,50],[8376,114],[8426,204],[8443,260]],17,9,14)
  line([[8450,210],[8484,144],[8522,69],[8550,31]],15,8,12)
  for(const [a,b,h] of [[7854,-539,14],[8095,-128,12],[8212,-35,15],[8107,44,14],
    [7931,169,12],[8210,159,11],[8264,184,9],[8542,295,16]])stand(a,b,h)

  // Home Farm and the wooded Common above Old London Road.
  house(7456,293,7473,282,7,5.46,2.78,stone)
  outbuilding(7487,324,7470,299,8,4.47)
  outbuilding(7468,301,7454,311,7,3.63)
  outbuilding(7467,325,7480,316,5)
  outbuilding(7484,337,7502,325,6,3.84)
  outbuilding(7442,244,7450,240,4)
  outbuilding(7635,207,7653,216,7)
  line([[7414,72],[7416,143],[7434,217]],13,9,13)
  line([[7441,72],[7444,147],[7451,198],[7480,182],[7537,179]],11,10,14)
  line([[7463,210],[7486,191],[7539,187],[7569,199],[7588,308]],14,8,12)
  line([[7521,341],[7550,337],[7609,334],[7652,325],[7765,315],[7810,320],[7825,363]],20,8,12)
  wood([[7109,146],[7167,158],[7134,200],[7108,224],[7128,170]],14,10,16,.2)
}

// NHLE 1369287, SP 58870 05239. Wheatley Village Archive 2250,
// last regular use in 1914 with two sails. The post mill farther east
// burnt in 1875. Cap profile, sail length and orientation inferred.
function mill(){
  const f=run(7867,1260,7873,1262)
  f.cyl(0,4.15,0,2.86,3.88,10.7,stone,8,0,0,pi/8)
  f.block(0,0,6.6,6.6)
  f.cyl(0,9.52,0,2.99,2.99,.32,oak,24)
  f.cyl(0,10.29,0,2.4,3.12,1.32,'#433c37',24)
  f.cyl(0,11.52,0,.28,2.4,1.18,'#393535',24)
  for(let i=0;i<4;i++){
    const side=face(f,0,0,i*pi/2)
    door(face(side,0,3.35),0,1.25,2.13,oak)
    for(const y of [4.24,7.45]){
      const z=3.52-y*.09
      side.box(0,y,z,.91,1.24,.22,iron)
      side.box(0,y,z+.12,.06,1.23,.05,lime)
      side.box(0,y,z+.12,.91,.06,.05,lime)
      side.box(0,y+.71,z,1.25,.2,.25,brick)
      side.box(0,y+.73,z+.05,.19,.26,.23,buff)
    }
  }
  f.cyl(0,10.35,1.8,.35,.35,4,iron,12,0,pi/2)
  for(const k of [-1,1]){
    const point=(r,v)=>[k*(.6*r-.8*v),10.35+k*(.8*r+.6*v),3.58]
    f.beam(...point(0,0),...point(9,0),.24,oak)
    for(const v of [-.32,.75,1.64])f.beam(...point(2,v),...point(9,v),.093,oak)
    for(let j=0;j<=16;j++)f.beam(...point(2+j*.4375,-.4),...point(2+j*.4375,1.7),.074,'#a58c68')
  }
  house(7881,1287,7873,1277,5.6,4.78,2.39,stone)
}

function littleworth({line,hedge}){
  house(7360,1428,7369,1426,7,5.29,2.77,stone)
  outbuilding(7362,1411,7381,1408,6,4.1)
  outbuilding(7385,1400,7389,1425,7,3.9)
  outbuilding(7390,1426,7406,1424,5.5)
  line([[7310,1418],[7334,1421],[7350,1412]],12,8,12)
  house(7518,869,7526,866,11,4.98,2.6,buff)
  outbuilding(7555,848,7565,846,9)
  house(7728,846,7749,844,6,4.5,2.52,lime,2)
  outbuilding(7758,861,7739,863,5)
  line([[7737,812],[7721,836],[7713,875],[7718,892]],14,8,12)
  line([[7780,733],[7779,704],[7797,688],[7819,609],[7832,582]],11,10,14)
  house(7594,1089,7608,1083,6,4.36,2.44,buff,2)
  house(7647,1049,7661,1040,6,4.53,2.37,stone)
  house(7651,1028,7662,1039,6.6,4.62,2.2,lime)
  house(7662,1043,7677,1049,7,5.02,2.3,brick,2)
  house(7681,1016,7696,1004,5,4.25,2.12,stone,2)
  house(7659,1005,7650,994,6,4.42,2.56,buff)
  house(7683,988,7691,981,6,4.67,2.15,stone)
  house(7705,970,7712,963,5,4.53,2.26,lime)
  house(7722,1028,7701,1058,6,4.96,2.53,brick,5)
  house(7676,1064,7684,1062,6.1,4.36,2.39,stone)
  outbuilding(7619,1032,7628,1019,6)
  hedge([[7729,1027],[7758,1045]])
  hedge([[7719,1043],[7740,1058]])
  line([[7619,1056],[7639,1070]],8,7,11)
  // Brick and tile works between the pit and the Wycombe branch.
  outbuilding(7946,889,7982,884,11,4.46,3.12,brick)
  outbuilding(7957,912,7955,890,10,4.21,3.21,brick)
  outbuilding(7960,906,7994,901,7,3.85,2.6,brick)
  outbuilding(7993,890,8024,887,14,4.19,3.6,brick)
  const kiln=run(7974,892,7978,892)
  kiln.cyl(0,9,0,.75,1.41,20,brick,12)
  kiln.cyl(0,18.8,0,.91,.91,.49,'#754331',12)
  kiln.block(0,0,2.7,2.7)
  mill()
  line([[7975,1289],[7997,1302],[7996,1283]],10,6,10)
  line([[8239,1249],[8285,1263],[8375,1277]],16,9,13)
  // Coombe Wood is the single compartment surveyed in southeast.
  house(8328,1226,8331,1202,9,4.94,2.74,stone,2)
  outbuilding(8355,1169,8378,1169,7)
  house(8415,1153,8420,1141,7,5,2.61,buff)
  outbuilding(8407,1141,8381,1131,6.8)
  outbuilding(8379,1072,8417,1095,9,4.21)
}

function quarryEdge({line,hedge}){
  house(8139,355,8157,342,6,4.81,2.4,stone,4)
  outbuilding(8132,345,8149,332,4.5)
  line([[8198,377],[8230,388],[8275,408]],12,7,11)
  line([[8301,414],[8350,377],[8386,350]],13,8,12)
  house(8387,308,8411,291,7,4.76,2.47,buff,3)
  house(8430,334,8444,325,6,4.61,2.63,lime,2)
  house(8467,362,8458,367,8,5.24,2.88,brick)
  house(8477,383,8465,389,7,5.42,2.98,stone)
  house(8485,439,8504,428,6,4.66,2.65,stone,3)
  house(8533,464,8518,474,7,4.7,2.2,lime,2)
  house(8319,507,8329,506,9,4.98,2.22,buff)
  house(8377,486,8366,493,6,4.33,2.35,stone)
  house(8392,477,8381,483,6.5,4.71,2.3,lime)
  house(8347,547,8341,534,6,4.41,2.67,buff)
  house(8323,589,8326,550,7,4.82,2.38,stone,6)
  house(8377,588,8364,568,6,4.74,2.45,brick,3)
  house(8231,613,8279,619,6,4.66,2.37,brick,7)
  house(8268,647,8284,635,6,4.37,2.56,stone,2)
  house(8290,616,8292,605,8,4.6,2.5,buff)
  house(8360,619,8367,622,6,4.55,2.32,stone)
  house(8347,634,8358,655,6,4.47,2.29,lime,3)
  house(8351,673,8343,665,6.7,4.93,2.2,buff)
  house(8372,714,8387,719,8.7,5.4,3.03,stone)
  outbuilding(8357,774,8336,768,6)
  outbuilding(8348,772,8353,745,6)
  house(8428,712,8452,721,7,4.87,2.31,stone,3)
  house(8473,728,8502,738,6.8,5.25,2.36,brick,5)
  house(8522,747,8546,754,6,4.77,2.58,buff,4)
  house(8487,771,8471,766,7,5.34,2.76,stone,2)
  house(8480,890,8464,884,8,5.64,3.23,brick)
  line([[8092,562],[8120,579],[8167,593]],15,11,15)
  hedge([[8387,548],[8405,575],[8422,597],[8451,606],[8517,627]])
  hedge([[8425,626],[8461,641],[8511,665]])
  hedge([[8519,666],[8536,597],[8550,558]])
  for(const [x,z] of [[8459,716],[8472,678],[8487,684],[8528,700],[8540,696]])
    hedge([[x,z],[x-12,z+31]])
  hedge([[8363,810],[8375,777],[8387,735]])
  hedge([[8388,816],[8410,761],[8423,723]])
  hedge([[8433,829],[8445,795],[8455,774]])
  hedge([[8412,1149],[8453,1055],[8466,992]])
}

export function wheatleyApproach(s,planting){
  shotoverWoods(s,planting)
  eyeHill(s,planting)
  shotover(planting)
  littleworth(planting)
  littleworthGardens(s)
  quarryEdge(planting)
}
