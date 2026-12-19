import {parkPlanting} from './blenheimWoods.js'
import {barn,boundary,stoneSlate,tile} from './wolvercotHouses.js'
import {run,pitch,oak} from '../central/highSouthStone.js'
import {parcel,path,clay,pasture,gravel} from '../../landscape/cover.js'
import {hanboroughRoads,evenlode,lowerEvenlode} from '../../survey/hanborough.js'
import {wortonRoads} from '../../survey/worton.js'
import {evenlodeFarmRoads,evenlodeMeanders,evenlodeFord} from '../../survey/evenlodeFarms.js'

// NLS 25-inch hanboroughvale, SP438136. Below Hanborough Mill the
// cartway enters between the western pen and a narrow range tucked
// against the mill tail. Leave the entrance and the east bank open.
// Sheds read from the black outlines. Timber bays, roofs and heights
// are inferred. The mill itself and the head of the yard are in evenlodeMills.
function millFold(){
  parcel([[-7176,-7114],[-7157,-7125],[-7139,-7090],[-7168,-7071],[-7189,-7096]],clay)
  parcel([[-7192,-7099],[-7174,-7109],[-7154,-7086],[-7170,-7075]],pasture)
  barn(-7168,-7111,-7158,-7118,6.25,3.41,stoneSlate)
  // Plot 51 has a detached block between the two watercourses.
  // Keep its east corner in from the bank and the south store on
  // the landward side of the wheel channel modelled at the mill.
  barn(-7190,-7212,-7185,-7204,7.3,2.96,stoneSlate)
  barn(-7199,-7180,-7193,-7183,4.1,2.51,tile)
  barn(-7184,-7139,-7176,-7143,3.37,2.33,tile)
  const f=run(-7154,-7107,-7141,-7087)
  pitch(f,0,2.83,-2.3,f.w,4.86,1.35,tile,'#bfad91')
  f.box(0,.94,-4.42,f.w,3.81,.33,'#b5a382')
  f.obstacle(0,-4.42,f.w,.33)
  f.footprint(0,-2.3,f.w,4.6)
  for(let i=0;i<=6;i++){
    const x=f.w*(i/6-.5)
    f.box(x,1.22,-.21,.19,3.25,.19,oak)
    f.box(x,.06,-.21,.37,.51,.37,'#ae9d82')
    f.obstacle(x,-.21,.31,.31)
    f.beam(x,2.09,-.21,x,2.76,-1.11,.13,oak)
  }
  f.box(0,2.71,-.2,f.w,.21,.24,oak)
  boundary([[-7179,-7097],[-7170,-7083],[-7159,-7089]],1.02)
  boundary([[-7193,-7100],[-7173,-7075],[-7162,-7082]],.95)
  path([[-7172,-7098],[-7168,-7093],[-7164,-7091]],2.9,gravel)
}

// SP452122. Paired small blocks just off the road opposite plot 207.
// Allow for the offset of the modelled Burleigh road and its west hedge.
function fieldStores(){
  barn(-5705,-5739,-5709,-5750,4.5,2.61,tile)
  barn(-5701,-5731,-5708,-5728,4.2,2.3,stoneSlate)
}

