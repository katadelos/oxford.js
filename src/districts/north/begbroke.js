import {run,face,pitch,opening,arch,sash,stack,door,oak,trim,pane,iron,slate,pi,sides} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {path,parcel,lawn,pasture,gravel} from '../../landscape/cover.js'
import {broadleaf,tree} from '../../landscape/trees.js'
import {barn,boundary,house,range,stoneSlate,rubble,lime,tile,brick} from './wolvercotHouses.js'
import {hip} from './woodstockCentre.js'
import {stMichael,stPhilip} from './begbrokeChurches.js'
import {hedge} from './summertownGardens.js'

// Begbroke c.1910. NLS OS 25-inch, SP 46 13, checked against Cherwell
// DC, Begbroke Conservation Area Appraisal, June 2008, figs 8–10, 13–14.
// EA DTM / DSM 1 m, E446200–447400 N213300–214300. Earth plans &
// obliques from SE and NW checked for later infill. Bay divisions and
// minor range heights where the Packer photographs do not reach inferred.
export const begbrokeViews=[
  ['Begbroke',-4154,-7371,352,3],
  ['St Michael’s, Begbroke',-4176,-7424,41,14],
  ['St Philip’s Priory, Begbroke',-4110,-7452,49,6],
  ['St Philip’s Chapel, Begbroke',-4114,-7422,48,9],
  ['Royal Sun, Begbroke',-3943,-7310,321,4],
  ['Begbroke Place',-4100,-7350,238,6],
  ['Hall Farm, Begbroke',-4351,-7244,345,8],
  ['Spring Hill Road, Begbroke',-4214,-7321,68,2],
  ['Begbroke Hill Farm',-3074,-6931,20,8],
  ['Burleigh Lodge',-6271,-7179,48,5],
  ['Keeper’s Lodge, Bladon Heath',-5727,-7437,64,9]
]

const dressed='#ceba99',ash='#c0a887',paint='#394840'

function hipRange(a,b,A,B,d,h,r,c=stoneSlate){
  const s=run(a,b,A,B)
  masonry(s,0,h/2-1,-d/2,s.w,h+2,d,rubble)
  s.block(0,-d/2,s.w,d)
  s.box(0,h-.103,-d/2,s.w+.27,.254,d+.27,trim)
  hip(s,s.w,d,h,r,c)
  return s
}
function keyed(f,x,y,w,h){
  sash(f,x,y,w,h,2)
  for(let j=-2;j<=2;j++)f.box(x+j*w*.21,y+h*.5+.12,.114,w*.206,j===0?.324:.228,.191,dressed)
}

// Packer Collection – Simms, Royal Sun Inn looking north on the
// Woodstock road (Cherwell p.8). Low hipped ranges on either side of
// the higher stacks. The OS shortens the name to Sun Inn.
function royalSun(){
  const f=hipRange(-3953.2,-7322.7,-3954.6,-7336.7,8.29,4.97,2.37)
  for(const k of sides){
    opening(f,k*4.46,1.4,1.32,1.51,2,2)
    opening(f,k*4.46,3.96,1.36,1.42,2,2)
    stack(f,k*5.57,6.716,-4.09,3,brick)
    const end=face(f,k*f.w/2,-4.1,k*pi/2)
    if(k<0){
      end.sign('THE ROYAL SUN',0,3.33,.097,5.33,.93,'#642c26','#f3d185')
      end.box(0,3.89,.134,5.41,.19,.302,dressed)
    }else opening(end,-.65,3.55,1.25,1.58,2,1)
  }
  door(f,-.23,1.08,2.19,paint)
  f.sign('ROYAL SUN INN',0,2.96,.127,5.42,.58,'#554133','#ecd497')
  f.box(3.1,4.71,.87,.071,.083,1.87,iron)
  f.beam(3.1,3.97,.041,3.1,4.69,.883,.059,iron)
  f.box(3.1,3.82,1.352,.101,1.28,1.16,'#6b352a')
  for(const k of sides){
    f.cyl(3.16+k*.052,3.97,1.35,.281,.281,.12,'#dfaf53',16,pi/2)
    f.sign('SUN',3.1+k*.088,3.48,1.35,.839,.263,'#6b352a','#f5e5c1',k*pi/2)
  }
  const back=face(f,0,-8.29,pi)
  for(const x of [-4.36,-.628,4.15])for(const y of [1.49,3.79])opening(back,x,y,1.29,1.46,2)
  barn(-3967,-7341.7,-3966.4,-7335.1,3.5,3.34,stoneSlate)
  barn(-3962.2,-7337.4,-3957.4,-7337.9,3.82,3.16,stoneSlate)
  barn(-3957.5,-7304,-3956.4,-7300,3,2.7)
  house(-3951.7,-7270,-3954.2,-7281.5,6.47,2,4.36,lime)
  barn(-3931,-7331,-3927,-7325,2.94,2.62)
  barn(-3936,-7322,-3934,-7317,2.9,2.83)
  parcel([[-3953,-7336],[-3948,-7338],[-3947,-7321],[-3955,-7320]],gravel)
  boundary([[-3953,-7322],[-3950,-7313],[-3949,-7306],[-3953,-7303],[-3972,-7301]],.78)
}

