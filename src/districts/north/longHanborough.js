import {tree,broadleaf} from '../../landscape/trees.js'
import {hedge} from './duckWest.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {run,face,pitch,shell,door,opening,stack,pi,trim,slate,oak,iron,sides,wall} from '../central/highSouthStone.js'
import {house,range,inn,barn,boundary,dormer,brick,lime,stoneSlate,thatch} from './wolvercotHouses.js'
import {burleighEnd} from './longHanboroughEast.js'
import {millwoodEnd} from './longHanboroughMillwood.js'

const rubble='#bbad93',stone='#c8b596',tile='#935d49',glass='#344347'

// The lancets have a dark, peaked head under two courses of dressed stone.
function lancet(s,x,y,w,h,lights=1){
  const r=w*.7,t=y+h
  s.box(x,y+h/2,.027,w,h,.07,glass)
  s.gable(x,t,.027,.072,r,w,glass,pi/2)
  s.box(x,y-.084,.096,w+.38,.17,.28,trim)
  for(const k of sides){
    s.box(x+k*(w/2+.08),y+h/2,.055,.16,h,.17,trim)
    // The head curves away from each straight jamb. Short courses
    // behind the arch fill the spandrel between glass and stone.
    const edge=u=>x+k*(w/2*(1-u*u)+.061)
    for(let i=0;i<7;i++){
      const a=i/7,b=(i+1)/7
      s.beam(edge(a),t+a*r,.07,edge(b),t+b*r,.07,.155,trim)
      s.box(x+k*w*(1-(a+.073)**2)/4,t+(a+.071)*r,.043,w*(1-(a+.073)**2)/2,r/7+.015,.045,glass)
    }
  }
  for(let j=1;j<lights;j++){
    const u=x+w*(j/lights-.5)
    s.box(u,y+h/2,.098,.095,h,.13,trim)
    for(const k of sides){
      // Each mullion divides into two ribs, meeting the opposite
      // hood at the same height as the rib in the neighbouring light.
      const stop=Math.sqrt(.5-k*(u-x)/w)
      for(let i=0;i<5;i++){
        const a=i*stop/5,b=(i+1)*stop/5
        s.beam(u+k*w*.5*a*a,t+r*a,.109,u+k*w*.5*b*b,t+r*b,.109,.09,trim)
      }
    }
  }
  for(let i=1;i<=3;i++)s.box(x,y+i*h/4,.072,w,.033,.027,iron)
}

function cross(s,y){
  s.box(0,y,0,.095,.81,.095,iron)
  s.box(0,y+.13,0,.48,.097,.098,iron)
}

