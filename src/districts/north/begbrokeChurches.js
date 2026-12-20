import {run,face,pitch,pediment,opening,door,sash,stack,arch,iron,oak,trim,pane,sides,pi,slate} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {range,stoneSlate,boundary,rubble,dormer} from './wolvercotHouses.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {broadleaf,tree} from '../../landscape/trees.js'

const dress='#d9c8a7',gold='#b49362',freestone='#c9b598'

function circle(f,x,y,r){
  f.cyl(x,y,.077,r+.095,r+.095,.17,dress,20,0,pi/2)
  f.cyl(x,y,.174,r,r,.047,pane,20,0,pi/2)
  for(const k of sides)f.beam(x-r*.69,y+r*k*.69,.209,x+r*.69,y-r*k*.69,.209,.04,dress)
}

// Two orders with an outer chevron, decorated shafts and cushion
// capitals. Packer Collection (Simms), doorway, and Taunt 1907 in
// Cherwell DC, Begbroke Conservation Area Appraisal (2008), pp.8,11.
// Use the exposed doorway of the Taunt plate, before the timber porch.
function normanDoor(f){
  f.box(0,.81,.063,1.52,2.18,.12,oak)
  f.cyl(0,1.89,.056,.76,.76,.14,oak,24,0,pi/2)
  arch(f,0,1.89,.825,.825,.146,.164,gold)
  arch(f,0,1.89,1.04,1.04,.19,.31,dress)
  for(let i=0;i<19;i++){
    const a=i*pi/19,b=(i+.5)*pi/19
    for(const t of [a,a+pi/19])f.beam(.953*Math.cos(t),1.89+.953*Math.sin(t),.363,
      1.124*Math.cos(b),1.89+1.124*Math.sin(b),.363,.061,gold)
  }
  for(const k of sides){
    f.box(.861*k,.82,.108,.207,2.11,.21,gold)
    f.cyl(1.032*k,.86,.218,.108,.112,1.82,dress,10)
    for(let j=0;j<8;j++){
      const y=j*.18+.27
      f.beam(k*.925,y,.296,k*1.14,y+.141,.296,.04,gold)
    }
    for(const y of [.14,1.75,1.897])f.box(k*1.03,y,.214,.355,.137,.396,dress)
    for(const y of [.43,1.42,1.75])f.box(k*.38,y,.159,.67,.056,.045,iron)
    f.box(k*.68,1,.16,.055,1.92,.055,iron)
  }
  f.ball(.14,1.01,.177,.051,.051,.052,iron)
}

function roundLight(f,x,y,r,h,bell=false){
  f.cyl(x,y+h,.04,r,r,.08,pane,16,0,pi/2)
  f.box(x,y+h/2,.053,2*r,h,.107,pane)
  arch(f,x,y+h,r+.073,r+.073,.114,.14,dress)
  for(const k of sides)f.box(x+k*(r+.077),y+h/2,.096,.147,h,.181,dress)
  f.box(x,y-.065,.133,2*r+.47,.137,.285,dress)
  if(bell){
    for(let i=.068;i<h;i+=.142)f.box(x,y+i,.12,2*r,.076,.1,oak,0,0,-.39)
  }else{
    f.box(x,y+(h+r)*.5,.13,.045,h+r,.047,dress)
    for(let j=.282;j<h;j+=.305)f.box(x,y+j,.13,2*r,.042,.045,iron)
  }
}