// Old School House and St Michael's Lane, Packer Collection – Simms
// (Cherwell pp.8,13–15). The original house of 1820 stood gable-on
// until 1965. Omit the modern leaded bay. The opposite L-shaped
// lodge appears between the 1875–87 and 1899–1905 sheets.
function lane(){
  const school=range(-4160.42,-7329.56,-4159.19,-7322.66,9.56,3.18,3.09,rubble,stoneSlate)
  const gable=face(school,-3.5,-4.78,-pi/2)
  opening(gable,-2.28,1.46,1.35,1.15,2)
  opening(gable,.85,1.41,1.733,1.22,3)
  opening(gable,.61,3.65,1.13,.951,2)
  gable.box(0,2.68,.102,1.8,.472,.133,trim)
  gable.sign('BEGBROKE SCHOOL HOUSE',0,2.76,.177,1.63,.181,trim,'#695643')
  gable.sign('MDCCCXX',0,2.56,.179,.84,.151,trim,'#695643')
  door(school,.52,1,2.06)
  stack(school,2.19,5.93,-6.67,2)
  const lodge=range(-4117.4,-7358.1,-4122.5,-7354.57,5.78,2.45,2.11,rubble,slate)
  opening(lodge,.04,1.37,2.47,1.14,4)
  const wing=range(-4122.6,-7354.5,-4125.03,-7352.87,3.88,2.49,1.74,rubble,slate)
  door(wing,0,.937,1.978)
  // 1875 additions, two different ridge levels and a hipped link
  // between the old parsonage and the south gable (Cherwell p.12).
  const rec=range(-4153,-7400.2,-4149.82,-7388.84,6.61,5.09,2.81,rubble,stoneSlate)
  for(const x of [-3.55,.16,3.74]){
    sash(rec,x,1.54,1.02,1.48,2)
    sash(rec,x,4.07,1.04,1.29,2)
  }
  stack(rec,-4.76,7.47,-3.32,2)
  const link=hipRange(-4149.8,-7388.82,-4147.4,-7380.17,5.4,5.47,2.04)
  door(link,-.52,1.173,2.47,oak)
  arch(link,-.52,2.42,.679,.437,.192,.139,dressed)
  sash(link,-.52,4.2,1.08,1.937,2)
  const v=range(-4146.4,-7371.6,-4137,-7375,7.84,5.06,2.9,rubble,stoneSlate)
  for(const x of [-2.48,2.02])for(const y of [1.547,3.98])sash(v,x,y,1.1,1.34,2)
  stack(v,-4.14,7.61,-3.86,3,brick)
  // NHLE 1211242, coach house with a lower stone roof along lane.
  const coach=range(-4149.1,-7367.47,-4146.75,-7354.61,5.25,2.92,2.54,rubble,stoneSlate)
  opening(coach,3.5,1.47,1.21,1.09,2)
  door(coach,-.81,1.02,2.17)
  opening(face(coach,6.54,-2.64,pi/2),0,3.47,.781,.76,2)
  const orchard=range(-4198,-7408.1,-4178,-7411.14,8.62,5.23,3.17,rubble,stoneSlate)
  const end=face(orchard,orchard.w/2,-4.29,pi/2)
  door(end,-.22,1.21,2.25,paint)
  pitch(face(end,-.2,.16,pi/2),-.4,2.49,-.02,2.41,2.16,.875,stoneSlate,rubble)
  for(const k of sides){
    opening(end,k*2.42,1.52,1.45,1.31,2,2)
    opening(end,k*2.42,4,1.45,1.3,2,2)
    stack(orchard,k*8.96,8.02,-4.32,3,brick)
  }
  opening(end,0,4,.83,1.16,2)
  for(const x of [-7.23,-2.96,1.09,6.22])for(const y of [1.51,4.08])sash(orchard,x,y,1.11,1.46)
  house(-4224,-7411.3,-4203,-7411.9,5.91,2,4.17)
  barn(-4228,-7400,-4203,-7404,3.67,2.71)
  barn(-4171,-7341,-4166.2,-7342.6,5.3)
}

