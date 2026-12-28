import {manor,oldSchool,behindCross} from './garsingtonBuildings.js'
import {site} from '../../core/site.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {tree,standard} from '../../landscape/trees.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {parcel,path,lawn,pasture,gravel} from '../../landscape/cover.js'
import {run,face,door,stack,pitch,pi,sides,slate,trim,oak,pane} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {hedge} from '../north/duckWest.js'
import {sash,house,outbuilding,belt,boundary,shell,stone,buff,brick,lime,hip} from './oldHeadingtonFabric.js'

// NHLE 1284943, St Mary after Clarke's 1849 restoration. Heights,
// sexfoils and porch carpentry estimated. Origin at west tower.
function church(f){
  function body(x,z,w,d,h,r){
    masonry(f,x,h/2-1,z,w,h+2,d,stone,0,'rubble')
    f.block(x,z,w,d)
    if(r)pitch(f,x,h,z,w,d,r,slate,stone)
  }
  body(0,0,5.8,5.8,14.2)
  for(const y of [5.8,9.44,13.8,14.21])f.box(0,y,0,6.1,.18,6.1,buff)
  hip(face(f,0,2.87),5.74,5.74,14.24,1.13,slate)
  for(let i=0;i<4;i++){
    const side=face(face(f,0,0,i*pi/2),0,2.9)
    for(const k of sides){
      lancet(side,k*.97,10.12,1.29,2.75,1,.82,true)
      side.box(k*2.57,2.51,.21,.67,6.48,.61,buff)
    }
    for(let j=-4;j<=4;j++)side.box(.62*j,13.58,.11,.23,.37,.33,buff)
    if(i!==1)lancet(side,0,6.52,.57,1.93,1,.46)
    if(i===3)lancet(side,0,1.85,1.46,3.07,1,.87)
  }
  body(10.9,0,16,6,7.15,2.1)
  body(24.4,0,11,5.8,5.46,2.45)
  lancet(face(f,29.9,0,pi/2),0,1.55,3.19,4.53,3,1.6)
  for(const k of sides){
    body(10.9,k*4.5,16,3,4.23,1.08)
    const side=face(f,10.9,k*6,k===1?0:pi)
    const upper=face(f,10.9,k*3,k===1?0:pi)
    for(const x of [-6,-2,2,6]){
      upper.cyl(x,6.13,.04,.52,.52,.12,trim,16,0,pi/2)
      upper.cyl(x,6.13,.12,.42,.42,.09,pane,6,0,pi/2)
      if(k<0||x!==-2)lancet(side,x,1.28,1.66,2.14,2,.45)
      side.box(x+1.83,1.54,.21,.54,4.03,.53,buff)
    }
    const choir=face(f,24.4,k*2.9,k===1?0:pi)
    for(const x of [-3.6,0,3.6])lancet(choir,x,1.25,1.54,3.44,2,1.05)
    if(k>0)door(choir,-1.8,1.03,2.18)
  }
  door(face(f,8.9,6),0,1.67,2.84)
  pitch(face(f,8.9,7.54,pi/2),0,2.59,0,3.15,3.22,1.37,slate,oak)
  for(const k of sides){
    f.box(8.9+k*1.49,1.19,9,.21,2.89,.21,oak)
    f.box(8.9+k*1.49,.25,7.54,.35,1.14,3.08,stone)
  }
}

