import {panels} from '../../core/facade.js'
import {retain} from '../../core/placement.js'

// Return cuts use the centre of the clear leaf. The inside lining and
// walking line are measured from the centre of the whole elevation.
function onWall(f,width){
  const centre=f.facing?(f.facing.left-f.facing.right)/2:0
  const cuts=[]
  for(const o of f.cut.openings){
    const left=Math.max(-width/2,o.left+centre),right=Math.min(width/2,o.right+centre)
    if(right>left)cuts.push({...o,left,right})
  }
  return cuts
}

// Share the accepted cuts of the outer leaf up to the eaves. A shorter
// lining can stop at a ceiling or between the backs of the return walls.
export function lineWall(f,{base,top,depth,material,width=f.w,back=f.cut.leaf+depth,assembly}){
  const lining=assembly?retain(f,assembly):f
  f.beforeBatch(()=>{
    const cuts=onWall(f,width).filter(o=>o.bottom<top&&o.head>base)
    for(const o of cuts){
      o.bottom=Math.max(base,o.bottom)
      o.head=Math.min(top,o.head)
    }
    panels(width,base,top,cuts,(x,y,w,h)=>lining.box(x,y,depth/2-back,w,h,depth,material))
  })
}

// Only a through door or an expressly open passage breaks the obstacle.
// The footing under a low window still carries the full thickness.
export function wallPiers(f,depth,width=f.w,z=-depth/2){
  const gaps=onWall(f,width).filter(o=>o.through).sort((a,b)=>a.left-b.left)
  let edge=-width/2
  for(const {left,right} of gaps){
    if(left>edge)f.obstacle((left+edge)/2,z,left-edge,depth)
    edge=Math.max(edge,right)
  }
  if(edge<width/2)f.obstacle((width/2+edge)/2,z,width/2-edge,depth)
}
