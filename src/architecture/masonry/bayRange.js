import {facingDepth} from '../../core/facade.js'
import {face} from '../range.js'
import {point} from '../geometry/sketch.js'
import {divide} from '../geometry/settingOut.js'

// Trace left to right, looking at the outside. Each turn has one bisector
// shared by the facing, the inner core and every course profile. The two
// adjacent points may belong to straight or curved neighbouring ranges.
export function bayRange(model,host,plan,top,emit,{previous,next,id='bay',...options}={}){
  if(plan.length<2)throw Error('Empty elevation chain '+id)
  const direction=([x,z],[u,v])=>{
    if(Math.hypot(u-x,v-z)<1e-7)throw Error('Repeated bay station on '+id)
    return Math.atan2(z-v,u-x)
  }
  const axes=plan.slice(1).map((b,i)=>direction(plan[i],b))
  const first=previous?direction(previous,plan[0]):axes[0]
  const last=next?direction(plan.at(-1),next):axes.at(-1)
  const joints=[...axes,last].map((yaw,i)=>{
    const ratio=Math.tan((yaw-(i?axes[i-1]:first))/2)
    if(Math.abs(ratio)>8)throw Error('Reversing corner on '+id)
    return ratio
  })
  const leaves=axes.map((yaw,i)=>{
    const [x,z]=plan[i],[u,v]=plan[i+1],width=Math.hypot(u-x,v-z)
    const frame=face(host,(x+u)/2,(z+v)/2,yaw)
    if(width<=facingDepth*(joints[i]+joints[i+1]))throw Error('Folded facing on '+id)
    const f=model.elevation(id+'-'+(i+1),frame,{...options,width,top,skin:true})
    emit(f,i,{mitres:[joints[i],joints[i+1]]})
    return f
  })
  // The left transverse normal points away from the building. Backing
  // vertices therefore travel along the opposite normal, including on
  // clockwise arcs where an outward radial offset would bury the glazing.
  function atDepth(d){
    return plan.map(([x,z],i)=>{
      const yaw=axes[i]??last,t=d*joints[i]
      return [x-d*Math.sin(yaw)+t*Math.cos(yaw),z-d*Math.cos(yaw)-t*Math.sin(yaw)]
    })
  }
  return {plan,leaves,joints,atDepth,back:atDepth(facingDepth)}
}

// A measured arc may be split by unequal fractions, e.g. narrow flanks
// around an axial window. Fit angular stations on the source circle before
// computing chords. This keeps their midpoints tangent to the same curve.
export function arcBays(model,host,curve,count,top,emit,options){
  const stops=Array.isArray(count)?count:divide(0,1,count)
  if(!curve.radius||stops[0]!==0||stops.at(-1)!==1||
    stops.some((t,i)=>i&&(!(t>stops[i-1])||Math.abs((t-stops[i-1])*curve.sweep)>=Math.PI)))
    throw Error('Invalid circular bay stations')
  return bayRange(model,host,stops.map(t=>point(curve,t)),top,emit,options)
}
