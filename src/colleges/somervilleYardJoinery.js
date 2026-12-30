import {retain} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {brickHead,gradedSill,groundLevel,pi,sides} from '../architecture/range.js'
import {approach} from '../architecture/masonry/terraceMasonry.js'
import {gaugedHead} from '../architecture/masonry/gaugedHead.js'
import {stockLoft,stockSection} from '../architecture/geometry/stock.js'
import {eavesGutter,fallPipe} from '../architecture/roofs/eavesIron.js'

const red=material('brick','#9b5a43'),bed=material('render','#8e7e67')
const stone=material('ashlar','#c3b395'),iron=material('iron','#45403a')
const ivory=material('paint','#ded5bd'),green='#384b41'

// Buff walls with darker dressings, gauged heads and a pale box to the
// sashes in image-122. Use the same construction more sparingly in the
// yard. The bond, rubbed edges and colour of the woodwork are choices.
// Cut away the outer 36 mm at each arris. The return of the brick dies
// against the box rather than painting a second frame over the glass.
const reveals=sides.map(k=>[.113,.224].map(w=>{
  const path=[[0,-.16],[0,-.005],[.009,.005],[w-.004,.005],
    [w,.001],[w,-.004],[.036,-.004],[.036,-.16]]
  return {w,shape:stockLoft('somerville-jamb-'+k+'-'+w,[-.5,.5].map(y=>
    path.map(([x,z])=>[k*(x/w-.5),y,(z+.0775)/.165])))}
}))
function jambs(f,x,width,base,top,brick){
  const p=retain(f,'rubbed-jamb'),n=Math.round((top-base)/.076),gauge=(top-base)/n
  for(const [j,k] of sides.entries()){
    const edge=x+k*width/2
    f.cut(edge+k*.018,(base+top)/2,.036,top-base)
    p.box(edge+k*.0195,(base+top)/2,-.082,.033,top-base,.156,bed)
    for(let i=0;i<n;i++){
      const {shape,w}=reveals[j][i%2]
      p.box(edge+k*w/2,base+(i+.5)*gauge,-.0775,w,gauge-.006,.165,shape(brick))
    }
  }
}

// In the 1918 entrance photograph the arch springs just below the
// eaves. A shallow segment over square joinery leaves a shaped timber
// head between the two. Both follow the same curve down to the skewbacks.
const arc=u=>.094*(1-u*u)
const camber=gaugedHead('somerville-stores-arch',15,u=>
  [[u*.454,(arc(u)-.158)/.316],[u/2,(arc(u)+.064)/.316]])
const infill=stockLoft('somerville-stores-head',Array.from({length:25},(_,i)=>{
  const u=i/12-1,h=(arc(u)-.035)/.118
  return [[u/2,-.5,-.5],[u/2,-.5,.5],[u/2,h,.5],[u/2,h,-.5]]
}))(ivory)

export function yardLight(f,id,x,y,width,height,{kind='sash',lights=2,rows=4,
    trim=ivory,brick=red,arched=false,plain=false,use}={}){
  const base=y-height/2,head=base+height
  f.opening({id,x,y,width,height,kind,lights,rows,trim,sill:stone,chamber:use&&{station:f.survey(x,0),use}})
  if(!plain)jambs(f,x,width,base,head,brick)
  if(arched){
    f.cut(x,head+.06,width,.12)
    f.box(x,head+.035,-.085,width,.118,.111,infill)
    f.box(x,head+.158,-.051,width/.908,.316,.176,camber(brick))
  }else brickHead(f,x,head,width,brick)
}

// The boot scraper is planted in the tread. The cut edge sits proud
// of the crowned stone and the two tangs run down into the sockets.
const blade=stockSection('somerville-scraper',[
  [-.5,-.5],[.5,-.5],[.5,.31],[.1,.5],[-.24,.5],[-.5,.34]
])(iron)
export function yardDoor(f,id,x,{width=1.03,height=2.17,fanHeight=0,boarded=true,
    brick=red,scraper=false,headed=true}={}){
  const sill=gradedSill(f,x,width,.145,.25),top=sill+height+fanHeight
  f.door({id,x,width,height,sill,kind:boarded?'boarded':'panelled',paired:width>1.4,
    fanlight:fanHeight?'square':undefined,fanHeight,paint:green,trim:ivory.tint})
  jambs(f,x,width,sill,top,brick)
  if(headed)brickHead(f,x,top,width,brick)
  const w=width+(scraper?.78:.29)
  approach(f,{x,sill,stone,width:w,threshold:.102,nose:width>1.4?.354:.432})
  if(scraper){
    const p=retain(f,'boot-scraper'),u=x+(w-.38)/2
    p.box(u,sill+.108,.282,.268,.048,.012,blade)
    for(const k of sides){
      const a=u+k*.13
      p.box(a,sill+.053,.282,.018,.158,.023,iron)
      p.cyl(a,sill-.004,.282,.023,.027,.017,iron,12)
      p.cyl(a,sill+.105,.294,.006,.008,.009,iron,8,0,pi/2)
    }
  }
  return top
}

// One shoe per fall. Return the gully edging beneath the shoe and
// recess the open slots of the grate below the narrow iron bearing.
export function drain(f,width,eaves,...pipes){
  const lip=eaves-.057
  eavesGutter(f,width+.08,lip,.18)
  for(const x of pipes){
    const level=groundLevel(f,x,.27),p=retain(f,'shoe-grating')
    fallPipe(f,x,lip,level,.18,.137)
    p.box(x,level-.059,.263,.34,.153,.306,stone)
    p.box(x,level+.02,.263,.265,.011,.222,material('iron','#221f1b'))
    for(const k of sides){
      p.box(x+k*.126,level+.031,.263,.014,.019,.221,iron)
      p.box(x,level+.031,.263+k*.104,.239,.019,.014,iron)
    }
    for(let i=-4;i<=4;i++)p.box(x+i*.026,level+.032,.263,.011,.013,.2,iron)
  }
}
