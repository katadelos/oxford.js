import {plantStand} from '../../landscape/v2/trees.js'
import {site} from '../../core/site.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {broadleaf} from '../../landscape/trees.js'
import {parcel,path,lawn,gravel} from '../../landscape/cover.js'
import {hedge,fruitTrees} from './kidlingtonMargins.js'
import {masonry} from '../../architecture/materials.js'
import {run,face,pitch,passage,door,opening,stack,arch,pi,sides,trim,iron,oak,lead,slate} from '../../architecture/range.js'
import {shell,house,outbuilding,boundary,sash,bay,gable,sign,stone,buff,lime,tile,brick,green} from '../east/oldHeadingtonFabric.js'

// Kidlington c.1910, after the spire repairs of 1907. OS 25-inch SP 49 14
// for footprints. EA 1 m surface minus terrain and Earth (centre -1276,
// -8306) for surviving roof levels. Cherwell's Kidlington Conservation Area
// Appraisal (May 2009), pp.18,71-74,80, shows the street and both sides
// of the church. Its modern north hall and the new burial ground are absent.
const limestone='#caba9e',dress='#d7c9aa'
function buttress(f,x,h){
  f.box(x,h/2-.36,.37,.73,h+.72,.84,limestone)
  f.box(x,h*.41-.38,.8,.83,h*.82+.76,.42,buff)
  for(const [y,z] of [[h*.82,.85],[h,.42]])f.box(x,y,z,.93,.16,.64,dress,0,0,.48)
  f.obstacle(x,.52,.83,1.04)
}

function crossing(f){
  const top=20.65
  masonry(f,0,top/2-.42,0,7.3,top+.84,7.3,limestone,0,'ashlar')
  f.block(0,0,7.3,7.3)
  for(const y of [12.7,19.33,20.6])f.box(0,y,0,7.68,.22,7.68,dress)
  for(let j=0;j<4;j++){
    const b=face(face(f,0,0,j*pi/2),0,3.65)
    lancet(b,0,14.13,1.84,3.99,2,1.34,true)
    b.box(0,11.85,.048,.19,.86,.12,iron)
    for(const k of sides)b.box(k*2.96,19.24,.21,.22,.26,.48,buff)
  }
  // Our Lady's Needle. The 51.8 m overall height in §5.7.4 is more
  // reliable than the first returns across the very narrow point.
  const rise=30.2
  f.cyl(0,top+rise/2,0,.075,3.08,rise,'#b5a890',8,0,0,pi/8)
  for(let j=0;j<8;j++){
    const a=(j+.5)*pi/4
    f.beam(3.08*Math.sin(a),top,3.08*Math.cos(a),0,top+rise,0,.09,buff)
    const side=face(f,0,0,j*pi/4)
    for(const dy of (j%2?[10.6]:[5.8,16])){
      const r=2.845-.092*dy
      side.box(0,top+dy,r+.018,.17,.71,.052,iron,0,0,.092)
    }
  }
  f.cyl(0,51.15,0,.042,.08,1.34,iron,6)
  f.ball(0,50.85,0,.16,.17,.16,trim)
  f.box(0,51.48,0,.72,.06,.06,iron)
}

