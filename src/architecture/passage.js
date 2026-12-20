import {building} from './building.js'
import {face,pi,sides} from './range.js'
import {facingDepth} from '../core/facade.js'

// A straight, lintelled passage. The same opening sets both ends,
// the soffit and walkable clearance. Flank keys refer to the front,
// so that a rear door stays in the same room as its street window.
export function throughRange(s,spec,{id,x,width,height,lintel}){
  const {depth,eaves,wall,base=-1.42}=spec
  const model=building(s,{...spec,width:s.w})
  model.part(id,{kind:'passage',x,y:height/2,width,height})
  const core=depth-2*facingDepth
  s.box(x,(height+eaves)/2,-depth/2,width,eaves-height,core,wall)
  const ends=[]
  for(const k of sides){
    const name=k===1?'rear':'front',plane=k===1?face(s,0,-depth,pi):s
    const upper=model.elevation(name,plane,{skin:true,base:height})
    upper.box(-k*x,height+.125,.045,width+.4,.25,.28,lintel)
    ends.push({upper,flanks:{}})
  }
  for(const j of sides){
    const span=(s.w-width)/2-j*x,centre=j*(s.w-span)/2
    s.block(centre,-depth/2,span,depth)
    s.box(centre,(eaves+base)/2,-depth/2,span,eaves-base,core,wall)
    for(const [i,{upper,flanks}] of ends.entries()){
      const plane=face(upper,i?-centre:centre,0)
      flanks[j]=upper.elevation(j===1?'right':'left',plane,{width:span,skin:true,base,top:height})
    }
  }
  return {model,ends}
}
