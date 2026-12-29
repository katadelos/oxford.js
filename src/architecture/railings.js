import {face,iron,pi} from './range.js'
import {retain} from '../core/placement.js'
import {stockLoft,stockSection} from './geometry/stock.js'
import {material} from './materials.js'

// Set a railing along local x, using its actual span for walking
// clearance. For a folded gate the hinge is at x,z on the parent face.
export function ironwork(f,{x=0,z=0,width,height,spacing=.15,rails,colour=iron,fold=0,lattice=false}){
  const span=face(f,x,z,fold*pi/2),paint={ornament:colour}
  const count=Math.max(1,Math.round(width/spacing)),step=width/count
  for(const y of rails)span.box(width/2,y,0,width,.056,.056,paint)
  for(let i=0;i<=count;i++){
    const gauge=i===0||i===count?.064:.024
    span.box(i*step,height/2,0,gauge,height,gauge,paint)
  }
  if(lattice)for(let i=0;i<2;i++){
    const a=i*width/2,b=a+width/2
    for(const y of [rails[0],rails.at(-1)])span.beam(a,y,.044,b,rails[0]+rails.at(-1)-y,.044,.047,paint)
  }
  span.obstacle(width/2,0,width,.087)
}

const cast=material('iron','#393a37')
const flat=stockSection('flat-iron',[[-.5,-.5],[.5,-.5],[.5,.269],
  [.387,.5],[-.387,.5],[-.5,.269]])(cast)
const finial=stockLoft('square-pale-head',[
  [-.5,.24],[-.436,.35],[-.33,.35],[-.295,.206],[-.176,.206],[-.058,.5],[.5,.025]
].map(([y,s])=>[[-s,y,-s],[s,y,-s],[s,y,s],[-s,y,s]]))(cast)

// POX0146376 and POX0147141. Narrow spaced pales over masonry and
// taller standards. The cast tips, hinge fittings and latch are inferred.
// x is the wall centre and hand points towards the entrance. A leaf
// folded back along the wall end leaves the measured gate width clear.
export function gardenIron(f,{x=0,z=0,base=0,bed,top,width,hand,leaf}){
  const rail=retain(f,'garden-rail')
  const post=x+hand*(width/2-.074),high=top-.114
  function panel(p,x,z,w,foot){
    const n=Math.round(w/.139)
    for(const y of [foot+.054,high])p.box(x,y,z,w,.025,.054,flat)
    for(let i=1;i<n;i++){
      const u=x+w*(i/n-.5)
      p.box(u,(foot+top-.067)/2,z,.018,top-.067-foot,.018,cast)
      p.box(u,top-.038,z,.041,.078,.041,finial)
    }
  }
  panel(rail,x,z,width-.148,bed)
  for(const u of [post,x-hand*(width/2-.074)]){
    rail.box(u,(bed+top)/2,z,.048,top-bed+.032,.048,cast)
    rail.box(u,bed+.032,z,.079,.071,.079,flat)
    rail.box(u,top+.061,z,.083,.134,.083,finial)
  }
  if(!leaf)return
  const gate=retain(face(f,post+hand*.06,z-.103,pi/2),'garden-gate')
  const foot=base+.083
  panel(gate,leaf/2,0,leaf,foot)
  for(const u of [0,leaf])gate.box(u,(top+foot)/2,0,.042,top-foot,.04,cast)
  gate.beam(0,foot+.054,-.024,leaf,high,-.024,.022,cast)
  for(const y of [bed+.098,high]){
    rail.box(post,y,z-.057,.042,.041,.125,cast)
    rail.box(post+hand*.031,y,z-.104,.067,.032,.034,cast)
    gate.cyl(0,y,0,.031,.031,.09,cast,10)
    gate.box(.071,y,.02,.144,.032,.012,cast)
    for(const u of [.061,.119])gate.cyl(u,y,.03,.008,.008,.01,cast,8,0,pi/2)
  }
  gate.box(leaf-.014,high-.081,.032,.091,.093,.027,cast)
  gate.box(leaf+.022,high-.064,.052,.111,.017,.012,cast)
  gate.cyl(leaf-.014,high-.064,.077,.012,.012,.046,cast,8,0,pi/2)
}