// NHLE 1291046. Offset chancel (Oxfordshire Historic Churches Trust,
// Kidlington, St Mary the Virgin). Window tracery and the small spire
// openings are simplified. The western nave has only a south aisle.
function stMary(){
  const f=site(0,0,-1276,-8306.25,-.01)
  function range(x,z,w,d,h,r,c,across=false){
    masonry(f,x,h/2-.53,z,w,h+1.06,d,limestone)
    f.block(x,z,w,d)
    f.box(x,.46,z,w+.36,.29,d+.36,buff)
    f.box(x,h-.17,z,w+.24,.21,d+.24,dress)
    if(across)pitch(face(f,x,z,pi/2),0,h,0,d,w,r,c,limestone)
    else pitch(f,x,h,z,w,d,r,c,limestone)
  }
  crossing(f)
  range(-15.12,0,22.94,8.48,10.95,.85,lead)
  for(const k of sides){
    const side=face(f,0,k*4.24,k===1?0:pi)
    side.box(-15.12*k,11.24,0,23,.77,.35,limestone)
    side.box(-15.12*k,11.65,0,23.15,.14,.48,dress)
    for(let j=0;j<5;j++){
      const x=-24.34+4.59*j
      lancet(side,k*x,8.55,2.15,1.84,3,.48)
      if(k===-1&&j===2)lancet(side,-x,2,2.35,4,3,1.24)
    }
    if(k===-1)for(const x of [8.26,12.83,17.42,22.01,26.36])buttress(side,x,7.6)
  }
  const west=face(f,-26.59,0,-pi/2)
  lancet(west,0,3.78,4.55,6.03,5,2.05)
  for(const k of sides)plank(west,k*.495,1.12,.98,2.47)
  west.gable(0,2.34,.16,.14,.72,1.98,oak,pi/2)
  arch(west,0,2.35,1.04,.71,.22,.19,dress)
  for(const k of sides)buttress(west,k*3.86,8.41)

  // Continuous lead lean-to and stone parapet over the aisle.
  masonry(f,-15.12,2.71,6.84,22.94,7.1,5.22,limestone)
  f.block(-15.12,6.84,22.94,5.22)
  f.gable(-26.47,6.21,4.23,.22,1.49,10.44,limestone)
  f.box(-15.12,6.98,6.82,23.06,.17,5.65,lead,0,0,.27)
  f.box(-15.12,6.45,9.42,23,.58,.38,limestone)
  for(const y of [.62,6.18,6.77])f.box(-15.12,y,9.45,23.08,.15,.45,dress)
  const aisle=face(f,0,9.45)
  for(const x of [-22.9,-11.81,-6.98])lancet(aisle,x,1.62,2.35,3.7,3,1.16)
  for(const x of [-26.16,-20.13,-9.41,-4.2])buttress(aisle,x,5.54)
  lancet(west,6.67,1.69,2.62,3.81,3,1.21)
  const porch=face(f,-16.45,13)
  porch.w=5.28
  passage(porch,3.55,3.28,1.12,1.88,1.18,limestone)
  pitch(face(porch,0,-1.78,pi/2),0,3.28,0,3.82,5.4,2.54,tile,limestone)
  door(aisle,-16.45,1.87,2.55,oak)
  // White crossed braces of the paired gates, seen from Church Street.
  porch.obstacle(0,-2.82,2.18,.12)
  for(const k of sides){
    for(const x of [.035,1.04])porch.box(k*x,1.17,-2.82,.078,2.34,.095,lime)
    for(let j=0;j<3;j++){
      const y=.13+.71*j
      porch.box(k*.52,y,-2.82,1.05,.081,.088,lime)
      for(const i of sides)porch.beam(k*.04,y+(i+1)*.35,-2.82,k,y+(1-i)*.35,-2.82,.081,lime)
    }
  }
  for(const k of sides){
    const south=k===1
    range(0,k*8.88,7.31,10.46,6.94,south?3.61:3.15,tile,true)
    const end=face(f,0,k*14.11,south?0:pi)
    lancet(end,0,2.3,3.1,4.68,3,1.62)
    lancet(face(f,3.66,11.68*k,pi/2),0,1.8,2.52,4.19,3,1.23)
    if(south){
      end.box(0,7.98,.11,1.02,1.01,.13,dress)
      for(let j=-3;j<=3;j++){
        const a=j*pi/7
        end.beam(0,8.23,.187,Math.sin(a)*.41,8.23-Math.cos(a)*.64,.187,.021,iron)
      }
      end.beam(0,8.23,.19,0,7.87,.48,.052,iron)
      const entry=face(f,-3.66,11.71,-pi/2)
      plank(entry,0,1.13,1.43,2.35)
      arch(entry,0,2.26,.81,.81,.18,.17,dress)
      pitch(face(entry,0,.24,pi/2),0,2.76,0,.78,2.72,.85,tile,dress)
    }
    for(const i of sides)buttress(end,3.29*i,5.68)
    const chapel=face(f,0,south?9.04:-9.35,south?0:pi)
    range(8.28,south?6.805:-6.56,9.26,south?4.47:5.58,6.26,south?2.07:.74,south?tile:lead)
    for(const x of [5.93,10.61])lancet(chapel,k*x,1.59,2.42,3.74,3,1.21)
    for(const x of [4.06,8.33,12.49])buttress(chapel,k*x,5.46)
    lancet(face(f,12.91,0,pi/2),-k*6.75,1.69,3.22,4.28,south?5:4,1.38)
  }
  range(10.88,.4,14.46,8.34,7.2,3.63,tile)
  const east=face(f,18.11,.4,pi/2)
  lancet(east,0,1.78,4.15,5.79,3,2.01)
  for(const k of sides)for(const i of sides){
    const x=i*k*.25,y=8.55+k*.25
    east.cyl(x,y,.08,.38,.38,.14,dress,12,0,pi/2)
    east.cyl(x,y,.17,.28,.28,.07,iron,12,0,pi/2)
  }
  for(const k of sides){
    buttress(east,3.77*k,6.26)
    lancet(face(f,0,.4+k*4.17,k===1?0:pi),15.37*k,1.72,2.47,4.11,2,1.5)
  }
  east.box(0,11.26,-.18,.15,1.07,.15,dress)
  east.box(0,11.44,-.18,.73,.15,.15,dress)
  f.cyl(-4.73,5.21,-6.29,1.52,1.52,11.55,limestone,8,0,0,pi/8)
  f.cyl(-4.73,11,-6.29,1.65,1.65,.2,dress,8,0,0,pi/8)
  f.cyl(-4.73,11.78,-6.29,.08,1.49,1.36,lead,8,0,0,pi/8)
  f.block(-4.73,-6.29,2.75,2.75)
}

