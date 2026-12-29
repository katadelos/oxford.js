import {face,run,door,pitch,opening,stack,slate,trim,oak,pi,sides} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {tree,standard} from '../../landscape/trees.js'
import {parcel,path,lawn,gravel,clay} from '../../landscape/cover.js'
import {house,outbuilding,shell,boundary,sash,belt,stone,lime,brick,buff,tile,green} from '../east/oldHeadingtonFabric.js'
import {stLawrence,stDenys} from './appletonChurch.js'

// NLS OS 25-inch Berkshire SP4401, Appleton in 1903. The lawn, the
// separate stable range and the narrow approach from the church gate
// fix the orientation before Blow and Billerus' 1924 work. POX0071320:
// tall sashes on the garden gable but a short pair in the return.
// POX0071322: one low lean-to and a projecting glazed garden room.
// The front is partly hidden by trees on the POX0071323 thumbnail.
function manor(s){
  const g=run(-6638.2,4979.8,-6653.8,4995.9)
  const {front,rear,ends}=streetRange({id:'appleton/manor',period:1903,
    source:'OS SP4401, plot 127. POX0071320, 22, 23. NHLE 1198061, pre-1924 fabric.',
    inferred:'Garden projection, flues, spacing of timber framing, height and rear windows.',
    depth:8.16,eaves:5.84,wall:material('rubble',stone),roof:{rise:4.05,cover:tile},gableEnds:sides},g)
  for(const [x,n] of [[-9.31,2],[-5.53,2],[-1.18,3],[8.02,3]]){
    for(const y of [1.58,4.46]){
      front.opening({id:'hall-'+x+'-'+y,x,y,width:n*.63,height:1.49,lights:n,rows:3,kind:'square'})
      front.box(x,y+.849,.058,n*.63+.39,.19,.26,trim)
    }
  }
  for(const [id,y,w,h] of [['garden',1.63,1.46,1.96],['chamber',4.53,1.28,1.71]]){
    ends[1].opening({id,x:-.23,y,width:w,height:h,kind:'sash',lights:3,rows:4,trim:lime})
    ends[1].box(-.23,y+h/2+.1,.064,w+.36,.2,.21,brick)
  }
  ends[-1].opening({id:'roof',x:0,y:6.94,width:1.14,height:.98,kind:'casement',lights:2})
  for(const x of [-8.38,-4.06,.42,9.84]){
    rear.opening({id:'rear-'+x,x,y:4.6,width:1.19,height:1.51,kind:'sash',lights:3})
  }
  rear.door({id:'yard',x:.42,width:1.06,height:2.19,sill:.1,paint:green})
  rear.opening({id:'return',x:9.84,y:1.4,width:1.09,height:1.13,kind:'casement',lights:2})
  stack(g,-9.56,9.14,-4.08,3,brick)
  stack(g,5.77,9.32,-4.08,4,stone)
  // The projecting storey and its window are carried separately.
  // Keep the shadow under the sill continuous across the three faces.
  const porch=face(g,3.1,2.69)
  porch.box(0,.91,-1.37,3.86,3.65,2.74,stone)
  porch.block(0,-1.37,3.86,2.74)
  door(porch,0,1.29,2.34,oak)
  porch.box(0,4.14,-1.13,4.13,2.83,3.18,lime)
  for(const y of [2.75,3.27,5.34])porch.box(0,y,-1.1,4.23,.17,3.27,oak)
  for(let j=-5;j<=5;j++){
    if(Math.abs(j)>=3)porch.box(j*.397,4.06,.478,.111,2.69,.13,oak)
    for(const k of sides)porch.box(k*2.043,4.06,j*.294-1.029,.13,2.69,.111,oak)
  }
  for(const k of sides){
    porch.beam(k*.78,2.72,.415,k*.78,3.26,.937,.139,oak)
    porch.beam(k*2.16,5.49,.701,0,7.72,.701,.139,oak)
    opening(face(porch,k*.948,.752,k*.71),0,4.21,.599,1.48,1,2,oak)
  }
  porch.box(0,4.16,.712,1.62,1.86,.534,oak)
  opening(face(porch,0,.981),0,4.21,1.46,1.48,3,2,oak)
  for(const y of [3.31,5.07])porch.box(0,y,.766,2.27,.126,.794,oak)
  pitch(face(porch,0,-1.435,pi/2),0,5.5,0,4.13,4.24,2.12,tile,lime)
  const yard=face(g,5.96,-11.81,pi)
  yard.box(0,1.02,-1.82,7.99,3.69,3.65,stone)
  yard.block(0,-1.82,7.99,3.65)
  yard.box(0,3.27,-1.82,8.36,.139,4.19,tile,0,0,.288)
  for(const x of [-2.17,1.97])opening(yard,x,1.36,1.36,1.16,2)
  const glass=face(yard,-2.89,1.87)
  glass.box(0,.18,-.94,3.27,.87,1.88,stone)
  glass.block(0,-.94,3.27,1.88)
  opening(glass,0,1.58,3.04,1.91,6,2,oak)
  for(const k of sides)opening(face(glass,k*1.54,-.94,k*pi/2),0,1.58,1.78,1.91,3,2,oak)
  pitch(face(glass,0,-.94,pi/2),0,2.58,0,2,3.27,.61,slate,buff)
  // The kitchen return stands behind the hall.
  const wing=face(g,-3.66,-14.51,pi/2)
  wing.w=12.7
  shell(wing,5.03,4.89,2.76,stone,slate)
  for(const x of [-3,0,3])opening(wing,x,1.66,1.36,1.51,2)
  stack(wing,-5.54,7.04,-2.515,2,brick)
  outbuilding(-6611,4988,-6574,4975,4.17,3.51)
  parcel([[-6724,5000],[-6677,4968],[-6629,4957],[-6615,4999],[-6635,5035],[-6687,5013]],lawn)
  path([[-6728,5001],[-6695,4987],[-6666,4986],porch.survey(0,.26)],2.42)
  path([[-6634,4959],[-6623,4969],[-6614,4993],[-6611,5015]],2.27)
  belt(s,[[-6712,5003],[-6680,5012],[-6659,5027],[-6641,5033]],11.8,14)
  tree(s,-6662,4977,10.7)
  tree(s,-6678,4993,11.4)
}

