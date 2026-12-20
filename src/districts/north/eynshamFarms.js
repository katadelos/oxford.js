import {hanboroughRoads} from '../../survey/hanborough.js'
import {eynshamRoads} from '../../survey/eynsham.js'
import {eynshamFarmRoads} from '../../survey/eynshamFarms.js'
import {parkPlanting} from './blenheimWoods.js'
import {path,parcel,oval,lawn,gravel,pasture} from '../../landscape/cover.js'
import {run,face,pitch,opening,door,arch,stack,pi,trim,iron,oak,slate} from '../../architecture/range.js'
import {range,house,barn,boundary,brick,rubble,stoneSlate} from './wolvercotHouses.js'
import {hip} from '../../architecture/hipped.js'

// NHLE 1198161, 1198172 and 1052429. The limestone farm ranges
// have half hips. Fill only the gable below the clipped end of the roof.
function farmRoof(f,d,h){
  const w=f.w,r=d*.45
  for(const k of [-1,1]){
    f.box(0,h+r/4,-d/2+k*(d*.375+.045),w+.2,.14,Math.hypot(d/4,r/2)+.16,stoneSlate,0,0,k*Math.atan2(2*r,d))
    const end=face(f,k*(w/2-.09),-d/2,k*pi/2)
    end.box(0,h+r/4,0,d/2,r/2,.18,rubble)
    for(const j of [-1,1]){
      const u=j*d/4
      // Short courses close the two slopes to the spring of the hip.
      for(let i=0;i<7;i++){
        const span=(7-i)*d/28
        end.box(u+j*span/2,h+(i+.5)*r/14,0,span,r/14,.18,rubble)
      }
    }
  }
  hip(face(f,0,-d/2),w,d/2,h+r/2,r/2,stoneSlate)
}

// NHLE 1052428. The three casements and attic dormers follow the
// symmetrical front, retaining the nineteenth-century side extension.
function dwelling(f,d){
  for(const x of [-f.w*.34,0,f.w*.34]){
    if(x)opening(f,x,1.49,1.84,1.51,3,2)
    opening(f,x,4.52,1.77,1.48,3,2)
    opening(f.back,x,4.51,1.51,1.34,3,2)
    const attic=face(f,x,-.79)
    attic.box(0,6.62,-1.21,1.78,1.75,2.41,rubble)
    attic.box(0,7.46,-1.21,1.95,.17,2.64,trim)
    hip(face(attic,0,-1.21,pi/2),2.53,1.91,7.54,.69,stoneSlate)
    opening(attic,0,6.79,1.23,1.01,2,2)
  }
  door(f,0,1.19,2.36,oak)
  f.ball(0,2.38,.041,.68,.61,.08,oak)
  arch(f,0,2.38,.74,.68)
  f.cyl(0,3.19,0,1.21,1.29,.16,trim,24)
  for(const k of [-1,1]){
    f.beam(.75*k,2.54,.15,.75*k,3.11,.77,.13,trim)
    const x=k*(f.w/2-.65)
    stack(f,x,5.98+d*.45,-d/2,3,trim)
    f.box(x,6.96+d*.45,-d/2,1.38,.63,.81,brick)
  }
}

function store(a,b,A,B,d,h){
  const f=run(a,b,A,B)
  f.box(0,h/2-.72,-d/2,f.w,h+1.44,d,rubble)
  f.block(0,-d/2,f.w,d)
  farmRoof(f,d,h)
  return f
}