// Christ Church, Barker, 1893. OS SP4114 plot 246, Oxfordshire Historic
// Churches Trust, Christ Church (photograph 529498442, south-east). South
// lancet count, open timber porch, slate roof and west bellcote from that
// view. EA composite DSM−DTM gives an 8–9 m ridge. The north vestry and
// burial markers are inferred, leaving much of the new graveyard clear.
function christChurch(g){
  const s=run(-9244.9,-7695.5,-9230.5,-7690.4)
  const north=shell(s,7.47,4.72,3.42,rubble,slate)
  for(const x of [-2.31,1.22,4.75]){
    lancet(s,x,1.96,.61,1.83)
    lancet(north,-x,1.96,.61,1.83)
  }
  const east=face(s,s.w/2,-3.74,pi/2),west=face(s,-s.w/2,-3.74,-pi/2)
  const chancel=face(s,s.w/2+3.51,-.77)
  chancel.w=7.02
  const back=shell(chancel,5.92,4.34,3.07,stone,slate)
  for(const x of [-1.73,1.73]){
    lancet(chancel,x,2.08,.48,1.36)
    lancet(back,x,2.08,.48,1.36)
  }
  lancet(face(east,0,7.02),0,1.55,2.34,2.45,3)
  for(const k of sides)lancet(west,k*1.1,1.69,.71,2.2)
  const vestry=face(s,10.23,-10.44,pi)
  vestry.w=4.6
  shell(vestry,3.75,3.1,1.19,rubble,slate)
  opening(vestry,0,1.69,1.07,1.32,2)
  for(const f of [west,east]){
    for(const k of sides)f.beam(0,8.3,.07,k*3.91,4.64,.07,.25,stone)
    cross(f,8.65)
  }
  for(const k of sides){
    west.box(k*.62,8.56,0,.49,2.33,.89,stone)
    west.beam(0,10.53,0,k*.93,9.54,0,.24,trim)
  }
  west.gable(0,9.55,0,.93,.94,1.75,stone,pi/2)
  west.cyl(0,9.11,0,.147,.33,.51,'#534730',12)
  west.ball(0,8.79,0,.078,.1,.078,iron)
  cross(west,10.8)
  for(const x of [-3.93,7.33])s.cyl(x,2.26,.119,.054,.054,4.75,iron,8)
  const porch=face(s,-4.51,2.44)
  door(s,-4.51,1.45,2.3,oak)
  for(const k of sides){
    porch.box(k*1.33,.11,-1.23,.32,1.77,2.46,stone)
    porch.block(k*1.33,-1.23,.32,2.46)
    for(const z of [-2.25,-1.15,-.1])porch.box(k*1.33,1.73,z,.139,1.55,.149,oak)
    porch.beam(k*1.33,2.46,.06,0,3.89,.06,.16,oak)
    porch.beam(k*1.33,1.74,0,k*.63,2.47,0,.11,oak)
    porch.box(k*1.33,1.02,-1.22,.42,.12,2.53,trim)
    porch.box(k*1.33,2.47,-1.22,.19,.17,2.72,oak)
    for(const z of [-2.25,-1.15]){
      porch.beam(k*1.33,1.93,z,k*1.33,2.43,z+.52,.095,oak)
      porch.beam(k*1.33,1.93,z+1.05,k*1.33,2.43,z+.53,.095,oak)
    }
  }
  pitch(face(porch,0,-1.22,pi/2),0,2.51,0,2.44,2.84,1.39,slate,oak)
  const yard=[[-9268,-7688],[-9252,-7745],[-9205,-7717],[-9221,-7673]]
  parcel(yard,lawn)
  for(let i=1;i<4;i++)wall(...yard[i-1],...yard[i],.89)
  wall(-9268,-7688,-9248,-7681.7,.78)
  wall(-9245.2,-7680.9,-9221,-7673,.78)
  path([[-9246,-7679],[-9246.6,-7682],[-9242,-7692]],1.83)
  const gate=run(-9248,-7681.7,-9245.2,-7680.9)
  for(const k of sides){
    gate.box(k*1.4,.4,0,.51,1.91,.51,stone)
    gate.box(k*1.4,1.36,0,.62,.17,.62,trim)
    gate.gable(k*1.4,1.43,0,.61,.24,.64,stone)
    gate.obstacle(k*1.4,0,.54,.54)
  }
  for(const [x,z,h] of [[-9259,-7714,10],[-9256,-7728,8],[-9246,-7736,12],[-9231,-7724,8],
    [-9216,-7716,9],[-9216,-7697,8],[-9223,-7683,6],[-9261,-7692,6]])broadleaf(g,x,z,h,true)
  for(const [x,z] of [[-9257,-7698],[-9245,-7722],[-9221,-7708]])tree(g,x,z,8.5,-x)
  for(const [x,z] of [[-10,3],[-8,4.5],[-8,7.9],[.5,5.6],[3,4],[3,7.4],[5.8,6.7]]){
    const h=1.04+.12*Math.sin(x)
    s.box(x,h/2-.15,z,.23,h+.31,.69,stone)
    s.cyl(x,h,z,.34,.34,.23,stone,14,pi/2)
    s.obstacle(x,z,.23,.69)
  }
}