// Rectory (NHLE 1368540). The front wall bends round the lawn to
// free the turn by the pound. The road-side service range is much lower.
function rectory(){
  const f=run(-6868.8,5116.2,-6857,5106.1)
  shell(f,8.24,6.11,4.11,lime,tile)
  door(f,0,1.17,2.72,green)
  for(const x of [-4.83,0,4.83]){
    if(x)sash(f,x,1.86,1.31,1.83,3)
    sash(f,x,4.73,1.27,1.52,3)
  }
  for(const k of sides){
    stack(f,k*7.09,9.66,-4.12,3,stone)
    const p=face(f,k*3.25,-.51)
    p.box(0,6.961,-.76,1.74,1.66,1.55,lime)
    opening(p,0,7.12,1.16,1.01,2)
    p.box(0,7.881,-.97,1.97,.119,2.18,tile,0,0,.31)
  }
  house(-6853.4,5090.4,-6875.9,5071.2,5.31,4.69,2.88,brick,2)
  outbuilding(-6894,5119,-6882,5110,5.14,3.19)
  parcel([[-6899,5127],[-6866,5078],[-6798,5129],[-6844,5163]],lawn)
  boundary([[-6913,5114],[-6882,5142],[-6855,5156]],1.67)
  boundary([[-6851,5159],[-6844,5162],[-6828,5151],[-6812,5139],
    [-6803,5129],[-6800,5117],[-6806,5100],[-6826,5078]],1.67)
  path([[-6854,5168],[-6853,5141],f.survey(0,0)],2.07)
}