// OS 25-inch SP 5801/5802, before the Morrells. Orchard rows
// represent the mapped planting symbols, not individual trees.
function southend(s){
  church(site(0,0,7049,4492,-.474))
  parcel([[7027,4494],[7057,4466],[7088,4457],[7096,4478],[7054,4518]],lawn)
  // The footpath forks outside the south wall. Allow for the gateway
  // on its short return from the porch rather than paving over the wall.
  boundary([[7089,4482],[7066.4,4505.25],[7066.1,4509.8]],1.17)
  boundary([[7063.95,4511.39],[7054,4518],[7027,4494],[7057,4466],[7088,4457]],1.17)
  path([[7066,4524.2],[7065.1,4510.6],[7060.14,4497.01]],1.7)
  for(let i=0;i<11;i++){
    const a=7058+2.25*i,b=4507-1.69*i
    if(i===2)continue
    const grave=site(0,0,a,b,-.47)
    grave.box(0,.36,0,.15,.91+.17*Math.cos(i),.58,buff)
    grave.box(.53,.07,0,1.59,.15,.69,stone)
  }
  belt(s,[[7031,4492],[7059,4464],[7085,4456]],9,16)
  manor()
  outbuilding(7199,4536,7186,4536,4.6)
  outbuilding(7195,4531,7195,4516,5.6)
  outbuilding(7229,4520,7248,4519,5.1)
  outbuilding(7234,4537,7234,4521,5.4)
  outbuilding(7259,4523,7283,4523,9,4.11,3.47)
  outbuilding(7293,4526,7284,4570,5.4)
  house(7318,4541,7301,4532,7,5,2.8)
  outbuilding(7331,4557,7316,4549,6)
  outbuilding(7373,4523,7386,4530,5)
  boundary([[7194,4516],[7214,4516],[7214,4536]],1.68)
  boundary([[7228,4515],[7259,4514],[7259,4534]],1.71)
  path([[7220,4509],[7220,4516]],3.2)
  parcel([[7214,4516],[7228,4515],[7228,4538],[7214,4538.6]],gravel)
  // Fish ponds and boat house south of the forecourt. Water colour
  // follows the terrain as there is no surveyed water level here.
  const water={colour:'#677754',height:0,priority:22}
  parcel([[7135,4563],[7142,4553],[7162,4560],[7186,4565],[7189,4570],[7187,4579],[7160,4569]],water)
  parcel([[7199,4593],[7238,4594],[7238,4611],[7199,4611]],water)
  outbuilding(7193,4591,7203,4591,5,2.54,1.94)
  for(const [a,b,n,m] of [[7117,4587,6,3],[7166,4630,6,4],[7254,4582,3,6],[7100,4636,5,3],[7253,4456,4,3]]){
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      standard(s,a+i*12+Math.cos(j*7+i),b+j*12+Math.sin(i*9+j),4.1+Math.sin(i*34+j*12),'orchard',{spread:.75})
    }
  }
  hedge([[7109,4579],[7110,4619],[7275,4686]])
  hedge([[7190,4555],[7190,4620],[7246,4622],[7246,4554]])
  belt(s,[[7111,4567],[7128,4540],[7154,4524]],11,14)
  // NHLE 1001095 places clipped yews on both sides of the forecourt,
  // enveloping the inner face of the west wall. Their height in 1907
  // is estimated below the recorded modern height of over six metres.
  const yew={management:'formal',species:'yew',width:1.16}
  laidHedge(s,[[7214.8,4516.5],[7214.8,4535.5]],4.5,yew)
  laidHedge(s,[[7227.25,4515.67],[7227.25,4535.08]],4.5,yew)
}

export function garsington(s){
  southend(s)
  green(s)
  oxfordRoad(s)
  blenheim(s)
  denton(s)
}

