import {range,window,door,chimney,shed,cottage,oak} from './swinbrookStone.js'
import {iron,groundLevel} from '../../architecture/range.js'
import {path,parcel,gravel,clay} from '../../landscape/cover.js'
import {willow,broadleaf} from '../../landscape/trees.js'
import {dryWall} from './duckWalls.js'
import {gate,fieldWall} from './swinbrookWalls.js'

const source='OS SP2711, Corn Mill (Disused), BM 325.7, Kelly 1911 p352, wall letter box'
const inferred='Mill levels, roof divisions, delivery bay, shutters and box position inferred'

// Read the longer pair of walls running back to the water as two
// mill ranges. Leave the incline to the outbuildings opposite clear.
export function widfordMill(s){
  const west=range('widford/mill-west',[-23714.14,-5279.59,-23704.32,-5263.88],
    8.47,6.37,3.13,{source,inferred})
  const f=west.ends[1]
  door(f,1.28,1.48,'boarded',2.37,oak)
  window(f,'road',-1.85,1.73,1.22,1.42,2,'fixed')
  for(const x of [-1.85,1.28])window(f,'loft-'+x,x,4.33,1.17,1.43,2,'fixed')
  const side=west.front
  window(f,'sack-floor',0,7.23,1.26,1.6,2,'fixed')
  for(const x of [-6.89,-1.65,4.89]){
    window(side,'upper-'+x,x,4.63,1.31,1.48,2,'fixed')
    window(side,'ground-'+x,x,1.71,1.18,1.24,2,'fixed')
  }
  const box=-.18,y=groundLevel(f,box)+1.28
  f.box(box,y,.045,.374,.544,.115,'#803d2c')
  f.box(box,y+.15,.115,.243,.044,.037,iron)
  f.box(box,y-.051,.114,.162,.181,.018,'#d1c9ae')
  f.box(box,y+.282,.059,.409,.048,.164,'#6a372c')

  const great=range('widford/mill-granary',[-23697.14,-5268.37,-23682.8,-5277.34],
    18.36,7.38,3.47,{source,inferred})
  const g=great.front
  door(g,-.56,2.78,'boarded',2.66,oak)
  g.door({id:'hoist',x:-.56,sill:3.19,width:1.67,height:2.12,kind:'boarded',paired:true,paint:oak,trim:oak})
  g.box(-.56,5.84,.87,.228,.24,2.33,oak)
  g.beam(-.56,5.47,0,-.56,5.81,1.52,.145,oak)
  g.cyl(-.56,5.667,1.77,.145,.145,.072,iron,12,Math.PI/2)
  for(const x of [-5.18,4.57])for(const h of [1.53,4.3,6.48])
    window(g,'mill-'+x+'-'+h,x,h,1.16,h>6?.82:1.33,2,'fixed')
  for(const x of [-4.44,.7,5.07])window(great.rear,'pool-'+x,x,4.5,1.12,1.29)
  window(great.ends[1],'attic',0,7.84,.98,1.33,1,'fixed')

  const east=range('widford/mill-east',[-23682.8,-5277.34,-23666.4,-5287.61],9.94,5.58,3.42,{source,inferred})
  for(const x of [-7.07,-3.6,3.29,7.11]){
    window(east.front,'room-'+x,x,1.5,1.34,1.49,2,'cross')
    window(east.front,'upper-'+x,x,4.16,1.27,1.3)
  }
  door(east.front,0,1.23,'panelled')
  chimney(east.front,6.92,-4.97,9,1.38)
  door(east.ends[1],-.77)
  window(east.ends[1],'gable',0,5.98,1.09,1.26)
  window(east.rear,'service',1.45,1.67,.82,.94,1)
  shed('widford/mill-tail',[-23687.9,-5286,-23676.97,-5292.85],9.15,5.15,3.11,1)
  shed('widford/mill-store',[-23664.33,-5289.21,-23653.36,-5296.48],5.23,3.3,2.13)
  shed('widford/west-store',[-23695.08,-5296.93,-23709.39,-5287.98],4.73,3.92,2.27,1)
  shed('widford/bywater',[-23669.52,-5310.17,-23664.28,-5305.44],8.49,3.2,2.08)
  shed('widford/mill-outbuilding',[-23717.54,-5283.16,-23713.25,-5286.05],7.39,3.62,2.36)
  shed('widford/cart',[-23671.31,-5264.61,-23662.71,-5271],5.75,3.29,2.04,1)
  shed('widford/yard',[-23659.9,-5273.22,-23650.4,-5280.26],5.86,3.26,2.16,-1)

  // Plot 67 below the mill. Five metres of cross-wing project into
  // the walled yard, with the quarry track past the west wall.
  cottage('widford/mill-farm',[-23690.04,-5208.29,-23690.47,-5227.9],6.93,4.87,2.85,
    [[-7.2,2],[-4.71,0,1],[-1.87,2],[2.05,2],[5.18,0],[7.7,2]])
  shed('widford/mill-farm-return',[-23685.31,-5220.39,-23690.23,-5220.25],4.06,3.27,1.88)
  shed('widford/mill-farm-byre',[-23673.22,-5223.01,-23673.44,-5232.51],3.58,2.77,1.56)
  parcel([[-23697,-5232],[-23668,-5233],[-23666,-5209],[-23696,-5208]],clay)
  path([[-23713,-5255],[-23709,-5247],[-23699,-5238],[-23692,-5235],[-23688,-5232],[-23687,-5224]],2.78)
  path([[-23713,-5255],[-23717,-5230],[-23722,-5189],[-23719,-5120],[-23707,-5017]],2.26,
    {colour:'#ac9d72',priority:3,height:.031})
  dryWall([[-23697.4,-5228],[-23697.4,-5208],[-23669,-5208],[-23667,-5211],[-23669,-5229]],1.06)
  fieldWall([[-23690.35,-5233],[-23690.48,-5227.9]],.92)
  gate([-23686,-5233],[-23690.35,-5233],1)
  fieldWall([[-23686,-5233],[-23670,-5233],[-23673,-5264]],.94)
  parcel([[-23714,-5263],[-23726,-5284],[-23714,-5292],[-23702,-5266]],gravel)
  fieldWall([[-23760,-5320],[-23745,-5323],[-23730,-5319],[-23716,-5320],[-23700,-5313]],.83)
  for(const p of [[-23776,-5278,8.16],[-23732,-5298,6.84],[-23719,-5312,7.2],
    [-23585,-5389,9.7],[-23690,-5324,7.79]])willow(s,...p)
  broadleaf(s,-23734,-5268,6.7)
}
