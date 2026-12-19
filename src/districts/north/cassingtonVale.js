import {site} from '../../core/site.js'
import {parcel,path,oval,gravel,pasture,lawn} from '../../landscape/cover.js'
import {willow} from '../../landscape/trees.js'
import {hanboroughRoads,lowerEvenlode} from '../../survey/hanborough.js'
import {wortonRoads} from '../../survey/worton.js'
import {cassingtonRoads,cassingtonPaths} from '../../survey/cassington.js'
import {eynshamFarmRoads} from '../../survey/eynshamFarms.js'
import {cassingtonValeRoads,millTail,millBrook,millBywash,meadowDrain,
  tailDrain,eastDrain} from '../../survey/cassingtonVale.js'
import {run,face,opening,door,stack,oak,iron,trim,brick,slate,sides,pi} from '../central/highSouthStone.js'
import {range,boundary,rubble} from './wolvercotHouses.js'
import {parkPlanting} from './blenheimWoods.js'

// SP4309–4310. Gates stand back against the fence on the inside
// of an opening. Hinges, rails and the height of the posts inferred.
function fieldGate(a,b,A,B){
  const f=run(a,b,A,B)
  for(const k of sides){
    const x=k*f.w/2
    f.box(x,.51,0,.19,1.77,.19,oak)
    f.box(x,1.42,0,.22,.075,.22,'#847158')
    for(const y of [.27,1.07])f.box(x,y,.1,.26,.067,.036,iron)
  }
  for(let i=0;i<5;i++)f.box(0,.23+.21*i,0,f.w,.086,.074,'#786244')
  f.beam(-f.w/2,.21,.06,f.w/2,1.08,.06,.084,oak)
  f.obstacle(0,0,f.w,.22)
}

// SP4310, Mill Lodge, plot 365 beside BM 210.0. The small hatched
// block fronts the lane and overlooks the entrance to the mill drive.
// No elevation established. Low eaves, casements and one stack inferred.
function millLodge(){
  const f=range(-7583.4,-3856.6,-7581.5,-3847,4.7,3.04,1.88,rubble,slate)
  door(f,.68,.95,2.04,'#3b5248')
  f.box(.68,2.29,.27,1.55,.105,.71,slate,0,0,.23)
  for(const x of [-2.73,3.09]){
    opening(f,x,1.43,1.39,1.31,3,2)
    opening(f.back,-x,1.45,1.14,1.17,2,2)
  }
  const end=face(f,-f.w/2,-2.35,-pi/2)
  opening(end,0,1.39,1.31,1.32,3,2)
  opening(end,0,3.51,.69,.77,2,1)
  stack(f,3.91,4.86,-2.35,2,brick)
  parcel([[-7584,-3856],[-7561,-3867],[-7581,-3830]],lawn)
  path([[-7595,-3853],[-7587,-3853],[-7582,-3851]],1.61,gravel)
  boundary([[-7581,-3847],[-7581,-3831],[-7562,-3865]],.83)
  fieldGate(-7577,-3858.4,-7573,-3860.3)
}

// The short spill at BM 209.5 on SP4311 is upstream from the listed
// mill bridge. The OS shows the tree-covered tongue, two sluices and
// the weir. Its sill, winch and timber stop planks are interpretations.
function spill(a,b,angle,w,level){
  const f=site(0,0,a,b,angle),y=level-f.height
  f.box(0,y-.58,0,w+.5,1.12,.89,'#8b8270')
  for(const k of sides){
    const x=k*(w/2+.35)
    f.box(x,y-.28,0,.78,2.3,4.7,rubble)
    f.box(x,y+.95,0,.91,.17,4.9,trim)
    f.obstacle(x,0,.83,4.7)
    f.box(k*(w/2-.12),y+.36,0,.22,2.33,.31,oak)
    f.box(k*(w/2-.12),y+1.36,0,.28,.093,.37,iron)
  }
  for(let j=0;j<4;j++)f.box(0,y-.49+.18*j,0,w,.17,.17,'#56432f')
  f.box(0,y+1.48,0,w+.16,.18,.31,oak)
  f.cyl(0,y+.88,0,.044,.044,1.79,iron,8)
  f.cyl(0,y+1.81,0,.14,.14,.12,iron,8)
  f.beam(0,y+1.89,0,.54,y+1.89,0,.064,iron)
  f.beam(.54,y+1.89,0,.54,y+2.13,0,.056,oak)
}

