import {run,face,opening,door,arch,pitch,stack,sides,pi,slate,iron,oak,pane,trim,pediment} from '../central/highSouthStone.js'
import {sash,house,sign,shell,outbuilding,belt,boundary,red,brick,stone,buff,lime,green,tile} from '../east/oldHeadingtonFabric.js'
import {parcel,path,lawn,gravel,clay} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'
import {hedge} from '../north/duckWest.js'

// Kingston Bagpuize village, Berkshire, c.1907. OS 25-inch SU4098.
// Open front yards where the boundaries stand back from the turnpike.
// The two roads to Oxford and Faringdon enter at different junctions.
function dormers(f,h,x){
  for(const k of sides){
    const front=face(f,k*x,-.44)
    front.box(0,h+.41,-.69,1.62,1.51,1.43,stone)
    pitch(face(front,0,-.93,pi/2),0,h+1.15,0,2.06,1.75,.83,tile,stone)
    opening(front,0,h+.57,1.02,.86,2)
  }
}

function stoneHouse(){
  // NHLE 1198884, formerly the Old George. Five transomed bays, gable
  // set forward on the east, stair turret behind. The date of closure
  // of the central doorway is uncertain. Rear service rooms approximate.
  const f=run(-10519.8,8289.5,-10536.9,8296.2)
  const back=shell(f,6.08,5.63,3.17,stone,tile)
  for(let i=-2;i<=2;i++){
    const x=3.27*i
    if(i)opening(f,x,1.72,1.47,1.66,2)
    else{
      f.box(0,1,.068,1.38,2.72,.14,buff)
      f.box(0,2.48,.17,1.86,.26,.34,trim)
      f.box(0,3.01,.18,.32,.41,.094,iron)
      f.ball(0,3.05,.238,.116,.17,.046,trim)
    }
    opening(f,x,4.38,1.35,1.47,2)
    if(i!==1)opening(back,-x,4.14,1.29,1.3,2)
  }
  dormers(f,5.63,4.46)
  stack(f,8.62,7.68,-3.03,3,stone)
  stack(f,-2.14,8.53,-3.03,4,brick)
  const wing=run(-10518.9,8286,-10514.2,8298.1)
  shell(wing,6.18,5.83,3.04,buff,tile)
  const end=face(wing,-wing.w/2,-3.09,-pi/2)
  opening(end,0,1.71,2.02,1.76,3)
  opening(end,0,4.37,1.52,1.44,2)
  opening(end,0,6.59,1.02,.87,2,0)
  arch(end,0,7.12,.61,.53,.145,.18,trim)
  for(const k of sides)end.beam(k*.49,7.11,.17,0,7.56,.17,.058,iron)
  for(const x of [-3.28,3.28])for(const y of [1.59,4.26])opening(wing,x,y,1.41,1.36,2)
  door(wing,0,1.08,2.31,green)
  const stair=run(-10528.9,8306.2,-10524.4,8304.3)
  shell(stair,3.93,7.21,1.83,stone,tile)
  for(const y of [2.6,5.92])opening(stair,0,y,1.41,1.24,2)
  outbuilding(-10521.1,8311.6,-10534.1,8315.9,7.33)
  boundary([[-10552,8286],[-10533,8325],[-10500,8307],[-10513,8272]],1.31)
  path([[-10523,8264],[-10516,8281],[-10513,8294],[-10511,8305]],2.98)
  path([[-10504,8252],[-10482,8297],[-10445,8304]],1.57)
  parcel([[-10551,8287],[-10515,8267],[-10501,8306],[-10533,8323]],lawn)
}

