import {run,face,opening,door,arch,pitch,stack,sides,pi,slate,iron,oak,pane,trim} from '../central/highSouthStone.js'
import {sash,house,sign,hip,shell,outbuilding,belt,boundary,red,brick,stone,buff,lime,green,tile} from '../east/oldHeadingtonFabric.js'
import {parcel,path,lawn,gravel,pasture,clay} from '../../landscape/cover.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {tree} from '../../landscape/trees.js'
import {hedge} from '../north/duckWest.js'
import {southmoorPark} from './southmoorPark.js'
import {southmoorKingston} from './southmoorKingston.js'

// Draycott Moor in the parish of Longworth, Berkshire. OS 25-inch,
// SU3898, SU3998 and SU3997, c.1907. Keep the three separate clusters
// on the turnpike, with open land between them. The inn and chapel
// use surviving elevations. Other cottage bays and yard roofs inferred.
const pantile='#914e38',chalk='#ebe2cd'

function waggon(s){
  // NHLE 1182486, Waggon and Horses. Geograph 2971063 (2012, from
  // the south-east) for the black glazing bars, paired bays, asymmetry
  // of the three upstairs sashes and hood. EA 1 m DSM–DTM, SU396980,
  // c.8 m to the ridge. Sign lettering and bay colours interpreted.
  const f=run(-11378.3,8428.1,-11365.3,8424.5)
  const d=7.4,h=5.12
  f.box(0,h/2-.56,-d/2,f.w,h+1.12,d,chalk)
  f.block(0,-d/2,f.w,d)
  hip(f,f.w,d,h,2.74,pantile)
  f.box(0,h-.025,-d/2,f.w+.14,.128,d+.22,oak)
  f.box(0,2.88,.015,f.w,.08,.08,buff)
  for(const x of [-4.17,.11,4.26]){
    opening(f,x,4.09,.98,1.26,3,3,oak)
    arch(f,x,4.77,.6,.09,.085,.093,red)
  }
  for(const k of sides){
    const x=k*4.65,b=face(f,x,.76)
    b.box(0,.91,-.375,2,3.08,.78,chalk)
    b.box(0,2.59,-.32,2.61,.184,1.11,oak)
    b.box(0,2.73,-.32,2.65,.11,1.14,slate)
    b.obstacle(0,-.34,2.23,.81)
    opening(b,0,1.62,1.57,1.62,4,2,oak)
    for(const i of sides)opening(face(b,.958*i,-.33,i*1.16),0,1.62,.53,1.62,1,2,oak)
    const end=face(f,k*f.w/2,-d/2,k*pi/2)
    opening(end,-k*2.31,4.08,.93,1.19,2,2,oak)
    arch(f,x,2.8,.94,.115,.15,.1,stone)
  }
  for(const x of [.14,2.05])opening(f,x,1.69,.96,1.03,3,2,oak)
  door(f,-1.98,1.01,2.24,'#71372b')
  for(const k of sides)f.beam(-1.98+k*.62,2.04,.1,-1.98+k*.62,2.51,.77,.107,oak)
  f.box(-1.98,2.58,.39,1.74,.154,1.04,oak)
  f.sign('WAGGON & HORSES',-2.04,4.13,.056,2.69,.48,chalk,iron)
  stack(f,-2.8,7.74,-3.81,2,red)
  stack(f,6.26,6.41,-4.35,2,red)
  const post=run(-11382,8435,-11380,8435)
  post.box(0,1.49,0,.147,4.57,.147,iron)
  post.box(0,3.77,.59,.113,.115,1.67,iron)
  post.beam(0,3.08,0,0,3.75,.76,.087,iron)
  post.box(0,3.1,.93,.18,1.12,.93,oak)
  for(const k of sides){
    const panel=face(post,k*.105,.93,k*pi/2)
    for(const x of [-.218,.218]){
      panel.cyl(x,2.98,.016,.147,.147,.05,trim,9,0,pi/2)
      panel.cyl(x,2.98,.046,.098,.098,.05,iron,9,0,pi/2)
    }
    panel.box(0,3.18,.036,.63,.17,.072,trim)
    panel.beam(-.33,3.29,.047,.33,3.29,.047,.043,trim)
  }
  post.obstacle(0,0,.179,.179)
  // Lower service range to the west and a brick cross-wing at the rear.
  outbuilding(-11393.8,8431.8,-11378.5,8427.7,5.68,3.28,2.16)
  house(-11367.3,8417.6,-11370.4,8406.2,5.25,4.95,2.19,brick)
  outbuilding(-11374,8404,-11368,8402.6,3,2.41)
  parcel([[-11395,8431],[-11361,8422],[-11357,8436],[-11393,8445]],gravel)
  boundary([[-11364,8421],[-11383,8400],[-11413,8406],[-11411,8445]],1.21)
  tree(s,-11405,8428,9.6)
}