function churchyard(g){
  const wall=[[-1311.35,-8265.07],[-1315,-8266],[-1315,-8287],[-1342.7,-8292],
    [-1334.5,-8337],[-1329.5,-8351.5],[-1313,-8348],[-1298,-8349],[-1236.6,-8335.6],
    [-1243,-8302],[-1255,-8266],[-1260,-8258],[-1266,-8257.2],[-1280,-8259],
    [-1307.65,-8264.33]]
  parcel(wall,lawn)
  boundary(wall,1.06)
  const gate=run(...wall[0],...wall.at(-1))
  for(const k of sides){
    gate.box(1.71*k,.59,0,.55,1.98,.55,buff)
    gate.box(1.71*k,1.62,0,.68,.18,.68,dress)
    gate.obstacle(1.71*k,0,.55,.55)
    gate.box(1.53*k,1.41,0,.069,2.82,.069,iron)
    gate.beam(1.52*k,2.51,0,.85*k,3.28,0,.048,iron)
  }
  arch(gate,0,2.76,1.53,.91,0,.057,iron)
  gate.box(0,3.31,0,.31,.49,.31,'#dbbf82')
  gate.cyl(0,3.62,0,.06,.34,.26,iron,4,0,0,pi/4)
  gate.cyl(0,3.04,0,.28,.09,.13,iron,4,0,0,pi/4)
  // Broad, low yew crowns flanking the path (appraisal p.18).
  plantStand(g,[{species:'yew',a:-1311.8,b:-8272.3,height:9.6,seed:491481},
    {species:'yew',a:-1299.7,b:-8270.3,height:9.3,seed:491482}])
  broadleaf(g,-1260,-8280,13.4)
  broadleaf(g,-1322,-8314,12.8)
  // Stones were levelled in 1954. Spacing and head shapes inferred.
  // Keep the walled walks clear and the churchyard largely open.
  for(const [a,b,m,n] of [[-1303,-8337,6,9],[-1272,-8330,5,5],[-1260,-8281,1,4],
    [-1285,-8285,6,7],[-1306,-8292,1,5],[-1329,-8311,4,7],[-1327,-8336,4,9]]){
    const row=site(0,0,a,b,.036)
    for(let i=0;i<m;i++)for(let j=0;j<n;j++){
      if((j*4+7*i-a)%9<3)continue
      const x=i*3.45+.26*Math.cos(a+j),z=j*1.93+.13*Math.cos(i*4+j),h=.88+.2*Math.sin(3*x-z)
      const c=[stone,buff,'#a89c89'][(i+2*j)%3]
      row.box(x,h/2-.3,z,.16,h+.6,.63,c)
      row.cyl(x,h,z,.294,.294,.16,c,10,pi/2)
      row.obstacle(x,z,.16,.63)
    }
  }
  // Listed chest tombs (appraisal nos. 4,5). Locations approximate.
  for(const [a,b,finial] of [[-1303,-8316,true],[-1277,-8288],[-1274,-8288],[-1271.2,-8287]]){
    const f=site(0,0,a,b)
    f.box(0,.22,0,1.84,1.16,.88,buff)
    f.obstacle(0,0,2.1,1.1)
    for(const y of [.1,.84])f.box(0,y,0,2.11,.17,1.13,dress)
    if(finial){
      f.box(0,.98,0,1.71,.16,.83,buff)
      f.ball(0,1.19,0,.14,.14,.14,iron)
    }
  }
}

function tablet(f,x,y,label,w=.68){
  f.box(x,y,.12,w+.11,.43,.23,dress)
  f.sign(label,x,y,.241,w,.31,dress,'#69553b')
}

function plank(f,x,y,w,h){
  f.box(x,y,.08,w+.28,h+.24,.21,dress)
  f.box(x,y,.186,w,h,.08,oak)
  for(let j=1;j<5;j++)f.box(x+w*(j/5-.5),y,.232,.016,h,.017,iron)
  for(const k of sides){
    f.box(x-.1,y+k*h*.31,.249,w*.67,.071,.04,iron)
    for(let i=-1;i<2;i++)f.ball(x+i*.19-.06,y+k*h*.31,.284,.033,.033,.032,trim)
  }
}

// NHLE 1220274 and Cherwell p.73. Morton's original three pairs. The
// fourth bay at the south end belongs to the 1953–54 enlargement.
function almshouses(){
  const f=run(-1244.2,-8269.5,-1245.5,-8255.2)
  const back=shell(f,4.62,4.32,2.64,limestone,tile)
  for(const x of [-4.95,0,4.95]){
    opening(f,x,1.36,1.53,1.22,3,0,dress)
    const dormer=face(f,x,.11)
    dormer.box(0,4.43,-.58,2.09,1.34,1.25,limestone)
    pitch(face(dormer,0,-.7,pi/2),0,4.86,0,1.61,2.16,1.1,tile,limestone)
    opening(face(dormer,0,.065),0,4.15,1.43,1.24,3,0,dress)
    for(const y of [2.28,5.03])f.box(x,y,.21,1.86,.2,.19,dress)
    for(const y of [1.37,3.54])opening(back,-x,y,1.03,1.08,2,0,dress)
  }
  for(const k of sides){
    const x=2.48*k
    plank(f,x,.97,.99,2.09)
    opening(f,x,3.22,.89,.95,2,0,dress)
    stack(f,x,6.82,-2.31,3,brick)
  }
  const north=face(f,-f.w/2,-2.31,-pi/2)
  tablet(north,0,3.56,'1671',.92)
  north.box(0,4.4,.08,.92,1.03,.18,dress)
  north.cyl(0,4.49,.191,.34,.34,.11,stone,6,0,pi/2)
  boundary([[-1257.7,-8245.5],[-1250,-8263.5]],.85)
  boundary([[-1248.9,-8266.3],[-1247.2,-8270.1],[-1243.8,-8269.5]],.85)
  boundary([[-1240,-8268.8],[-1206,-8262.4],[-1201.7,-8247.6],[-1257,-8245.5]],1.52)
  outbuilding(-1244.8,-8249.7,-1255.3,-8249.2,3.45,2.41)
  outbuilding(-1235.4,-8249.6,-1231.4,-8249.6,2.8,2.28)
  path([[-1252,-8264],[-1247,-8264.5],[-1247.5,-8259],[-1245,-8259]],1.58)
}

