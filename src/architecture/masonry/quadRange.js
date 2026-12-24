// Four independently measured planes, clockwise from the principal
// elevation. Non-parallel returns keep their own bay axes and bearing.
import {run,face} from '../range.js'
import {building} from '../building.js'
import {line,offset,intersect} from '../geometry/settingOut.js'
import {perimeter} from '../geometry/perimeter.js'
import {masonryAssembly} from '../geometry/assembly.js'
import {prism} from '../geometry/solids.js'
import {facingDepth} from '../../core/facade.js'

export function quadRange(outline,{base=-1,eaves,wall,id,assembly,party=[],...spec}){
  const s=run(...outline[0],...outline[1])
  const [a,b]=s.survey(0,0),c=Math.cos(s.yaw),t=Math.sin(s.yaw)
  const local=([x,z])=>[(x-a)*c-(z-b)*t,(x-a)*t+(z-b)*c]
  const plan=outline.map(local)
  const lines=plan.map((p,i)=>line(p,plan[(i+1)%4]))
  if(lines.length!==4||lines.some(({normal:n},i)=>{
    const m=lines.at(i-1).normal
    return m[0]*n[1]-m[1]*n[0]>=0
  }))throw Error('Expected clockwise convex quadrilateral '+id)
  const depth=-Math.min(...plan.map(p=>p[1]))
  const model=building(s,{...spec,id,width:s.w,depth,base,eaves,wall,outline})
  s.footprintPolygon(plan)
  const sides=lines.map(({direction:[dx,dz]},i)=>{
    const [x,z]=plan[i],[u,v]=plan[(i+1)%4],width=Math.hypot(x-u,z-v)
    const g=i?face(s,(x+u)/2,(z+v)/2,Math.atan2(-dz,dx)):s
    g.obstacle(0,-.15,width,.3)
    return model.elevation(['front','right','rear','left'][i],g,{width,skin:!party.includes(i)})
  })
  const coreLines=lines.map((l,i)=>offset(l,party.includes(i)?0:-facingDepth))
  const core=coreLines.map((l,i)=>intersect(coreLines.at(i-1),l))
  const cores=assembly??masonryAssembly(s)
  cores.add(id,s,prism(core,base,eaves),wall)
  if(!assembly)cores.finish()
  const [front,right,rear,left]=sides
  return {s,front,right,rear,left,plan,local,belt:perimeter(sides),model}
}