// Wesleyan chapel (1841, Historic England Research Records 1484018).
// Geograph 59280, view from the south-west, for the three pointed lights,
// slates, stepped buttresses, brick vestry and low wall. North door inferred.
function chapel(){
  const f=run(-11100.4,8406,-11099.7,8419)
  const back=shell(f,7.35,4.76,3.62,stone,slate)
  for(const side of [f,back]){
    for(const x of [-4.15,0,4.15]){
      lancet(side,x,1.41,1.19,2.78,1,.59)
      side.box(x,2.54,.157,.056,2.25,.041,trim)
      for(const k of sides){
        side.beam(x,3.53,.17,x+.395*k,3.98,.17,.057,trim)
        side.box(x+.748*k,2.51,.112,.115,2.25,.188,brick)
        side.beam(x+.737*k,3.65,.135,x,4.31,.135,.157,brick)
      }
    }
    for(const x of [-6.23,-2.1,2.1,6.23]){
      side.box(x,1.17,.22,.54,3.65,.49,brick)
      side.box(x,3.03,.23,.64,.17,.53,buff,0,0,.19)
      for(let j=0;j<5;j++)side.box(x,2.8-j*.63,.465,.52,.21,.053,stone)
    }
    side.box(0,4.69,.07,f.w,.11,.19,iron)
  }
  const north=face(f,-f.w/2,-3.675,-pi/2)
  for(const k of sides){
    lancet(north,2.07*k,1.38,1.01,2.65,1,.61)
    north.beam(3.76*k,4.77,.14,0,8.54,.14,.185,buff)
  }
  door(north,0,1.44,2.49,green)
  north.box(0,3.6,.14,1.85,.94,.22,buff)
  north.sign('WESLEYAN',0,3.77,.264,1.56,.298,buff,iron)
  north.sign('1841',0,3.42,.264,.83,.258,buff,iron)
  north.cyl(0,8.69,.07,.08,.16,.57,stone,8)
  const vestry=run(-11092.6,8418.6,-11082.9,8417.6)
  shell(vestry,4.86,2.93,2.04,brick,slate)
  door(vestry,-2.83,1.01,2.17)
  for(const x of [.26,2.94])opening(vestry,x,1.64,1.14,1.27,2,1)
  boundary([[-11101,8418],[-11102.1,8404],[-11098,8403.6]],1.12)
  boundary([[-11095.1,8403.3],[-11086,8402]],1.12)
  path([[-11096,8393],[-11096.65,8405.8]],1.56)
  path([[-11108,8420],[-11096,8420.7],[-11090,8419]],1.69)
  parcel([[-11102,8404],[-11089,8402],[-11081,8422],[-11103,8423]],lawn)
}