// The Elms is the map label. Cherwell §6.7 records the 1905 name
// Begbroke Place. Follow the former convent school view for the three
// lights in the main gable, low entrance wing and ball-topped gate.
function place(){
  const f=range(-4140.91,-7307.88,-4105.3,-7317.09,9.49,6.74,4.03,freestone,stoneSlate)
  for(const side of [f,f.back])for(const x of [-15,-11,-7,-3,1,5,9,13,16.5]){
    if(side===f&&x===-3)door(f,x,1.238,2.72,paint)
    else sash(side,x,1.71,1.21,2.07)
    sash(side,x,5,1.196,1.998)
  }
  for(const x of [-15,-6,4,14])stack(f,x,10.23,-4.71,4)
  const hall=range(-4118,-7323.9,-4107.8,-7326.65,14.61,6.68,4.04,freestone,stoneSlate)
  const front=face(hall,hall.w/2,-7.36,pi/2)
  for(const x of [-4.69,4.64])for(const y of [1.68,4.94])sash(front,x,y,1.23,1.92)
  for(let i=-1;i<=1;i++){
    const side=hall.back
    opening(side,i*1.55,5.84,1.26,2.3,2,4)
    arch(side,i*1.55,7.06,.67,.4,.143,.115,trim)
  }
  door(front,0,1.31,2.77,oak)
  arch(front,0,2.81,.76,.56,.167,.175,dressed)
  sash(front,0,4.94,1.13,1.85)
  const end=face(f,-f.w/2,-4.7,-pi/2)
  for(const x of [-2.38,1.79])for(const y of [1.7,4.99])sash(end,x,y,1.12,1.89)
  const kitchen=range(-4144.53,-7318,-4140.97,-7318.88,4.87,4.29,2.56,rubble,slate)
  opening(kitchen.back,0,1.51,1.45,1.24,2)
  stack(kitchen,1,6.21,-3.1,2,brick)
  const gates=run(-4107.5,-7369.6,-4096,-7371.1)
  for(const k of sides){
    masonry(gates,k*3.11,1.02,0,.75,3.16,.75,ash)
    gates.obstacle(k*3.11,0,.75,.75)
    gates.box(k*3.11,2.64,0,.96,.242,.96,dressed)
    gates.ball(k*3.11,3.06,0,.354,.354,.354,dressed)
  }
}