export function evenlodeFarms(g){
  millFold()
  fieldStores()
  // Keep the banks, railway embankment and both bridge entrances free.
  const streams=[[evenlode,21],[lowerEvenlode.slice(0,16),20],[evenlodeMeanders,21],[evenlodeFord,16]]
  const {hedge,line,wood,stand}=parkPlanting(g,[wortonRoads,hanboroughRoads,evenlodeFarmRoads,streams])

  // Plots 41, 44, 69–71 behind Hanborough Folly and New Plantation.
  // The east side of Burleigh Wood and the enclosures at Burleigh Farm
  // already have their own planting in bladonHeath and yarntonFields.
  for(const edge of [
    [[-6993,-7709],[-6969,-7682],[-6916,-7672],[-6845,-7652],[-6811,-7726]],
    [[-6918,-7709],[-6922,-7632],[-6999,-7649],[-7007,-7652]],
    [[-7007,-7652],[-7033,-7580],[-7056,-7491],[-7059,-7475]],
    [[-7059,-7475],[-6883,-7457],[-6711,-7446],[-6669,-7560]],
    [[-7060,-7465],[-7066,-7382],[-7052,-7316],[-7002,-7223],[-6957,-7205]],
    [[-7216,-7486],[-7108,-7476],[-7063,-7475]],
    [[-6940,-7470],[-6919,-7246],[-6948,-7193]],
    [[-6708,-7441],[-6734,-7364]],
    [[-6559,-7748],[-6499,-7732],[-6451,-7674]],
    [[-6432,-7678],[-6228,-7711],[-6176,-7564],[-6098,-7417]],
    [[-6339,-7472],[-6412,-7354]],
    [[-6421,-7329],[-6388,-7345],[-6330,-7300]],
    [[-6270,-6833],[-6212,-6712],[-6170,-6566],[-6133,-6438]],
    [[-6547,-6467],[-6461,-6485],[-6425,-6503]],
    [[-6784,-6550],[-6589,-6599],[-6539,-6499]],
    [[-7209,-7068],[-7109,-7050]],
    [[-7066,-6734],[-6830,-6746]],
    [[-7048,-6573],[-6808,-6510]],
    [[-7191,-6414],[-7087,-6196]],
    [[-7197,-6260],[-7080,-6181]],
    [[-7212,-5806],[-7004,-5803],[-6988,-5854]],
    [[-6988,-5854],[-6822,-6016]],
    [[-6988,-5854],[-7030,-5680],[-7037,-5551]],
    [[-6511,-6043],[-6503,-5974],[-6517,-5930],[-6571,-5953],[-6781,-5784]],
    [[-5344,-6772],[-5316,-6569],[-5324,-6495]],
    [[-5266,-6450],[-5321,-6344],[-5439,-6154],[-5494,-6188],[-5594,-6102]]
  ])hedge(edge,1.24+.16*Math.sin(edge[0][1]))

  // The double line down the liable-to-flood meadow has repeated
  // standard trees on the sheet. Leave the rest of 38, 40 and 43 open.
  const bank=[[-7106,-7051],[-7091,-6891],[-7070,-6699],[-7056,-6606],
    [-7062,-6564],[-7084,-6515],[-7129,-6446],[-7198,-6312],[-7216,-6254]]
  hedge(bank,1.13)
  line(bank,32,10,17)
  line([[-7218,-6455],[-7177,-6449],[-7129,-6446]],21,9,14)
  line([[-7034,-7103],[-7024,-7077],[-6998,-7053]],12,6,10)
  wood([[-6900,-7717],[-6845,-7748],[-6817,-7722],[-6848,-7655],[-6913,-7672]],14,6,11)
  wood([[-6868,-6920],[-6849,-6907],[-6842,-6874],[-6860,-6889]],9.6,5,10)
  for(const [x,z,h] of [
    [-7021,-7616,9],[-7049,-7563,8],[-7163,-7052,11],[-6974,-6996,8],
    [-6862,-6859,8],[-6837,-6794,12],[-6777,-6654,8],[-6714,-6629,9],
    [-5956,-6369,9],[-5924,-6255,12],[-6076,-6449,10],[-6152,-5626,9],
    [-5320,-6491,10],[-5670,-5742,12],[-5718,-5714,8]
  ])stand(x,z,h)

  const meadow={colour:'#849352',height:.31},hay={colour:'#9e9d59',height:.4}
  parcel([[-7088,-7028],[-7033,-7026],[-7002,-6924],[-6954,-6891],
    [-6895,-6900],[-6875,-6791],[-7057,-6752]],meadow)
  parcel([[-7050,-6726],[-6832,-6729],[-6812,-6602],[-6820,-6531],[-7040,-6587]],hay)
  parcel([[-6971,-6304],[-6958,-6324],[-6904,-6311],[-6893,-6367],[-6779,-6383],
    [-6734,-6430],[-6654,-6421],[-6613,-6461],[-6577,-6426],[-6529,-6393],
    [-6477,-6368],[-6458,-6324],[-6487,-6305],[-6491,-6220],[-6533,-6224],
    [-6577,-6188],[-6574,-6146],[-6548,-6091],[-6646,-6112],[-6777,-6104],
    [-6823,-6057],[-6895,-6061],[-6945,-6071],[-6994,-6038],[-7004,-6086],
    [-7040,-6087],[-6980,-6108],[-6972,-6157],[-6968,-6208]],meadow)
}