function village(s){
  waggon(s)
  chapel()
  // U court and timber yard, immediately across the highway.
  house(-11446,8449.3,-11449.1,8422.2,5.22,4.63,2.29,stone,4)
  outbuilding(-11460.4,8429,-11453.5,8428,5.65)
  outbuilding(-11459.2,8453.5,-11452.7,8451.4,3.87)
  outbuilding(-11352.4,8474,-11350.7,8452,8.42,4.64,2.59,brick)
  outbuilding(-11340,8445,-11343.7,8444.3,14.62)
  outbuilding(-11326.8,8460,-11316.5,8460.4,5.13)
  outbuilding(-11332.6,8444.6,-11334,8458.6,3.89)
  outbuilding(-11314.9,8454,-11305,8454,3.25,2.61)
  outbuilding(-11301.1,8453.9,-11295,8453.6,3.92)
  house(-11288.2,8438.5,-11298.4,8440.1,7.47,4.94,2.56,brick)
  outbuilding(-11353.5,8488,-11357.5,8487,8,2.48)
  parcel([[-11361,8445],[-11298,8433],[-11302,8461],[-11363,8478]],clay)
  // Timber stacks shown indicatively in the open court.
  for(const [x,z,n] of [[-11318,8441,5],[-11312,8447,4],[-11347,8451,6]]){
    const rack=run(x-2,z+.31,x+2,z-.31)
    for(let j=0;j<n;j++)for(let i=0;i<4;i++)
      rack.box((j%2)*.167,j*.19+.08,.37*i,4.1-j*.09,.151,.319,i%2?'#a27d50':'#96724b')
    rack.obstacle(0,.54,4.1,1.52)
  }
  house(-11236,8425,-11252,8427.6,4.81,4.61,2.35,stone,2)
  house(-11111.2,8403.6,-11120.2,8405,6.7,4.72,2.33,buff)
  outbuilding(-11111.4,8426.3,-11110.7,8410.5,4.08,3.02)
  house(-11125,8405.9,-11135,8407.5,5.64,4.44,2.46,brick)
  house(-11140.4,8408.1,-11154.6,8411.6,7.06,3.62,3.29,stone,2,'thatch')
  outbuilding(-11155.5,8418.7,-11155.4,8410.3,4.09)
  outbuilding(-11130.3,8446.4,-11131,8436.3,4.12,2.9)
  house(-11058.2,8402.1,-11070,8404.6,5.86,4.85,2.42,brick,2)
  house(-10980.6,8360.9,-10968.2,8358.1,6.44,4.79,2.56,stone,2)
  outbuilding(-10991.1,8364.9,-10992,8355,5.11)
  house(-10929,8392,-10938,8394,7.71,5.23,2.04,brick)
  boundary([[-11102,8423.2],[-11062,8418.4]],1.17)
  boundary([[-11110.4,8439],[-11147,8442]],1.25)
  hedge([[-11297,8436],[-11280,8433],[-11264,8431],[-11261,8467]])
  hedge([[-11303,8418],[-11186,8403],[-11177,8400]])
  hedge([[-11170,8400],[-11127,8390],[-11118,8347]])
  hedge([[-11093,8386],[-11013,8374],[-11013,8358]])
  // Heath House, Southmoor House and orchards. The map distinguishes
  // the latter from the farm complex south of Stonehill Lane.
  house(-11179,8291,-11181.8,8271,8.19,5.97,2.89,buff,1,'villa')
  outbuilding(-11199,8269.5,-11181,8267.7,4.65)
  outbuilding(-11196.4,8281,-11189.6,8279,4.64)
  house(-11305,8352,-11295.5,8350.3,7.45,4.55,2.88,stone)
  house(-10729.9,8415.5,-10724.4,8435,10.53,6.32,3.42,buff,1,'villa')
  outbuilding(-10727.6,8444.4,-10719.2,8442.5,6.63)
  outbuilding(-10713.4,8433.5,-10708.2,8432.5,3.85)
  path([[-10793,8401],[-10779,8428],[-10752,8426],[-10731,8421]],2.96)
  path([[-10779,8428],[-10779,8451],[-10725,8438]],2)
  parcel([[-10800,8368],[-10725,8354],[-10716,8441],[-10774,8455]],lawn)
  belt(s,[[-11302,8412],[-11277,8408],[-11283,8311]],9.8,12.6)
  belt(s,[[-11272,8313],[-11199,8309],[-11196,8353]],6.2,9)
  belt(s,[[-11161,8273],[-11109,8276],[-11116,8350]],6,10)
  belt(s,[[-11100,8264],[-11114,8370]],10.6,12)
  belt(s,[[-10795,8370],[-10787,8417],[-10771,8476]],9.8,10)
  belt(s,[[-10787,8367],[-10720,8355],[-10712,8418]],11.1,12.5)
  for(const p of [[-11348,8401,11],[-11159,8428,8],[-11130,8431,9],[-11080,8406,8],[-11028,8417,10.5],[-10943,8361,11]])tree(s,...p)
}

