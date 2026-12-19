import {site} from '../../core/site.js'
import {parcel,gravel} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'
import {run,shell,pitch,opening,door,iron,slate,sides,pi} from '../central/highSouthStone.js'
import {house,boundary,outbuilding,brick,red,stone,lime,buff} from '../east/oldHeadingtonFabric.js'

// Berkshire X.6, SU 49–50 97. Station approach before the demolition
// of the terrace between the goods entrance and the booking office.
// Vineyard PH and PO sites are on the sheet. No conjectural tenants.
// Ground levels and the surviving eastern ranges checked against EA
// DTM and DSM. Rear courts, glazing and uses behind each door vary.
const brown='#895743',tile='#824a37'
function vineyard(g){
  house(-1234,9254,-1236.7,9233,8.14,7.67,2.74,red,3)
  house(-1237,9232,-1240,9211,9.84,5.71,2.56,lime,4)
  house(-1240.1,9210,-1243,9190,8.68,5.24,2.38,brick,4)
  house(-1243.5,9189,-1245.3,9168,9.8,6.8,3.07,stone,3)
  house(-1237,9158,-1210,9148,8.64,6.01,2.54,lime,4)
  house(-1209,9147,-1191.4,9136.5,7.91,5.16,2.37,brick,3)
  house(-1191,9136,-1172,9124.4,8.91,5.46,2.23,buff,3)
  house(-1171,9123.6,-1151,9107.4,9.31,6.17,2.58,red,4)
  house(-1150,9106.6,-1136,9094,9.72,5.3,3.02,lime,2)
  house(-1135.7,9093.8,-1122,9082.5,8.19,6.2,3.17,stone,2)
  house(-1121.7,9082,-1104.4,9068,10.48,5.62,2.66,brick,3)
  house(-1104,9067.8,-1092,9059,7.52,5.68,2.84,red,2)
  house(-1091.9,9058.8,-1078,9050,7.92,5.2,2.21,lime,3)
  house(-1077.4,9049.6,-1067.9,9043.6,9.3,6.24,2.49,red)
  house(-1065.8,9042,-1054,9029.1,7.7,6.07,3.1,stone,3)
  house(-1053,9028,-1042,9010.6,7.47,5.49,2.58,brick,4)
  house(-1041.1,9009.4,-1033,8997,9.2,6.21,3.31,lime,2)
  house(-1032.9,8996.7,-1025.8,8983.4,7.1,5.53,2.58,brick,3)
  // East bank of the culverted Stert and the turn into Station Road.
  house(-1233,9181,-1231,9201,8.14,5.42,2.41,stone,4)
  house(-1230.7,9202,-1227.4,9228,8.56,5.63,2.61,brick,5)
  house(-1226.9,9232,-1224.5,9246,7.72,7.94,2.46,lime,2)
  house(-1215,9256.7,-1200.4,9253.4,8.18,7.84,2.72,brick,2)
  house(-1202,9156,-1218,9164,7.2,5.47,2.21,stone,3)
  house(-1182,9144,-1201,9155,7.16,5.38,2.21,red,4)
  house(-1151,9125.3,-1181,9143.4,7.49,5.11,2.66,buff,6)
  house(-1124,9109.5,-1140,9119,7.81,6.42,2.55,lime,2)
  house(-1084,9068.1,-1098,9078,9.18,5.18,2.55,brick,3)
  house(-1068,9093,-1076.5,9075,5.34,5.09,2.37,red,4)
  house(-1051.9,9090,-1064.7,9057,8.12,5.51,2.16,buff,6)
  house(-1043,9037,-1054.7,9050.5,10.75,6.09,3.22,stone,2)
  house(-1031.1,9023,-1042.8,9036.6,8.31,5.32,2.06,brick,3)
  house(-1015,9004,-1030.9,9022.2,8.32,5.59,2.46,lime,4)
  house(-1006,8989,-1014.4,9002,7.7,5.72,2.49,brick,2)
  for(const [p,d] of [
    [[-1216,9196,-1193,9187],4.67],[[-1210,9215,-1164,9197],4.71],
    [[-1204,9132,-1210,9117],5.4],[[-1179,9107,-1182,9098],6.24],
    [[-1150,9140,-1140,9155],4.94],[[-1110,9047,-1116,9021],5.4],
    [[-1092,9043,-1096,9026],5.77],[[-1067,9027,-1078,9009],4.23],
    [[-1007,9048,-988,9041],5.67],[[-1014,9095,-1022,9075],7.8]
  ])outbuilding(...p,d)
  boundary([[-1249,9151],[-1250,9105],[-1216,9103],[-1210,9123]],1.43)
  boundary([[-1260,9191],[-1260,9145],[-1250,9143]],1.64)
  for(const p of [[-1271,9135,11],[-1261,9056,17],[-1207,9097,9],[-1138,9058,8],
    [-1115,9013,13],[-1061,8991,10],[-996,9027,7],[-982,9018,10],[-955,9054,9]])broadleaf(g,...p)
}

