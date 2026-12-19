import {site} from '../../core/site.js'
import {broadleaf,tree,willow} from '../../landscape/trees.js'
import {parcel,path,lawn,gravel,pasture} from '../../landscape/cover.js'
import {run,face,sash,opening,door,stack,pediment,trim,iron,slate,oak,pi,sides} from '../central/highSouthStone.js'
import {range,house,barn,boundary,rubble,lime,tile,stoneSlate,thatch,brick} from './wolvercotHouses.js'
import {sluice} from '../../survey/worton.js'
import {bladonHeath} from './bladonHeath.js'

export const wortonViews=[
  ['Worton',-4791,-4843,55,5],
  ['Old Rectory, Worton',-4812,-4840,305,6],
  ['Rectory Farm, Worton',-4605,-4918,48,7],
  ['Kidlington Crossing',-2525,-5830,45,2],
  ['Yarnton Road Bridge',-4215,-5138.8,113,-9],
  ['Burleigh Farm',-6000,-6458,255,5],
  ['Bladon Heath',-4885,-7241,282,0],
  ['Cassington Bridge',-6218,-3673,168,-7]
]

// OS 25-inch SP4611 plots 122–126, c.1910. Cassington Parish Council,
// Local History (Worton), after VCH Oxon XII, Cassington. Old rectory
// enlarged about 1840, eastern farm dated 1808. EA 1 m DTM and DSM
// E445800–446950, N211100–211750: principal surviving ranges 7–9 m.
// Plot divisions follow the sheet. Sashes, porches, roof finishes and
// the division of the long cottage range into households are inferred.
function rectory(a,b,A,B,d,h,roof){
  const f=range(a,b,A,B,d,h,d*.42,rubble,roof)
  for(const k of sides){
    const x=k*f.w*.348
    sash(f,x,1.53,1.21,1.8)
    sash(f,x,h-1.11,1.15,1.48)
    opening(f.back,x,1.42,1.28,1.3)
    sash(f.back,x,h-1.1,1.08,1.38)
    stack(f,k*(f.w/2-.6),h+d*.395,-d/2,3,brick)
  }
  sash(f,0,h-1.11,1.09,1.46)
  door(f,0,1.14,2.37,'#33493e')
  door(f.back,0,.91,2.19)
  for(const k of sides)f.box(k*.83,1.36,.44,.18,2.72,.21,trim)
  f.box(0,2.7,.28,2.12,.18,.95,trim)
  pediment(face(f,0,.61),0,2.74,2.11,.53)
  return f
}
function village(g){
  // The lane turns sharply round the end of the western house.
  const old=rectory(-4836.9,-4835.8,-4820.5,-4842.5,6.08,5.37,slate)
  const returnWall=face(old,old.w/2,-3.05,pi/2)
  for(const y of [1.34,4.13])opening(returnWall,0,y,1.51,1.39,3)
  house(-4823.3,-4848.1,-4826.8,-4857.2,5.6,1,4.86,rubble,stoneSlate)
  barn(-4846,-4852.9,-4857.9,-4847.4,3.62,2.62)
  barn(-4870.9,-4840.7,-4877.8,-4836.4,4.31,3.15,stoneSlate)
  boundary([[-4840,-4835],[-4852,-4829],[-4858,-4841],[-4860,-4843],[-4882,-4829]],1.1)
  parcel([[-4840,-4834],[-4821,-4841],[-4816,-4827],[-4833,-4818]],lawn)
  path([[-4829,-4839],[-4826,-4831],[-4814,-4836],[-4812,-4840]],1.7)

  // Two small folds west of the long roadside range. A cross wing,
  // gable-fronted cottages and a barn with the access on its SE side.
  house(-4794.8,-4849.7,-4787.8,-4852.4,9.7,1,4.52,lime,tile)
  house(-4780.4,-4860.1,-4788.2,-4875.4,6.21,2,4.64,rubble,stoneSlate)
  barn(-4807.2,-4866.9,-4800.7,-4869.5,3.45,2.14)
  house(-4744.4,-4879.7,-4732.2,-4887.3,6.84,2,4.67,rubble,stoneSlate)
  barn(-4745,-4887.6,-4752.8,-4900,4.33,3.01,stoneSlate)
  barn(-4727.4,-4895.1,-4735.9,-4908.3,4.56,3.41)
  house(-4750.1,-4900.6,-4732.4,-4912.8,6.63,3,3.73,lime,thatch)
  house(-4732.1,-4913,-4710.8,-4927.7,6.41,3,4.71,rubble,stoneSlate)
  barn(-4776.3,-4905.5,-4766.8,-4912.1,5.17,3.1)
  boundary([[-4809,-4856],[-4815,-4873],[-4799,-4880],[-4795,-4882]],1.12)
  boundary([[-4770,-4900],[-4760,-4885],[-4751,-4871]],.94)
  boundary([[-4741,-4876],[-4732,-4881],[-4719,-4889],[-4704,-4898]],.95)
  path([[-4779,-4851],[-4795,-4879],[-4799,-4882]],2.34)
  path([[-4756,-4862],[-4748,-4874],[-4754,-4893],[-4758,-4905]],2.06)
  parcel([[-4740,-4896],[-4709,-4919],[-4700,-4905],[-4727,-4889]],pasture)

  // The farm court turns north across the end of the street. Preserve
  // the entrance between the narrow cartshed and the farmhouse yard.
  rectory(-4601.5,-4922.8,-4589.5,-4925.5,7.4,5.62,stoneSlate)
  house(-4592.8,-4939,-4604.4,-4936.4,5.63,1,4.34,rubble,tile)
  barn(-4611.8,-4925.3,-4605.4,-4926.5,2.88,2.28,tile)
  barn(-4629.4,-4934.5,-4633.1,-4950.1,9.08,4.25,stoneSlate)
  barn(-4659.7,-4923,-4635.9,-4928.1,5.31,3.43,stoneSlate)
  barn(-4654.8,-4899.8,-4633.3,-4904,6.1,3.16,tile)
  // A pair facing north with service doors into the orchard.
  house(-4660.5,-4900.3,-4672.3,-4897.8,7.29,2,4.54,rubble,stoneSlate)
  barn(-4672.5,-4897.7,-4689.7,-4893.8,6.12,3.25,stoneSlate)
  boundary([[-4626,-4910],[-4607,-4914],[-4592,-4918],[-4585,-4920]],1.04)
  boundary([[-4627,-4939],[-4610,-4943],[-4586,-4946],[-4583,-4933]],1.21)
  parcel([[-4661,-4932],[-4634,-4939],[-4625,-4915],[-4656,-4908]],gravel)
  path([[-4625,-4913],[-4628,-4921],[-4627,-4933]],3.22)
  const orchard=[[-4657,-4896],[-4584,-4913],[-4547,-4924],[-4542,-4890],
    [-4567,-4879],[-4603,-4873],[-4648,-4865]]
  parcel(orchard,lawn)
  for(const [a,b,h] of [[-4654,-4890,5],[-4640,-4881,5.2],[-4624,-4884,6],[-4619,-4901,5.2],
    [-4604,-4892,6.4],[-4596,-4907,5.7],[-4577,-4897,5.1],[-4567,-4907,5.7],[-4552,-4911,4.8],
    [-4667,-4874,5.2],[-4678,-4869,5.7],[-4690,-4887,6.2],[-4661,-4882,6.7]])broadleaf(g,a,b,h,true)
  for(const [a,b,h] of [[-4809,-4880,10],[-4839,-4863,13],[-4807,-4822,9],[-4860,-4820,11],
    [-4786,-4839,8],[-4750,-4861,7],[-4703,-4892,8],[-4664,-4942,12],[-4582,-4911,9],
    [-4630,-4867,13],[-4547,-4889,14],[-4574,-4939,10]])tree(g,a,b,h)
}