// Stonehill Lane. The farm at SU40275 97894 is the L-plan at the
// southern end of court 44a, not the larger house north of the lane.
// NHLE 1368536. Stone slates assumed before the later re-tiling.
function stonehill(s){
  const f=run(-10732.9,8613.7,-10720.1,8612)
  shell(f,6.02,5.17,2.96,stone,tile)
  for(const x of [-4.46,0,4.41]){
    if(x<4)sash(f,x,4.03,1.14,1.34)
    if(!x)door(f,x,1.064,2.16,green)
    else if(x<4)sash(f,x,1.58,1.23,1.54)
    for(const y of [2.53,4.91])f.box(x,y,.121,1.63,.134,.24,oak)
  }
  stack(f,-6.26,7.24,-2.97,3,brick)
  stack(f,1.91,7.53,-3.14,2,brick)
  const wing=run(-10730.4,8607.3,-10731.7,8598.7)
  shell(wing,5.48,4.61,2.87,stone,tile)
  for(const k of sides)for(const y of [1.34,3.58])opening(wing,k*2.36,y,1.38,1.04,2)
  outbuilding(-10729.1,8597.6,-10730.7,8589.5,6.03)
  outbuilding(-10750,8586.7,-10735,8584,5.4)
  outbuilding(-10719.4,8612.3,-10709,8611.2,4.23)
  outbuilding(-10705.6,8613.7,-10696.4,8613.7,3.17)
  outbuilding(-10697.2,8626,-10698.1,8614,4.22)
  outbuilding(-10703,8601.3,-10704.1,8577.1,6.43,4.07)
  outbuilding(-10697.1,8586.2,-10685.6,8585.6,9.01,4.26)
  outbuilding(-10679.8,8580.5,-10668.3,8580.3,4.09)
  outbuilding(-10778,8642,-10759.3,8641,6.35)
  outbuilding(-10775.8,8626,-10775.2,8634.4,3.84)
  parcel([[-10751,8581],[-10707,8578],[-10711,8617],[-10752,8619]],clay)
  path([[-10752,8616],[-10729,8619],[-10726,8612]],1.92)
  hedge([[-10754,8623],[-10757,8647],[-10694,8648],[-10689,8630]])
  // Plot 46 and Blenheim Barn on the north side of the orchard.
  outbuilding(-10820.2,8543.1,-10794,8537.1,11.62,4.87,3.91)
  outbuilding(-10789.6,8530,-10774.5,8526.6,5.47)
  outbuilding(-10764.9,8539.5,-10769.4,8520.5,5.56)
  outbuilding(-10768.5,8519.5,-10772.5,8502.3,4.6)
  outbuilding(-10892.7,8598.6,-10875.9,8596.3,7.18,4.44,2.93)
  outbuilding(-10888.9,8625.5,-10891.8,8600.2,4.72)
  outbuilding(-10866,8603,-10868.1,8588.8,6.21)
  house(-10833.9,8586.6,-10850.8,8589.4,4.69,4.22,2.1,stone,2)
  parcel([[-10873,8599],[-10760,8583],[-10761,8643],[-10871,8643]],pasture)
  for(let i=0;i<7;i++)for(let j=0;j<3;j++){
    if(i>4&&j===2)continue
    tree(s,-10860+i*14.5+j*1.8,8606+j*15.2-i*1.41,4.13+.82*Math.cos(i*6+j*15))
  }
  // Hanney Road. Broken courtyard plans south of the junction.
  house(-11036,8621.1,-11055,8625,7.81,4.88,2.63,stone,2)
  outbuilding(-11064,8634.8,-11057,8634.4,4.26)
  outbuilding(-11074.8,8652.5,-11056.2,8652.7,7.1,3.85,2.83)
  house(-11085,8654.2,-11110.8,8651.4,6.48,4.68,2.72,brick,3)
  outbuilding(-11087.5,8669.1,-11087.9,8693,5.05,4.04)
  outbuilding(-11102.1,8694.2,-11102.1,8679.4,4.86)
  outbuilding(-11157.1,8665.3,-11155,8645.5,5.75)
  house(-11124.1,8669.6,-11128,8682,5.34,4.59,2.15,stone,2)
  outbuilding(-11117.3,8689,-11117.1,8681.3,4.37)
  outbuilding(-11041.6,8706.5,-11044.3,8696,4.91)
  outbuilding(-10940.2,8721.6,-10906.2,8708,7.44,4.23,3.2)
  outbuilding(-10901.3,8725.5,-10907.9,8711.7,5.35)
  outbuilding(-10875,8663,-10867.4,8687,10.22,4.84,3.7)
  outbuilding(-10875.3,8687,-10867,8711,5.6)
  outbuilding(-10864,8660.6,-10858,8658.5,5.22)
  house(-11060.3,8803.1,-11053.8,8818,7.14,4.57,2.43,stone)
  house(-11004.7,8767.3,-11014.7,8770.5,6.29,3.61,3.11,stone,1,'thatch')
  house(-10962.9,8774.5,-10975.5,8779.3,4.31,4.53,2.37,brick,2)
  outbuilding(-10985,8801.5,-10971.5,8796.5,6.2)
  outbuilding(-11019.5,8817.6,-11010.4,8814.6,6)
  path([[-11130,8642],[-11123,8630],[-11070,8620],[-11067,8642]],2.59)
  path([[-11134,8671],[-11118,8672],[-11085,8675]],2.8)
  path([[-10924,8695],[-10902,8726],[-10872,8722],[-10886,8670]],2.31)
  parcel([[-11131,8660],[-11081,8651],[-11087,8694],[-11132,8695]],clay)
  hedge([[-11115,8612],[-11069,8607],[-11001,8588],[-10918,8577]])
  hedge([[-10997,8600],[-10990,8668],[-11057,8696]])
  hedge([[-11120,8627],[-11110,8644],[-11057,8638]])
  hedge([[-11127,8732],[-11106,8729],[-11064,8721]])
  belt(s,[[-11125,8699],[-11113,8721],[-11065,8713]],6.1,8.7)
  belt(s,[[-11039,8659],[-10939,8628],[-10919,8654]],5.92,11.4)
  belt(s,[[-11056,8770],[-11028,8809],[-10949,8784]],5.37,9.1)
  belt(s,[[-11133,8457],[-11138,8532],[-11141,8610]],10.35,15.7)
  belt(s,[[-11112,8479],[-11079,8483],[-11051,8533]],8.47,14.6)
}