function smithy(s){
  // OS Smithy, Saw Pit and the two timber yards. The forge openings
  // and the few implements left on the apron are interpretations.
  const f=run(-10568,8251.5,-10560.4,8265.2)
  shell(f,5.79,3.79,2.62,stone,slate)
  f.box(1.79,1.29,.04,3.94,3.57,.16,oak)
  f.box(1.79,1.42,.134,3.56,2.81,.092,'#231b17')
  f.box(1.79,3.04,.25,4.19,.26,.39,oak)
  for(const x of [-5.84,-3.17])opening(f,x,1.93,1.84,1.44,4,2,iron)
  for(const k of sides){
    const leaf=face(f,1.79+k*1.89,.32,-k*1.77)
    leaf.box(-k*.87,1.45,0,1.78,2.91,.09,'#675038')
    leaf.beam(-k*1.68,.14,.084,-k*.07,2.69,.084,.126,oak)
    leaf.obstacle(-k*.87,0,1.81,.13)
  }
  stack(f,-5,6.48,-3.3,2,red)
  const wheel=face(f,-4.78,.91)
  wheel.cyl(0,.66,0,.12,.12,.43,oak,9,0,pi/2)
  for(let i=0;i<14;i++){
    const a=i*pi/7,b=(i+1)*pi/7
    wheel.beam(0,.66,0,.67*Math.cos(a),.66+.67*Math.sin(a),0,.058,oak)
    wheel.beam(.67*Math.cos(a),.66+.67*Math.sin(a),0,.67*Math.cos(b),.66+.67*Math.sin(b),0,.085,iron)
  }
  wheel.obstacle(0,0,1.4,.24)
  outbuilding(-10546,8252,-10557.4,8258,5.77)
  outbuilding(-10564.3,8243.3,-10570.9,8246.6,4.35)
  house(-10565.2,8268,-10570.2,8260.8,6.06,4.38,2.7,stone)
  outbuilding(-10601.1,8287.2,-10584.1,8281.4,4.44,2.88)
  outbuilding(-10588.1,8234.6,-10574.9,8230.1,3.34,2.49)
  outbuilding(-10640.8,8267.1,-10624.4,8263.4,4.92)
  house(-10648.2,8299.2,-10641.2,8297.5,8.25,4.97,2.84,brick)
  house(-10674.2,8304.3,-10660.5,8300.8,7.32,4.13,3.09,stone,2)
  outbuilding(-10668.2,8240.6,-10677.7,8244.4,5.54)
  outbuilding(-10646.5,8249.4,-10649,8237.9,5.26)
  parcel([[-10594,8279],[-10566,8244],[-10545,8246],[-10527,8262],[-10587,8298]],clay)
  path([[-10550,8280],[-10564,8259]],4.21)
  hedge([[-10646,8309],[-10656,8265],[-10672,8216]])
  hedge([[-10610,8298],[-10621,8250],[-10634,8205]])
  belt(s,[[-10679,8225],[-10637,8202],[-10615,8190]],10.38,13.93)
}

function postOffice(){
  // Plot 66. P.O. lies in the middle of three detached street ranges.
  // Sashes, shop glazing and panelled door are provisional. No proprietor
  // assigned. The post box sits on the frontage inside the open yard.
  const f=run(-10485.1,8218.1,-10469.3,8211.5)
  shell(f,7.73,5.71,2.82,stone,slate)
  for(let j=-2;j<=2;j++)sash(f,j*3.07,4.48,1.13,1.57)
  for(const x of [-6.14,3.07,6.14])sash(f,x,1.72,1.29,1.68)
  door(f,-.1,1.16,2.56,green)
  opening(f,-3.07,1.62,3.39,1.84,5,2,green)
  sign(f,'POST OFFICE',6.05,3.079,-1.79)
  f.box(1.53,1.12,.14,.55,.86,.32,'#9c332b')
  f.box(1.53,1.39,.32,.36,.085,.066,iron)
  f.box(1.53,1,.32,.34,.31,.031,lime)
  for(const k of sides)stack(f,k*6.89,8.14,-3.84,3,brick)
  parcel([[-10489,8219],[-10463,8208],[-10461,8222],[-10482,8236]],gravel)
  house(-10520.1,8222.4,-10507.1,8216.3,6.91,4.49,2.42,stone,2)
  house(-10456.5,8206.1,-10440.7,8199.4,7.83,5.41,2.77,brick,2)
  outbuilding(-10526,8207.5,-10504,8198.5,3.87)
  outbuilding(-10471.8,8183.7,-10456.4,8178,4.36)
  hedge([[-10529,8243],[-10542,8211],[-10491,8190]])
  hedge([[-10524,8255],[-10508,8245],[-10513,8233]])
  boundary([[-10489,8220],[-10486,8235]],1.13)
  boundary([[-10465,8205],[-10460,8215]],1.13)
  path([[-10509,8256],[-10515,8221]],2.51)
  path([[-10449,8221],[-10446,8202]],2.12)
}