// OS SP 44 01. Work from the hatched fronts and the blank yards.
// Domestic elevations and heights provisional, using the Northmoor and
// Standlake cottage types. The map does not establish a publican or
// a sign. Keep the rear range of the Thatched Tavern off the road.
function village(s){
  house(-6681,4632,-6638,4639,4.12,3.89,2.52,stone,5)
  house(-6656,4669,-6647,4669,4.9,4.53,2.27)
  outbuilding(-6656,4681,-6657,4672,3.9)
  house(-6651,4710,-6651,4719,5.58,4.48,2.48)
  house(-6641,4732,-6641,4741,8.17,5.04,2.82,brick)
  outbuilding(-6655,4754,-6655,4741,4.14)
  outbuilding(-6641,4753,-6650,4753,3.1)
  // Plot 82 opposite Yewtree Cottage.
  house(-6628,4762,-6634,4773,7.66,3.67,3.86,stone,1,'thatch')
  outbuilding(-6630,4771,-6623,4774,4.54)
  house(-6604,4751,-6595,4747,4.5,3.93,2.66,stone,1,'thatch')
  outbuilding(-6590,4737,-6584,4746,5.34)
  house(-6681,4787,-6665,4778,6.43,4.62,2.88)
  outbuilding(-6665,4781,-6651,4770,3.2)
  house(-6694,4800,-6682,4793,4.54,4.28,2.36)
  outbuilding(-6755,4797,-6738,4793,6.77)
  house(-6733,4821,-6712,4810,5.52,4.41,2.61,stone,2)
  house(-6738,4835,-6726,4826,4.48,4.09,2.35)
  // Three ranges within the eastern yard. P.O. immediately behind
  // the school. The broad gap at its rear is the cart entrance.
  house(-6662,4807,-6644,4812,4.31,4.47,2.59,brick,2)
  outbuilding(-6623,4808,-6624,4796,6.72)
  house(-6635,4833,-6656,4828,4.96,4.14,2.39,stone,2)
  house(-6665,4850,-6679,4844,8.75,5.21,3.24,brick)
  outbuilding(-6677,4864,-6672,4851,4.84)
  const school=run(-6706.1,4860.9,-6688.1,4873.6)
  shell(school,6.44,4.31,3.52,stone,slate)
  for(const x of [-8.37,-4.37,-.37,3.63])opening(school,x,2.28,2.01,2.53,4,2)
  door(school,8.45,1.31,2.54,green)
  stack(school,5.95,7.47,-3.22,2,brick)
  boundary([[-6688,4865],[-6682,4853],[-6664,4862],[-6656,4844]],.98)
  parcel([[-6704,4836],[-6687,4834],[-6666,4848],[-6681,4865],[-6700,4855]],gravel)
  house(-6652,4918,-6658,4913,5.24,4.38,2.55)
  // Church Road and the green, then the long strip into the lane.
  parcel([[-6733,4898],[-6733,4887],[-6720,4872],[-6706,4879],[-6702,4901],[-6710,4907]],lawn)
  outbuilding(-6667,4909,-6671,4906,5.4,4.41)
  house(-6718,4949,-6684,4919,8.9,4.84,3.04,stone,3)
  outbuilding(-6731,4961,-6718,4949,5.1)
  house(-6732,4926,-6732,4939,4.4,4.13,2.49)
  // Smithy, chapel and Bell Cottage west of the school.
  outbuilding(-6751,4872,-6735,4862,6.36,3.87)
  outbuilding(-6742,4860,-6750,4845,3.26)
  house(-6758,4847,-6764,4821,5.11,4.32,2.41,stone,3)
  house(-6793,4844,-6768,4840,6.08,4.36,2.96,stone,3)
  house(-6829,4854,-6834,4856,8.5,4.29,2.65)
  house(-6826,4873,-6808,4867,5.59,3.91,2.95,stone,2,'thatch')
  outbuilding(-6799,4881,-6785,4874,4.3)
  house(-6772,4893,-6754,4886,4.49,4.77,2.54,brick,2)
  house(-6842,4858,-6859,4862,7.3,4.62,2.98,stone,2)
  house(-6754,4884,-6750,4893,4.09,4.58,2.39)
  const chapel=run(-6820,4860,-6832,4866)
  shell(chapel,7.04,4.99,3.23,brick,slate)
  for(const x of [-3.69,3.69])opening(chapel,x,2.31,1.34,2.84,2,3)
  door(chapel,0,1.39,2.39,green)
  path([[-6740,4916],[-6758,4916],[-6780,4928],[-6796,4922],[-6808,4910]],3.29,clay)
  house(-6797,4908,-6776,4899,6.84,5.38,3.08,stone,2)
  outbuilding(-6800,4908,-6818,4916,4.38)
  belt(s,[[-6832,4909],[-6815,4929],[-6785,4959]],10,12)
  house(-6785,4998,-6776,4989,8.81,4.73,3.09)
  outbuilding(-6797,4979,-6785,4966,5.44)
  outbuilding(-6763,5021,-6767,5009,4.67)
  house(-6760,5040,-6753,5059,5.84,4.75,2.95,stone,2)
  house(-6775,5061,-6781,5047,5.03,4.32,2.71)
  house(-6789,5082,-6778,5073,8.84,5.53,3.04,buff)
  house(-6789,5101,-6813,5073,5.58,4.48,2.6,brick,3)
  outbuilding(-6829,5068,-6804,5091,4.62)
  // East lane around plot 126.
  house(-6766,5102,-6758,5102,14.83,5.15,3.1)
  outbuilding(-6766,5098,-6711,5103,3.13,2.59)
  house(-6755,5150,-6742,5146,5.77,4.44,2.58)
  house(-6740,5142,-6718,5120,5.26,4.54,2.58,stone,2)
  outbuilding(-6711,5120,-6707,5132,4.75)
  house(-6639,5123,-6649,5121,13.33,4.72,2.81)
  house(-6615,5127,-6635,5122,4.31,4.56,2.25,stone,2)
  house(-6592,5123,-6612,5125,5.36,4.47,2.41,brick,2)
  outbuilding(-6592,5128,-6584,5156,3.81)
  house(-6570,5112,-6581,5116,4.16,4.26,2.62)
  outbuilding(-6570,5122,-6582,5120,5.89)
  house(-6558,5105,-6548,5120,8.08,4.71,3.05)
  outbuilding(-6539,5121,-6524,5114,7.66)
  path([[-6542,5106],[-6530,5126],[-6519,5147],[-6500,5151]],2.61)
  // Bampton Poor Farm, Charity Farm and the Three Horseshoes.
  house(-6856,5147,-6846,5141,7.63,4.91,2.92)
  outbuilding(-6910,5157,-6898,5167,4.03)
  house(-6908,5178,-6895,5171,4.83,4.59,2.57)
  house(-6812,5154,-6829,5164,6.41,4.28,2.24,stone,2)
  outbuilding(-6818,5163,-6810,5192,4.49)
  house(-6741,5176,-6737,5190,7.39,4.12,2.34)
  outbuilding(-6744,5215,-6736,5211,6.46)
  house(-6952,5230,-6931,5214,5.29,4.45,2.5,stone,2)
  outbuilding(-6982,5215,-6958,5236,5.34,4.59)
  outbuilding(-6998,5204,-7002,5188,5.46)
  outbuilding(-6976,5194,-6963,5184,5.77)
  house(-6921,5223,-6933,5234,5.09,4.35,2.44)
  house(-6956,5246,-6970,5257,6.8,4.71,2.86)
  outbuilding(-6962,5251,-6947,5264,4.61)
  house(-6699,5291,-6704,5272,5.73,4.92,2.8)
  outbuilding(-6716,5267,-6706,5281,4.15)
  tree(s,-6802,5046,12.79)
  tree(s,-6854,5142,9.67)
}

