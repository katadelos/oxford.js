// Crown Inn, Cornmarket, 1911. Oxford History, Cornmarket west,
// 58_59_crown, plan extract (captioned 1876), directories and census.
// John and Johanna Taylor, their niece Kate, a servant and an ostler.
// The bank already occupies the former street inn. Keep the long
// converted stable range and its projecting bar in the yard behind it.
// The Feb 2009 courtyard view guides the pale upper wall and dark low
// frontage only. The two public doors, joinery, signs and room division
// are a reconstruction. No surveyed interior or 1911 yard photograph.
import {building} from '../../architecture/building.js'
import {face,run,pi,sides,pitch,stack,brick,slate} from '../../architecture/range.js'
import {placed} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {eavesBoards} from '../../architecture/roofs/cover.js'
import {gutter,downpipe} from '../../architecture/roofs/rainwater.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {front,bay,span,projection,depth,rise,entry,westDoor,step} from '../../survey/crownInn.js'
import {yardFront,projectingBar} from './crownInnFront.js'
import {crownRooms} from './crownInnRooms.js'
import {crownInnBar} from './crownInnBar.js'

const lime=material('render','#ece2c9'),paper=material('render','#ddbc86')
const iron=material('iron','#343531'),eaves=5.82,roofRise=1.47
const top=rise+2.81,base=-.72

function roof(f){
  const a=f.w/2
  pitch(f,0,eaves,-depth/2,f.w,depth,roofRise,slate,lime)
  eavesBoards(f,depth,eaves,roofRise,slate,lime)
  for(const x of [-8.16,6.21])stack(f,x,6.87,-2.94,3,brick)
  for(const g of [f,face(f,0,-depth,pi)]){
    gutter(g,{path:[[-a,5.746,.036],[a,5.746,.036]]})
    for(let j=-17;j<=17;j++){
      const x=j*.647
      g.box(x,5.661,.115,.03,.022,.196,iron)
      g.beam(x,5.547,.023,x,5.651,.18,.021,iron)
    }
    for(const x of [-10.89,10.83]){
      downpipe(g,{radius:.047,head:false,path:[[x,5.70,.149],[x,5.463,.149],
        [x,5.399,.104],[x,.26,.104],[x,.194,.208]]})
      for(const y of [.52,2.78,5.14]){
        g.cyl(x,y,.104,.058,.056,.068,iron,16)
        g.cyl(x,y+.034,.104,.062,.062,.012,iron,16)
      }
    }
  }
}

// The east end of the yard is higher. Carry the flag courses uphill
// to a common sill level. Leave the middle lane to the existing setts.
function flags(f){
  const l=bay-span/2,a=bay+span/2,b=entry+.94,c=westDoor-.94
  // Stop the flags at the splayed back of the Metropolitan Bank.
  pavedApron(f,-11.22,0,l+11.22,1.64,2,3,.088,.037)
  pavedApron(f,l,projection,span,.42,11,1,.071,.037)
  for(const [x,w,h] of [[entry,1.88,.119],[westDoor,1.88,.149]]){
    pavedApron(f,x-w/2,step,w,1.02,2,2,h,.053)
    for(const k of sides)pavedApron(f,x+k*.86-.08,0,.16,step,1,1,h)
  }
  for(const [x,end] of [[a,entry-.94],[b,c],[westDoor+.94,f.w/2]]){
    pavedApron(f,x,0,end-x,1.39,Math.max(1,Math.round((end-x)/.82)),2,.099,.053)
  }
}

export function crownInn(){
  const f=run(...front[0],...front[1]),w=f.w,a=w/2
  const l=bay-span/2,r=bay+span/2
  const outline=[[-a,0],[l,0],[l,projection],[r,projection],[r,0],[a,0],[a,-depth],[-a,-depth]]
  const model=building(f,{id:'cornmarket/crown-inn',period:1911,width:w,depth,wall:lime,eaves,base,
    outline:outline.map(p=>f.survey(...p)),
    source:'Oxford History, 58_59_crown, plan, Feb 2009 courtyard and 1911 census. OS 25-inch yard, SP 512 062.',
    inferred:'Stable conversion, roof section, windows, two doors, board lettering, paint, lighting, partition, appointments and furniture.'})
  f.footprint(0,-depth/2,w,depth)
  f.footprint(bay,projection/2,span,projection)
  const wall=model.elevation('yard',f,{skin:true})
  wall.aperture({x:bay,width:span-.36,base:rise-.092,top,through:true,part:'bar-bay'})
  yardFront(wall)
  lineWall(wall,{base,top,depth:.14,width:w-.6,material:paper})
  wallPiers(wall,.30)
  // The gable walls abut the bank and the first workshop. Retain the
  // original shallow slate ridge and the seven unequal chamber stations.
  for(const k of sides){
    f.box(k*(a-.15),(eaves+base)/2,-depth/2,.3,eaves-base,depth-.32,lime)
    f.obstacle(k*(a-.15),-depth/2,.3,depth-.32)
  }
  const rear=model.elevation('back',face(f,0,-depth,pi),{skin:true})
  for(const [j,x] of [-9.52,-4.12,-.83,3.53,7.26].entries())
    rear.opening({id:'chamber-'+j,kind:'sash',x,y:4.49,width:1.098,height:1.54,lights:2,rows:3})
  lineWall(rear,{base,top,depth:.14,width:w-.6,material:paper})
  wallPiers(rear,.30)
  f.box(0,(eaves+top)/2,-depth/2,w-.6,eaves-top,depth-.32,lime)
  roof(f)
  projectingBar(model,f)
  flags(f)
  const pub=placed(f,0,0,0,rise)
  model.part('servery',{x:-7.6,y:rise+.5085,z:-3,width:6.56,height:1.017,depth:.59})
  crownRooms(pub,a-.30)
  crownInnBar(pub)
}
