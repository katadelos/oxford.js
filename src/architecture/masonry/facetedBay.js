import {face} from '../range.js'
import {facingDepth} from '../../core/facade.js'
import {course} from '../geometry/moulding.js'
import {cap} from '../geometry/surfaces.js'
import {mouldings} from '../nearby.js'
import {Color} from 'three'

// Traverse the exposed perimeter from the left abutment to the right.
// Each straight receives its own cuttable facing. Stop the core one leaf
// behind the rearmost front facet so neither return is backed by solid infill.
export function facetedBay(model,f,{id,plan,front,base,top,wall}){
  const rail=y=>plan.map(([x,z])=>[x,y,z])
  const leaves=plan.slice(1).map(([x,z],i)=>{
    const [a,b]=plan[i],width=Math.hypot(x-a,z-b)
    if(!width)throw Error('Zero width facet in '+id)
    const plane=face(f,(a+x)/2,(b+z)/2,Math.atan2(b-z,x-a))
    return model.elevation(i===front?id:id+'-facet-'+i,plane,{width,base,top,wall,skin:true})
  })
  const draw=mouldings(f,900),c=new Color(wall.tint)
  cap(draw,c,rail(top))
  cap(draw,c,rail(base).reverse())
  const depth=Math.min(...plan.slice(1,-1).map(p=>p[1]))-facingDepth
  const width=plan.at(-1)[0]-plan[0][0]-2*facingDepth
  if(depth>0)f.box((plan[0][0]+plan.at(-1)[0])/2,(base+top)/2,depth/2,
    width,top-base,depth,wall)
  return {leaves,front:leaves[front],rail,
    band(y,colour,section){course(f,colour,rail(y),section)}}
}