// OS 25-inch SP5802, cross, school, Three Horseshoes, Methodist
// chapel and Library Farm. Other roofs and divisions provisional.
// The lane west of the school serves the village hall and second inn.
function green(s){
  parcel([[7065,4214],[7079,4182],[7090,4181],[7100,4272],[7077,4265],[7064,4254]],lawn)
  parcel([[7059,4307],[7066,4281],[7098,4290],[7087,4322]],pasture)
  for(const [a,b,h] of [[7071,4288,12],[7082,4291,10],[7092,4296,11],[7079,4304,9],[7084,4315,7]])tree(s,a,b,h)
  const cross=site(0,0,7086,4182)
  for(let i=0;i<3;i++)cross.box(0,.14+.27*i,0,2.18-.49*i,.27,2.18-.49*i,buff)
  cross.box(0,1.46,0,.47,1.4,.47,stone)
  cross.obstacle(0,0,2.18,2.18)
  oldSchool()
  const chapel=run(7024,4136,7025,4147)
  shell(chapel,7.9,4.72,2.85,brick,slate)
  const front=face(chapel,-5.52,-3.95,-pi/2)
  door(front,0,1.36,2.4)
  for(const k of sides)lancet(front,k*2.2,1.13,1.11,2.84,1,.88)
  lancet(front,0,3.26,1.46,2.07,2,.81)
  for(const x of [-3,0,3])lancet(chapel,x,1.34,1.23,2.48,1,.8)
  behindCross()
  // Keep the way in along the cottage gable. The plan shows the
  // widening into the inn court. Gravel and the worn track inferred.
  path([[7102.34,4196.12],[7112,4196.44],[7126,4194.68],[7137.59,4194.71]],3.194)
  parcel([[7126,4189.94],[7136.54,4186.99],[7138.77,4200.21],
    [7126.84,4200.82],[7123.96,4197.51]],gravel)
  boundary([[7105.79,4179.87],[7106.25,4186.65]],.73,true)
  boundary([[7106.39,4188.13],[7106.94,4192.98],[7112.94,4192.4]],.73,true)
  path([[7102.03,4187.48],[7106.31,4187.39],[7112.42,4186.81]],.944)
  // SP5802. The P.H. has its yard to the west. Keep the swept fork
  // between its east front and the school clear of the return.
  house(7048.85,4284.5,7045.78,4271.1,13,4.65,3.46,stone)
  house(7045,4208,7049,4220,5,3.55,2.6,brick)
  house(7040,4234,7044,4253,8.3,4.88,3.26,stone,2)
  // The upright inside this pen is its boundary. Only the south-east
  // cell is stippled. Keep the north wall off the stepped sheds.
  outbuilding(7054.51,4184.78,7059.01,4184.45,4.1,2.619,1.45)
  boundary([[7055.26,4169.35],[7057.08,4184.46]],1.451)
  house(7061,4119,7072,4119,8.7,5.1,2.92,stone)
  // The two ranges above the cross face west. The shorter one returns
  // behind the front of the first. The party line is inferred.
  house(7100.1,4142.8,7098.8,4151.2,7.9,4.7,3,stone)
  house(7102.1,4151.72,7101.49,4155.7,7.6,4.8,3.17)
  house(7113.3,4114.1,7106.16,4127.85,5.7,3.87,2.64,stone,2,'thatch')
  house(7126,4112,7127,4104,8.6,4.92,3.06)
  house(7094,4109,7101,4101,6,4.66,3)
  house(7075,4112,7087,4108,4.9,4.7,2.45,brick)
  house(7061,4073,7079,4067,5.1,3.68,2.72,stone,2,'thatch')
  house(7144,4092,7140,4077,4.6,4.61,2.42,brick,2)
  house(7116,4231,7114,4216,6.2,4.73,2.9,stone,2)
  house(7119,4278,7117,4261,7.8,4.72,2.91,brick,2)
  house(7117.02,4312.5,7114.06,4301.42,4.58,4.83,2.9)
  // SP5802 plot 109. The cottages back onto the fold and follow the
  // west ditch. The opposing short row starts just beyond their gable.
  house(7127.53,4349.76,7124.04,4331.08,6.3,4.9,3.18,stone,2)
  house(7139.42,4353.24,7145.92,4376.74,5,4.87,2.47,brick,3)
  house(7181,4391,7191,4377,10.6,6.21,3.32,stone,1,'villa')
  house(7086,4326,7090,4336,7.5,4.3,3.4)
  house(7026.1,4314.68,7037.32,4309.6,5,3.6,2.62,stone,1,'thatch')
  for(const row of [
    [6987,4165,7011,4142,6.7],[6971,4109,6981,4125,5.2],
    [7034,4129,7048,4131,5.9],[7119,4159,7119,4149,4.8],
    [7126,4146,7127,4136,4.6],[7129,4146,7156,4142,6],[7162,4145,7162,4159,6.2],
    [7125.7,4179.63,7135.71,4178.06,4.2],[7127,4215,7137,4216,4.7],
    [7116,4235,7128,4235,4.8],[7118,4251,7138,4250,4.2],[7118,4290,7135,4286,4.4],
    [7036,4226,7020,4230,4.9],[7035,4260,7044,4257,3.5],[7090,4358,7085,4338,4.8],
    [7104,4357,7125,4351,5.4],[7123.48,4100.44,7135.26,4098.96,4.32]
  ])outbuilding(...row)
  boundary([[7109,4198],[7116,4257]],1.04)
  boundary([[7115,4291],[7155,4280],[7153,4268]],1.13)
  boundary([[7148,4379],[7157,4415],[7157,4431]],1.55)
  hedge([[7160,4440],[7189,4419],[7190,4380],[7208,4373],[7197,4349]])
  hedge([[6983,4210],[7005,4278],[7040,4268]])
  belt(s,[[7166,4421],[7189,4412],[7199,4387]],10,10)
}