function upperStreet(){
  almshouses()
  // Priest's House at the head of the street. Three dwellings before
  // two were taken down in the mid C20 (appraisal pp.17–18).
  house(-1333.8,-8266,-1317.8,-8262,6.41,5.24,2.97,stone,3)
  house(-1332.1,-8272.2,-1316.3,-8268.2,6.73,4.75,2.85,stone,2)
  outbuilding(-1337.3,-8266.3,-1358.5,-8271.6,4.79,3.02)
  outbuilding(-1318.85,-8275.9,-1317.2,-8281.5,3.27,2.84)
  outbuilding(-1328.9,-8286,-1324.2,-8285.2,2.92,2.46)
  boundary([[-1317.7,-8262.1],[-1315.5,-8270],[-1315,-8287]],1.19)
  boundary([[-1333.8,-8266],[-1340.6,-8267.4],[-1367.8,-8274]],1.24)
  // Two thatched pairs standing across the line of the street, 82–88.
  house(-1279.4,-8225,-1267.8,-8224.6,7.43,4.96,3.43,stone,2,'thatch')
  outbuilding(-1292,-8224.9,-1288,-8235.3,3.91,3.51)
  const end=house(-1261.6,-8237.5,-1254.5,-8234.9,8.25,4.75,3.53,stone,1,'thatch')
  opening(face(end,-end.w/2,-4,-pi/2),0,3.71,1.09,1.16,2)
  outbuilding(-1277,-8217.6,-1252.6,-8219.7,4.51,2.85)
  boundary([[-1296.7,-8250.6],[-1280.8,-8247.1],[-1284,-8235],[-1288,-8221.5]],1.17)
  boundary([[-1276.1,-8246.7],[-1258.7,-8243.4],[-1255.4,-8251]],1.11)
  path([[-1299,-8258],[-1299,-8254],[-1294,-8245],[-1292,-8236],[-1283,-8235]],2.37)
  path([[-1277,-8254],[-1279,-8246],[-1282,-8235],[-1282,-8227],[-1278,-8223]],2.6)

  // 78, 76 and 74 with their dated limestone fronts and attic lights.
  const cottages=house(-1312.1,-8250.5,-1319.2,-8231.7,6.34,4.89,2.64,stone,3)
  for(const x of [-7.89,-3.03,3.33,8.23]){
    const d=face(cottages,x,-.57)
    d.box(0,5.62,-.61,1.36,1.17,1.3,stone)
    opening(face(d,0,.04),0,5.64,1.04,.82,2,0,lime)
    pitch(face(d,0,-.59,pi/2),0,6.13,0,1.48,1.57,.51,tile,stone)
  }
  tablet(cottages,-5.02,2.78,'1739')
  tablet(cottages,5.03,2.78,'1778')
  stack(cottages,9.42,7.04,-3.18,2,brick)
  outbuilding(-1311.4,-8251.1,-1303.2,-8248.5,3.67,3.82)
  outbuilding(-1311.7,-8233.7,-1312.9,-8230.4,3.42,2.61)
  boundary([[-1316.1,-8251.2],[-1317.4,-8247.6]],1.08)
  boundary([[-1322.2,-8246.5],[-1325.7,-8237.5]],1.08)
  boundary([[-1326.3,-8235.9],[-1327.5,-8232.2],[-1319.2,-8231.7]],1.08)

  // Victorian Gothic semis 70–72. Projecting outer gables, small
  // gables and square bay windows flank the recessed front doors.
  const pair=run(-1313,-8220.1,-1319.8,-8201.1)
  shell(pair,8.12,5.89,2.64,stone,slate)
  for(const k of sides){
    const end=face(pair,7.26*k,1.28)
    masonry(end,0,2.39,-.64,4.35,6.88,1.28,stone)
    end.block(0,-.64,4.35,1.28)
    gable(end,0,4.3,5.85,2.26,stone,4.61)
    opening(end,0,1.57,2.25,1.62,3)
    opening(end,0,4.39,1.37,1.59,2)
    door(pair,k*3.76,1.06,2.4,green)
    opening(pair,k*3.76,4.36,.72,1.29,1)
    bay(pair,k*1.46,2.99,2.46)
    opening(pair,k*1.46,4.41,1.35,1.38,2)
    gable(pair,k*1.46,5.87,2.86,1.39,stone)
    stack(pair,k*8.55,7.89,-4.06,4,brick)
  }
  outbuilding(-1309,-8206.4,-1299.9,-8203.2,3.48,3.92)
  boundary([[-1327.5,-8232.2],[-1331,-8222],[-1337,-8205.8]],1.14)
  boundary([[-1338.3,-8202.4],[-1340,-8197.2],[-1312.8,-8186.5]],1.14)
  path([[-1340,-8203],[-1336,-8203.8],[-1329,-8210],[-1321,-8211]],2.76)
}