// The school marked on Faringdon Road is separate from the older school
// next to the park lodge. EA SU4058 9832, T plan, c.7.6 m to the ridge.
// Details of the schoolroom and of the eastern cottage conjectural.
function school(){
  const f=run(-10417,8189.9,-10406.7,8185.5)
  shell(f,7.37,4.82,2.93,stone,slate)
  for(const x of [-3.39,0,3.39]){
    if(x)opening(f,x,1.43,1.46,1.58,2)
    else door(f,0,1.04,2.28,green)
    opening(f,x,3.69,1.24,1.28,2)
  }
  for(const k of sides)stack(f,4.75*k,7.14,-3.53,2,brick)
  const room=run(-10414,8178.8,-10419.8,8162.2)
  shell(room,5.46,4.31,2.58,stone,slate)
  for(const x of [-6.23,-2.1,2.1,6.23]){
    opening(room,x,2.34,1.89,2.47,3,3)
    arch(room,x,3.68,1.14,.23,.073,.21,brick)
  }
  boundary([[-10448,8175],[-10426,8202],[-10411,8196]],1.16)
  boundary([[-10407,8194],[-10400,8192],[-10411,8152],[-10442,8165]],1.21)
  path([[-10406,8205],[-10409,8195],[-10412,8187]],1.63)
  parcel([[-10442,8165],[-10411,8152],[-10400,8192],[-10425,8202]],gravel)
  house(-10393.1,8183.6,-10384.2,8179.7,6.39,4.65,2.85,stone)
  hedge([[-10382,8189],[-10386,8174],[-10393,8150]])
}

// NHLE 1368534, SU40830 98092. Old school house, dressed rubble and
// re-used mullioned windows, brick bands. The lower school lies to the
// rear. EA DSM places the high east ridge at 8 m and the return at 6 m.
function oldSchool(){
  const f=run(-10161.4,8413.3,-10169.4,8401.8)
  shell(f,5.55,5.42,2.83,buff,tile)
  for(let j=-2;j<=2;j++){
    const x=j*3.03
    if(j)opening(f,x,1.69,1.45,1.51,2)
    else{
      door(f,0,1.17,2.33,oak)
      arch(f,0,2.46,.86,.21,.16,.22,red)
      f.box(0,2.68,.18,.26,.35,.25,trim)
    }
    opening(f,x,4.22,1.35,1.29,2)
    f.box(x,4.99,.076,1.76,.21,.23,brick)
  }
  f.box(0,2.89,.056,f.w,.19,.16,red)
  for(let i=0;i<49;i++)f.box((i-24)*.319,5.29,.081,.16,.21,.19,red)
  for(const k of sides)stack(f,7.21*k,7.94,-2.69,3,brick)
  dormers(f,5.42,4.62)
  const room=run(-10184,8421.3,-10169.2,8414.3)
  shell(room,6.22,3.59,2.41,stone,tile)
  for(let j=-2;j<=2;j++){
    const x=3.21*j
    if(Math.abs(j)===1)door(room,x,1.12,2.38,green)
    else opening(room,x,1.69,1.65,1.64,2)
    arch(room,x,2.67,1.06,.24,.139,.19,red)
  }
  boundary([[-10187,8410],[-10175,8425],[-10153,8414]],1.06)
  boundary([[-10179,8395],[-10180,8401],[-10188,8407]],1.02)
  path([[-10161,8405],[-10163,8405]],1.45)
}

