import {broadleaf} from '../../landscape/trees.js'
import {gravel,lawn,parcel,pasture,path} from '../../landscape/cover.js'
import {slate} from '../central/highSouthStone.js'
import {barn,boundary,brick,house,range,rubble,stoneSlate,tile} from './wolvercotHouses.js'
import {hedge} from './summertownGardens.js'

// NLS 25-inch, Kidlington inset SP 514 113 to 518 106. Two dotted
// lines follow the bend beside the river, turn out past the cottages
// and cross the headland north of the stackyard. Width inferred.
const track=[[450,-4859],[458,-4848],[479,-4827],[493,-4812],[490,-4769],
  [487,-4723],[491,-4680],[499,-4650],[513,-4631],[592,-4547],[669,-4468],
  [681,-4455],[693,-4434],[707,-4394],[723,-4348],[748,-4293],[765,-4242],
  [787,-4194],[796,-4177],[804,-4161],[811,-4151]]
export const southfieldFarmRoads=[
  [track,3.1,false],
  [[[513,-4631],[505,-4627],[508,-4614],[513,-4596],[514,-4591]],1.65,false]
]
export const southfieldFarmViews=[
  ['Southfield Farm',807,-4147,97,4],
  ['South Field Cottages',509,-4606,169,6],
  ['Southfield Farm from above',758,-4052,31,-32,78]
]

// Water Eaton plot 14. NLS 25_inch_holes_england 18/130158/86830
// reads South Field Cottages. The narrow garden and small detached
// shed follow the plate. Paired tenements, brick and sash pattern inferred.
function cottages(s){
  parcel([[493,-4628],[509,-4630],[522,-4582],[501,-4577]],lawn)
  house(518.2,-4588.7,506.2,-4586.5,5.55,2,4.78,brick,slate)
  barn(504,-4609,507,-4609.7,2.2,2.12,slate)
  boundary([[502,-4578],[521.5,-4582.5]],.76)
  for(const x of [507,515]){
    path([[513,-4596],[x,-4593],[x+.7,-4587.9]],.85)
  }
  for(let i=0;i<5;i++){
    const b=-4624+i*2.42,x=495+i*.52
    parcel([[x,b],[x+7,b-1.3],[x+7.3,b+.28],[x+.3,b+1.58]],
      {colour:i%2?'#667539':'#886b49',height:i%2?.29:.03})
  }
  hedge(s,493,-4627,501,-4578,0,1.17)
  hedge(s,510,-4626,521,-4584,0,1.36)
  for(const t of [[497,-4610,4.1],[503,-4593,4.8],[502,-4601,3.7],[519,-4598,5.3]])
    broadleaf(s,...t,true)
}

// Southfield Farm, plot 6. NLS Oxford 18/130161–2/86834–5. North
// barn and return enclose the pump yard. The house faces the southern
// paddock with a recess between the back wings. No elevation verified.
// Roof pitches, uses, walling and the division of the ranges inferred.
function buildings(s){
  parcel([[756,-4153],[848,-4208],[877,-4168],[847,-4152],[829,-4145],
    [823,-4146],[812,-4145],[804,-4144],[797,-4151],[767,-4134]],gravel)
  parcel([[830,-4145],[876,-4167],[885,-4150],[846,-4135],[830,-4136]],lawn)
  barn(826.9,-4189,851,-4202,6.5,3.8,slate)
  barn(850.8,-4201.5,858.4,-4188.3,5.2,3.04)
  barn(810.4,-4162.1,819.9,-4166.6,6.63,3.42,tile)
  barn(769,-4133,762.5,-4143,7.58,3.04,slate)
  barn(847.7,-4154.1,863.4,-4160.4,3.27,2.35,tile)
  boundary([[834,-4192],[841,-4180],[846,-4182]],1.21)
  boundary([[851,-4184],[857,-4187]],1.21)
  boundary([[797,-4174],[803,-4161],[798,-4158],[790,-4155]],.94)
  house(834,-4139,846,-4138.8,7.18,1,5.69,rubble,stoneSlate)
  range(828,-4145.2,834,-4145.1,6.12,4.52,2.31,brick,tile)
  barn(840,-4158,840,-4146.2,5.71,3.29,slate)
  barn(841,-4166,825.9,-4161.5,3.8,2.34)
  path([[840,-4138],[840,-4136],[847,-4137],[863,-4142],[876,-4147]],1.23)
  for(const t of [[865,-4150,4.6],[870,-4154,4.2],[875,-4152,5.5],
    [829,-4137,5.4],[779,-4169,7.4],[749,-4131,8.6],[866,-4187,8.3]])
    broadleaf(s,...t,true)
}

// The diagonal marked with standards runs along plots 10, 8 and 2.
// Automatic enclosure traces already carry most of the hedge under
// the trees and the long division south of the cottages. Break the
// line at the footpath. Spacing, losses and crown sizes interpreted.
function belts(s){
  const line=[[344,-4194],[376,-4139],[393,-4095],[432,-4021],[469,-3975],
    [521,-3915],[564,-3861],[608,-3799],[613,-3785],[615,-3738],[617,-3706],[621,-3632],[625,-3562]]
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[A,B]=line[i],n=Math.round(Math.hypot(A-a,B-b)/12)
    for(let j=0;j<n;j++){
      const seed=17*i+j,t=(j+.48+.28*Math.sin(seed*9))/n
      if(seed%11===2||seed%19===1)continue
      const x=a+(A-a)*t+1.3*Math.cos(seed),z=b+(B-b)*t
      if(z> -3734&&z< -3716)continue
      broadleaf(s,x,z,9+3.31*Math.sin(seed*4)+1.6*Math.cos(seed),seed%4===2)
    }
  }
  for(const t of [[503,-4560,9.3],[517,-4512,7.8],[523,-4487,11.2],[530,-4440,9.2],
    [535,-4422,10.7],[550,-4351,7.6],[544,-4357,6.1],[529,-4330,8.8],
    [456,-4840,6.8],[481,-4796,9.4],[479,-4757,8.1],[497,-4683,7.9]])
    broadleaf(s,...t)
  hedge(s,381,-4130,390,-4098,0,1.44)
  hedge(s,398,-4083,422,-4037,0,1.26)
  hedge(s,538,-4345,549,-4350,0,1.05)
  hedge(s,516,-4340,533,-4345,0,1.13)
}

export function southfieldFarm(s){
  parcel([[504,-4569],[548,-4559],[657,-4447],[689,-4371],[707,-4329],[554,-4329]],pasture)
  parcel([[390,-4191],[547,-4295],[682,-4089],[474,-3984],[420,-4055]],{colour:'#a89f58',height:.41})
  parcel([[478,-3974],[666,-4070],[753,-3929],[587,-3848]],{colour:'#8c9957',height:.25})
  parcel([[673,-4076],[798,-4148],[884,-4134],[940,-4032],[765,-3931]],pasture)
  parcel([[343,-3856],[521,-3897],[570,-3842],[609,-3784],[609,-3735],
    [500,-3701],[415,-3691],[362,-3719]],{colour:'#9a964d',height:.33})
  barn(370,-3696,385,-3700,4.96,2.81,slate)
  barn(730,-3906,743,-3913,4.89,2.61)
  cottages(s)
  buildings(s)
  belts(s)
}