// OS SP4214 Wesleyan Chapel at 268, including the schoolroom of 1901.
// Oxfordshire Historic Churches Trust, Methodist Church, north-front
// photograph 523476265. Retain the side entry, contrasting quoins and
// intersecting four-light head. Omit the 1970–71 rear additions.
function wesleyan(){
  const gable=run(-8864.9,-7643.1,-8874.6,-7644.5)
  const flank=face(gable,gable.w/2,-7.04,pi/2)
  flank.w=14.08
  const rear=shell(flank,gable.w,4.66,5.21,rubble,tile)
  lancet(gable,0,1.83,2.79,2.89,4)
  gable.sign('1895',0,1.16,.048,.77,.47,trim,'#6c5f4f')
  for(const k of sides){
    for(let i=0;i<13;i++){
      const w=i%2?.28:.46
      gable.box(k*(gable.w-w)/2,(i+.5)*.36,.012,w,.335,.13,trim)
    }
    gable.beam(k*(gable.w/2+.06),4.64,.1,0,9.94,.1,.14,stone)
    for(let i=1;i<4;i++)gable.box(k*(4.82-i*1.11),4.54+i*1.22,.04,.4,.22,.11,trim)
  }
  for(const f of [flank,rear])for(const x of [-4.99,-1.65,1.65,4.99])lancet(f,x,1.32,.94,1.99,2)
  const porch=face(gable,6.11,.2)
  porch.box(0,1,-1.77,2.41,3.4,3.54,rubble)
  porch.block(0,-1.77,2.41,3.54)
  pitch(face(porch,0,-1.77,pi/2),0,2.7,0,3.54,2.41,1.56,tile,rubble)
  lancet(porch,0,.06,1.39,2.05)
  porch.box(0,1.06,.128,1.4,2.12,.12,oak)
  porch.gable(0,2.09,.117,.12,.97,1.39,oak,pi/2)
  for(const k of sides)porch.box(k*.33,1.38,.205,.57,1.09,.068,'#4e3d30')
  // The OHCT north photograph shows a circular boss, paired coping
  // courses, alternating porch quoins and an open ornamental ridge.
  porch.ball(0,3.32,.155,.145,.145,.099,trim)
  for(const k of sides){
    porch.beam(k*1.34,2.62,.092,0,4.34,.092,.128,stone)
    for(let i=0;i<7;i++)porch.box(k*1.084,i*.37+.19,.017,i%2?.27:.39,.351,.142,trim)
    for(const h of [.58,1.84])porch.box(k*.46,h,.251,.42,.061,.074,iron)
    gable.cyl(k*4.73,2.31,.129,.058,.058,4.68,iron,8)
  }
  for(let i=0;i<10;i++){
    const z=-.34*i
    porch.beam(0,4.32,z,0,4.51,z-.17,.058,tile)
    porch.beam(0,4.51,z-.17,0,4.32,z-.34,.058,tile)
  }
  gable.cyl(0,10.09,.03,.089,.106,.49,trim,8)
  gable.ball(0,10.43,.03,.093,.123,.093,iron)
  gable.box(0,.36,.216,9.65,1.16,.48,rubble)
  gable.box(0,.96,.216,9.78,.154,.61,stone)
  gable.obstacle(0,.216,9.65,.48)
  const school=run(-8856.4,-7635.9,-8864.8,-7636.8)
  shell(school,6.52,3.88,2.51,rubble,tile)
  for(const x of [-2.11,2.11])lancet(school,x,1.05,1.22,1.54,2)
  path([[-8868,-7650],[-8876,-7644]],2.4)
}

// Beulah, Primitive Methodist. Hanborough Parish Appraisal pp. 9–10
// records the second chapel in 1904. The map places its cross-wing
// towards Millwood End. EA ridge about 8.4 m, fenestration conjectural.
function beulah(){
  const s=run(-9321.1,-7674.6,-9336.3,-7680.4)
  const rear=shell(s,5.24,4.78,3.18,stone,slate)
  for(const f of [s,rear])for(const x of [-5.87,-2,2,5.87])lancet(f,x,1.18,1.34,1.96,2)
  const side=face(s,s.w/2-4.12,-8.14)
  side.w=8
  shell(side,5.8,3.14,2.41,rubble,slate)
  door(side,1.61,1.23,2.34)
  lancet(side,-1.57,1,.93,1.33)
  lancet(face(s,s.w/2,-2.62,pi/2),0,1.46,2.04,2.39,3)
}