// Grove House, 60. The projecting two-storey central window and paired
// attic lights face the garden. The older wing runs back towards the lane.
function grove(){
  const f=run(-1344.1,-8146.2,-1330.9,-8142)
  const rear=shell(f,6.47,5.83,3.93,stone,tile)
  bay(f,0,5.56,3.49)
  for(const k of sides){
    opening(f,k*4.94,1.5,1.51,1.49,3)
    opening(f,k*4.94,4.43,1.51,1.49,3)
    opening(rear,k*4.71,4.32,1.36,1.21,3)
    stack(f,k*5.98,9.2,-3.24,3,brick)
    const d=face(f,1.71*k,-.84)
    d.box(0,6.97,-.29,1.71,1.33,.67,stone)
    d.box(0,7.72,-.51,1.94,.15,1.57,tile,0,0,.17)
    opening(face(d,0,.05),0,6.97,1.25,.97,2,0,lime)
  }
  door(f,3.03,1.07,2.39,green)
  house(-1333.3,-8150.2,-1329.9,-8159.5,6.33,5.37,2.97)
  outbuilding(-1327.7,-8155.6,-1319.7,-8152.9,5.08,4.33)
  outbuilding(-1321.5,-8134.5,-1317.7,-8144.6,3.48,2.82)
  outbuilding(-1319.8,-8127.3,-1301.2,-8123.2,5.58,3.42)
  outbuilding(-1289.6,-8182.5,-1283.9,-8181.9,8.42)
  parcel([[-1350,-8134],[-1344,-8163],[-1318,-8156],[-1328,-8128]],lawn)
  boundary([[-1325.7,-8128.2],[-1348.1,-8133.1],[-1348.1,-8138.3]],1.4)
  boundary([[-1347.6,-8142.1],[-1348.2,-8159.2],[-1347.3,-8163.6],[-1328.2,-8157.4]],1.31)
  path([[-1354,-8140],[-1348,-8140.1],[-1337,-8139],[-1334.5,-8143.4]],2.8)
  house(-1331.2,-8172.8,-1335,-8163.4,7.03,4.82,2.74,stone,2)
  outbuilding(-1324.2,-8170.2,-1327.1,-8163.9,2.4)

  // Across the road, the early nineteenth-century houses at 49 and 51.
  const lower=house(-1367,-8137.5,-1364.2,-8147.1,7.06,5.54,2.89,stone,1,'bay')
  opening(face(lower,-lower.w/2,-3.55,-pi/2),0,3.83,1.28,1.39,2)
  house(-1380.2,-8145.7,-1372.9,-8143.6,4.67,4.82,2.31)
  outbuilding(-1374.1,-8160.5,-1358.3,-8157.6,4.24,3.25)
  const upper=run(-1372.9,-8184.1,-1369.6,-8195.1)
  shell(upper,10.78,5.89,2.43,stone,slate)
  for(const x of [-3.71,0,3.71]){
    sash(upper,x,4.38,1.28,1.64)
    if(x)sash(upper,x,1.6,1.28,1.73)
    else opening(upper,x,1.28,1.94,2.48,2,3,lime)
  }
  for(const k of sides)stack(upper,k*4.91,7.94,-5.36,3,brick)
  house(-1388.5,-8196.6,-1380.4,-8194.4,2.75,4.86,2.13)
  outbuilding(-1408.5,-8172.6,-1405.9,-8184,6.8)
  outbuilding(-1389,-8201.9,-1379.2,-8199.1,4.28)
  outbuilding(-1374,-8200.8,-1370.4,-8212.2,5.47,3.68)
  outbuilding(-1369.4,-8209.2,-1359.2,-8206.6,4.04)
  boundary([[-1367,-8130.3],[-1361.5,-8128.8],[-1359,-8138.5]],1.12)
  boundary([[-1359.1,-8141.5],[-1358.2,-8150],[-1364.2,-8151.1]],1.12)
  boundary([[-1358.5,-8150.6],[-1357.7,-8159.5],[-1356.3,-8166.1],[-1377,-8171.2]],1.23)
  boundary([[-1355,-8170],[-1352,-8178.7],[-1347.6,-8191.9]],1.27)
  boundary([[-1346.3,-8195.8],[-1344.8,-8203.2],[-1340,-8217],[-1366,-8225.5]],1.19)
  path([[-1354,-8140],[-1366,-8141]],2.32)
  path([[-1342,-8191],[-1358,-8196],[-1370.8,-8189.3]],2.55)

  // 54–58 with the C18 and early C19 garden walls. At the older
  // farmhouse (52) the upstairs opening at the end is a granary door.
  house(-1349.8,-8126.3,-1355.6,-8109.9,7.13,5.38,2.82,stone,2)
  const barn=run(-1356.9,-8107.5,-1363.4,-8090.9)
  shell(barn,10.81,4.78,2.67)
  for(const x of [-6.35,-2.15,2.31,6.58]){
    if(x===6.58)plank(barn,x,3.63,1.19,1.95)
    else opening(barn,x,3.72,1.29,1.13,2,0,lime)
    if(x===-2.15)door(barn,x,1,2.13,green)
    else opening(barn,x,1.46,1.71,1.35,3,1,lime)
  }
  for(const k of sides)stack(barn,8.15*k,6.97,-5.4,2,brick)
  boundary([[-1348.1,-8133.1],[-1352.1,-8122.9]],1.03)
  boundary([[-1353.3,-8120],[-1357.4,-8110.6],[-1350.7,-8108.5]],.96)
  boundary([[-1357.4,-8107.9],[-1360.1,-8101.1]],.86)
  boundary([[-1361,-8098.8],[-1366.9,-8084],[-1357.9,-8079.3]],.86)
  outbuilding(-1366.7,-8083.4,-1360.6,-8080.5,3.59,2.86)
  outbuilding(-1351.2,-8080.4,-1343.3,-8073.4,4.15)
  outbuilding(-1346.6,-8093.2,-1340.9,-8090.9,4.56,3.16)
  outbuilding(-1326.9,-8100.5,-1311.8,-8094.1,5.88,3.94)
}

