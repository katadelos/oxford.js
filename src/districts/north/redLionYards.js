import {material} from '../../architecture/materials.js'
import {slate,stack} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'

const russet=material('brick','#99553f'),dark=material('brick','#835441')
const lime=material('render','#cfc5ae'),tile='#834d3e',green='#2d453e',tar='#39342d'
const source='OS 25-inch north inset, Red Lion Square to Friars Entry. Minn POX0102771 and POX0102770, 7–8 July 1913.'
const inferred='Provisional court elevations. Small paired lights, limewashed returns and grouped flues by analogy with Minn. Plot divisions, heights, roof directions and colours estimated.'

function yard(id,from,to,depth,eaves,wall,rise,cover,gableEnds){
  const {front,rear,ends}=streetRange({id:'red-lion/'+id,from,to,depth,eaves,wall,
    period:1911,source,inferred,roof:{kind:'pitched',rise,cover:material('slate',cover)},
    gableEnds})
  front.cyl(0,eaves-.13,.16,.075,.075,front.w,'#343430',8,Math.PI/2)
  return {front,rear,left:ends?.[-1],right:ends?.[1],flue:(x,n=2)=>stack(front,x,eaves+rise-.19,-depth/2,n,russet)}
}

function lights(face,y,xs,width=1.05,height=1.02,kind='casement'){
  xs.forEach((x,i)=>face.opening({id:'light-'+y+'-'+i,x,y,width,height,kind,
    lights:kind==='sash'?3:2,rows:height>1.3?4:3}))
}

function entry(face,x,paired=false){
  face.door({id:'entry',x,width:paired?2.26:.96,height:paired?2.52:2.04,
    paired,paint:paired?tar:green,trim:paired?tar:green})
}

export function redLionYards(){
  // Preserve the unbuilt court west of the Friars Entry wing. The two
  // July plates show walling under construction, excluded from 1911.
  const west=yard('west-store',[109.85,66.49],[110.31,75.44],4.61,4.48,russet,1.72,tile,[-1,1])
  entry(west.front,-2.55,true)
  lights(west.front,1.58,[.39,2.93],1.22,.84)
  lights(west.front,3.57,[-2.55,2.93],.78,.75)
  lights(west.rear,1.53,[-2.54,.36])
  lights(west.rear,3.49,[.36])
  lights(west.right,3.96,[0],.86,.98)
  lights(west.left,3.55,[-.62])
  west.flue(3.65,1)

  // The short stepped blocks either side of the narrow white slot on
  // the north inset stop well short of the rear of the street houses.
  const step=yard('court-step',[131.91,69.65],[136.73,68.98],8.5,5.17,lime,1.8,tile,[-1])
  entry(step.front,-1.26)
  lights(step.front,1.46,[.84],1.26)
  lights(step.front,3.96,[.19],1.32,1.14)
  lights(step.left,3.88,[-2.1,.75])
  lights(step.rear,4.05,[-1.07])
  step.flue(1.61,3)

  const middle=yard('middle-store',[137.24,69.26],[141.65,68.38],6.93,4.86,russet,1.71,slate)
  entry(middle.front,.92)
  lights(middle.front,1.47,[-.97])
  lights(middle.front,3.76,[-.97,.92],.87)
  lights(middle.rear,3.72,[0])
  middle.flue(-1.35)

  const low=yard('low-return',[142.15,68.22],[147.72,66.41],4.11,4.27,dark,1.56,tile,[1])
  entry(low.front,-1.55)
  lights(low.front,1.44,[.22,1.98])
  lights(low.right,3.58,[0])
  lights(low.rear,1.55,[1.96],.86,.78)
  const back=yard('back-store',[144.65,62.46],[148.34,62.22],4.36,3.16,russet,1.15,slate,[-1,1])
  lights(back.left,1.76,[.64])
  entry(back.right,0,true)
  lights(back.front,1.87,[0],1.38,.68)

  // The street houses turn sharply here. Keep the long ranges on the
  // theatre-yard side of their party line and step down to the outshot.
  const hall=yard('theatre-west',[163.11,77.79],[171.98,73.82],7.16,6.25,dark,2.25,slate,[-1])
  entry(hall.front,-.36,true)
  lights(hall.front,1.71,[-3.31,2.96],1.44,1.48)
  lights(hall.front,4.62,[-3.31,-.36,2.96],1.19,1.56,'sash')
  // The end gable closes the view down the square. Infer a cart
  // entrance below the upper windows and a sheltered hayloft vent.
  hall.left.door({id:'cart',x:-.42,width:2.8,height:2.94,kind:'boarded',paired:true,paint:green,trim:tar})
  hall.left.box(-.42,3.18,.05,3.31,.26,.25,'#71604b')
  lights(hall.left,1.76,[2.23],1.07,1.2)
  lights(hall.left,6.93,[0],.9,.89)
  lights(hall.left,4.62,[-1.65,1.65],1.12,1.56,'sash')
  // The narrow lane behind the street houses admits high lights.
  lights(hall.rear,4.84,[-2.95,.24,3.16])
  hall.rear.cyl(4.38,3.05,.12,.065,.065,6.1,tar,8)
  hall.flue(3.79,3)

  const east=yard('theatre-east',[171.98,73.82],[181.43,71.38],8.43,6.97,russet,2.47,slate,[-1,1])
  entry(east.right,-2.38)
  lights(east.right,1.65,[.28,2.78],1.22,1.5,'sash')
  lights(east.right,4.97,[-2.38,.28,2.78],1.22,1.5,'sash')
  lights(east.front,5.64,[-3.15,0,3.15],1.08,1.27)
  lights(east.rear,4.98,[-3.07,-.21],1.16,1.48,'sash')
  // The joint opens out at the north end. Keep the opposite gable blind.
  lights(east.left,5.13,[-2.84])
  east.flue(-3.73,3)
  east.flue(3.71)

  const north=yard('east-court',[173.75,61.7],[184.75,59.34],7.56,5.45,russet,2.13,tile,[-1,1])
  entry(north.front,1.37)
  lights(north.front,1.53,[-4.05,-1.31,4.12],1.19,1.26)
  lights(north.front,4.11,[-4.05,-1.31,1.37,4.12],1.09,1.32,'sash')
  lights(north.right,4.23,[-1.62,1.66])
  lights(north.rear,4.08,[-2.66,2.66],.91)
  lights(north.left,1.67,[-2.12])
  lights(north.left,4.23,[-2.12,.45])
  north.flue(-.06,3)

  const shed=yard('theatre-outshot',[173.6,80.18],[182.63,78.84],5.51,4.58,dark,1.58,tile,[-1,1])
  entry(shed.front,-2.83,true)
  lights(shed.front,1.65,[.12,2.93],1.65,1.15)
  lights(shed.front,3.67,[-2.83],.92,.8)
  lights(shed.rear,3.51,[-2.86,.12])
  shed.rear.cyl(-4.18,2.22,.12,.065,.065,4.44,tar,8)
  lights(shed.right,1.65,[-.88])
  lights(shed.right,3.51,[.73])
  lights(shed.left,3.84,[0],1.19)
}
