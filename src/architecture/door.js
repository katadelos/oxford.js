import {costs} from '../core/inspection.js'
import {doorcase} from './doorcase.js'
import {strapInset} from './doorLeaf.js'

const iron={ornament:'#393530'}

// The clear opening is centred on x. Heights are measured from the step.
// A fanlight belongs to the fixed case and never swings with the leaf.
// For an accessible room, specify the hinge as seen from outside
// with walkThrough set to left or right. The host supplies its own cut.
export function doorway(s,{id,x=0,z=s.cut?-.046:.092,width,height,sill=.12,
  paint='#463024',trim='#dfcdab',kind='panelled',fanlight,fanHeight=0,paired=false,walkThrough=false}){
  if(costs)s=costs.part(s,id)
  const total=height+fanHeight,y=sill+total/2
  const depth=s.cut?.(x,y,width,total)
  const entry=s.part?.(id,{kind:'entrance',x,y,z,width,height:total,sill,paint,trim,
    leaf:kind,leafHeight:height,paired,fanlight,fanHeight,depth})
  doorcase(s,{x,z,width,height,sill,trim:trim.tint??trim,fanlight,fanHeight})
  if(kind==='boarded'){
    // The fixed plates reach from the jamb to the pivot 6 mm inside
    // the clear opening. Use the running clearances of the moving leaf.
    const span=height-.009
    for(const k of paired?[-1,1]:[walkThrough==='right'?1:-1]){
      for(const t of [strapInset,1-strapInset])
        s.box(x+k*(width/2+.003),sill+.005+t*span,z+.006,.018,.048*span,.018,iron)
    }
  }
  const marker={door:paint.tint??paint,kind,paired,walkThrough,record:s.describe&&entry}
  s.box(x,sill+height/2,z,width,height,.06,marker)
}

// Freestanding and rotated entrances use the same threshold and hinge line
// as a measured facade. Positive z faces the street.
export function entrance(box,x,z,width,height,paint,trim,sill=.12,yaw=0,shop=false){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const frame={box:(u,y,v,w,h,d,color)=>box(x+c*u+s*v,y,z-s*u+c*v,w,h,d,color,yaw)}
  doorway(frame,{width,height,sill,z:0,paint,trim,kind:shop?'glazed':'panelled'})
}
