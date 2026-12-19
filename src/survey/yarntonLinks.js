// Oxfordshire OS 25-inch, SP 44–48 10–13. Retain the distinction
// between the cart roads to the farm courts and the paired pecked
// lines across the fields. Widths inferred, with no raised footways.
export const purwellTurn=[-5757,-5895]
const common=[-5846,-4394],yard=[-6625,-5447]
const purwell=[
  [-5640,-4198],[-5656,-4194],[-5682,-4203],[-5715,-4210],[-5770,-4291],
  common,[-5896,-4459],[-5959,-4536],[-6028,-4590],[-6053,-4618],
  [-6120,-4734],[-6190,-4820],[-6259,-4942],[-6298,-5016],
  [-6383,-5158],[-6448,-5246],[-6551,-5366],yard,[-6643,-5448]
]
const burleighLane=[
  yard,[-6576,-5462],[-6463,-5501],[-6381,-5563],[-6325,-5671],
  [-6196,-5724],[-6156,-5739],[-6050,-5779],[-5950,-5816],purwellTurn
]
const northTrack=[
  [-6643,-5448],[-6659,-5475],[-6678,-5505],[-6680,-5528],
  [-6580,-5700],[-6487,-5775],[-6410,-5835]
]

// The path from Lower Cassington crosses the Witney branch between
// the two small F.B.s. The ford is at BM 195.9, west of West Mead.
export const branchStep=[-4756.91,-4188.43]
const westMead=[
  [-5258,-4311],[-5242,-4310],[-5181,-4298],[-5094,-4277],[-5024,-4263],
  [-4901,-4230],[-4791,-4204],[-4764,-4197.5],branchStep,[-4750,-4179.6],
  [-4668,-4162],[-4587,-4142],[-4501,-4072],[-4417,-4055],[-4313,-4033],
  [-4285,-4017],[-4227,-4000],[-4169,-3977],[-4078,-3961],[-3981,-3950],[-3900,-3938]
]

// Yarnton. The paths converge at two footbridges by the vicarage
// and on the west side of the GWR. Keep the Minnis drive separate.
const vicarage=[-3050,-5139],footbridge=[-2992,-5174],fork=[-2597,-5272],stile=[-2882,-5361]
export const minnisCrossing=[-2511.48,-5283]
export const yarntonLinks=[
  [purwell,3.26,false],[burleighLane,3.04,false],[northTrack,2.18,false],
  [[[-5736,-4397],[-5806,-4440],common],1.25,false],
  [westMead,1.28,false],
  // Worton Manor Farm. The narrower approach continues into the fold.
  [[[-4812,-4840],[-4806,-4826],[-4799,-4800],[-4793,-4781],
    [-4792,-4774],[-4788.5,-4771.5],[-4780,-4770]],2.16,false],
  [[[-4725,-4880],[-4707,-4845],[-4686,-4800],[-4650,-4735],[-4627,-4684]],2.21,false],
  [[[-3205,-5161],[-3185,-5154],[-3111,-5146],vicarage,footbridge,
    [-2899,-5188],[-2771,-5206],[-2605,-5231],[-2531,-5274],[-2520,-5283],minnisCrossing,
    [-2484,-5284],[-2399,-5276],[-2311,-5273]],1.37,false],
  [[[-3160,-5084],[-3095,-5111],vicarage],1.28,false],
  [[footbridge,[-2929,-5283],stile,[-2800,-5502]],1.24,false],
  [[[-3092,-5459],[-3083,-5420],[-2974,-5386],stile,[-2705,-5310],
    fork,[-2531,-5283],[-2520,-5283]],1.31,false],
  [[[-2800,-5502],[-2710,-5440],[-2640,-5376],[-2597,-5297],fork],1.38,false],
  [[[-2379.6,-5380],[-2397,-5379]],3.12,false],
  [[[-2495,-5356],[-2470,-5360],[-2443,-5365]],2.34,false]
]
