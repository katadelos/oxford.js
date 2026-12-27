import {facade,facingDepth} from '../core/facade.js'
import {face} from './range.js'

// Reserve this much facing for the deepest lobby on the elevation.
// Each shallower door gets the remaining masonry behind its own plane.
export function entranceDepth(setback){
  return setback+facingDepth
}

// Width and top describe the clear reveal. The door uses the coordinates
// of its back wall. A stair can start at a threshold below the door sill.
export function recessedEntrance(f,{id,x,width,setback,wall,door,threshold,head,model,top}){
  if(!f.facing)throw Error(id+': a recessed entrance needs a cut range elevation with a known facing depth')
  const {sill,height,fanHeight=0}=door
  const {level=sill,thickness,material,projection:apron=0}=threshold
  const base=level-thickness,crown=sill+height+fanHeight
  top??=crown
  const {depth,left,right}=f.facing
  const bearing=head?.bearing??0,projection=head?.projection??0
  const span=width+2*bearing
  if(!(setback>0&&depth>=entranceDepth(setback)-1e-7))
    throw Error(id+': facing must be at least '+entranceDepth(setback)+' m deep')
  if(!(x-span/2>=left-f.w/2-1e-7&&x+span/2<=f.w/2-right+1e-7))
    throw Error(id+': recess or head crosses a return')
  // The stock case includes a step extending 98 mm beyond each jamb.
  if(!(door.width>0&&height>0&&(door.fanlight?fanHeight>0:fanHeight===0)&&
    sill>=level&&thickness>0&&apron>=0&&top>=crown-1e-7&&
    width>=door.width+.196+2*Math.abs(door.x??0)-1e-7))
    throw Error(id+': door, fanlight or threshold does not fit the reveal')
  if(head&&!(head.height>0&&bearing>0&&projection>=0))
    throw Error(id+': invalid lintel section')

  // Cut the head separately. Its ends sit on the jambs and the soffit
  // runs unbroken from the outer arris to the recessed door plane.
  if(!(f.aperture({part:id,x,width,base,top})<0))
    throw Error(id+': reveal outside host wall')
  if(head){
    if(!(f.aperture({part:id,x,width:span,base:top,top:top+head.height})<0))
      throw Error(id+': lintel outside host wall')
    f.box(x,top+head.height/2,(projection-depth)/2,span,head.height,depth+projection,head.material)
  }
  f.box(x,level-thickness/2,(apron-setback)/2,width,thickness,setback+apron,material)
  const plane=face(f,x,-setback)
  plane.cut=facade(plane,width,top,base,wall,depth-setback)
  const back=(model??f).elevation(id,plane,{width,base,top,wall})
  back.door(door)
  f.part(id,{kind:'porch',x,y:(top+level)/2,z:-setback/2,width,height:top-level,depth:setback})
  return {back,base,top}
}