function rimes(){
  // Rime’s Farm, NHLE 1198755. Stone end stacks, three casement bays,
  // pedimented hood and dormers over the outward-facing south elevation.
  const f=run(-10411.1,8361.9,-10395.9,8357.5)
  shell(f,6.12,5.27,2.84,stone,tile)
  for(const x of [-4.84,0,4.84]){
    opening(f,x,4.12,1.16,1.27,2)
    f.box(x,4.97,.105,1.67,.15,.23,oak)
    if(x){
      opening(f,x,1.62,1.86,1.51,3)
      f.box(x,2.54,.106,2.38,.178,.24,oak)
    }
  }
  door(f,0,1.08,2.32,oak)
  pediment(face(f,0,.36),0,2.49,1.86,.63,buff)
  for(const k of sides)stack(f,k*6.98,7.64,-3.02,3,stone)
  dormers(f,5.27,4.8)
  outbuilding(-10398.3,8352.1,-10399.1,8347.8,4.14,3.2)
  outbuilding(-10432.9,8354.6,-10408.5,8349.4,4.3)
  outbuilding(-10429.5,8366.1,-10432.9,8354.2,6.17,4.21)
  outbuilding(-10370.3,8344.5,-10364.5,8358.3,6.07)
  outbuilding(-10371.7,8344.3,-10356.4,8340.1,8.39,4.82,3.17)
  outbuilding(-10356.4,8340.1,-10344.2,8336.6,6.81,4.21,2.89)
  outbuilding(-10337.8,8357.2,-10346,8337,6.15,4.28)
  // The 1 m survey drops about a metre between the two barn floors.
  outbuilding(-10346.5,8327.8,-10349.2,8316.6,7.96)
  outbuilding(-10349.2,8316.6,-10351.7,8306.2,7.96,3.47)
  path([[-10388,8358],[-10375,8363],[-10340,8364],[-10313,8360]],2.17)
  parcel([[-10377,8331],[-10352,8323],[-10333,8362],[-10372,8361]],clay)
}

function hind(){
  // Geograph 3452862, from across Witney Road, with EA SU4071 9831:
  // four lights over four, twin porches, centre and end stacks, ridge
  // c.6.8 m. No modern single-storey extension behind the inn.
  const f=run(-10292.3,8178.8,-10290.1,8193.6)
  shell(f,5.72,4.75,2.02,lime,slate)
  f.box(0,.09,.059,f.w,.48,.15,oak)
  for(const [x,w] of [[-5.79,.91],[-4,.95],[.34,1.23],[5.41,1.23]]){
    sash(f,x,1.46,w,1.44,1)
    arch(f,x,2.34,w*.5+.22,.18,.1,.16,brick)
    for(const k of sides){
      for(let i=0;i<5;i++)f.box(x+k*(w/2+.13),.88+.31*i,.061,.16+.11*(i%2),.29,.146,brick)
    }
    opening(f,x,3.97,w,1.06,2)
  }
  for(const x of [-2.1,2.94]){
    door(f,x,1.09,2.11,oak)
    f.box(x,2.41,.27,1.78,.14,.81,slate)
    for(const k of sides)f.beam(x+k*.66,1.96,.04,x+k*.66,2.38,.61,.083,oak)
  }
  f.sign('HIND’S HEAD',2.92,3.76,.075,2.79,.54,lime,green)
  for(const x of [-7.14,-.38,7.19])stack(f,x,6.29,-2.86,2,red)
  for(const k of sides){
    for(let i=0;i<16;i++)f.box(k*7.32,.19+i*.29,.061,i%2?.36:.24,.276,.154,red)
    const signFace=face(f,7.23,1.03,k*pi/2)
    signFace.box(0,3.44,.015,.78,1.06,.075,green)
    signFace.sign('HIND',0,3.43,.084,.68,.31,green,trim)
  }
  f.box(7.23,4.04,.78,.091,.081,1.68,iron)
  outbuilding(-10284.2,8185,-10275.4,8182,5.76,3.83,2.26,stone)
  outbuilding(-10293.5,8155.7,-10291.5,8175.4,6.77,4.41,2.37)
  outbuilding(-10284.2,8174.9,-10271.2,8170.4,4.57)
  outbuilding(-10282.3,8158,-10281.9,8154.7,4.79)
  outbuilding(-10286.8,8197,-10274.5,8194.4,3.22,2.57)
  parcel([[-10297,8150],[-10277,8148],[-10261,8188],[-10291,8194]],gravel)
  // The pound opposite, and Webb's Barn.
  boundary([[-10309,8144],[-10317,8145],[-10319,8132],[-10308.5,8130]],1.49)
  outbuilding(-10316.4,8152.6,-10309.5,8150.4,4.18)
  outbuilding(-10304.1,8077,-10303.9,8092,4.81,3.89)
  outbuilding(-10299.2,8082,-10287.3,8081.9,4.36)
  outbuilding(-10286,8082.3,-10275.5,8079.6,6.35,4.39)
  house(-10303.2,8099.7,-10301.1,8113.8,4.88,4.45,2.49,stone,2)
  outbuilding(-10297.1,8104.3,-10290.8,8102.8,4.28)
  house(-10289,8021.5,-10274.3,8023.2,5.02,3.76,2.79,stone,2,'thatch')
}