function newHouse(s){
  // NHLE 1368421. The c.1710 double pile, entrance on the east drive.
  // Regency dormers, sashes and fanlight. Omit the modern basement lights.
  const f=run(-11412.1,9463.6,-11419.1,9439.2),d=12.66,h=7.24
  f.box(0,h/2-.65,-d/2,f.w,h+1.3,d,lime)
  f.block(0,-d/2,f.w,d)
  for(const z of [0,-d/2])hip(face(f,0,z),f.w,d/2,h,2.87,pantile)
  for(const front of [f,face(f,0,-d,pi)]){
    for(const y of [.14,.41,.68,.95,1.22,7.02,7.2])front.box(0,y,.047,f.w+.18,.24,.17,buff)
    for(let i=-2;i<=2;i++)for(const y of [2.88,5.67]){
      if(!i&&y<3)continue
      const x=i*4.74
      sash(front,x,y,1.57,2,3)
      arch(front,x,y+1.08,.93,.25,.122,.157,buff)
    }
    for(const k of sides){
      const dormer=face(front,k*5.36,-.73)
      dormer.box(0,8.31,-1.05,2.06,2.19,2.15,lime)
      pitch(face(dormer,0,-1.23,pi/2),0,9.35,0,2.7,2.22,.89,pantile,lime)
      sash(dormer,0,8.42,1.28,1.38)
    }
  }
  for(const k of sides){
    const end=face(f,k*f.w/2,-d/2,k*pi/2)
    for(const x of [-3,0,3])for(const y of [2.87,5.68])sash(end,x,y,1.21,1.77)
    stack(f,k*9.05,9.79,-3.24,4,brick)
    stack(f,k*8.55,9.63,-9.5,3,brick)
    f.cyl(k*1.23,2.78,.45,.193,.236,2.91,buff,14)
    for(const y of [1.42,4.17])f.box(k*1.23,y,.45,.63,.24,.66,trim)
    f.beam(k*1.73,4.56,.49,k*.46,5.15,.49,.217,trim)
    f.box(k*1.23,4.32,.45,1.17,.19,.86,buff)
    f.box(k*.413,2.48,.16,.821,2.5,.19,green)
    for(let i=0;i<3;i++)f.box(k*.413,1.78+.81*i,.269,.61,.66,.09,'#45543c')
  }
  arch(f,0,3.76,.94,.92,.16,.238,trim)
  for(let i=0;i<9;i++){
    f.box(0,3.76+.093*i,.063,1.64*Math.sqrt(1-(i/9)**2),.098,.13,pane)
    f.beam(0,3.76,.147,.83*Math.cos(i*pi/8),3.76+.83*Math.sin(i*pi/8),.147,.045,trim)
  }
  for(let i=0;i<8;i++)f.box(0,1.17-i*.16,.43+i*.31,3.54,.18,.36,buff)
  f.obstacle(0,1.32,3.61,2.58)
  house(-11433.1,9440.5,-11439.4,9442.7,5.77,4.54,2.34,stone)
  outbuilding(-11447,9444,-11437,9441,4.93)
  outbuilding(-11458.2,9470.8,-11433.3,9463.1,4.18,3.11)
  parcel([[-11414,9430],[-11348,9419],[-11351,9474],[-11419,9470]],lawn)
  path([[-11405,9424],[-11412,9441],[-11411,9451],[-11404,9460]],3.8)
  belt(s,[[-11457,9432],[-11418,9410],[-11348,9403],[-11218,9366]],9.17,13.8)
  belt(s,[[-11480,9386],[-11479,9323],[-11481,9235]],9.8,14.2)
}

