import {farmlandV2} from '../../landscape/v2/parcels.js'
import {workedField} from '../../landscape/v2/cultivation.js'
import {meadowGate,fordWay,floodIsland,millCuts,wharfCut,wharfMead,bellCut,orchardBelt} from '../../survey/evenlodeLandscape.js'

function ditch(points){
  return {points,kind:'ditch',gaps:[]}
}
function field(use,points,edge){
  workedField({use,points,edge})
}
export function fordMeadows(g){
  // SP4313 fields 48 and 43. Long mowing bouts parallel with the
  // double line, then rougher ground at the fork in the river.
  field('pasture',[[-7101,-7046],[-7043,-7036],[-7005,-7016],[-7005,-6967],
    [-6991,-6924],[-6955,-6907],[-6919,-6924],[-6891,-6924],[-6899,-6902],
    [-6869,-6875],[-6856,-6855],[-6851,-6799],[-6822,-6750],[-7071,-6739]])
  field('hay',[[-7066,-6732],[-6823,-6742],[-6804,-6725],[-6808,-6682],
    [-6773,-6676],[-6810,-6653],[-6805,-6635],[-6774,-6590],[-6799,-6541],
    [-6795,-6511],[-7058,-6579],[-7053,-6606]],10)
  field('marsh',[[-7060,-6561],[-6997,-6545],[-6917,-6529],[-6853,-6508],
    [-6818,-6487],[-6870,-6490],[-6942,-6512],[-7034,-6541],[-7068,-6537]])
  field('pasture',floodIsland)
  field('pasture',[[-7214,-6250],[-7206,-6283],[-7080,-6179],[-7053,-6167],
    [-7068,-6150],[-7135,-6118],[-7245,-6140]])
  field('hay',[[-7246,-6135],[-7137,-6112],[-7132,-6071],[-7133,-6051],
    [-7244,-5995],[-7247,-5995]],5)
  field('marsh',[[-7154,-5967],[-7135,-6004],[-7122,-6043],[-7117,-6012],
    [-7101,-5992],[-7131,-5980]])
  // The sheet join cuts straight through 218. Follow the bank of
  // the Evenlode back to the end of the long diagonal instead.
  field('hay',[[-7202,-5805],[-7169,-5910],[-7150,-5947],[-7079,-5976],
    [-7031,-6011],[-6994,-5999],[-6952,-6017],[-6931,-6025],[-6897,-6031],
    [-6857,-6034],[-6828,-6014],[-6969,-5876],[-6988,-5843],[-7005,-5801]],13)
  field('pasture',[[-7206,-5798],[-7006,-5794],[-7024,-5716],[-7030,-5648],
    [-7041,-5599],[-7041,-5558],[-7177,-5547],[-7199,-5595],[-7172,-5643],
    [-7209,-5676],[-7234,-5720]])
  farmlandV2(g,{paths:[{points:fordWay,width:2.47}]})
}
export function tailMeadows(g,p){
  // SP4311. The wet sward is widest on the inside of the loop by
  // plot 17. The lower terrace is pinched between two active channels.
  field('hay',[[-7217,-5261],[-7095,-5290],[-7098,-5264],[-7107,-5211],
    [-7109,-5165],[-7116,-5125],[-7091,-5078],[-7098,-5055],[-7120,-5057],
    [-7158,-5054],[-7177,-5038],[-7182,-5013],[-7194,-5011],[-7210,-5164]],12)
  field('pasture',[[-7184,-4935],[-7157,-4929],[-7135,-4902],[-7102,-4784],
    [-7066,-4743],[-7052,-4707],[-7062,-4673],[-7028,-4652],[-7063,-4627],
    [-7098,-4617],[-7118,-4582],[-7127,-4582],[-7137,-4652],[-7164,-4814]])
  field('marsh',[[-7094,-5289],[-7094,-5255],[-7102,-5201],[-7104,-5163],
    [-7112,-5121],[-7083,-5070],[-7089,-5052],[-7110,-5064],[-7129,-5116],
    [-7119,-5180],[-7114,-5243],[-7105,-5287]])
  field('pasture',[[-7242,-4241],[-7181,-4199],[-7064,-4051],[-7056,-3991],
    [-7174,-3879],[-7288,-4137],[-7311,-4158]])
  field('hay',[[-7046,-4203],[-6973,-4198],[-6905,-4192],[-6813,-4181],
    [-6837,-3995],[-6917,-4003],[-7003,-4010],[-7032,-4030],[-7041,-4058],
    [-7038,-4090],[-7042,-4163]],3)
  field('pasture',wharfMead)
  field('hay',[[-6677,-3971],[-6630,-4019],[-6608,-4026],[-6574,-4014],
    [-6498,-3963],[-6427,-3907],[-6418,-3890],[-6430,-3852],[-6415,-3824],
    [-6362,-3816],[-6333,-3803],[-6333,-3761],[-6243,-3709],[-6371,-3612]],13)
  field('marsh',[[-6802,-3951],[-6805,-3898],[-6744,-3817],[-6740,-3764],
    [-6732,-3794],[-6735,-3834],[-6789,-3891],[-6793,-3933]])
  farmlandV2(g,{boundaries:[
    ...millCuts.map(ditch),ditch(wharfCut),
    {id:'mill-369',points:meadowGate,kind:'hedge',management:'laid',brush:1,gaps:[[26.4,4.6]]}
  ]})

  // Keep the timber bridge visible between two ages of pollard.
  // The alder on the far bank grows above the cut willows. OWLS
  // River Meadowlands informs the mix, not the period stem positions.
  p.close(-6831,-3991,10.6,'alder')
  p.close(-6827,-3967.5,7.4,'pollard')
  p.close(-6780,-3959,6.3,'pollard')
  p.close(-6804,-3908,8.6,'willow')
}
export function branchCloses(g){
  // SP4510. The Witney branch slices across 16. Plot 75 cuts a
  // deep notch out of the orchard. No fruit trees on the railway bank.
  field('orchard',orchardBelt)
  field('pasture',[[-5371,-3697],[-5285,-3762],[-5248,-3741],[-5326,-3660]])
  field('hay',[[-5531,-3573],[-5374,-3696],[-5355,-3679],[-5463,-3570],[-5468,-3537]],0)
  field('arable',[[-5509,-3808],[-5467,-3774],[-5427,-3749],[-5390,-3721],
    [-5385,-3709],[-5537,-3591],[-5587,-3641],[-5561,-3719]],4)
  // Bell Inn to Manor Farm. The drain at the elbow in the path
  // continues down to the plank walk across the West Mead fields.
  field('pasture',[[-5348,-4882],[-5287,-4902],[-5206,-4697],[-5166,-4571],
    [-5120,-4450],[-5254,-4330],[-5306,-4314],[-5347,-4312],[-5347,-4365],
    [-5398,-4420],[-5471,-4530],[-5420,-4621],[-5386,-4709]])
  farmlandV2(g,{boundaries:bellCut.map(ditch)})
}