// Outbuildings, the kennels and the south-east corner of the staggered
// junction. OS plots 70, 74 and 82. Well covers and minor sheds uncertain.
function kennels(s){
  house(-10203.2,8189.1,-10175.8,8182.4,8.06,5.25,2.89,stone,3)
  outbuilding(-10206,8165.8,-10188,8161.1,4.19)
  outbuilding(-10206.8,8202.3,-10208.4,8194.9,4.97)
  outbuilding(-10181.2,8161.9,-10177,8160.4,5.86)
  boundary([[-10203,8174],[-10207,8163],[-10173,8154],[-10163,8187],[-10195,8196]],1.62)
  path([[-10218,8180],[-10211,8188],[-10204,8193],[-10193,8187]],2.86)
  parcel([[-10209,8162],[-10175,8153],[-10163,8186],[-10202,8195]],gravel)
  house(-10264.6,8280.1,-10268.1,8268.8,17.52,5.36,3.28,stone)
  outbuilding(-10273.3,8269.6,-10279,8251.6,6.29)
  outbuilding(-10271.1,8253.2,-10277.1,8255.6,4.89)
  outbuilding(-10298.2,8246.6,-10285.2,8242.2,4.27)
  outbuilding(-10295.1,8286.7,-10286.4,8284.5,4.42)
  house(-10248.8,8285.6,-10241.1,8304.1,7.01,5.17,2.72,brick,3)
  house(-10221.5,8276.9,-10239.8,8280.8,4.82,4.56,2.47,stone,3)
  house(-10085.1,8419.4,-10074.4,8419.7,7.42,4.49,2.71,buff)
  outbuilding(-10084.7,8407.9,-10080.1,8407.7,3.11,2.45)
  outbuilding(-10154.4,8275.8,-10158.8,8276.3,4.06)
  path([[-10271,8243],[-10291,8254],[-10285,8278]],2.76)
  path([[-10113,8449],[-10090,8445],[-10079,8420]],2.53)
  hedge([[-10244,8308],[-10215,8339],[-10207,8330]])
  hedge([[-10150,8251],[-10164,8191]])
  // Woodhouse Farm at the lane to Fyfield.
  house(-9207,8483.6,-9185.7,8478.3,7.16,5.64,2.89,buff)
  outbuilding(-9231.5,8502.9,-9234.7,8481.3,6.11,4.14)
  outbuilding(-9234.4,8482.7,-9213.1,8479.8,6.18)
  outbuilding(-9215.5,8489.5,-9210.3,8487.6,7.46)
  outbuilding(-9182.4,8476.9,-9172.7,8474.3,4.77)
  belt(s,[[-9855,8238],[-9854,8352]],8.71,15.62)
  belt(s,[[-10305,7806],[-10275,7860],[-10289,7937]],9.69,24)
  belt(s,[[-10316,8120],[-10322,8160],[-10373,8180]],10.17,17)
  belt(s,[[-10266,8139],[-10245,8156],[-10196,8147]],9.68,14)
  belt(s,[[-10406,8316],[-10432,8328],[-10491,8343]],9.81,16)
  for(const p of [[-10535,8225,9],[-10491,8209,10],[-10324,8180,8.2],[-10311,8211,12],[-10222,8292,9.47],[-10197,8327,9.38]])tree(s,...p)
}

export function southmoorKingston(s){
  stoneHouse()
  smithy(s)
  postOffice()
  school()
  oldSchool()
  rimes()
  hind()
  kennels(s)
}