function westRoad(s){
  // Longworth Lodge and the linear range on the farmyard's north edge.
  house(-12334.2,8340.3,-12328.7,8356.5,12.6,6.37,3.72,buff,1,'villa')
  outbuilding(-12320,8342,-12312.3,8338.5,6.64)
  outbuilding(-12308.7,8339,-12286,8330.5,6.31)
  outbuilding(-12273,8319,-12278.2,8306.8,8.46)
  outbuilding(-12378.7,8339.6,-12348.2,8328.6,6.02)
  outbuilding(-12345.5,8327.3,-12309,8314.4,6.68,4.13)
  outbuilding(-12308,8314.2,-12274.2,8301.3,8.96,3.99)
  house(-12386.1,8291,-12362,8282.7,4.95,4.79,2.39,stone,4)
  parcel([[-12367,8349],[-12344,8334],[-12293,8311],[-12290,8332]],clay)
  belt(s,[[-12423,8060],[-12408,8167],[-12385,8253],[-12380,8284]],11.4,9.9)
  belt(s,[[-12441,8057],[-12422,8181],[-12397,8311],[-12377,8391]],12.3,10.4)
  belt(s,[[-12361,8375],[-12248,8355],[-12254,8434],[-12350,8468]],11.6,10.8)
  belt(s,[[-12356,8401],[-12291,8398],[-12274,8432],[-12341,8447]],13.67,10.1)
  // Springhill Cottages, Little London, Roadside Farm, Middle Barn.
  house(-12032,8697,-12043.5,8701.6,6.3,3.68,2.98,stone,2,'thatch')
  outbuilding(-12020.5,8703,-12027.1,8701.2,13.9)
  house(-11969,8650,-11979,8653.5,8.66,4.73,2.46,brick)
  house(-11766.5,8523.4,-11766.6,8549.1,6.61,3.67,3.16,stone,4,'thatch')
  outbuilding(-11759.7,8530.5,-11751.8,8531,6.97)
  house(-11736.2,8533.4,-11721,8532.9,6.78,4.91,2.38,stone,2)
  outbuilding(-11725.5,8518.2,-11721.5,8518.5,7.83)
  house(-11678.7,8562.7,-11688.4,8566.4,5.75,4.97,2.29,stone)
  outbuilding(-11678.7,8590.3,-11655.1,8580.6,7.38,4.21,3.04,brick)
  outbuilding(-11661.8,8556.9,-11673.7,8560.6,3.77)
  outbuilding(-11656.3,8559.6,-11658.6,8550.4,4.42)
  outbuilding(-11708.9,8603.6,-11698,8599.6,14.45,4.73,4.59)
  outbuilding(-11718.6,8619.1,-11712.8,8617.9,7.62)
  house(-11605.5,8518.3,-11619,8523.2,4.57,3.46,2.84,stone,2,'thatch')
  outbuilding(-11605.3,8631,-11589,8630,5.53)
  outbuilding(-11593.8,8647,-11594.7,8631.1,8.58,4.31)
  path([[-11698,8545],[-11694,8578],[-11675,8572]],2.88)
  path([[-11724,8550],[-11727,8576],[-11720,8615]],2.3)
  hedge([[-11755,8547],[-11743,8545],[-11739,8521]])
  hedge([[-11649,8525],[-11604,8507],[-11605,8465]])
  hedge([[-11652,8547],[-11646,8593],[-11602,8591]])
  belt(s,[[-11718,8623],[-11694,8693],[-11642,8710]],7.6,12)
  belt(s,[[-11743,8589],[-11758,8664],[-11772,8740]],10.2,19.5)
  belt(s,[[-11676,8742],[-11684,8886],[-11681,9029]],10.7,13.2)
  belt(s,[[-11627,8758],[-11648,8838],[-11651,8998]],11.7,11.2)
  // Bullockspits Farm south of the belt.
  house(-11646,9176,-11658,9169,7.22,4.71,2.21,buff)
  outbuilding(-11680.2,9201,-11687.6,9180,11.4,4.91,3.39)
  outbuilding(-11755.3,9207.2,-11740.1,9201.8,5.12)
  outbuilding(-11670.4,9037.5,-11662,9035.1,7)
  house(-11550,9293,-11538.8,9293.3,7.28,4.92,2.48,stone)
  outbuilding(-11538,9358,-11530.5,9353.4,5.55)
}