// SP4114, OS plot 247. NHLE 1283612 and 1367932 place Myrtle
// Farmhouse and the five-bay barn beside the churchyard. The ridge
// and door face the main road. The stair projection faces the yard.
function myrtleFarm(){
  const f=range(-9310.1,-7701.1,-9299.7,-7696.8,7.66,4.83,3.24)
  for(const k of sides){
    for(const y of [1.42,3.87])opening(f,k*3.22,y,1.47,1.21,3,2)
    dormer(f,k*3.22,4.88,stoneSlate)
  }
  door(f,0,.97,2.09)
  stack(f,0,7.91,-3.83,3,brick)
  f.box(0,1.84,-8.77,3.23,5.93,2.22,rubble)
  f.block(0,-8.77,3.23,2.22)
  pitch(face(f,0,-8.77,pi/2),0,4.8,0,3.42,3.23,1.41,stoneSlate,rubble)
  house(-9299.7,-7696.8,-9295.6,-7695.5,5.73,1,4.16)
  const loft=range(-9290.1,-7694.9,-9281.5,-7718.4,5.28,4.08,2.42)
  for(const x of [-10,-5,0,10])for(const y of [1.29,2.96])loft.box(x,y,.045,.16,.78,.09,iron)
  for(const k of sides){
    loft.box(5+k*1.18,1.69,.07,2.33,3.96,.14,oak)
    loft.beam(5+k*2.24,.29,.169,5+k*.17,3.37,.169,.12,'#856e4f')
  }
  loft.box(5,3.76,.13,5.24,.24,.26,oak)
  barn(-9290,-7711.1,-9302,-7716.8,7.25,3.71,stoneSlate)
  parcel([[-9301,-7716],[-9286,-7710],[-9293,-7695],[-9304,-7701]],gravel)
}

// Three Horseshoes at the fingerpost, plot 264. The inn and the row
// behind descend Church Road. EA DSM−DTM gives an 8–9 m ridge at the
// corner. Interpret the two street fronts and the letter box on the OS.
function horseshoes(g){
  const pub=range(-9160.2,-7626.9,-9173.7,-7614.6,6.33,5.25,3.04)
  for(const x of [-6.45,-2.19,2.19,6.45]){
    opening(pub,x,4.09,1.23,1.37,2,2)
    if(x> -3&&x<0)door(pub,x,1.1,2.37,'#414d3c')
    else opening(pub,x,1.52,1.69,1.41,3,2)
  }
  const end=face(pub,-pub.w/2,-3.16,-pi/2)
  for(const x of [-1.52,1.52])for(const y of [1.5,4.06])opening(end,x,y,1.51,1.37,3,2)
  inn(pub,'THREE HORSESHOES',2.92)
  for(const k of sides)stack(pub,k*7.89,8.11,-3.16,3,brick)
  parcel([[-9177,-7639],[-9151,-7628],[-9158,-7605],[-9179,-7616]],gravel)
  house(-9174.8,-7629.8,-9185.2,-7637.3,8.23,1,4.54,lime)
  house(-9185.2,-7637.3,-9193.8,-7643.7,6.19,1,4.92)
  house(-9193.8,-7643.7,-9201.3,-7648.6,4.29,1,3.07,rubble,thatch)
  barn(-9208.3,-7629.8,-9217.3,-7637.7,5.01,3.31,stoneSlate)
  barn(-9194.3,-7617.4,-9175.9,-7611.4,4.14,2.99)
  house(-9160.5,-7584.6,-9159,-7598.8,8,2,4.86)
  house(-9162.8,-7565.7,-9160.5,-7584.6,7.87,3,4.94,rubble,slate)
  house(-9163.8,-7553.1,-9162.8,-7565.7,7.79,2,4.6)
  house(-9164.7,-7539.3,-9163.8,-7553.1,5.92,2,4.58,lime)
  boundary([[-9158,-7605],[-9174,-7606],[-9203,-7607],[-9207,-7613],[-9215,-7627]])
  boundary([[-9156.8,-7598],[-9159.5,-7576],[-9163.2,-7542]])
  const post=run(-9157.6,-7607.1,-9157.5,-7607.8)
  post.box(0,.19,0,.174,1.91,.18,oak)
  post.box(0,1.29,0,.48,.74,.42,'#a03926')
  post.box(0,1.51,.225,.36,.08,.056,iron)
  post.box(0,1.2,.228,.23,.21,.036,trim)
  post.obstacle(0,0,.49,.41)
  house(-9156,-7648.1,-9149.5,-7646.2,12.62,1,4.87,lime)
  house(-9147.3,-7646.3,-9140.8,-7644,15,1,5.45,rubble,slate)
  house(-9128.4,-7651.4,-9118.4,-7648.4,9.24,1,4.96,brick,slate)
  house(-9071.1,-7636.8,-9065,-7636.6,8.74,1,4.81)
  for(const line of [[[-9167,-7647],[-9161,-7671]],
    [[-9143,-7643],[-9139,-7641],[-9133,-7660]],
    [[-9131,-7622],[-9101,-7619],[-9086,-7619]],
    [[-9061,-7635.8],[-9050,-7636.3],[-9043,-7637.3],[-9044,-7668]]])boundary(line,.9)
  for(const [x,z] of [[-9112,-7610],[-9105,-7604],[-9096,-7612],[-9091,-7605]])tree(g,x,z,8.77,-z)
}

