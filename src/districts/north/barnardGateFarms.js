import {house,range,barn,boundary,inn,stoneSlate,brick,lime,tile} from './wolvercotHouses.js'
import {face,pi,door,opening,slate} from '../central/highSouthStone.js'
import {parcel,gravel,path} from '../../landscape/cover.js'

// NLS OS 25-inch mosaic, Barnard Gate, SP 39 10 and SP 40 10.
// Plate names and outlines only. Revision date unresolved. Heights,
// finishes, openings and divisions of shaded farm courts are inferred.
function westFarms(){
  // Whitehouse Farm. Leave the cart entrance between the east pair
  // and the larger court, with the detached west shed below the fold.
  parcel([[-11787,-3791],[-11744,-3805],[-11731,-3773],[-11778,-3760]],gravel)
  house(-11735,-3773,-11714,-3780,7,3,4.95,lime,slate)
  barn(-11778,-3766,-11784,-3788,6,3.7,stoneSlate)
  barn(-11783,-3788,-11760,-3795,6,4)
  barn(-11763,-3794,-11757,-3773,6,3.2,stoneSlate)
  barn(-11756,-3772,-11775,-3766,5.1,2.7)
  barn(-11806,-3755,-11789,-3761,5.5,2.8)
  boundary([[-11789,-3786],[-11796,-3809],[-11764,-3819],[-11761,-3808]])

  // Salutation Farm, 163–164. Two offset yards, the smaller uphill
  // one backed by a long barn. Front house stands east of the drive.
  parcel([[-11592,-3843],[-11542,-3859],[-11549,-3886],[-11581,-3875],[-11578,-3858],[-11596,-3852]],gravel)
  house(-11547,-3846,-11553,-3861,8,1,5.38)
  barn(-11587,-3824,-11593,-3845,6,4.17,stoneSlate)
  barn(-11592,-3846,-11570,-3854,6.5,3.7)
  barn(-11570,-3853,-11564,-3833,5,3)
  barn(-11565,-3832,-11584,-3826,5.6,2.9,stoneSlate)
  barn(-11561,-3882,-11535,-3889,7.2,4.5,stoneSlate)
  barn(-11558,-3871,-11561,-3881,5,3)
  barn(-11538,-3887,-11535,-3877,5.3,2.8)
  boundary([[-11533,-3896],[-11518,-3847],[-11532,-3842]])
}

function village(){
  // Wesleyan Methodist Chapel, 149. Gable to the turnpike.
  const chapel=range(-10718,-4092,-10720,-4104,6.1,4.25,2.77,brick,slate)
  for(const side of [chapel,chapel.back])
    for(const x of [-3.74,0,3.74])opening(side,x,2.27,1.25,2.58,2,3)
  const end=face(chapel,-chapel.w/2,-3.05,-pi/2)
  door(end,0,1.57,2.5)
  opening(end,0,3.76,1.26,1.66,2,2)
  path([[-10721,-4093],[-10719,-4083]],1.85)
  house(-10685,-4095,-10673,-4097,8,2,4.68,brick,slate)
  barn(-10683,-4108,-10677,-4109,4,2.42)
  house(-10640,-4173,-10604,-4176,7.8,6,4.7)
  boundary([[-10600,-4181],[-10599,-4167],[-10625,-4162]])

  // Britannia Inn, 142. The front projects towards the bend.
  parcel([[-10548,-4107],[-10545,-4126],[-10514,-4121],[-10517,-4099]],gravel)
  const pub=house(-10537,-4106,-10523,-4104,7.6,1,5.58,lime,slate)
  inn(pub,'BRITANNIA INN',2.91)
  barn(-10534,-4114,-10533,-4122,6,3.72,stoneSlate)
  barn(-10528,-4120,-10516,-4119,4,2.67)
  house(-10555,-4087,-10579,-4091,6.7,4,4.69,brick,slate)
  barn(-10547,-4085,-10554,-4087,4.8,2.7)
}

function eastFarms(){
  // Barnard Lodge, 138–139. L-shaped dwelling south of the fold.
  parcel([[-10247,-4149],[-10233,-4172],[-10200,-4152],[-10214,-4131]],gravel)
  house(-10234,-4124,-10218,-4114,6.9,1,5.19)
  barn(-10230,-4130,-10226,-4137,6,3.6,stoneSlate)
  barn(-10241,-4160,-10230,-4153,6)
  barn(-10224,-4149,-10218,-4158,8,4.3,stoneSlate)
  barn(-10211,-4153,-10195,-4143,4.8,2.9)
  boundary([[-10245,-4148],[-10207,-4124],[-10214,-4113]])

  // Kiln Farm, 136–137. The range faces across its own close.
  house(-10208,-3965,-10188,-3954,7.5,2,5.02,brick,tile)
  barn(-10188,-3954,-10164,-3941,5.5,3.42,stoneSlate)
  path([[-10196,-3958],[-10212,-3931]],2.9)
  boundary([[-10229,-3939],[-10211,-3970],[-10206,-3967]])
  // Old Brickkiln, 135a. Low sheds only, no working kiln assumed.
  barn(-10164,-3865,-10190,-3875,6,3.12)
  barn(-10151,-3860,-10159,-3863,5,2.73)
  house(-10072,-3828,-10083,-3832,6.3,1,4.77,brick,slate)
  parcel([[-10148,-3796],[-10103,-3781],[-10112,-3756],[-10155,-3768]],gravel)
  barn(-10141,-3790,-10125,-3785,6,3.78,stoneSlate)
  barn(-10145,-3768,-10139,-3786,6,3.3)
  barn(-10108,-3763,-10128,-3769,7,4)
  barn(-10113,-3782,-10103,-3770,4.2,2.9)
}

export function barnardGateFarms(s){
  westFarms()
  village()
  eastFarms()
}