function draycottMoor(s){
  // OS SU3899, SU3999. The belt of cottages and the Royal Oak beer
  // house belong to the Longworth lane. Sign design conjectural.
  const oakInn=house(-11314,7494,-11300,7492.6,6.78,5.21,2.94,stone)
  sign(oakInn,'ROYAL OAK',3.2,2.97)
  outbuilding(-11304.1,7482.8,-11300.2,7482.8,7.23,2.5)
  parcel([[-11319,7494],[-11297,7492],[-11295,7503],[-11318,7507]],gravel)
  house(-12105,7513,-12117.3,7509.8,6.83,4.8,2.63,stone,2)
  house(-11926,7555,-11938.3,7552,5.67,3.55,2.96,stone,2,'thatch')
  house(-11760,7578,-11775.1,7575.8,4.82,4.62,2.61,stone,2)
  house(-12409.1,7489,-12417.1,7490.3,8.11,4.65,2.87,buff)
  outbuilding(-12404,7515,-12412,7516,5)
  outbuilding(-11767.3,7656,-11755,7654.6,5.54)
  outbuilding(-11753.8,7665.1,-11743.8,7664.2,13.13,4.7,3.89)
  outbuilding(-12216.8,7684,-12199.3,7683.9,3.72)
  outbuilding(-12199.1,7698,-12200.1,7684.9,7.63)
  house(-11474,8049,-11478.5,8041,6.3,4.47,2.44,stone)
  outbuilding(-11513.6,8031,-11505.3,8017.4,4.83)
  house(-11545,8194.1,-11556.7,8189,6.59,4.79,2.67,brick)
  outbuilding(-11551,8209,-11561.3,8205,4.81)
  belt(s,[[-12441,7498],[-12482,7506],[-12545,7522]],9.51,22)
  belt(s,[[-11334,7498],[-11371,7507],[-11475,7532]],8.76,19.7)
  belt(s,[[-11558,8211],[-11583,8270],[-11597,8334]],10.22,14.1)
}

export function southmoor(s){
  westRoad(s)
  draycottMoor(s)
  village(s)
  stonehill(s)
  newHouse(s)
  southmoorKingston(s)
  southmoorPark(s)
}

export const southmoorViews=[
  ['Southmoor',-11370,8441,350,8],
  ['Waggon and Horses, Southmoor',-11351,8437,298,6],
  ['Southmoor chapel',-11108,8419,58,9],
  ['Southmoor Farm',-10739,8629,37,7],
  ['New House, Southmoor',-11389,9447,261,9],
  ['Little London, Southmoor',-11745,8555,316,5],
  ['Kingston Bagpuize',-10296,8192,38,7],
  ['Hind’s Head, Kingston Bagpuize',-10316,8192,70,7],
  ['School, Kingston Bagpuize',-10406,8205,335,7],
  ['Kingston Bagpuize church',-10260,8404,311,11],
  ['Kingston Bagpuize House',-10309,8587,88,10],
  ['Kingston Bagpuize from above',-10400,8680,4,-34,231]
]