// The Row, parcel 263. Separated houses along the south edge
// of the turnpike, the smithy opposite at the mouth of Millwood End.
function theRow(g){
  house(-9359,-7687,-9373,-7686.9,6.45,2,4.56)
  house(-9375.7,-7686.9,-9383.8,-7686.9,8.41,1,4.28,lime)
  house(-9410.8,-7687.6,-9427.1,-7687.7,7.41,2,4.53)
  house(-9443.4,-7687.8,-9451.4,-7687.8,6.37,1,4.68,rubble,slate)
  house(-9468.3,-7687.6,-9475.2,-7687.5,7.28,1,4.55,lime)
  house(-9484.3,-7687.3,-9502.7,-7686.9,6.26,3,4.71,rubble,slate)
  house(-9541.1,-7685.6,-9550.4,-7684.2,4.55,1,3.09,rubble,thatch)
  house(-9589,-7678.9,-9594.3,-7677,9.89,1,4.36)
  house(-9626.5,-7659.8,-9636.4,-7652.3,5.12,1,4.58)
  house(-9645.5,-7650,-9648.6,-7663,6.39,2,4.77,rubble,slate)
  house(-9641,-7616,-9647,-7627.6,6.9,2,4.78)
  barn(-9640,-7667,-9626,-7669,3.02,2.56)
  barn(-9591,-7653,-9597,-7662,6.8,2.93)
  boundary([[-9499,-7679],[-9462,-7679],[-9432,-7678],[-9398,-7677],[-9378,-7677]])
  for(const [a,b] of [[-9393,-7683],[-9405,-7682],[-9433,-7684],[-9457,-7683],[-9479,-7683],
    [-9565,-7711],[-9596,-7715],[-9602,-7730],[-9623,-7750],[-9635,-7722]])tree(g,a,b,7+Math.abs(b%4),-a)
  boundary([[-9482,-7699],[-9413,-7699],[-9382,-7698],[-9351,-7699]],.72)
  boundary([[-9510,-7699],[-9551,-7697],[-9563,-7709]],.77)
  const forge=barn(-9340.9,-7699.8,-9349.1,-7708.2,4.66,3.1,stoneSlate)
  stack(forge,-4.71,5.07,-2.3,1,brick)
  barn(-9344.6,-7711,-9351.9,-7724,4.3,2.86)
  house(-9354,-7717.2,-9359.8,-7731.6,5.66,2,4.71)
  house(-9359.8,-7731.6,-9364.1,-7740.6,9.72,1,4.91)
  house(-9367.4,-7749.2,-9371,-7759.3,8.5,1,4.63)
  barn(-9317,-7705,-9311,-7701,8.33,3.11)
}