// OS 25-inch SP 45 12, Burleigh Farm, plots 232–3. Open court off
// the drive with a long northern range. Internal use conjectural.
function burleigh(g){
  house(-6018,-6443,-6024.7,-6459.8,6.52,1,4.88,rubble,stoneSlate)
  barn(-6031,-6438,-6024.7,-6440.5,4.22,3.21)
  barn(-6061.7,-6446.5,-6032.3,-6458.4,6.78,4.5,stoneSlate)
  barn(-6040.4,-6454,-6034.7,-6439.9,4.53,3,tile)
  barn(-6038.5,-6474,-6024.8,-6479.7,4.76,3.12)
  boundary([[-6040,-6424],[-6044,-6434],[-6035,-6438]],1.09)
  boundary([[-6039,-6484],[-6000,-6499],[-5991,-6473]],1.19)
  boundary([[-6015,-6465],[-5995,-6472]],.84)
  parcel([[-6039,-6473],[-5993,-6491],[-5989,-6471],[-6017,-6460]],pasture)
  parcel([[-6057,-6447],[-6013,-6464],[-6001,-6440],[-6046,-6422]],gravel)
  for(const [a,b,h] of [[-5998,-6493,13],[-6014,-6489,11],[-6046,-6459,10],
    [-6053,-6422,10],[-6030,-6423,11],[-6018,-6432,7],[-6003,-6434,12]])broadleaf(g,a,b,h)
}

