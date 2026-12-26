import {ExtrudeGeometry,Shape} from 'three'
import {facingDepth} from '../../core/facade.js'
import {wallInfill} from '../gable.js'
import {jointedArch} from './jointedStone.js'
import {face,pi,sides} from '../range.js'

// Spring the stonework on both fronts from the same circle as the
// brick soffit. The straight cheeks alone reach the ground.
export function jointedPassage(model,s,{wall,depth,eaves,width,spring,rise,
    foundation=-1.3,projection=.13,ring,id='passage',rear='court'}){
  const half=width/2,bearing=(s.w-width)/2,crown=spring+rise,base=crown+.05
  if(!(bearing>0&&rise>0&&base<eaves&&foundation<spring&&depth>2*facingDepth))
    throw Error('Invalid jointed passage '+id)
  const faces=[s,face(s,0,-depth,pi)].map((plane,i)=>
    model.elevation(i?rear:'front',plane,{base,skin:true}))
  const [{intrados}]=faces.map(f=>{
    const section=jointedArch(face(f,0,projection),{...ring,width,spring,rise})
    f.part(id,{kind:'passage',x:0,y:crown/2,z:-depth/2,width,height:crown,spring,rise,depth,
      ...section})
    return section
  })
  const vault=new Shape()
  vault.moveTo(-half,base)
  for(const [x,y] of intrados)vault.lineTo(x,y)
  vault.lineTo(half,base)
  vault.closePath()
  const {vertices,pose}=wallInfill(s,wall)
  const head=new ExtrudeGeometry(vault,{depth,bevelEnabled:false})
  head.translate(0,0,-depth).applyMatrix4(pose)
  vertices.push(...head.attributes.position.array)
  for(const k of sides){
    const x=k*(half+bearing/2)
    s.box(x,(base+foundation)/2,-depth/2,bearing,base-foundation,depth,wall)
    s.block(x,-depth/2,bearing,depth)
  }
  s.box(0,(base+eaves)/2,-depth/2,s.w,eaves-base,depth-2*facingDepth,wall)
  return faces
}
