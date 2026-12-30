import {facingDepth} from '../core/facade.js'
import {building} from '../architecture/building.js'
import {face} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {masonryFaces} from '../architecture/mitredRange.js'
import {solidSweep} from '../architecture/geometry/solids.js'
import {stockSection} from '../architecture/geometry/stock.js'
import {gardenGate} from './stHughsGate.js'
import {outbuilding} from './stHughsGazebo.js'
import {plot,buff,red,stone,slate} from './norhamSite.js'
import {villaFront} from './stHughsVilla.js'
import {gardenFront} from './stHughsGarden.js'
import {hallRoof} from './stHughsRoof.js'

const clay=material('brick',red)
const source='Wright & Wright, 17 & 19 Norham Gardens, pp.12, 22, 25–26, 31–32'

// The same weathered string returns round the chimney breasts and lancet.
const band=stockSection('hughs/string',[
  [-.5,-.5],[.43,-.5],[.5,-.466],[.5,-.026],[.436,-.015],[.436,.015],
  [.5,.026],[.5,.407],[.05,.5],[-.5,.5]
])(clay)
const detail={wall:material('brick',buff),red:clay,band,
  stone:material('ashlar',stone),slate:material('slate',slate)}

// The paired breasts on Codd's plans (W&W p25) leave a blind pier
// between the flues on both floors. The later east addition conceals
// the opposite return on p32. Its blank face and band stops are estimates.
function endWall(p,model,k,eaves,ridge){
  const end=model.elevation('end',face(p,k*14.3,0,k*Math.PI/2),
    {width:11.8-2*facingDepth,skin:true})
  // Take the bond to the rake behind the boarded verges.
  const brick=masonryFaces(end,detail.wall)
  brick([-5.9,eaves,0],[5.9,eaves,0],[0,ridge,0])

  // Take the strings into the breasts. The chimney build owns their
  // turns and the outer faces. The twin gables have a third, high band.
  const west=k<0
  const beds=west?[2.52,6.64]:[2.52,6.64,9.92]
  const runs=west?[[-5.936,-3.55],[-1.89,1.89],[3.55,5.936]]:[[-5.936,5.936]]
  for(const y of beds)for(const [a,b] of runs)
    end.box((a+b)/2,y,-.004,b-a,west?.134:.115,.08,band)
}

// Return the plinth on the same arris through the bends, up to the
// two Codd projections and the later double bay. The 47 mm set-off,
// bevel and 5 mm recessed bed joint are construction estimates.
function foot(p){
  const section=[[-.01,-.42],[.047,-.42],[.047,.143],[.042,.145],
    [.042,.15],[.047,.152],[.047,.193],[.043,.198],[.004,.225],[-.01,.225]]
  const brick=masonryFaces(p,material('brick','#a28561'))
  function bed(...points){
    const path=points.map(([x,z])=>[x,0,z])
    for(const {row} of solidSweep(path,section))brick(...row.map(v=>v.toArray()))
  }
  // Porch, original end and paired breasts to drawing-room cant.
  bed([-9.04,-7.88],[-9.22,-7.88],[-9.22,-5.9],[-14.3,-5.9],[-14.3,-3.55],[-14.605,-3.55],
    [-14.605,-1.89],[-14.3,-1.89],[-14.3,1.89],[-14.605,1.89],
    [-14.605,3.55],[-14.3,3.55],[-14.3,5.9],[-13.78,5.9])
  // Break for the garden flight, then between the paired cants.
  bed([-9.12,5.9],[-.24,5.9])
  bed([4.11,5.9],[5.02,5.9])
  bed([9.28,5.9],[9.82,5.9])
  // East return to service step and from there back to the porch.
  bed([14.08,5.9],[14.3,5.9],[14.3,-5.9],[13.37,-5.9])
  bed([11.29,-5.9],[-6.3,-5.9],[-6.3,-7.88],[-6.48,-7.88])
}

// 1903, the hockey photograph on p.22. OS 1898 (p.12) and both lawn
// photographs show the extended house. Omit the 1909 chapel link on the
// northward mosaic, the 1926 chapel and the post-war east wing.
// Norham owns the gate piers, hedge, trees and open walk towards LMH.
export function stHughs(s){
  const p=plot(s,-118,2.34,.046)
  function range(id,x,width,eaves,ridge,k,joins){
    const model=building(face(p,x,-5.9,Math.PI),{id:'st-hughs/'+id,width,depth:11.8,
      eaves,base:-1,wall:detail.wall,period:1903,source,joins,
      inferred:'Plan scaled to OS. Basement, blind east return and stack offsets estimated.'})
    p.block(x,0,width,11.8)
    // The facade cuts occupy the outer leaf. Keep the dark internal
    // backing half a metre behind the wall face, including the narrow
    // junction under the raised stair head.
    p.box(x-k*facingDepth/2,(eaves-1)/2,0,width-facingDepth,eaves+1,10.8,
      material('render','#5e5244'))
    endWall(p,model,k,eaves,ridge)
    return model
  }
  const villa=range('villa',-5.9,16.8,9.43,13.7,-1)
  const extension=range('extension',8.4,11.8,10.71,14.02,1,[{to:'st-hughs/villa',straight:true}])
  villaFront(p,villa,extension,detail)
  gardenFront(p,villa,extension,detail)
  hallRoof(p,villa,extension,detail)
  outbuilding(p,detail,source)
  foot(p)
  gardenGate(s,detail)
}