function foldyard(){
  // Seven bays, two opposed threshing entries with gabled projections
  // towards the rick yard. Vent slits stop below the nesting holes.
  const f=store(-8049,-4664,-8018,-4660,7,4.85)
  const rear=face(f,0,-7,pi)
  for(let i=-3;i<=3;i++){
    const x=i*f.w/7
    if(Math.abs(i)===2){
      const porch=face(rear,x,2.78)
      porch.box(0,2.07,-1.4,4.57,5.56,2.85,rubble)
      porch.block(0,-1.4,4.57,2.8)
      pitch(face(porch,0,-2.39,pi/2),0,4.8,0,4.89,4.75,2.27,stoneSlate,rubble)
      for(const s of [face(f,x,0),porch]){
        s.box(0,1.96,.06,3.91,4.33,.15,oak)
        s.box(0,4.22,.14,4.46,.26,.23,'#6a523d')
        for(const k of [-1,1]){
          s.beam(k*.08,.26,.16,k*1.86,3.87,.16,.12,'#805f45')
          s.box(k*.98,2,.15,1.87,.14,.12,'#805f45')
        }
      }
    }else for(const s of [f,rear]){
      for(const k of [-1,1])s.box(x+k*.92,2.89,.05,.13,1.34,.12,iron)
      for(let j=-2;j<=2;j++)s.box(x+j*.65,4.26,.05,.21,.22,.12,iron)
    }
  }
  for(const s of [store(-8045.5,-4649.8,-8043.8,-4663.15,4.35,3.24),store(-8021.6,-4660.2,-8023.2,-4646.6,5.8,3.24)]){
    for(const k of [-1,1])door(s,k*3.87,1.47,2.28)
    for(const x of [-1,0,1])s.box(x,1.76,.03,.13,.93,.11,iron)
  }
  // Two parallel ranges flanking the narrow east yard. The loosebox
  // doors open eastwards and the outer shed doors face back across it.
  const boxes=store(-8019.4,-4622.3,-8017.1,-4641.9,5.64,3.82)
  for(const k of [-1,1]){
    door(boxes,k*7.31,1.53,2.22)
    opening(boxes,k*3.04,1.8,1.21,.78,2,1)
    boxes.box(k*3.04,2.32,.09,1.68,.19,.23,oak)
    for(let i=1;i<=7;i++)boxes.box(k*i*1.31,3.37,.05,.23,.22,.12,iron)
  }
  face(boxes,boxes.w/2,-2.82,pi/2).box(0,3.81,.05,1.18,1.31,.15,oak)
  barn(-8016.3,-4654.8,-8002.5,-4653.2,4.62,3.13,stoneSlate)
  barn(-8012,-4698,-7998,-4697,3.45,2.8,slate)
  barn(-8009,-4647.4,-8012,-4621.4,5,3.15,stoneSlate)

  const shed=run(-8047,-4629,-8045,-4645)
  farmRoof(shed,5.6,3.18)
  shed.box(0,1.12,-5.39,shed.w,4.12,.42,rubble)
  shed.block(0,-5.39,shed.w,.42)
  shed.box(-5.71,1.1,-2.7,4.83,4.16,5.4,rubble)
  shed.block(-5.71,-2.7,4.83,5.4)
  door(shed,-5.71,1.2,2.31)
  shed.box(2.3,3,0,11.55,.29,.26,oak)
  for(let i=0;i<=4;i++){
    const x=-3.36+i*2.84
    shed.box(x,1.31,0,.22,3.55,.22,oak)
    shed.block(x,0,.22,.22)
    if(i<4)shed.beam(x,2.24,0,x+.7,2.88,0,.13,oak)
  }
  boundary([[-8052,-4629],[-8036,-4627]],1.63)
  boundary([[-8031,-4626],[-8024.6,-4625.3]],1.55)
  parcel([[-8050,-4665],[-8003,-4659],[-8007,-4621],[-8055,-4629]],gravel)
}