// Manor Farm. The T plan and complete farmyard are from the OS. The
// hipped front range and pedimented gateway survive (appraisal p.74).
function manorFarm(){
  const f=run(-1408.3,-8056.7,-1398.6,-8051.1)
  shell(f,9.95,6.55,2.69,stone,slate,true)
  for(const k of sides){
    sash(f,k*3.3,1.78,1.33,1.88)
    sash(f,k*3.3,4.87,1.26,1.69)
    stack(f,k*4.21,8.38,-4.99,4,brick)
    const end=face(f,k*f.w/2,-4.98,k*pi/2)
    for(const y of [1.85,4.96])for(const x of [-2.9,2.94])sash(end,x,y,1.22,1.61)
  }
  door(f,0,1.19,2.62,green)
  sash(f,0,4.95,1.18,1.56)
  house(-1393.7,-8059.8,-1381.7,-8078.3,5.12,4.87,2.14,stone,2)
  outbuilding(-1413.9,-8064.8,-1406.5,-8060.4,6.24,4.8)
  outbuilding(-1426.5,-8070.7,-1433.2,-8082.6,6.36,3.65)
  outbuilding(-1443.8,-8085,-1440.9,-8097,3.91)
  outbuilding(-1428.3,-8104.1,-1410.5,-8099.8,5.71,3.77)
  outbuilding(-1403.8,-8096.9,-1392.1,-8090.7,3.39)
  outbuilding(-1384.7,-8089.1,-1380.6,-8099.7,4.73,3.9)
  house(-1380,-8100.3,-1373,-8116.5,3.9,4.39,1.98,stone,2)
  boundary([[-1398.6,-8051.1],[-1400.6,-8047.5]],2.21)
  boundary([[-1402.1,-8045],[-1410.6,-8030.2]],2.21)
  boundary([[-1410.6,-8030.2],[-1454,-8049.8],[-1449,-8070],[-1443.8,-8085]],1.43)
  boundary([[-1440.9,-8097],[-1444.4,-8099.8],[-1439.6,-8116],[-1428,-8112]],1.6)
  parcel([[-1441,-8100],[-1419,-8103],[-1383,-8087],[-1391,-8067],[-1407,-8056],[-1425,-8069]],gravel)
  const gate=run(-1402.1,-8045,-1400.6,-8047.5)
  passage(gate,.61,2.69,.86,1.86,.62,buff)
  arch(gate,0,2.55,1.79,.72,.16,.26,trim)
  gate.box(0,2.67,-.31,3.47,.23,.9,dress)
  gate.box(0,2.87,-.31,2.77,.26,.75,buff)
  gate.box(0,3.08,-.31,1.89,.24,.71,buff)
  for(const k of sides){
    const leaf=face(gate,k*.82,-.3,k*1.29)
    for(let j=1;j<=5;j++)leaf.box(k*j*.145,.89,0,.033,1.78,.038,iron)
    for(const y of [.28,1.72])leaf.box(k*.4,y,0,.8,.049,.05,iron)
    arch(leaf,k*.4,1.71,.33,.38,0,.041,iron)
  }
  path([[-1392,-8041],[-1401.4,-8046.3],[-1403.2,-8050],[-1403.8,-8054]],1.69)
  path([[-1373,-8081],[-1382,-8086],[-1393,-8082]],3.68)
}

