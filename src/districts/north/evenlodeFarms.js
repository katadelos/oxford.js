import {fordWay,fordLane,lowerFold,longBank,fordEdges} from '../../survey/evenlodeLandscape.js'
import {fordMeadows} from './evenlodeLandscape.js'
import {foldEdges} from '../../survey/evenlodeEdges.js'
import {estatePlanting} from './blenheimWoods.js'
import {barn,boundary,stoneSlate,tile} from './wolvercotHouses.js'
import {run,pitch,oak} from '../../architecture/range.js'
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
  const planting=estatePlanting(g,[wortonRoads,hanboroughRoads,evenlodeFarmRoads,streams,[[fordWay,2.6]]])
  const {hedge,line,wood,stand}=planting
  fordMeadows(g)

  // Plots 41, 44, 69–71 behind Hanborough Folly and New Plantation.
  // The east side of Burleigh Wood and the enclosures at Burleigh Farm
  // already have their own planting in bladonHeath and yarntonFields.
  for(const edge of foldEdges)hedge(edge,1.24)

  // The double line down the liable-to-flood meadow has repeated
  // standard trees on the sheet. Leave the rest of 38, 40 and 43 open.
  hedge(longBank,1.13,1.4,'laid')
  line(longBank,32,10,17,0,'ash')
  hedge(fordLane,1.04,1.22,'trimmed')
  hedge(lowerFold,1.09,1.3,'laid')
  for(const edge of fordEdges)hedge(edge,1.05,1.16,'trimmed')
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

  planting.finish()
}