// Henry Taunt's view from the SW, 1907. EA DSM peaks 13.8, 8.8
// and 7.7 m over the three roofs. Earth plan and oblique, 340°.
// Seat on the OS churchyard (about 5 m south of the EA returns).
// Retain the two continuous tower strings and the low saddleback.
export function stMichael(g){
  const f=run(-4162.2,-7434.16,-4151.3,-7435.33)
  function part(x,z,w,d,h,r){
    masonry(f,x,h/2-.92,z,w,h+1.84,d,rubble)
    f.block(x,z,w,d)
    pitch(f,x,h,z,w,d,r,stoneSlate,rubble)
    for(const k of sides)f.box(x,h-.145,z+k*d/2,w,.21,.29,dress)
  }
  part(0,-3.3,10.9,6.6,5.41,3.22)
  part(8.64,-3.3,6.38,5.5,4.76,2.75)
  part(-7.91,-3.3,4.92,4.99,11.86,1.77)
  for(const y of [4.66,8.27,11.84])f.box(-7.91,y,-3.3,5.18,.184,5.25,dress)
  for(let i=0;i<4;i++){
    const a=i*pi/2,t=face(f,-7.91+2.46*Math.sin(a),-3.3+2.495*Math.cos(a),a)
    if(i!==1)roundLight(t,0,5.98,.19,.89)
    roundLight(t,0,9.22,.295,.99,true)
    if(i%2)for(const k of sides)t.beam(0,13.69,.064,k*2.61,11.86,.064,.216,dress)
  }
  f.beam(-10.32,13.55,-3.3,-10.32,14.79,-3.3,.048,iron)
  f.beam(-10.75,14.49,-3.3,-9.89,14.49,-3.3,.05,iron)
  for(const k of sides){
    const side=k>0?f:face(f,0,-6.6,pi)
    for(const x of [-3.71,3.34]){
      opening(side,x,2.62,1.29,2.18,2,4)
      side.box(x,3.91,.117,1.91,.141,.32,dress)
      for(const j of sides)side.box(x+j*.843,3.78,.117,.135,.33,.318,dress)
    }
    roundLight(face(f,8.13,-3.3+k*2.75,k>0?0:pi),0,1.65,.485,1.52)
  }
  for(let i=-1;i<=1;i++)roundLight(face(f,11.83,-3.3,pi/2),i*.99,1.37,.37,1.84-.36*Math.abs(i))
  normanDoor(face(f,-.54,0))
  const yard=[[-4172,-7452],[-4135,-7457],[-4131,-7427],[-4157.5,-7423],[-4181,-7419],[-4186,-7426]]
  parcel(yard,lawn)
  boundary([[-4160.8,-7422],[-4181,-7419],[-4186,-7426],[-4184,-7451],[-4135,-7457],[-4132,-7440]],.96)
  boundary([[-4157.6,-7422.7],[-4131,-7427],[-4132,-7437]],.91)
  path([[-4159,-7423],[-4158.3,-7431],f.point(-.54,.13)],1.18)
  // NHLE 1219921 places a headstone eight metres SSW of the doorway.
  // Other stones interpret the graveyard symbols. Keep the walk clear.
  for(const [x,z] of [[-4161.6,-7427.3],[-4165,-7429],[-4167,-7430],[-4167,-7432],
    [-4171,-7433],[-4172,-7430],[-4176,-7426],[-4179,-7432],[-4173,-7440],
    [-4175,-7445],[-4163,-7449],[-4153,-7429],[-4150,-7431],[-4148,-7434],
    [-4144,-7432],[-4142,-7435],[-4138,-7437],[-4140,-7443],[-4146,-7450]]){
    const stone=run(x-.04,z-.33,x+.04,z+.33),h=1.04+.17*Math.sin(x*3)
    stone.box(0,h/2-.13,0,.63,h+.26,.132,freestone)
    stone.cyl(0,h-.027,0,.29,.29,.13,freestone,12,0,pi/2)
  }
  for(const [x,z,h] of [[-4182,-7424,13],[-4139,-7451,15],[-4178,-7448,9],[-4138,-7429,12],
    [-4182,-7429,7],[-4181,-7441,13],[-4171,-7451,11],[-4150,-7453,9],
    [-4136,-7441,6],[-4137,-7435,8],[-4149,-7427,4],[-4169,-7422,5],
    [-4177,-7422,3],[-4154,-7425,2.8],[-4165,-7448,3]])broadleaf(g,x,z,h,true)
  for(const [a,b,h] of [[-4181,-7435,11],[-4168,-7449,12],[-4148,-7449,9],[-4136,-7429,9]])
    tree(g,a,b,h,0,true)
  const gate=run(-4160.8,-7422,-4157.6,-7422.7)
  for(const k of sides){
    masonry(gate,k*1.6,.53,0,.5,2.01,.51,rubble)
    gate.box(k*1.6,1.56,0,.66,.156,.67,dress)
    gate.obstacle(k*1.6,0,.5,.51)
  }
}