// The Britannia at 5 Church Street. Kelly's Oxfordshire, p.123
// (Leicester Historical Directories, image 307689), OS PH leader
// and Cherwell pp.21,80. The hanging sign and shop fittings inferred.
function britannia(g){
  const pub=run(-1459.1,-7929.1,-1454,-7937.9)
  const back=shell(pub,8.04,6.19,2.51,stone,slate)
  for(const k of sides){
    sash(pub,k*3.37,1.6,1.28,1.8,3)
    sash(pub,k*3.37,4.67,1.19,1.62,3)
    sash(back,k*3.37,1.56,1.11,1.62)
    sash(back,k*3.37,4.63,1.08,1.45)
    stack(pub,k*4.24,8.21,-4.02,4,brick)
    pub.box(k*.85,1.23,1.09,.14,2.64,.14,lime)
    pub.beam(k*.85,2.66,1.15,0,3.42,1.15,.112,lime)
  }
  sash(pub,0,4.67,1.23,1.62,3)
  door(pub,0,1.22,2.38,green)
  pitch(face(pub,0,.6,pi/2),0,2.65,0,1.4,2.21,.74,slate,green)
  for(let j=0;j<13;j++)pub.box(-4.8+j*.8,5.96,.16,.16,.26,.34,trim)
  sign(pub,'BRITANNIA',3.15,3.24,-3.27)
  pub.box(-4.67,4.28,.93,.11,.12,2.12,iron)
  pub.beam(-4.67,3.57,.06,-4.67,4.28,.94,.085,iron)
  for(const k of sides){
    pub.box(-4.67,4.03,1.42+k*.32,.045,.46,.051,iron)
    face(pub,-4.67+k*.045,1.42,k*pi/2).sign('BRITANNIA',0,3.48,.01,1.21,.73,green,trim)
  }
  // Three shorter storeys behind the same eaves line, then the gap.
  const neighbours=run(-1454,-7937.9,-1447.4,-7949.3)
  shell(neighbours,6.03,6.44,2.04,stone,slate)
  for(const k of sides){
    const x=k*4.87
    opening(neighbours,x,1.17,1.28,1.29,3,1,lime)
    opening(neighbours,x,3.42,1.28,1.24,3,1,lime)
    opening(neighbours,x,5.47,1.28,1.11,3,1,lime)
    door(neighbours,k*1.98,.93,2.01,k===1?green:oak)
    opening(neighbours,k*1.98,3.42,.91,1.21,2,1,lime)
  }
  stack(neighbours,0,8.08,-3.02,4,brick)
  outbuilding(-1470.2,-7915.4,-1466,-7922.3,5.97,3.68)
  outbuilding(-1472.4,-7928.3,-1469,-7934.6,3.73,2.76)
  outbuilding(-1475,-7933.3,-1478.6,-7935.6,3.45,2.88)
  house(-1446.7,-7950.4,-1443.6,-7956.2,7.11,5.1,2.77,lime)
  const shops=house(-1439.2,-7963.1,-1434.4,-7972.1,6.91,5.28,2.21,brick,2)
  const windows=face(shops,0,.33)
  for(const k of sides){
    const x=3.83*k
    shops.box(x,1.11,.14,2.4,2.44,.32,green)
    opening(windows,x,1.36,2,1.56,3,1,green)
    shops.box(x,2.47,.23,2.73,.19,.51,trim)
  }
  house(-1434.4,-7972.1,-1428.8,-7983.6,4.34,4.8,2.23,stone,2)
  house(-1427.3,-8005.5,-1422.2,-8014.9,13.4,5.37,2.95,stone,1,'villa')
  outbuilding(-1421.7,-8029.8,-1413,-8024.7,3.97,3.36)
  outbuilding(-1419.7,-8033.3,-1411.5,-8028.8,3.52,2.95)
  boundary([[-1429.3,-7983.8],[-1426.4,-7992],[-1427,-7995]],1.07)
  boundary([[-1424.1,-8002.3],[-1422,-8006.3],[-1415.4,-8019.2]],1.16)
  // Opposite, 16–18 (now 1 Franklin Close) and the parallel barn.
  house(-1421.6,-7945.4,-1406.7,-7949.4,5.97,4.41,3.04,stone,2,'thatch')
  house(-1406.7,-7949.4,-1395,-7952.5,6.23,4.86,2.47)
  outbuilding(-1416.7,-7971.7,-1395.9,-7971.1,7.55,3.61)
  outbuilding(-1435.3,-7949,-1431.6,-7947,3.13,2.54)
  boundary([[-1433.6,-7953],[-1425.8,-7952.2],[-1395.6,-7960.6]],.84)
  path([[-1438,-7952.4],[-1431,-7950.6],[-1422,-7950],[-1414,-7952]],2.68)
  path([[-1436,-7956],[-1425,-7956.3],[-1418,-7961],[-1416.7,-7968.8]],3.15)
  hedge(g,[[-1450,-7921],[-1427,-7906.5],[-1425,-7941],[-1421,-7945]])
  hedge(g,[[-1427,-7963],[-1415.8,-7987],[-1405.4,-8009],[-1391,-8033]],1.33)
}