// SP4114, 262–264. The old gravel workings interrupt the hedge along
// the turnpike. Keep the verge open at the chapel and the smithy.
// Planting between mapped tree symbols is interpretive.
function westGardens(g){
  for(const line of [
    [[-9679,-7676],[-9645,-7684],[-9618,-7689],[-9601,-7691]],
    [[-9601,-7691],[-9607,-7723],[-9621,-7749]],
    [[-9595,-7692],[-9557,-7696],[-9533,-7698],[-9507,-7699]],
    [[-9499,-7677],[-9470,-7676],[-9424,-7676],[-9398,-7675],[-9375,-7676]],
    [[-9369,-7677],[-9341,-7680],[-9342,-7673]],
    [[-9311,-7678],[-9288,-7672],[-9261,-7671],[-9236,-7665],[-9229,-7661]],
    [[-9218,-7657.5],[-9223,-7639],[-9217,-7610],[-9201,-7603]],
    [[-9211,-7668],[-9194,-7661],[-9172,-7651],[-9163,-7648]],
    [[-9176,-7598],[-9181,-7536],[-9168,-7534]],
    [[-9145,-7595],[-9149,-7567],[-9152,-7532]],
    [[-9134,-7643],[-9121,-7688],[-9103,-7716]],
    [[-9103,-7716],[-9068,-7705],[-9033,-7690]],
    [[-9137,-7615],[-9117,-7606],[-9097,-7594],[-9078,-7592]],
    [[-9055,-7596],[-9035,-7600],[-9007,-7609],[-9010,-7631]],
    [[-9352,-7729],[-9368,-7754],[-9370,-7768],[-9379,-7790]]
  ])hedge(line,1.04)
  for(const [a,b,h] of [
    [-9665,-7681,9],[-9624,-7692,11],[-9604,-7697,8],[-9600,-7722,6],[-9584,-7714,8],
    [-9567,-7699,9],[-9537,-7701,11],[-9529,-7675,7],[-9508,-7701,8],[-9485,-7705,10],
    [-9458,-7701,7],[-9422,-7703,12],[-9410,-7709,10],[-9396,-7701,8],[-9380,-7705,11],
    [-9358,-7710,8],[-9352,-7678,6],[-9317,-7665,7],[-9300,-7673,10],[-9287,-7676,8],
    [-9267,-7664,11],[-9249,-7666,7],[-9235,-7661,6],[-9211,-7672,12],[-9191,-7665,9],
    [-9175,-7657,6],[-9200,-7626,7],[-9181,-7599,8],[-9180,-7579,7],[-9184,-7540,11],
    [-9133,-7610,9],[-9126,-7599,7],[-9115,-7673,8],[-9096,-7640,9],[-9056,-7644,8],
    [-9045,-7662,7],[-9018,-7609,9],[-8995,-7655,8]
  ])broadleaf(g,a,b,h)
  parcel([[-9143,-7618],[-9115,-7608],[-9086,-7594],[-9086,-7615]],lawn)
  parcel([[-9604,-7695],[-9613,-7723],[-9625,-7753],[-9581,-7715],[-9568,-7703]],gravel)
  // GP by the smithy, and GP at the Three Horseshoes. Board shape and
  // lettering are inferred from the destinations of the mapped roads.
  for(const [a,b,street,turn] of [
    [-9320,-7699,'WITNEY','MILLWOOD END'],[-9140,-7624,'WOODSTOCK','CHURCH HANBOROUGH']
  ]){
    const f=run(a,b,a+.9,b+.34)
    f.box(0,1.34,0,.149,3.77,.149,oak)
    f.ball(0,3.31,0,.114,.134,.114,trim)
    f.obstacle(0,0,.15,.15)
    for(const [s,label,y] of [[f,street,3.03],[face(f,0,0,pi/2),turn,2.69]]){
      const w=.4+label.length*.086
      s.box(w/2,y,0,w,.251,.084,trim)
      for(const k of sides)s.sign(label,w/2,y,k*.05,w-.12,.21,trim,iron,k>0?0:pi)
    }
  }
}

export function longHanborough(g){
  christChurch(g)
  wesleyan()
  beulah()
  myrtleFarm()
  horseshoes(g)
  theRow(g)
  westGardens(g)
  burleighEnd(g)
  millwoodEnd(g)
}