// OS SP5702, Red Lion and smithy below the Kennels lane.
// No occupiers inferred. Thatch distribution is approximate.
function oxfordRoad(s){
  house(6549,3814,6551,3804,7.1,4.41,2.74)
  house(6614,3816,6627,3817,4.1,3.38,2.63,stone,2,'thatch')
  house(6631,3818,6642,3819,4.3,4.63,2.36,brick,2)
  house(6741,3855,6737,3870,5.2,3.67,2.96,stone,2,'thatch')
  house(6774,3907,6787,3909,5.2,4.6,2.74)
  house(6860,3894,6879,3911,8,4.89,3.56,stone,3)
  house(6877,3884,6889,3897,4.2,3.32,2.57,stone,2,'thatch')
  house(6893,3923,6902,3933,7.6,4.81,3.5)
  house(6888,3957,6868,3969,4.7,4.61,2.25,brick,3)
  const lion=house(6912,3979,6919,3991,6.2,4.76,3.04,lime)
  lion.sign('RED LION',0,2.79,.14,3.32,.56,'#782e22',trim)
  house(6914,3998,6900,4006,6.2,4.61,3.1,stone,2)
  house(6974,3979,6953,3987,4.8,4.33,2.19,brick,3)
  house(6954,3988,6964,4008,5.9,4.76,3.03,stone,2)
  house(6957,4074,6969,4081,6.4,4.73,2.92,lime)
  house(7012,4070,7001,4077,6.3,4.5,2.97)
  for(const row of [
    [6554,3796,6574,3799,4.2],[6613,3768,6614,3780,4.2],[6706,3823,6707,3815,4.6],
    [6716,3868,6731,3871,5],[6791,3893,6795,3879,5.3],[6896,3895,6901,3901,5.3],
    [6866,3971,6871,3976,5.4],[6904,4019,6912,4014,4],[6919,4009,6926,4005,5.7],
    [6920,4036,6914,4026,6],[6963,4011,6968,4020,7],[6963,4092,6971,4092,6]
  ])outbuilding(...row)
  for(const [a,b,n,m] of [[6568,3761,3,3],[6620,3884,2,5],[6635,3768,5,3],[6669,3775,7,3],[6677,3841,2,2],[6877,4209,6,5],[6889,4274,4,3],[6946,4202,3,3],[7012,4389,6,4]]){
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)
      standard(s,a+13*i-j,b+12*j+i*1.7,4.97+Math.cos(i*23+j*7),'orchard',{spread:.75})
  }
  for(const points of [
    [[6560,3761],[6666,3769],[6759,3778],[6746,3842]],
    [[6595,3828],[6616,3914],[6623,3970],[6649,3971],[6644,3860]],
    [[6651,3835],[6669,3894],[6670,3937],[6759,3926]],
    [[6758,3859],[6799,3875],[6834,3890],[6850,3900]],
    [[6863,3935],[6833,3954],[6804,3982],[6833,4053],[6946,4040]],
    [[6930,3990],[6947,3982],[6957,3977],[7007,3959]],
    // Leave the west verge of the three-metre farm track at the turn.
    [[7009,3967],[7027,4058],[7050.9,4083]],
    [[6858,4214],[6880,4318],[6993,4263],[6976,4185],[6858,4214]]
  ])hedge(points)
  belt(s,[[6762,3864],[6813,3885],[6843,3901]],8,16)
  belt(s,[[6874,3916],[6909,3961]],7,14)
  belt(s,[[6926,3968],[6961,3951]],9,16)
}