// OS SP4311 plots 12–17, 178–179 and 195–199. Leave the flood
// meadows clear except for the long, double-lined boundary, the mill
// gardens and scattered riverside trees. Thorn versus fence uncertain.
function upperMeadows(g,{hedge,line,stand}){
  for(const edge of [
    [[-7287,-5482],[-7261,-5484],[-7221,-5483]],
    [[-7220,-5549],[-7223,-5371],[-7219,-5263],[-7212,-5163],[-7195,-5006]],
    [[-7193,-4998],[-7187,-4945]], [[-7185,-4938],[-7167,-4817],[-7139,-4650],[-7128,-4580]],
    [[-7253,-5260],[-7219,-5263],[-7097,-5293]],
    [[-7256,-5108],[-7223,-5110],[-7223,-5000],[-7179,-5005]],
    [[-7223,-5000],[-7245,-4886],[-7282,-4786],[-7414,-4679],[-7464,-4667],[-7547,-4669]],
    [[-7256,-4648],[-7263,-4542]], [[-7258,-4605],[-7128,-4579]],
    [[-7091,-5505],[-7035,-5549],[-6802,-5519]],
    [[-7036,-5549],[-7040,-5507]],
    [[-7079,-5319],[-6871,-5265],[-6810,-5247]],
    [[-6871,-5265],[-6832,-5309],[-6811,-5326]],
    [[-7076,-5033],[-7029,-5039],[-7012,-4984],[-6883,-5002]],
    [[-7012,-4984],[-6970,-4802],[-6941,-4721],[-6895,-4631],[-6849,-4543],
      [-6805,-4498],[-6758,-4448],[-6654,-4301],[-6654,-4291],[-6607,-4247]],
    [[-6958,-4659],[-6921,-4688],[-6819,-4731],[-6781,-4769]],
    [[-6702,-4556],[-6770,-4481]], [[-6493,-4332],[-6557,-4211]]
  ])hedge(edge,1.06+.17*Math.cos(edge[0][0]),1.23)
  line([[-7386,-4563],[-7338,-4549],[-7268,-4528]],16,7,12)
  line([[-7114,-4527],[-7108,-4542],[-7090,-4558]],10,9,14)
  for(const p of [[-7211,-5174,11],[-7189,-4977,9],[-7172,-4891,12],
    [-7154,-4780,9],[-7141,-4690,13],[-7252,-4624,9],[-7241,-4597,12],
    [-7045,-5515,8],[-6874,-5259,11],[-7018,-4977,8],[-6846,-4930,12],
    [-6975,-4808,10],[-6689,-4541,7],[-6718,-4545,12]])stand(...p)
  // The unhatched islet at 210 ft separates two narrow runs.
  parcel([[-7149,-5036],[-7127,-5034],[-7129,-5022],[-7148,-5024]],pasture)
  // Small wet hollow at the spring immediately west of fold 175.
  oval(-6759,-4656,6.5,4.1,.13,{colour:'#69733e',height:.39})
  for(const p of [[-7117,-5437,8],[-7076,-5298,10],[-7106,-5188,7],[-7066,-5063,8],
    [-7156,-5015,6],[-7106,-4908,8],[-7105,-4791,9],[-7030,-4714,8],
    [-7022,-4669,7],[-7099,-4608,10],[-7134,-4529,9],[-7047,-4523,7],
    [-6973,-4479,6],[-6754,-4652,6],[-6759,-4660,5]])willow(g,...p)
}

