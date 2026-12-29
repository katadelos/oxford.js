import {asthallRoads,asthallTracks} from './asthall.js'
import {fulbrookRoads} from './fulbrook.js'
import {widfordRoads,swinbrookRoads} from './swinbrook.js'
import {hillWalks} from './burford.js'

// NLS OS 25-inch SP2511–3310. Use the dotted road edges between
// verges, not the full span between walls. Widths inferred through
// lettering, at unenclosed forks and at the Barrow junction.
const barrow=[-22018,-3678],worsham=[-21144,-3646],whitehill=[-24486,-4755]
const hill=[-25918,-5198.3]
const fork=[-25850,-6136]
const routes=[
  // From the Union past the Crawley turning and Curbridge Down Farm.
  [[[-17316,-3949],[-17421,-3986],[-17523,-4028],[-17614,-4058],
    [-17710,-4088],[-17803,-4114],[-17899,-4139],[-18050,-4176],
    [-18154,-4205],[-18245,-4228],[-18300,-4242]],6.85,false],
  [[[-17523,-4028],[-17523,-4048]],5.26,false],
  // Minster Lovell to the top of Burford Hill by Asthall Barrow.
  [[[-20300,-4295],[-20404,-4239],[-20515,-4175],[-20600,-4126],[-20724,-4042],
    [-20869,-3953],[-20958,-3902],[-20996,-3881],[-21033,-3844],[-21074,-3772],
    [-21108,-3677],worsham,[-21188,-3633],[-21259,-3624],[-21319,-3629],
    [-21553,-3683],[-21638,-3673],[-21754,-3662],[-21807,-3661],[-21912,-3674],
    barrow,[-22131,-3666],[-22216,-3675],[-22282,-3687],[-22451,-3732],
    [-22532,-3753],[-22631,-3780],[-22700,-3812],[-22859,-3868],[-23021,-3929],
    [-23170,-4005],[-23297,-4098],[-23418,-4181],[-23536,-4275],[-23668,-4350],
    [-23847,-4440],[-24067,-4524],[-24178,-4596],[-24325,-4664],
    whitehill,[-24596,-4794],[-24747,-4856],[-24900,-4928],[-24998,-5006],
    [-25074,-5080],[-25139,-5160],[-25219,-5275],[-25238,-5328],
    [-25263,-5384],[-25295,-5417],[-25350,-5459]],7.03,false],
  // The old London road, by the inn and outward through the west gate.
  [[[-24900,-4564],[-25045,-4651],[-25219,-4766],[-25341,-4842],[-25524,-4996],
    [-25640,-5036.6],[-25703,-5057],[-25743,-5085],[-25811,-5159],hill,
    [-25948,-5200],[-25965,-5201],[-25994,-5205.4],[-26130,-5243],[-26233,-5271],
    [-26325,-5307],[-26480,-5326],[-26529,-5335],[-26692,-5404]],7.31,false],
  [[hill,[-25909,-5189],[-25910,-5176],[-25919,-5146],[-25923,-5125],[-25931,-5100],[-25950,-5055],[-25974,-5012],
    [-26032,-4903],[-26057,-4850],[-26082,-4786],[-26118,-4706],[-26182,-4556]],5.9,false],
  ...widfordRoads,
  ...asthallRoads,
  ...swinbrookRoads,
  // The Burford approach to the fork retains the bridge team's line.
  [[[-25822.4,-6010],[-25830,-6055],[-25845,-6101],fork],5.69,false],
  ...fulbrookRoads
]

// Narrow dotted paths across the meadows and through the churchyards
// have gravel underfoot without the shoulders of a made road.
export const burfordRoadLinks=routes.filter(([,w])=>w>=2)
export const burfordWalks=routes.filter(([,w])=>w<2).concat(hillWalks,asthallTracks)
