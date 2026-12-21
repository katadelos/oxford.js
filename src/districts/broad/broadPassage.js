import {facingDepth} from '../../core/facade.js'
import {building} from '../../architecture/building.js'
import {run,face,pi,pitch} from '../../architecture/range.js'

// At both Boxall’s and Saunders’ the rooms span the east entrance.
// Only the shop occupies the ground and obstructs the walk to the yard.
export function shopOverPassage(site,gap){
  const {from,to,depth,eaves,roof,wall}=site
  const s=run(...from,...to),w=s.w,centre=(gap-w)/2
  const model=building(s,{...site,width:w})
  const front=model.elevation('front',s,{base:3,skin:true})
  const rear=model.elevation('rear',face(s,0,-depth,pi),{base:3,skin:true})
  const shopFace=model.elevation('shop',face(s,gap/2,0),{width:w-gap,base:0,top:3.74})
  s.box(0,(eaves+3)/2,-depth/2,w,eaves-3,depth-2*facingDepth,wall)
  s.box(gap/2,1,-depth/2,w-gap,4,depth,wall)
  s.block(gap/2,-depth/2,w-gap,depth)
  model.part('yard',{kind:'passage',x:centre,y:1.5,width:gap,height:3,depth})
  pitch(s,0,eaves,-depth/2,w,depth,roof.rise,roof.cover,wall)
  return {front,rear,shopFace,model,centre}
}