// OS SP5803, Blenheim, and the outlying farm west of the lane.
function blenheim(s){
  house(7198,3629,7200,3642,6,4.74,2.67,brick,2)
  house(7208,3667,7210,3689,8,4.89,3.12,brick,3)
  house(7234,3698,7233,3685,8,5.14,3.24,brick,2)
  house(7238,3721,7236,3709,8,5.2,3.14,brick,2)
  house(7022,3530,7040,3526,5.9,5.16,3.01)
  outbuilding(7027,3497,7031,3517,5.2)
  outbuilding(7029,3498,7054,3491,4.7)
  outbuilding(7047,3495,7052,3510,5.8)
  outbuilding(7348,3565,7348,3583,5.1)
  outbuilding(7153,3936,7168,3943,5.2)
  outbuilding(7175,3911,7191,3909,4.5)
  house(6963,4353,6976,4344,7,4.71,3.12)
  house(6978,4365,6989,4383,5.6,3.7,2.83,stone,2,'thatch')
  house(7008,4371,7018,4387,5.3,4.46,2.76,stone,2)
  outbuilding(6952,4389,6965,4403,6.6)
  outbuilding(6939,4394,6927,4408,6)
  for(const row of [
    [[6510,3474],[6595,3439],[6634,3430],[6649,3435]],
    [[6508,3653],[6577,3628],[6682,3607],[6716,3595]],
    [[6732,3576],[6846,3520],[6910,3495],[6990,3481]],
    [[6748,3594],[6810,3671],[6847,3729],[6965,3724]],
    [[6996,3479],[7067,3467],[7180,3447]],
    [[7189,3505],[7109,3525],[7002,3541],[6975,3488]],
    [[7191,3621],[7202,3699],[7214,3800],[7216,3833]],
    [[7223,3679],[7268,3672],[7280,3793],[7234,3798]],
    [[7151,3996],[7189,3929],[7208,3886],[7218,3839]],
    [[7010,3923],[7100,3910],[7189,3902]],
    [[6850,4523],[6870,4478],[6894,4448],[6934,4408]],
    [[6695,4728],[6736,4680],[6801,4623],[6835,4586],[6846,4556]],
    [[6510,4870],[6557,4813],[6618,4746],[6695,4653]],
    [[6530,4908],[6619,4810],[6693,4729]]
  ])hedge(row)
  belt(s,[[7204,3570],[7194,3506]],7,20)
  belt(s,[[6865,4469],[6841,4525],[6825,4580]],9,29)
}

// OS SP5902, Manor Farm and Denton House. NHLE 1369197,
// five sash bays facing south before additional C20 openings.
function denton(s){
  house(7970,4048,7991,4042,8.4,5.21,3.54)
  outbuilding(8009,4016,8014,4034,6.1)
  outbuilding(8010,4018,8026,4014,5.1)
  outbuilding(8028,4014,8035,4039,7.1)
  house(8211,4058,8205,4060,7.7,4.6,2.84)
  const hall=run(8336,3956,8350,3953)
  const back=shell(hall,10.4,8.84,3.5,stone,'#8e5847')
  for(const side of [hall,back]){
    for(let i=-2;i<=2;i++){
      const x=i*2.72
      if(i)sash(side,x,1.71,1.31,1.87)
      else door(side,x,1.24,2.76)
      sash(side,x,4.95,1.31,1.91)
      sash(side,x,7.66,1.16,1.31)
    }
  }
  for(const k of sides)stack(hall,k*6.35,11.83,-5.2,4,brick)
  house(8336,3942,8329,3944,6.5,3.5,2.08)
  outbuilding(8368,3943,8366,3921,6.4)
  outbuilding(8378,3944,8394,3941,6.7)
  outbuilding(8355,3783,8356,3797,5)
  house(8463,3953,8458,3943,9,5.1,3.2)
  house(8439,4144,8446,4157,6.8,5,3.12)
  outbuilding(8427,4150,8410,4160,8.3)
  outbuilding(8438,4188,8460,4176,6.5)
  parcel([[8255,3916],[8340,3898],[8359,4010],[8273,4024]],lawn)
  for(const row of [
    [[7385,4043],[7481,4049],[7559,4044],[7637,4038],[7700,4042]],
    [[7450,4063],[7557,4059],[7640,4052],[7731,4055],[7851,4045]],
    [[7710,4043],[7823,4035],[7903,4021],[8025,3992]],
    [[7908,4034],[7912,4067],[8002,4053],[7996,4015]],
    [[8044,3989],[8118,3988],[8178,3980],[8207,3974]],
    [[8208,3984],[8196,3990],[8206,4040],[8262,4028]],
    [[8205,4055],[8268,4043],[8365,4026]],
    [[8352,3895],[8248,3917],[8265,4027]],
    [[8371,3945],[8378,3994],[8463,3969]],
    [[8404,4088],[8441,4134],[8481,4200],[8456,4217]]
  ])hedge(row)
  belt(s,[[7957,4030],[7967,4066]],8,9)
  belt(s,[[8193,3890],[8278,3863],[8350,3851]],11,12)
  belt(s,[[8191,3896],[8209,3980]],9,11)
  belt(s,[[8257,3926],[8268,4024],[8209,4039]],12,10)
  belt(s,[[8295,3915],[8345,3902],[8350,3930]],13,11)
  belt(s,[[8356,3962],[8364,4003],[8307,4016]],11,12)
  for(let i=0;i<6;i++)for(let j=0;j<4;j++)
    standard(s,8444+15*i+6*j,3910-8*i+14*j,5+Math.sin(i+4*j),'orchard',{spread:.75})
}