// OS SP4409 marks a footbridge, two sluices and a small fall. Plank
// widths, tool marks and the arrangement of the lifting gear inferred.
function millBridge(){
  const f=run(...sluice.west,...sluice.east),y=-2.13-f.height
  for(let i=-14;i<=14;i++)f.box(i*f.w/29,y-.076,0,f.w/29-.009,.152,2.03,i%3?'#897154':'#826e56')
  for(const k of sides){
    f.box(0,y-.263,.69*k,f.w+.17,.28,.23,oak)
    f.box(0,y+1.06,.96*k,f.w+.11,.11,.11,oak)
    f.box(0,y+.51,.96*k,f.w,.082,.074,oak)
    for(const x of [-3.76,-1.89,0,1.89,3.76])f.box(x,y+.35,.96*k,.12,1.4,.12,oak)
    f.obstacle(0,.96*k,f.w,.12)
    for(const j of sides)f.box(k*2.93,y-1.83,.75*j,.24,3.43,.24,oak)
    const u=k*1.37
    f.box(u,y-.91,1.59,.22,4.85,.34,oak)
    f.box(u*.54,y+.36,1.59,.07,2.41,.092,iron)
    f.cyl(u*.54,y+1.46,1.59,.22,.22,.055,iron,12)
  }
  f.box(0,y+1.25,1.58,3.2,.28,.38,oak)
  for(let i=0;i<7;i++)f.box(0,y-.63-i*.259,1.58,2.56,.25,.18,'#665039')
}

// SP 48 11–13. Two named crossings north of the turnpike, then
// the farm lane over the Witney branch. Show the leaves folded onto
// the verges. Gate patterns and paint inferred, train paths unchanged.
function levelGates(a,b,angle,width,reach){
  const white='#e1dac3'
  for(const k of sides){
    const x=k*reach
    const f=site(0,0,a+x*Math.cos(angle),b+x*Math.sin(angle),angle)
    const z=k*(width/2+.72),end=width-.13
    for(const j of sides){
      f.box(0,.62,z*j,.25,2.36,.25,white)
      f.box(0,1.74,z*j,.29,.091,.29,iron)
      f.obstacle(0,z*j,.26,.26)
    }
    for(const u of [.22,end])f.box(k*u,.85,z,.118,1.32,.137,white)
    for(const y of [.27,.6,.93,1.26])f.box(k*width/2,y,z,width,.089,.083,white)
    f.beam(k*.22,.23,z,k*end,1.34,z,.086,white)
    f.beam(k*.22,1.34,z,k*end,.23,z,.086,white)
    f.cyl(k*width/2,.84,z,.235,.235,.112,'#a7392b',15,0,pi/2)
    f.obstacle(k*width/2,z,width,.16)
  }
}

export function worton(g){
  bladonHeath(g)
  levelGates(-2484,-6627,-.35,5.7,8.4)
  levelGates(-2499,-5855,-.708,5.23,10.1)
  levelGates(-2506,-5528,.73,7.84,12.1)
  levelGates(-5126,-3899,.84,2.94,6.9)
  village(g)
  burleigh(g)
  millBridge()
  // The open flood meadows meet denser lines of pollards at the
  // millstream, the wharf end of the cut and the old flood channel.
  for(const [a,b,h] of [[-6209,-3714,9],[-6222,-3701,7],[-6200,-3652,8],
      [-6217,-3637,7],[-6196,-3611,10],[-6224,-3566,8],[-6206,-3540,7],
      [-6221,-3506,10],[-6191,-3468,8],[-6168,-3439,6],[-6085,-3374,9],
      [-6035,-3337,11],[-5978,-3322,9],[-6525,-3419,9],[-6563,-3459,7],
      [-6606,-3536,8],[-6636,-3569,10],[-6660,-3605,8],[-6710,-3631,9],
      [-6312,-3529,7],[-6270,-3471,8],[-6222,-3446,9],[-6131,-3335,9],
      [-3861,-7286,8],[-3808,-7260,7],[-3796,-7276,7],[-3687,-7292,9],
      [-3521,-7319,9],[-3409,-7343,7],[-3242,-7379,8],[-3172,-7358,7]])willow(g,a,b,h)
  for(const [a,b,h] of [[-4267,-5124,12],[-4280,-5100,11],[-4349,-5106,10],
      [-4168,-5180,9],[-4132,-5188,12],[-4190,-5201,13],[-4237,-5184,10],
      [-4300,-5214,9],[-4308,-5186,11],[-4280,-5198,10],[-4192,-5106,8],
      [-4251,-5207,9],[-4155,-5159,10],[-4101,-5230,8],[-4012,-5351,10],
      [-5350,-4879,12],[-5024,-4993,13],[-4862,-5025,13],[-4810,-4901,10],
      [-4740,-4861,9],[-4710,-4880,12],[-4763,-4834,11],[-4789,-4826,9],
      [-6240,-3678,11],[-6182,-3704,10],[-6167,-3682,9]])broadleaf(g,a,b,h,true)
}