// Eaton SP 44 03. The manor farmyard is separated from the house by
// the orchard. Keep the east and west sides of the southern fold open
// to the drive from the Eight Bells. Footprints generalised from the OS.
function eaton(s){
  house(-6150,3212,-6125,3202,7.04,5.46,3.28,stone,2)
  house(-6153,3240,-6139,3234,4.88,4.96,2.76)
  outbuilding(-6187,3237,-6194,3222,4.1)
  outbuilding(-6210,3246,-6222,3221,5.68,4.04)
  outbuilding(-6206,3205,-6229,3213,3.81)
  outbuilding(-6203,3241,-6190,3237,3.47)
  outbuilding(-6225,3116,-6180,3104,5.79,3.61)
  outbuilding(-6176,3111,-6167,3139,9.35,4.53)
  outbuilding(-6219,3136,-6174,3123,5.29)
  outbuilding(-6160,3144,-6179,3149,4.75)
  outbuilding(-6142,3136,-6125,3131,7.94)
  path([[-6208,3259],[-6200,3238],[-6183,3217],[-6175,3194],[-6183,3143]],3.04)
  parcel([[-6226,3113],[-6175,3102],[-6158,3141],[-6216,3151]],clay)
  belt(s,[[-6198,3161],[-6189,3200]],6.9,9)
  belt(s,[[-6158,3165],[-6150,3195]],6.8,10)
  house(-6191,3265,-6197,3259,5.26,4.21,2.6)
  house(-6224,3295,-6242,3288,5.53,4.88,2.44,stone,2)
  house(-6253,3306,-6265,3303,4.64,4.32,2.47)
  outbuilding(-6253,3331,-6280,3316,3.34)
  outbuilding(-6281,3350,-6240,3365,5.13)
  house(-6292,3287,-6308,3292,7.15,4.55,2.37)
  outbuilding(-6364,3329,-6382,3322,6.47)
  outbuilding(-6392,3328,-6396,3348,5.12)
  outbuilding(-6363,3331,-6370,3351,4.52)
  house(-6178,3308,-6199,3298,4.14,4.41,2.58)
  outbuilding(-6202,3319,-6197,3302,4.36)
  outbuilding(-6198,3343,-6171,3353,4.22)
  outbuilding(-6153,3301,-6127,3312,17.9,4.33)
  outbuilding(-6142,3341,-6124,3347,8.15)
  path([[-6074,3299],[-6094,3338],[-6139,3322],[-6190,3307]],3.29)
  tree(s,-6222,3251,10)
  tree(s,-6271,3298,9.2)
}