// Maltings flanking New Street. Split kilns, wind cowls and low
// regularly spaced loft lights on the drying floors are inferred.
function malt(a,b,A,B,d,kiln){
  const f=run(a,b,A,B),w=f.w,h=6.48
  const rear=shell(f,d,h,2.79,brown,slate)
  const n=Math.floor(w/3.45)
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    if(i===2||i===n-2)door(f,x,2.03,2.38,'#4e453c')
    else opening(f,x,1.85,1.34,.79,3)
    for(const e of [f,rear])opening(e,x,h-1.1,1.2,.68,3,0)
  }
  if(!kiln)return
  const x=kiln*(w/2-4.24),z=-d/2
  f.box(x,h+.82,z,7.83,3.14,d-.14,red)
  f.cyl(x,h+4.3,z,1.26,5.87,4.18,tile,4,0,0,pi/4)
  f.cyl(x,h+6.91,z,1.18,1.21,1.13,'#cfc1a6',10)
  f.cyl(x,h+7.83,z,.17,1.53,.85,iron,10)
  f.box(x+.82,h+8.72,z,.97,.68,.07,iron)
}
function industry(){
  malt(-1127,9189,-1077,9170,12.23,-1)
  malt(-1100,9145,-1113,9109,8.52,1)
  malt(-1070,9141,-1029,9127,9.66,1)
  malt(-1058,9160,-1017,9147,10.65,-1)
  parcel([[-1031,9068],[-986,9050],[-956,9146],[-1000,9156]],gravel)
  // OS Gas Works, plot 90. The circles have unequal diameters.
  for(const [a,b,r,h] of [[-1012.8,9109.4,10.2,9.04],[-1017.7,9086.6,6.38,6.23]]){
    const f=site(0,0,a,b)
    f.cyl(0,h/2-.71,0,r,r,h+1.36,'#595b54',36)
    for(const y of [1.14,h*.5,h-.22])f.cyl(0,y,0,r+.13,r+.13,.168,iron,36)
    for(let i=0;i<14;i++){
      const t=i*pi/7,x=(r+.42)*Math.cos(t),z=(r+.42)*Math.sin(t)
      const X=(r+.42)*Math.cos(t+pi/7),Z=(r+.42)*Math.sin(t+pi/7)
      f.box(x,h*.58,z,.188,h*1.43,.187,iron)
      for(const y of [h*.62,h*1.26])f.beam(x,y,z,X,y,Z,.15,iron)
      f.beam(x,h*.62,z,X,h*1.26,Z,.102,iron)
    }
    for(let i=-4;i<=4;i++)f.obstacle(0,i*r*.21,2*r*Math.sqrt(1-(i*.21)**2),.212*r)
  }
  const retort=run(-987,9154,-969,9148)
  shell(retort,26.3,6.18,3.31,red,slate)
  for(const x of [-5,0,5])opening(retort,x,3.01,2.6,3.23,4,3)
  const stack=site(0,0,-961,9140)
  stack.cyl(0,13,0,1.09,1.96,27,brick,16)
  stack.cyl(0,26.09,0,1.27,1.31,.57,red,16)
  stack.block(0,0,3.3,3.3)
}
// OS St Helen's Mill (corn), EA ridge above Ock ~10 m. The cut
// passes under the central bay. Mill gear within the shell is omitted.
function stHelenMill(){
  const f=run(-1411.6,9747,-1383.6,9739.3)
  const rear=shell(f,10.21,7.62,3.14,brick,slate)
  f.box(0,-1.91,-5,28.58,3.96,10.32,'#806f5b')
  for(let i=-3;i<=3;i++){
    for(const side of [f,rear])for(const h of [1.52,4.28,6.57]){
      if(i===0&&side===f)side.box(0,h-.18,.05,2,2.17,.16,'#544131')
      else opening(side,i*3.95,h,1.16,1.29,2,1)
    }
  }
  pitch(f,0,7.89,-.54,3.15,3.23,1.58,slate,brown)
  f.box(0,7.36,.513,.18,.19,2.75,iron)
  const wing=run(-1423.3,9741.3,-1411.4,9738)
  shell(wing,5.66,5.43,2.13,buff,slate)
  for(const k of sides)opening(wing,2.75*k,3.91,1.05,1.45)
  for(const x of [-1420,-1414])outbuilding(x,9763,x+4.64,9768,6.12,3.07)
}
export function abVineyard(g){
  vineyard(g)
  industry()
  stHelenMill()
}