// Hall Farm Paddocks, OX.BEG.01, Appendix I (statutory descriptions).
// Threshing barn with opposite openings, slits and coped gables.
// The hipped cart shed opens north into the yard, four bays on pads.
function hallOutbuildings(){
  const f=barn(-4380.71,-7263.5,-4360.4,-7282.71,6.31,4.47,stoneSlate)
  const rear=face(f,0,-6.31,pi)
  for(const k of sides){
    rear.box(k*.733,1.46,.035,1.436,3.82,.091,oak)
    rear.beam(k*.083,.31,.106,k*1.33,3.14,.106,.1,'#846849')
    for(const side of [rear,f]){
      for(const x of [4.41,11.74])side.box(k*x,2.76,.051,.142,.84,.116,iron)
      side.box(k*1.58,1.52,.083,.212,4.03,.216,dressed)
      side.box(k*f.w/2,4.38,.115,.361,.33,.44,trim)
    }
    const end=face(f,k*f.w/2,-3.155,k*pi/2)
    for(const j of sides){
      end.beam(j*3.32,4.48,0,0,7.22,0,.221,trim)
      end.box(j*1.22,2.51,.063,.147,.94,.146,iron)
    }
  }
  rear.box(0,3.49,.101,3.41,.21,.212,oak)
  const road=run(-4326.8,-7235.7,-4316.1,-7242.22)
  const w=road.w,d=6.57,h=3.08,shed=face(road,0,-d,pi)
  road.footprint(0,-d/2,w,d)
  masonry(road,0,1.04,-.196,w,h+1,.394,rubble)
  road.obstacle(0,-.196,w,.394)
  for(const k of sides){
    masonry(road,k*(w/2-.185),1.04,-d/2-.196,.37,h+1,d-.392,rubble)
    road.obstacle(k*(w/2-.185),-d/2-.196,.37,d-.392)
  }
  shed.box(0,h-.14,-.18,w,.27,.29,oak)
  for(let i=-1;i<=1;i++){
    const x=i*(w-.62)/4
    shed.box(x,-.11,-.18,.387,.96,.387,dressed)
    shed.box(x,1.66,-.18,.232,2.77,.244,oak)
    shed.obstacle(x,-.18,.38,.38)
    for(const k of sides)shed.beam(x,2.29,-.18,x+k*.647,2.87,-.18,.122,oak)
    shed.box(x,h-.153,-d/2,.23,.264,d,oak)
    for(const k of sides)shed.beam(x,h,-d/2+k*d/2,x,h+2.25,-d/2,.167,oak)
  }
  hip(road,w,d,h,2.42,stoneSlate)
}

// NHLE 1291300, Hall Farmhouse, no.50. Three sash bays with a keyed
// central entrance, remodelled c.1820. The farmyard photograph on
// p.10 and EA roof profile give the hip and lower service wing.
function hallFarm(){
  const farm=hipRange(-4361.8,-7253.9,-4348.48,-7261.31,10.17,6.23,3.98)
  door(farm,0,1.13,2.51,oak)
  opening(farm,0,2.887,1.21,.41,3,0)
  keyed(farm,0,4.78,1.21,1.68)
  for(const k of sides){
    for(const y of [1.66,4.78]){
      keyed(farm,k*5.08,y,1.265,1.659)
      keyed(face(farm,k*farm.w/2,-4.96,k*pi/2),0,y,1.29,1.615)
    }
    stack(farm,k*2.88,9.78,-5.073,4,k<0?ash:brick)
  }
  const service=range(-4366.94,-7262.7,-4353.69,-7270.14,4.831,4.75,2.43,rubble,slate)
  for(const k of sides)for(const y of [1.47,3.86])sash(service,k*3.2,y,1.21,1.31,2)
  stack(service,-4.03,6.82,-2.42,2,brick)
  hallOutbuildings()
  for(const row of [[-4342,-7290,-4335,-7272,6.36,3.67,stoneSlate],[-4346.37,-7298.12,-4342.2,-7290.2,5.47],
    [-4357,-7289.8,-4348,-7298,6.57,3.45],[-4382,-7279,-4390,-7287,5.62],
    [-4397,-7282,-4385,-7292,4.83],[-4365.5,-7241.7,-4362,-7244,3.6]])barn(...row)
  // Western crofts and the cot by the footpath, OS plots 19–24.
  house(-4412,-7191,-4428.7,-7174.61,5.12,4,3.71,rubble,stoneSlate)
  house(-4390,-7208,-4397,-7202,5.78,1,3.46,lime,tile)
  barn(-4385.4,-7196,-4381,-7189,3.01)
  barn(-4425,-7170,-4422,-7167,2.9,2.83)
  house(-4521,-7260,-4514,-7267,5.42,1,3.26,rubble,stoneSlate)
  barn(-4479,-7238,-4475,-7243,3.59)
  house(-4256,-7307,-4245,-7311,6.32,2,4.24)
  barn(-4258,-7316,-4251,-7318,3.81)
  barn(-4259,-7328,-4253,-7329,2.56)
  house(-4189,-7302,-4202.3,-7299,6.32,2,4.64,rubble,slate)
  barn(-4162,-7309,-4183,-7304,5.91,3.48)
  barn(-4164,-7294,-4166,-7301,5.07)
}