// OS SP4310–4409. The path to Cassington Wharf runs across open
// meadow. The double lines ending at Cassington Bridge are drains.
// Plot 62, west of Cassington House, has no internal divisions.
function lowerMeadows(g,{hedge,stand,line}){
  for(const edge of [
    [[-7623,-4255],[-7620,-3987],[-7587,-3864]],
    [[-7432,-4255],[-7432,-4053],[-7429,-4024],[-7271,-3809]],
    [[-7314,-4152],[-7293,-4139],[-7184,-3880],[-7176,-3874]],
    [[-7531,-3884],[-7494,-3877],[-7450,-3843],[-7352,-3713],[-7320,-3681]],
    [[-7314,-3675],[-7244,-3606],[-7180,-3552],[-7140,-3527],[-7107,-3520],
      [-6989,-3500],[-6968,-3362]],
    [[-7455,-3352],[-7458,-3486],[-7351,-3709],[-7271,-3809],[-7176,-3874],[-7057,-3976]],
    [[-7249,-3823],[-7101,-3676]], [[-7230,-3578],[-7053,-3719],[-6820,-3938]],
    [[-6910,-3852],[-6867,-3761],[-6843,-3626],[-6813,-3556],[-6718,-3596]],
    [[-6989,-3500],[-6843,-3626]], [[-6904,-3566],[-6833,-3359]],
    [[-6796,-3563],[-6797,-3544],[-6771,-3497],[-6762,-3453],[-6750,-3429]],
    [[-6836,-3995],[-6805,-4237],[-6798,-4270]],
    [[-6688,-3976],[-6584,-3842],[-6492,-3724],[-6393,-3608]],
    [[-6493,-4332],[-6316,-4184],[-6391,-4097]],
    [[-6316,-4184],[-6193,-4347],[-6105,-4445]],
    [[-6315,-4024],[-6286,-3931],[-6260,-3857],[-6231,-3785],[-6202,-3710]],
    [[-5995,-3836],[-5866,-3662],[-5814,-3591]],
    [[-5783,-3998],[-5690,-3877],[-5615,-3815],[-5563,-3737]],
    [[-5826,-4305],[-5889,-4219],[-5833,-4198],[-5745,-4102]],
    [[-5596,-5512],[-5505,-5303],[-5467,-5206],[-5393,-5024],[-5357,-4906]],
    [[-5467,-5206],[-5513,-5216],[-5582,-5190],[-5601,-5166]],
    [[-5404,-5480],[-5380,-5341],[-5341,-5201],[-5303,-5038],[-5285,-4937]],
    [[-5341,-5201],[-5201,-5250]], [[-5408,-5076],[-5321,-5128]],
    [[-5390,-5099],[-5350,-5036],[-5370,-5013],[-5331,-4964],[-5349,-4921]]
  ])hedge(edge,1.18+.18*Math.sin(edge[0][1]),1.36)
  line([[-7516,-3886],[-7480,-3869]],13,8,11)
  line([[-7144,-3525],[-7081,-3510]],23,9,13)
  line([[-5368,-5073],[-5342,-5022]],17,7,11)
  for(const p of [[-7587,-3832,11],[-7515,-3898,10],[-7436,-4032,9],[-7341,-4154,12],
    [-7362,-3728,13],[-7323,-3691,11],[-7182,-3879,12],[-6964,-3386,9],
    [-6882,-3776,10],[-6828,-3620,8],[-6682,-3967,9],[-6582,-3848,12],
    [-6485,-3721,10],[-6492,-4323,12],[-6304,-4195,11],[-5641,-3961,15],
    [-5991,-3844,8],[-5480,-5193,9],[-5332,-5197,11],[-5353,-4967,10]])stand(...p)
  for(const p of [[-6966,-4437,7],[-6885,-4400,9],[-6829,-4338,6],[-6774,-4270,7],
    [-6745,-4259,7],[-6658,-4242,8],[-6562,-4208,8],[-6607,-4128,7],
    [-6596,-4048,8],[-6491,-4156,7],[-6324,-4039,6],[-6303,-3850,8],
    [-7044,-4054,8],[-7004,-4013,9],[-6954,-3985,7],[-6831,-3991,8],
    [-6780,-3959,7],[-6804,-3908,8],[-6766,-3843,9],[-6681,-3996,7],
    [-6664,-4012,9],[-6616,-4022,8],[-6485,-3953,8],[-6362,-3883,9],
    [-6401,-3820,7],[-6310,-3793,8],[-6264,-3724,7]])willow(g,...p)
  // Pasture either side of the path. Stop short of the wharf approach.
  parcel([[-7242,-4241],[-7181,-4199],[-7064,-4051],[-7056,-3991],
    [-7174,-3879],[-7288,-4137],[-7311,-4158]],pasture)
  parcel([[-6801,-3955],[-6691,-3972],[-6407,-3604],[-6524,-3647]],pasture)
  fieldGate(-7286,-4270,-7281.8,-4270.2)
  fieldGate(-7330,-3692,-7326.8,-3688.8)
  fieldGate(-6402,-3613,-6404.8,-3616.5)
}

export function cassingtonVale(g){
  millLodge()
  spill(-7087,-4570,pi/2,6.6,-.78)
  const water=[[lowerEvenlode,16],[millBrook,4],[millBywash,5],[meadowDrain,3],
    [millTail,15],[tailDrain,5],[eastDrain,4]]
  const planting=parkPlanting(g,[hanboroughRoads,wortonRoads,cassingtonRoads,
    cassingtonPaths,eynshamFarmRoads,cassingtonValeRoads,water])
  upperMeadows(g,planting)
  lowerMeadows(g,planting)
}