// NLS OS 25-inch SP4211, plots 406–409. West Oxfordshire Garden
// Village Historic Environment Assessment §§2.57–58, table 4.1:
// cottage pair by 1899. Omit New Wintles, Evenlode and Acre Hill.
// Storey heights, orchard spacing and the rick yard fittings inferred.
function cityFarm(p){
  foldyard()
  dwelling(range(-8044,-4611,-8032,-4609.5,8,5.98,3.6),8)
  house(-8054,-4614,-8044,-4612.7,5.35,1,4.32)
  barn(-8032,-4611,-8021,-4609.6,5.4,3.17,stoneSlate)
  boundary([[-8054,-4618],[-8061,-4562],[-8045,-4561]],1.14)
  boundary([[-8041,-4560],[-8026,-4559],[-8020,-4609]],1.14)
  boundary([[-8048,-4671],[-8043,-4705],[-8003,-4701]],1.43)
  boundary([[-7998,-4696],[-8003,-4658]],1.32)
  parcel([[-8053,-4610],[-8021,-4607],[-8027,-4561],[-8060,-4564]],lawn)
  path([[-8038,-4610],[-8043,-4561],[-8044,-4555]],1.32)
  for(const k of [-1,1]){
    path([[-8039,-4599],[-8039+k*12,-4599+k],[-8042+k*12,-4573+k],[-8042,-4573]],1.07)
    for(let j=0;j<4;j++)oval(-8040+k*6-j,-4595+j*5.9,3.9,1.98,.1,{colour:'#778138',height:.39})
  }
  parcel([[-8124,-4587],[-8056,-4618],[-8063,-4554],[-8126,-4547]],pasture)
  for(let i=0;i<4;i++)for(let j=0;j<3+(i>1?1:0);j++){
    const x=-8117+i*16+j*.98,z=-4555-j*15-i*1.5
    p.stand(x,z,5.8+Math.sin(i*12+j),false,4,false)
  }
  p.line([[-8058,-4557],[-8049,-4559]],8,5,7)
  p.line([[-8038,-4559],[-8027,-4558]],8,6,9)
  house(-7984,-4740,-7973,-4739,7.24,2,4.72,rubble,slate)
  barn(-7981,-4750,-7975,-4749.6,2.71,2.2)
  p.hedge([[-7994,-4785],[-7999,-4736],[-7963,-4732]],1.21)
  p.hedge([[-7962,-4748],[-7960,-4776]],1.04)
  // The isolated shed at the triangle west of the North Field.
  barn(-8510,-4294,-8513,-4305,6,3.31)
  p.wood([[-8541,-4298],[-8530,-4314],[-8523,-4292]],7,5,9)
}