// Follow the orchard signs on OS plots 11, 14, 17, 19 and 40.
// Interpret the spacing as open, broad-crowned standards. Rows follow
// the enclosures with a little variation in both age and alignment.
function orchard(g,a,b,rows,turn){
  const u=9.2*Math.cos(turn),v=9.2*Math.sin(turn)
  rows.forEach(([start,count],j)=>{
    for(let i=start;i<start+count;i++){
      const seed=i*19+j*37+a
      if(Math.sin(seed*2)>.977)continue
      broadleaf(g,a+u*i-v*j+.85*Math.cos(seed*11),b+v*i+u*j+.77*Math.sin(seed*7),5.64+1.23*Math.sin(seed*2.7),true)
    }
  })
}

// The long limestone enclosures, short lawns and chestnuts are
// particularly apparent looking west (Cherwell §§8.4–8.6). Keep
// entrances set back within the grass verge on both sides of the way.
function grounds(g){
  boundary([[-4083,-7383],[-4055,-7385],[-4027,-7389],[-3996,-7395]],1.58)
  boundary([[-4098.6,-7370.8],[-4089,-7372],[-4078,-7372],[-4061,-7368],[-4049,-7375],[-4010,-7380],[-3987,-7386]],1.23)
  boundary([[-4105,-7369.6],[-4113,-7365],[-4117,-7358]],1.31)
  boundary([[-4109,-7384],[-4117,-7378],[-4138,-7374]],1.07)
  boundary([[-4166,-7344],[-4161,-7352],[-4161,-7373],[-4166,-7400],[-4169,-7408],[-4178,-7411]],1.12)
  // The east hedge of Orchard House frames the tower. The field
  // across the north wall was open (Cherwell pp.16–17). Keep the
  // far belt by the spring and an interrupted line on plot 5.
  for(const line of [[-4163,-7352,-4163,-7372],[-4163,-7372,-4166,-7386],
    [-4166,-7386,-4169,-7401],[-4169,-7401,-4171,-7407],[-4171,-7407,-4178,-7409],
    [-4179,-7418,-4198,-7418.5],[-4198,-7418.5,-4214,-7420],[-4214,-7420,-4228,-7426],
    [-4153.9,-7415,-4153,-7403],[-4146,-7417,-4129,-7418],[-4129,-7418,-4122,-7411]])
    hedge(g,...line,0,1.53)
  for(const [a,b,h] of [[-4167,-7355,6],[-4167,-7376,6],[-4171,-7395,8],[-4168,-7403,13],
    [-4175,-7405,6],[-4189,-7405,5],[-4203,-7426,14],[-4212,-7423,8],[-4224,-7438,10],
    [-4152,-7418,7],[-4144,-7417,14],[-4130,-7404,6],[-4117,-7405,10],[-4130,-7392,5],
    [-4189,-7449,10],[-4227,-7452,14],[-4231,-7448,8],[-4293,-7435,14],[-4342,-7429,14],
    [-4257,-7501,14],[-4248,-7499,9],[-4214,-7501,11],[-4178,-7499,12],
    [-4141,-7496,9],[-4136,-7500,13],[-4104,-7499,12],[-4071,-7502,12],
    [-4280,-7549,15],[-4241,-7561,12],[-4188,-7571,14],[-4144,-7583,15],[-4074,-7607,12]])
    broadleaf(g,a,b,h,true)
  for(let i=0;i<54;i++)broadleaf(g,-4468+i*7.9,-7804+9*Math.sin(i*.84)+4*Math.cos(i*3.7),13+6*Math.sin(i*6.9),true)
  orchard(g,-4094,-7548,[[0,6],[0,6],[0,6],[0,5]],-.17)
  boundary([[-4153,-7400],[-4155,-7412],[-4155,-7423]],.82)
  boundary([[-4146.7,-7354.6],[-4144,-7356],[-4133,-7365]],.9)
  boundary([[-4180,-7340],[-4208,-7329],[-4219,-7325]],.8)
  boundary([[-4173,-7331],[-4204,-7318],[-4201,-7303]],.87)
  boundary([[-4139,-7346],[-4130,-7349],[-4126,-7352]],1.05)
  boundary([[-4138,-7346],[-4134,-7330],[-4123,-7333]],.83)
  boundary([[-4370,-7244],[-4350,-7224],[-4343,-7228]],.84)
  boundary([[-4337,-7231],[-4326.8,-7235.7]],.84)
  boundary([[-4358,-7256],[-4350,-7241]],.71)
  boundary([[-4426,-7172],[-4418,-7161],[-4411,-7167]],.85)
  parcel([[-4141,-7308],[-4095,-7321],[-4058,-7330],[-4024,-7330],[-4022,-7274],
    [-4082,-7254],[-4123,-7262],[-4135,-7271]],lawn)
  parcel([[-4117,-7423],[-4114,-7390],[-4135,-7379],[-4143,-7393],[-4147,-7419]],lawn)
  parcel([[-4390,-7274],[-4350,-7291],[-4327,-7258],[-4340,-7253],[-4366,-7260]],gravel)
  parcel([[-4370,-7255],[-4348,-7259],[-4332,-7231],[-4351,-7224]],pasture)
  path([[-4150,-7347],[-4152,-7333],[-4155,-7331]],1.18)
  path([[-4156,-7385],[-4149,-7385]],1.14)
  path([[-4151,-7358],[-4148,-7362]],1.25)
  path([[-4100,-7334],[-4104,-7326],[-4100,-7312],[-4127,-7303],[-4128,-7311]],1.9)
  path([[-4354,-7258],[-4345,-7241],[-4334,-7235],[-4324,-7230]],1.7)
  for(const [a,b,h] of [[-4081,-7368,13],[-4064,-7370,11],[-4048,-7373,14],[-4032,-7374,12],
    [-4012,-7377,13],[-3990,-7383,10],[-4051,-7389,13],[-4028,-7392,11],[-4005,-7399,13],
    [-3968,-7330,11],[-3965,-7351,8],[-4170,-7366,11],[-4168,-7387,8],[-4130,-7399,12],
    [-4135,-7341,7.2],[-4122,-7348,5.6],[-4130,-7337,6.4],[-4153,-7306,8],[-4154,-7296,7],
    [-4138,-7284,12],[-4128,-7274,11],[-4096,-7295,13],[-4089,-7284,15],[-4074,-7292,11],
    [-4069,-7280,13],[-4063,-7326,16],[-4028,-7312,11],[-4193,-7317,6.5],[-4180,-7319,6],
    [-4362,-7249,7],[-4346,-7233,7],[-4412,-7173,7],[-4430,-7154,12]])broadleaf(g,a,b,h,true)
  for(const [a,b,h] of [[-4134,-7297,12],[-4127,-7299,10],[-4118,-7303,14]])tree(g,a,b,h,0,true)
  orchard(g,-4305,-7384,[[0,14],[1,14],[2,13],[3,12],[3,12],[5,7],[8,4]],-.045)
  orchard(g,-4340,-7391,[[0,4],[0,6],[0,8],[0,8],[0,8],[0,8],[0,8],[0,7],[0,6],[0,4]],.716)
  orchard(g,-4422,-7298,[[0,5],[0,6],[0,8],[0,8],[0,8],[0,8],[1,6],[2,4]],.731)
}