// St Philip's, opened 1899. Leonard Stokes's west front in the
// 1910–40 plate (Cherwell pp.8,12). Large corner piers, low entrance
// bay, ball finials, traceried west light and open bellcote.
function chapel(){
  const f=range(-4100.6,-7428.4,-4079.65,-7437.1,7.05,5.98,2.94,rubble,stoneSlate)
  for(const p of [f,f.back])for(let i=-2;i<=2;i++){
    const x=i*3.27
    roundLight(p,x,1.92,.448,2.77)
    p.box(x+1.62,2.87,.186,.458,6.1,.47,freestone)
  }
  const west=face(f,-f.w/2,-3.52,-pi/2)
  // End gable faces down the drive. The lintel spans the antechapel.
  for(let i=-2;i<=2;i++){
    const y=6.69-.174*i*i
    west.box(.752*i,y-1.51,.111,.656,3.01,.134,pane)
    west.box(.752*i+.35,y-1.51,.19,.093,3.15,.163,dress)
  }
  arch(west,0,5.71,2.01,1.26,.237,.215,dress)
  for(const k of sides){
    masonry(west,k*3.08,2.92,.32,1.06,7.89,.81,freestone)
    for(const y of [3.54,6.79])west.box(k*3.08,y,.354,1.2,.184,.98,dress)
    west.beam(k*3.5,5.99,.158,0,9.09,.158,.23,dress)
    west.box(k*.375,8.84,.217,.16,1.32,.41,dress)
  }
  arch(west,0,9.46,.38,.386,.204,.18,dress)
  west.cyl(0,9.03,.2,.17,.25,.388,'#5b5140',10)
  west.box(0,10.1,.2,.06,.74,.062,iron)
  west.box(0,10.22,.2,.46,.055,.066,iron)
  const porch=face(west,0,2.51)
  masonry(porch,0,1.25,-1.22,6.73,4.97,2.46,rubble)
  porch.block(0,-1.22,6.73,2.46)
  porch.box(0,3.81,-1.22,7.01,.216,2.81,dress)
  for(const k of sides){
    opening(porch,k*1.49,2.11,2.06,1.63,3,1)
    porch.ball(k*3.14,4.1,0,.247,.247,.247,dress)
  }
  door(face(porch,-3.37,-1.24,-pi/2),0,1.25,2.47,oak)
}