// Sandhills, Tubney Manor Farm and Bessels Leigh Manor as marked
// in SP4400 and SP4501. The last is the later house west of the drive,
// not the lost quadrangles beside St Lawrence. Elevations conjectural.
function farms(s){
  house(-7553,5858,-7566,5851,6.46,4.92,2.57)
  outbuilding(-7541,5858,-7550,5851,4.72)
  outbuilding(-7427,5505,-7421,5496,5.2,4.5)
  outbuilding(-7274,5355,-7264,5345,5.96)
  house(-6327,5531,-6340,5539,6.32,5.16,3.24)
  outbuilding(-6293,5563,-6268,5546,5.34,4.29)
  outbuilding(-6277,5543,-6282,5515,6.09)
  outbuilding(-6311,5558,-6329,5538,4.69)
  house(-6432,5679,-6423,5669,5.33,4.12,2.35)
  path([[-5750,5329],[-5734,5354],[-5715,5399],[-5701,5440],[-5724,5449]],3.43)
  house(-5719,5452,-5743,5471,12.45,7.06,4.51,buff,2,'villa')
  house(-5731,5434,-5740,5441,14.12,6.11,4.26)
  outbuilding(-5769,5381,-5752,5372,5.73)
  outbuilding(-5744,5370,-5732,5364,4.54)
  belt(s,[[-5781,5460],[-5766,5496],[-5725,5517]],11,16)
}