// The orchard symbols indicate extent and row direction. Individual
// fruit trees, hedge heights and garden planting are interpretations.
function orchards(g){
  const trees=[]
  function fruit(plot,turn){
    parcel(plot,lawn)
    const c=Math.cos(turn),s=Math.sin(turn)
    const xs=plot.map(([x])=>x),zs=plot.map(([,z])=>z)
    const a=Math.min(...xs),b=Math.min(...zs)
    const span=Math.hypot(Math.max(...xs)-a,Math.max(...zs)-b)
    for(let i=-span;i<span;i+=9.1)for(let j=-span;j<span;j+=9.6){
      const x=a+i*c-j*s+.73*Math.cos(a+j),z=b+i*s+j*c+.69*Math.sin(i)
      let inside=false
      for(let n=0;n<plot.length;n++){
        const [u,v]=plot[n],[U,V]=plot[(n+1)%plot.length]
        if((v>z)!==(V>z)&&x<u+(U-u)*(z-v)/(V-v))inside=!inside
      }
      if(inside)trees.push([x,z,5.83+1.53*Math.sin(i*7+j+a)])
    }
  }
  // 117 behind the two villas, 128 east of the Grove, 149 and the
  // small inclosures between the Britannia and Manor Farm.
  fruit([[-1453,-8181],[-1414,-8173],[-1421,-8147],[-1459,-8155]],.2)
  fruit([[-1275,-8213],[-1256,-8214],[-1257,-8092],[-1288,-8097],[-1281,-8177]],.07)
  fruit([[-1499,-7950],[-1474,-7996],[-1444,-7981],[-1476,-7940]],.46)
  fruit([[-1471,-7999],[-1455,-8044],[-1435,-8035],[-1452,-7991]],.44)
  fruit([[-1418,-7920],[-1419,-7941],[-1404,-7946],[-1409,-7921]],-.12)
  hedge(g,[[-1499,-7947],[-1474,-7999],[-1454,-8049.8]],1.35)
  hedge(g,[[-1474,-7999],[-1448,-7988],[-1433,-7979]],1.19)
  hedge(g,[[-1460,-8153],[-1419,-8145],[-1367,-8132]])
  hedge(g,[[-1410,-8173],[-1458,-8185],[-1463,-8153]])
  hedge(g,[[-1277,-8217],[-1281,-8185],[-1288,-8119]])
  hedge(g,[[-1252,-8219],[-1254,-8086],[-1291,-8095]])
  hedge(g,[[-1396,-8224],[-1377,-8219],[-1368,-8240],[-1365,-8273]])
  // The orchard walk to Mill End. Breaks in the hedges leave room for
  // the footpath as it passes from the west orchard into the meadow.
  fruit([[-1206,-7875],[-1143,-7936],[-1106,-7858],[-1176,-7825]],-.48)
  fruit([[-1101,-7860],[-1032,-7887],[-1011,-7869],[-1098,-7830]],-.35)
  fruit([[-1173,-7819],[-1101,-7846],[-1096,-7803],[-1179,-7782]],-.34)
  fruit([[-1188,-7771],[-1099,-7797],[-1091,-7771],[-1166,-7729]],-.31)
  fruit([[-1150,-7695],[-1135,-7722],[-1097,-7753],[-1015,-7695]],.57)
  fruit([[-1012,-7888],[-935,-7936],[-796,-7898],[-841,-7863],[-945,-7880],[-978,-7857]],.24)
  fruit([[-884,-7845],[-849,-7830],[-910,-7696],[-940,-7704],[-930,-7743]],.38)
  fruitTrees(g,trees)
  hedge(g,[[-1197,-7901],[-1140,-7940],[-1105,-7871],[-1097,-7842],[-1087,-7770]],1.26,'laid',-1)
  hedge(g,[[-1175,-7823],[-1099,-7849],[-1047,-7867],[-1017,-7883]],1.09,'laid')
  hedge(g,[[-1007,-7888],[-935,-7940],[-943,-7866],[-973,-7844]],1.17,'laid',-1)
  hedge(g,[[-1177,-7780],[-1095,-7801],[-1038,-7816],[-986,-7833]],1.12,'laid')
  hedge(g,[[-944,-7865],[-851,-7828],[-915,-7697],[-942,-7705]],1.62,'overgrown',-1)
  hedge(g,[[-949,-7743],[-973,-7730],[-998,-7717],[-1038,-7737]],1.3,'laid')
  for(const p of [
    [-1392,-8212,7],[-1378,-8208,8],[-1408,-8147,11],[-1377,-8139,9],
    [-1344,-8137,9],[-1326,-8136,12],[-1316,-8150,6],[-1357,-8187,10],
    [-1334,-8195,9],[-1326,-8217,10],[-1336,-8243,8],[-1324,-8258,7],
    [-1299,-8242,7],[-1304,-8231,6],[-1266,-8240,8],[-1233,-8260,7],
    [-1442,-8064,8],[-1441,-8007,8],[-1439,-8002,11],[-1453,-7960,8],
    [-1411,-7995,10],[-1424,-7964,8],[-1440,-7923,10],[-1421,-7907,12]
  ])broadleaf(g,...p)
}

export function kidlingtonChurch(g){
  stMary()
  churchyard(g)
  upperStreet()
  grove()
  manorFarm()
  britannia(g)
  orchards(g)
}
