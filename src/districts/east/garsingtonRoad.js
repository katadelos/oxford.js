import {house,outbuilding,brick,stone} from './oldHeadingtonFabric.js'

export const garsingtonRoadViews=[
  ['Garsington Road fork',4760,3173,104,3],
  ['Northfield Farm',5427,3168,9,4],
  ['Great Leys Farm',5929,4169,232,5],
  ['Kiln Farm',6265,3920,303,5],
  ['Garsington nursery',6322,3707,35,4]
]

// NLS OS 25-inch, SP 55 03 to SP 57 02, c.1910. Ranges from the
// shaded footprints. Use of individual wings, walling and roofs inferred.
function farms(){
  // Cottage on the western branch and the yard south of parcel 32.
  house(4584,3160,4598,3158,6,4.7,2.5,brick,2)
  house(5232,3208,5225,3207,9,4.8,2.7)
  outbuilding(5204,3190,5229,3195,6,3.6)
  outbuilding(5230,3219,5226,3218,6,2.6)
  outbuilding(5242,3209,5233,3207,5,2.8)
  // Northfield has an orchard between the yard and detached cottage.
  house(5474,3000,5487,3002,6,4.9,2.6)
  outbuilding(5467,2990,5474,2951,6,3.5)
  outbuilding(5472,2970,5484,2972,7,3.8)
  outbuilding(5492,2981,5495,2968,6,3)
  outbuilding(5500,2971,5514,2974,4,2.7)
  house(5431,3208,5443,3210,8,4.9,2.7,brick)
  // The two isolation hospital compounds west of Great Leys.
  house(5341,4095,5354,4082,8,3.5,2.7,brick)
  outbuilding(5411,4081,5427,4101,6,3.4,2.5,brick)
  outbuilding(5331,4170,5340,4165,12,3.4,1.8,brick)
  outbuilding(5368,4165,5356,4139,6,3.3,2.2,brick)
  outbuilding(5574,3953,5591,3964,6,3.2)
  // Great Leys Farm, group around a diagonal court.
  house(5878,4190,5892,4179,14,4.9,2.7)
  outbuilding(5894,4218,5907,4207,5,3)
  outbuilding(5906,4230,5931,4210,5,3.4)
  outbuilding(5914,4197,5895,4174,6,4)
  outbuilding(5883,4196,5896,4211,4,3.3)
  outbuilding(5948,4225,5958,4219,6,2.7)
  // Kiln Farm and its detached northern group.
  house(6201,3890,6211,3898,8,5,2.6)
  outbuilding(6214,3905,6231,3918,6,3.1)
  outbuilding(6221,3888,6231,3877,6,3.8)
  outbuilding(6231,3883,6251,3897,6,3.4)
  outbuilding(6236,3902,6229,3911,7,3.5)
  outbuilding(6260,3828,6266,3831,7,2.7)
  outbuilding(6269,3828,6277,3813,5,3)
  outbuilding(6283,3831,6291,3835,9,2.6)
}

function nursery(){
  // Parcel 22 and the small groups flanking the nursery. The long
  // unshaded beds between them are left open.
  house(6151,3508,6156,3519,6,4.5,2.6)
  house(6265,3630,6274,3636,6,4.5,2.3,brick)
  outbuilding(6283,3632,6290,3622,4,2.6)
  house(6304,3632,6315,3639,6,4.8,2.5,brick)
  outbuilding(6324,3639,6332,3644,5,2.5)
  outbuilding(6300,3653,6308,3658,7,2.9)
  house(6315,3687,6323,3695,6,4.6,2.3,brick)
  house(6330,3706,6337,3712,6,4.7,2.6)
  house(6345,3718,6351,3723,6,4.7,2.6,brick)
  house(6357,3725,6373,3737,6,4.6,2.7,stone,2)
  house(6327,3726,6307,3713,7,4.8,2.5,brick,2)
  outbuilding(6349,3775,6320,3758,8,3.2)
  house(6401,3750,6412,3757,7,4.5,2.6)
  outbuilding(6463,3761,6477,3740,5,2.6)
}

export function garsingtonRoad({wood,stand,hedge}){
  farms()
  nursery()
  // Existing field survey supplies the long enclosure sides. Fill the
  // missing orchard, yard and allotment returns. Gate positions inferred.
  for(const line of [
    [[5460,3016],[5510,3024]],[[5460,3016],[5427,3188],[5483,3198]],
    [[5425,3193],[5421,3215]],[[5446,3219],[5479,3225],[5483,3198]],
    [[5520,2940],[5481,2931],[5465,2935]],
    [[5202,3186],[5193,3213],[5215,3219]],[[5239,3223],[5244,3196]],
    [[5948,3190],[6020,3233],[6117,3295]],
    [[6121,3508],[6185,3502]],[[6188,3507],[6189,3526],[6169,3534]],
    [[6268,3719],[6284,3686]],[[6268,3719],[6314,3747]],
    [[6404,3742],[6448,3704],[6488,3728],[6480,3738]],
    [[6461,3769],[6453,3782],[6410,3766]],
    [[6259,3830],[6259,3847],[6277,3854],[6267,3878]],
    [[6200,3874],[6184,3897],[6208,3917],[6219,3914]],
    [[5364,4086],[5420,4031],[5490,4102]],
    [[5292,4150],[5348,4208],[5375,4234]],
  ])hedge(line,1.05)

  // OS tree symbols in the two orchards. Row count and spacing inferred.
  for(let i=0;i<10;i++)for(let j=0;j<4;j++)
    stand(5461-3.1*i+14*j,3024+17.6*i+2.4*j,5.4+.8*Math.sin(i*11+j))
  for(const p of [[6415,3747],[6425,3734],[6435,3725],[6440,3758],[6451,3745],
    [6460,3731],[6450,3770],[6468,3724]])stand(...p,5.8)
  for(const p of [[6129,3514,9],[6138,3513,8],[6162,3535,12],
    [5451,3186,8],[5485,2990,9],[6206,3921,11],[5860,4184,12],
    [6017,4297,10],[6286,3798,9],[5401,3613,12]])stand(...p)

  // Sandford Brake. Keep the ride open between the northern coppice
  // and high wood and leave the Roman Way outside the eastern edge.
  wood([[4845,4513],[5191,4430],[5209,4574],[5088,4561],[4883,4609]],16,10,17)
  wood([[4887,4618],[5096,4568],[5210,4587],[5248,4870],[4975,4936]],15,14,22)
  wood([[4891,4945],[5249,4877],[5265,4972],[4934,5054]],16,12,19)
  wood([[5256,4801],[5333,4772],[5384,4910],[5280,4962]],20,9,14,.7)
  wood([[5288,4977],[5513,4888],[5517,4986],[5317,5103]],21,9,16,.75)
  wood([[5121,5024],[5209,5001],[5222,5093],[5147,5119]],19,9,14,.7)
  // The narrow brake southeast of Great Leys, short of the diagonal ride.
  wood([[5998,4246],[6027,4219],[6082,4201],[6199,4397],[6284,4485],
    [6214,4570],[6058,4385]],14,12,21)
}