// Oxfordshire 25-inch SP4202. The Red Lion returns at right angles
// to the road. Keep the small footprint of the smithy and carry the
// hollow lane behind it to the ford. Cottages and farm elevations inferred.
function northmoor(s){
  house(-9184,3629,-9168,3631,7.04,4.73,2.75,stone)
  house(-9134,3620,-9119,3619,5.33,4.22,2.77,stone,1,'thatch')
  outbuilding(-9128,3609,-9128,3605,7.5)
  const lion=house(-9090,3638,-9091,3612,7.11,5.31,3.07,stone,2)
  const end=face(lion,-lion.w/2,-3.555,-pi/2)
  for(const x of [-1.6,1.6])for(const y of [1.47,4.03])opening(end,x,y,1.33,1.28,2)
  end.box(0,3,.07,6.96,.12,.15,buff)
  parcel([[-9098,3641],[-9091,3638],[-9081,3635],[-9080,3644],[-9098,3646]],clay)
  house(-9083,3628,-9053,3625,4.49,4.11,2.79,stone,3)
  outbuilding(-9101,3613,-9106,3590,4.92)
  outbuilding(-9122,3591,-9101,3588,7.84)
  house(-9061,3532,-9039,3534,9.97,5.82,3.47,buff,1,'villa')
  path([[-9054,3629],[-9058,3575],[-9086,3571],[-9070,3556],[-9063,3520],[-9041,3514]],2.42)
  boundary([[-9085,3575],[-9022,3570],[-9019,3507],[-9091,3510],[-9090,3561]],1.2)
  house(-8979,3642,-8979,3626,5.4,5.2,2.49)
  outbuilding(-8986,3645,-8976,3646,3.93)
  outbuilding(-8971,3597,-8959,3593,4.94)
  house(-8934,3606,-8938,3599,5.13,4.35,2.49)
  outbuilding(-8929,3554,-8928,3571,6.07,3.49)
  outbuilding(-8918,3574,-8910,3572,5.76,3.39)
  house(-8861,3534,-8850,3530,13.79,5.01,3.06,brick)
  house(-8839,3518,-8822,3507,4.69,4.28,2.24)
  outbuilding(-8817,3505,-8801,3496,7.59)
  outbuilding(-8804,3502,-8798,3509,3.27)
  house(-8803,3565,-8832,3575,3.83,4.37,2.34,stone,3)
  outbuilding(-8805,3569,-8801,3587,4.1)
  // Glebe Farm's two yards open in different directions.
  outbuilding(-8853,3617,-8833,3609,8.41,4.32)
  outbuilding(-8854,3618,-8850,3641,4.28)
  outbuilding(-8832,3610,-8826,3631,5)
  house(-8822,3653,-8844,3660,6.37,4.96,3.24,stone)
  outbuilding(-8904,3667,-8875,3660,4.61)
  outbuilding(-8881,3685,-8890,3667,4.28)
  outbuilding(-8868,3682,-8843,3677,4.92,3.74)
  house(-8934,3700,-8919,3699,12,5.3,3.07,buff)
  outbuilding(-8948,3748,-8926,3741,6.3,4.03)
  path([[-8812,3629],[-8817,3642],[-8865,3653],[-8918,3663],[-8921,3694]],2.79,clay)
  parcel([[-8855,3613],[-8832,3607],[-8816,3634],[-8848,3646]],clay)
  house(-8694,3517,-8684,3515,6.04,4.68,2.59)
  outbuilding(-8712,3467,-8708,3479,5.49)
  house(-8450,3267,-8430,3257,6.78,4.71,2.28)
  outbuilding(-8449,3258,-8459,3234,5.46)
  house(-8239,3078,-8223,3059,6.34,4.84,3)
  outbuilding(-8248,3056,-8233,3036,5.7,4.12)
  tree(s,-9102,3627,9.6)
  tree(s,-8980,3577,11.41)
  tree(s,-8843,3595,9.69)
  // West End above the ferry and the farm by the lower lane.
  house(-8612,2185,-8629,2201,6.25,4.53,2.76,stone,2)
  outbuilding(-8633,2200,-8656,2182,5.04)
  house(-8534,2293,-8525,2278,6.47,4.24,2.79)
  house(-8480,2243,-8475,2229,5.07,4.47,2.32)
  house(-8438,2261,-8455,2259,6.73,4.57,2.68)
  house(-8380,2249,-8361,2250,6.1,4.9,2.68)
  house(-8089,2559,-8086,2538,5.83,5.33,2.84)
  outbuilding(-8077,2544,-8077,2528,4.81)
  outbuilding(-8058,2488,-8042,2489,5.22)
  outbuilding(-8090,2731,-8070,2738,6.22)
}

// SP 44 01 and 42 02. Fruit symbols in 74 and 94 either side of
// the long open strips. Keep the orchard in 95 clear of the yard drive.
// Positions generalised to the printed rows. Heights and fruit inferred.
function orchardCloses(s){
  for(const [height,points] of [
    // SP4401, plot 84. The rows shorten against the school yard.
    [5.4,[[-6627,4865],[-6647,4884],[-6627,4884],[-6608,4884],
      [-6609,4921],[-6588,4920]]],
    [5.2,[[-6912,4671],[-6893,4674],[-6869,4677],[-6911,4690],[-6891,4691],
      [-6869,4690],[-6893,4712],[-6871,4710],[-6851,4726],[-6888,4731],
      [-6870,4749],[-6854,4750],[-6884,4770],[-6869,4786],[-6851,4798]]],
    [4.6,[[-6689,4664],[-6668,4665],[-6688,4683],[-6671,4684],[-6686,4704],
      [-6669,4705],[-6682,4725],[-6667,4724]]],
    [5.7,[[-6836,4930],[-6814,4933],[-6814,4950],[-6796,4951],[-6771,4953],
      [-6769,4970],[-6942,5183],[-6924,5181],[-6897,5184],[-6866,5219],
      [-6870,5237],[-6822,5218],[-6808,5231],[-6818,5248],[-6789,5223]]],
    [5.1,[[-9087,3585],[-9071,3579],[-9051,3586],[-9036,3590],[-9033,3578],
      [-9016,3581],[-8902,3551],[-8893,3558],[-8837,3702],[-8848,3713],
      [-8829,3739],[-8809,3724],[-8791,3726],[-8804,3741]]]
  ])for(const [a,b] of points)standard(s,a,b,height,'orchard')
}

export function appleton(s){
  stLawrence(s)
  manor(s)
  rectory()
  village(s)
  eaton(s)
  farms(s)
  stDenys(s)
  northmoor(s)
  orchardCloses(s)
}