// NHLE 1291316 and Heritage Collective, Begbroke Science Park (2018),
// §§3.3–3.6. The 1604 house has two parallel ridges, the porch standing
// well out from its two flanking gables. Earth 0:90, 340:24 and 145:24,
// and EA composite at SP 47933 13466 (ridges 10.1 m). Keep the farm court
// of OS 25-inch SP 47 13, omitting the later laboratories. The lost
// cartsheds and lower stable openings are interpretations.
function hillFarm(g){
  const f=range(-3074,-6951.55,-3056,-6954.13,7.22,6.47,3.55,rubble,stoneSlate)
  const rear=range(...f.point(-9,-7.22),...f.point(1.15,-7.22),7.13,6.32,3.67,rubble,stoneSlate)
  const wing=range(...f.point(-8.36,-14.35),...f.point(-1.16,-14.35),6.06,4.21,2.67,rubble,stoneSlate)
  for(const k of sides){
    opening(wing.back,k*1.82,1.32,1.25,1.34,2,2)
    stack(f,k*8.37,9.72,-3.62,3,ash)
    const end=face(f,k*9,-3.6,k*pi/2)
    for(const y of [1.66,4.61,7.59])opening(end,0,y,y>7?1.29:1.88,1.37,y>7?2:3,2)
    for(const x of [3.69,6.89])for(const y of [1.66,4.61]){
      opening(f,k*x,y,x<4?1.84:2.51,1.52,x<4?3:4,2)
      f.box(k*x,y+.98,.133,x<4?2.33:2.94,.118,.286,dressed)
    }
    for(const y of [1.63,4.58])opening(f.back,-k*3.76,y,1.93,1.47,3,2)
    for(const y of [1.63,4.58])opening(face(rear,k*rear.w/2,-3.46,k*pi/2),.52,y,1.83,1.52,3,2)
  }
  for(const x of [-6.82,0,6.82]){
    const central=x===0,w=central?4.14:3.73,h=central?8.26:7.24,r=central?2.61:2.16,d=central?3.54:.26
    const p=face(f,x,d)
    if(central){
      masonry(p,0,h/2-.84,-d/2,w,h+1.68,d,rubble)
      p.block(0,-d/2,w,d)
      door(p,0,1.41,2.26,oak)
      arch(p,0,2.22,.78,.41,.218,.174,trim)
      for(const k of sides){
        p.box(k*.93,1.06,.144,.238,2.72,.28,dressed)
        p.cyl(k*.841,2.571,.124,.12,.12,.23,trim,12,0,pi/2)
      }
      p.box(0,2.89,.176,2.42,.166,.39,trim)
      opening(p,0,4.73,1.96,1.65,3,2)
    }else masonry(p,0,6.64,-1.08,w,1.21,2.16,rubble)
    pitch(face(p,0,-(d+3.1)/2,pi/2),0,h,0,d+3.1,w,r,stoneSlate,rubble)
    opening(p,0,central?7.32:7.17,1.24,1.29,2,2)
    for(const k of sides){
      p.beam(k*(w/2+.12),h,.058,0,h+r+.12,.058,.218,trim)
      p.box(k*w/2,h-.043,.087,.368,.318,.4,dressed)
      p.cyl(k*w/2,h+.44,.071,.016,.238,.695,trim,4)
    }
    p.cyl(0,h+r+.32,.046,.01,.238,.72,trim,4)
  }
  const store=range(-3093,-6963.23,-3076,-6965.51,5.27,3.52,2.27,rubble,stoneSlate)
  door(store,-1.15,1.19,2.34,paint)
  for(const x of [-6.23,3.34,6.54])opening(store,x,1.71,1.36,1.11,2)
  const stable=barn(-3137,-6955.4,-3092.55,-6961.6,8.29,4.22,stoneSlate)
  for(const x of [-18,-12,-6,6,12,18]){
    door(stable,x,1.27,2.11,oak)
    opening(stable,x+1.94,1.63,.92,.91,2)
    opening(stable,x,3.43,.71,.64,1)
  }
  for(const row of [[-3137,-6963,-3139,-6976,7.17,3.3],[-3115.7,-6966.91,-3119,-6991.16,5.62,3.57,stoneSlate],
    [-3147,-6981.6,-3124.6,-6984.73,5.4,3.46],[-3129,-6931,-3132,-6955.9,6,3.46],
    [-3106,-6932,-3108,-6947.2,6.82,3.21],[-3093.4,-6952,-3090.4,-6935,6.33,3.64,stoneSlate],
    [-3000,-6962,-2987,-6963,6.41,2.84]])barn(...row)
  parcel([[-3140,-6957],[-3076,-6966],[-3072,-6938],[-3137,-6931]],gravel)
  parcel([[-3075,-6952],[-3046,-6957],[-3049,-6938],[-3070,-6934]],lawn)
  boundary([[-3056,-6954],[-3049,-6955],[-3047,-6940],[-3058,-6937]],.99)
  boundary([[-3067,-6935],[-3075,-6936],[-3080,-6959]],.87)
  path([[-3060,-6935],[-3062,-6942],f.point(0,3.71)],1.64)
  path([[-3090,-6958],[-3086,-6946],[-3089,-6931]],2.28)
  for(const [a,b,h] of [[-3152,-6942,15],[-3145,-6936,12],[-3129,-6925,14],
    [-3113,-6928,12],[-3095,-6931,13],[-3044,-6696,13],[-3029,-6698,11]])tree(g,a,b,h,0,true)
  orchard(g,-3142,-7063,[[0,10],[0,10],[0,10],[4,7],[4,7],[4,7],[4,7],[4,7],[4,7],[4,7]],-.17)
}

const freestone='#c9b797'
export function begbroke(g){
  stMichael(g)
  stPhilip(g)
  royalSun()
  lane()
  place()
  hallFarm()
  grounds(g)
  hillFarm(g)
}