// The house became a Servite priory in 1897. Compare Cherwell fig.9
// (1914–23 OS), pp.8–9,12 and the EA profile on the north wing,
// 10.6 m to ridge. Service wings follow the stippled outline, without
// the much enlarged modern south court. Garden gate positions estimated.
export function stPhilip(g){
  const f=range(-4088.65,-7485.4,-4080.73,-7451.2,10.43,6.53,3.98,freestone,stoneSlate)
  for(const [side,start] of [[f,-1],[f.back,1]]){
    for(let i=-4;i<=4;i++){
      const x=i*3.81
      if(i===start){
        door(side,x,1.21,2.77,'#682f31')
        circle(side,x,3.048,.315)
        pediment(face(side,x,0),0,3.41,2.79,.461)
        for(const k of sides)side.box(x+k*.95,1.41,.214,.223,3.72,.416,dress)
      }else{
        sash(side,x,1.75,1.3,1.95)
      }
      sash(side,x,4.81,1.252,1.89)
      if(i%2===0||i===-3)dormer(side,x,6.81,stoneSlate)
    }
    for(const i of [0,3]){
      const bay=face(side,i*3.81,0)
      masonry(bay,0,2.62,.62,3.067,6.73,1.24,freestone)
      bay.block(0,.62,3.067,1.24)
      for(const y of [1.72,4.81]){
        sash(face(bay,0,1.24),0,y,1.63,1.93)
        for(const k of sides)sash(face(bay,k*1.534,.592,k*pi/2),0,y,.634,1.88,2)
      }
      for(const y of [.31,3.19,6.09])bay.box(0,y,.76,3.38,.228,1.55,dress)
    }
  }
  for(const x of [-14.51,-6.47,5.78,13.49])stack(f,x,10.05,-5.21,3,'#a77559')
  const end=face(f,-f.w/2,-5.218,-pi/2)
  for(let i=-1;i<=1;i++)for(const y of [1.75,4.81])sash(end,i*2.76,y,1.21,1.85)
  circle(end,0,7.84,.64)
  chapel()
  const link=range(-4080.73,-7451.2,-4078.61,-7442.29,7.54,5.66,2.68,freestone,stoneSlate)
  for(const k of sides)for(const y of [1.75,4.29])sash(link.back,k*2.23,y,1.19,1.63)
  opening(link,-1.98,3.76,1.57,2.47,3,4)
  const service=range(-4078.3,-7442.1,-4070.8,-7412.2,5.22,5.77,2.35,rubble,slate)
  for(const side of [service,service.back])for(let i=-4;i<=4;i++){
    const x=i*3.18
    if(i===-1)door(side,x,1.11,2.32)
    else sash(side,x,1.66,1.18,1.6)
    sash(side,x,4.31,1.06,1.55)
  }
  for(const x of [-10,3,12])stack(service,x,7.29,-2.65,2)
  const rear=range(-4067.7,-7418.2,-4061.1,-7419.8,6.33,4.84,2.54,rubble,slate)
  for(const k of sides)for(const y of [1.57,3.84])opening(rear,k*1.66,y,1.56,1.38,3)
  const dairy=range(-4060.7,-7420.3,-4051.6,-7422.6,3.5,2.64,1.52,rubble,stoneSlate)
  door(dairy,0,.98,2.06)
  for(const k of sides)opening(dairy,k*2.66,1.44,1.27,1)
  parcel([[-4102,-7457],[-4107,-7484],[-4096,-7489],[-4087,-7454]],lawn)
  parcel([[-4109,-7435],[-4096,-7427],[-4103,-7412],[-4115,-7421]],gravel)
  path([[-4109,-7436],[-4121,-7446],[-4132,-7438],[-4159,-7425]],1.09)
  path([[-4091,-7454],[-4090,-7464],f.point(-3.81,.24)],2.84)
  path([[-4095,-7481],[-4094,-7486],[-4071,-7496],[-4050,-7493],[-4040,-7465],[-4043,-7448],[-4054,-7440],[-4067,-7446],[-4071,-7465]],1.99)
  for(const [x,z,h] of [[-4096,-7476,12],[-4107,-7481,16],[-4118,-7450,10],[-4122,-7430,15],
    [-4120,-7416,10],[-4112,-7394,13],[-4091,-7405,10],[-4070,-7390,14],
    [-4045,-7462,11],[-4016,-7429,14],[-4014,-7453,12],[-4089,-7420,10],
    [-4120,-7470,14],[-4115,-7463,17],[-4129,-7452,9],[-4126,-7448,12],
    [-4121,-7438,11],[-4106,-7463,6],[-4115,-7427,8],[-4116,-7410,12],
    [-4106,-7390,7],[-4092,-7395,5],[-4079,-7402,12],[-4057,-7399,17],
    [-4037,-7414,14],[-4025,-7410,11],[-4011,-7410,9],[-4015,-7468,15],
    [-4022,-7483,13],[-4029,-7490,11],[-4034,-7477,15],[-4058,-7463,9],
    [-4066,-7480,14],[-4081,-7492,12],[-4110,-7494,10]])broadleaf(g,x,z,h,true)
}