function fields(p){
  // West of the Mill road. Existing Hanborough hedges already mark
  // plots 10 and 37, the road itself and the bend by New Barn.
  for(const edge of [
    [[-8700,-5517],[-8615,-5526],[-8513,-5550]],
    [[-8616,-5550],[-8615,-5514],[-8589,-5490],[-8571,-5448],[-8500,-5348],[-8446,-5311],[-8389,-5316],[-8286,-5330]],
    [[-8700,-5432],[-8646,-5332],[-8568,-5230],[-8518,-5289],[-8446,-5311]],
    [[-8568,-5230],[-8700,-5107]],
    [[-8425,-5550],[-8402,-5449],[-8397,-5359],[-8404,-5280],[-8425,-5127],[-8429,-5074],[-8361,-4968]],
    [[-8394,-5172],[-8258,-5144],[-8056,-5098],[-7989,-5343],[-7978,-5350]],
    [[-8255,-5141],[-8306,-4959]],
    [[-8700,-5093],[-8649,-4963],[-8574,-4849],[-8370,-4972]],
    [[-8700,-4768],[-8639,-4798],[-8570,-4828],[-8544,-4822],[-8549,-4670],[-8641,-4646],[-8700,-4604]],
    [[-8862,-5021],[-8795,-4990],[-8595,-4970],[-8574,-4849]],
    [[-8854,-5014],[-8810,-5093],[-8721,-5127]],
    [[-8698,-5100],[-8621,-5164],[-8557,-5222]],
    [[-8779,-4984],[-8757,-4897],[-8681,-4752]],
    [[-8814,-4689],[-8700,-4768]],
    [[-8785,-4676],[-8745,-4590],[-8700,-4604]],
    [[-8745,-4590],[-8758,-4572],[-8748,-4536],[-8700,-4460],[-8732,-4439]],
    [[-8570,-4828],[-8550,-4793]],
    [[-8404,-4769],[-8191,-4832]],
    [[-8550,-4668],[-8552,-4580],[-8356,-4613],[-8354,-4537],[-8343,-4320],[-8151,-4050]],
    [[-8188,-4865],[-8184,-4795],[-8179,-4648],[-8184,-4552]],
    [[-8185,-4794],[-7991,-4794],[-8001,-4705]],
    [[-8180,-4647],[-8056,-4626]],
    [[-8125,-4546],[-8121,-4589],[-8059,-4618]],
    [[-8063,-4551],[-8100,-4273],[-8296,-4148],[-8420,-4078]],
    [[-8341,-4318],[-8104,-4305]],
    [[-8099,-4275],[-8029,-4238],[-7969,-4230],[-7890,-4198]],
    [[-7996,-4784],[-7883,-4769],[-7689,-4746]],
    [[-7715,-4859],[-7712,-4565],[-7705,-4250]],
    [[-7697,-4855],[-7559,-4854]],
    [[-7855,-4560],[-7853,-4380],[-7832,-4232]],
    [[-7853,-4374],[-7623,-4393]],
    [[-7560,-4604],[-7622,-4277]],
    [[-7637,-4268],[-7635,-3979],[-7598,-3847]],
    [[-7574,-4604],[-7634,-4281]],
    [[-7705,-4249],[-7708,-3920],[-7702,-3644]],
    [[-8233,-3753],[-8109,-3847],[-8002,-3711],[-7798,-3859]],
    [[-7798,-3859],[-7708,-3920],[-7604,-3859]],
    [[-8091,-3619],[-8000,-3703],[-7947,-3634],[-8045,-3536]],
    [[-7947,-3634],[-7796,-3488],[-7706,-3600],[-7675,-3682]],
    [[-8679,-3738],[-8616,-3842],[-8503,-3754],[-8318,-3669],[-8351,-3350]],
    [[-8055,-3570],[-8170,-3351]],
    [[-7865,-3564],[-7989,-3367]],
    [[-7704,-3644],[-7713,-3526],[-7789,-3448],[-7702,-3426]]
  ])p.hedge(edge,1.12)
  // Isolated standards and stream-side scrub. The OS leaves the
  // furlongs largely open. Hedge species and stem spacing are inferred.
  for(const edge of [
    [[-8607,-5501],[-8519,-5384],[-8448,-5312]],
    [[-8391,-5178],[-8344,-5161],[-8255,-5141]],
    [[-8378,-5034],[-8349,-4997],[-8313,-4950]],
    [[-8271,-4906],[-8254,-4892],[-8215,-4877]],
    [[-8143,-4884],[-8118,-4886],[-8077,-4867]],
    [[-7961,-4849],[-7919,-4839],[-7859,-4829]],
    [[-7747,-4825],[-7724,-4796],[-7699,-4740]],
    [[-8534,-4788],[-8454,-4786],[-8373,-4784]],
    [[-8180,-4734],[-8181,-4652],[-8185,-4552]],
    [[-8018,-4699],[-8039,-4701]],
    [[-8421,-4319],[-8310,-4317],[-8240,-4314]],
    [[-8119,-4129],[-8172,-4178]],
    [[-7712,-4548],[-7708,-4404]],
    [[-7853,-4465],[-7852,-4386]],
    [[-7920,-3780],[-7839,-3833]],
    [[-8318,-3709],[-8331,-3566]]
  ])p.line(edge,53,6,13)
  // SP4211. Isolated trees at the narrow ford, then the boundary
  // ditch through plots 405 and 410, with gaps at the crossing.
  for(const [a,b,h] of [[-8858,-4650,7],[-8848,-4671,9],[-8812,-4693,8],
    [-8772,-4697,7],[-8745,-4677,8],[-8709,-4689,10],[-8655,-4755,8],
    [-8622,-4766,10],[-8595,-4786,6],[-8570,-4771,9],[-8364,-4786,8],
    [-8283,-4817,6],[-8213,-4841,9],[-8689,-4983,10],[-8771,-4944,12],
    [-8893,-4473,11],[-8653,-4408,9],[-8582,-4363,12]])p.stand(a,b,h)
  // Allotments, plot 39. Narrow beds recede from the roadside.
  for(let i=0;i<12;i++){
    const z=-3532+i*8
    path([[-7706,z],[-7709-i*6,z-1]],5.36,{colour:i%2?'#838847':'#917555',height:.13})
  }
}

export function eynshamFarms(g){
  const p=parkPlanting(g,[hanboroughRoads,eynshamRoads,eynshamFarmRoads])
  cityFarm(p)
  fields(p)
}
