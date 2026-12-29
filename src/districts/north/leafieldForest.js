import {house,barn,boundary} from './ducklington.js'
import {stoneRoof} from './burfordStone.js'
import {run} from '../../architecture/range.js'
import {parcel,path,lawn,gravel} from '../../landscape/cover.js'

// OS 25-inch SP3117 and SP3217, parcels 131–134 and 247–249.
// 1908. Chestnut Close to the west dates from 1913 (NHLE 1284419).
// Plans follow the two yards flanking the track. Heights, stock shed
// uses and cottage openings are inferred from the valley ranges.
function kingstanding(){
  house([-19223,-10597,-19209,-10613],6.22,5.11,3.19,'wdwwdw','wwwwww',stoneRoof,'lcr')
  barn([-19229,-10608,-19220,-10618],3.4,2.39,1.34)
  boundary([[-19232,-10599],[-19239,-10605],[-19217,-10633],[-19197,-10618]])
  // The long shed returns behind the covered court. Keep the
  // north-west corner open to the lane beside the smaller range.
  barn([-19217,-10545,-19207,-10557],7.3,3.23,2.37,stoneRoof)
  barn([-19205,-10555,-19180,-10535],7.5,4.52,3.14)
  barn([-19184,-10533,-19194,-10521],5.3,3.12,1.99)
  barn([-19198,-10523,-19213,-10535],4.74,2.91,1.85)
  parcel([[-19216,-10541],[-19205,-10554],[-19185,-10534],[-19196,-10521]],gravel)
  path([[-19231,-10587],[-19239,-10577],[-19221,-10546],[-19210,-10539]],3.1)
  boundary([[-19232,-10582],[-19248,-10566],[-19267,-10543],[-19247,-10526],
    [-19232,-10543],[-19219,-10532]])
}

function highLodge(){
  // NHLE 1008400. Rotate the measured island to the OS north bank.
  // The ditch is a ground tint with collision, without excavated banks.
  const point=(x,z)=>[-18845+.8944*x-.4472*z,-10781+.4472*x+.8944*z]
  const moat={colour:'#526760',priority:22,height:0}
  function ditch(x,z,X,Z){
    parcel([point(x,z),point(X,z),point(X,Z),point(x,Z)],moat)
    const bank=run(...point(x,(z+Z)/2),...point(X,(z+Z)/2))
    bank.obstacle(0,0,X-x,Z-z)
  }
  ditch(-19,-14.875,17.5,-11.875)
  ditch(-19,-11.875,-12.5,11.875)
  ditch(12.5,-9.375,17.5,11.875)
  ditch(-19,11.875,17.5,15.875)
  ditch(-19,15.875,-14,24.875)
  parcel([point(-12.5,-11.875),point(12.5,-11.875),point(12.5,11.875),point(-12.5,11.875)],lawn)
  house([...point(-.8,2.8),...point(8.2,2.8)],7.5,4.98,3.34,'wdw','www',stoneRoof)
  barn([...point(-11,-3),...point(-1.6,-3)],3.89,2.41,1.43,stoneRoof)
  path([point(20,-10.625),point(10,-10.625),point(10,4.7),point(3.7,4.7),point(3.7,2.8)],2.5)
}

export function leafieldForest(){
  kingstanding()
  highLodge()
  // Greenwich Lodge at the bend, OS SP3215. Leave the east drive open.
  house([-18314,-8669,-18319,-8680],7.12,4.72,2.75,'wdw','www',stoneRoof)
  barn([-18301,-8643,-18304,-8650],5.4)
  house([-18274,-8619,-18285,-8623],6.36,4.79,2.91,'wdw','ww',stoneRoof)
  barn([-18251,-8613,-18260,-8615],5.25)
}
