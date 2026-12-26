import {Color} from 'three'
import {building} from '../architecture/building.js'
import {run,face,wall,iron,stone,trim} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {openingContour,wallOpening} from '../architecture/masonry/deepOpening.js'
import {jointedArch} from '../architecture/masonry/jointedStone.js'

// HE 1369658 describes a brick-mended older wall with two arches and
// a northern dwarf wall. The modern tower and gateway replace the south
// end. Stations inferred from the OS garden path and Holywell yard.
// The ironwork described as modern is omitted on the chapel stretch.
function arch(id,start,end,clear,open){
  const b=run(...start,...end),width=b.w,top=2.84,base=-.8,depth=.48
  const rubble=material('rubble','#b5a181'),spring=1.77,rise=clear/2
  const model=building(b,{id:'manchester/'+id,width,depth,eaves:top,base,wall:rubble,period:1901,
    source:'HE 1369658, OS north sheet',inferred:'Arch positions, sizes, gate leaves and brick repair.'})
  const f=model.elevation('road',b),cut=openingContour({width:clear,sill:base,head:spring+rise,rise})
  const colour=new Color(rubble.tint)
  wallOpening(f,{id:'arch',width,base,depth,top,front:colour,back:colour,lining:colour,
    layers:[{cut,depth:0},{cut,depth}]})
  jointedArch(face(f,0,.05),{width:clear,base,spring,rise,band:.23,depth:.59,count:13,key:false})
  for(const k of [-1,1])f.block(k*(width+clear)/4,-depth/2,(width-clear)/2,depth)
  f.box(0,top+.076,-depth/2,width,.16,depth+.14,stone)
  if(open)return
  // Close the private yard. Each board dies into the round head.
  const step=clear/11
  for(let i=-5;i<=5;i++){
    const h=spring+Math.sqrt(rise*rise-(i*step)**2)
    f.box(i*step,(h-.4)/2,-.24,step-.004,h+.4,.078,'#514437')
  }
  for(const y of [.38,1.58])f.box(-.14,y,-.19,.93,.073,.037,iron)
  f.obstacle(0,-.24,clear,.09)
}

export function manchesterGarden(){
  const north=wall(738.21,-77.3,738.14,-64.11,1.22)
  north.box(0,.52,0,north.w,.97,.52,stone)
  north.box(0,1.08,0,north.w,.1,.61,trim)
  const m=wall(738.14,-64.11,738.14,-58.48,2.46,material('rubble','#b5a181'))
  m.box(0,2.24,0,m.w,.27,.44,material('brick','#975e48'))
  arch('garden-arch',[738.38,-54.88],[738.38,-58.48],1.56,true)
  wall(738.14,-54.88,738.31,-51.78,2.36)
  arch('yard-arch',[738.68,-48.62],[738.55,-51.78],1.31,false)
  wall(738.44,-48.62,738.23,-45.78,2.36)
}
