import {facingDepth} from '../../core/facade.js'
import {face} from '../range.js'
import {plinthRadius} from './orders.js'

// Advance a cut frieze over two supports while leaving the wall free for
// lights. Collect the pairs for one instanced row across all projections.
export function breakfront(f,{id,x,width,projection,spacing,radius,bearing,top,margin=.025,wall}){
  const r=plinthRadius(radius)+margin,d=projection-facingDepth,z=projection-r
  if(!(top>bearing&&radius>0&&z>=r&&d>0&&spacing>=2*r&&
    spacing+2*r<=width&&Math.abs(x)+width/2<=f.w/2))throw Error('Invalid order on '+id)
  const height=top-bearing,y=(bearing+top)/2
  const beam=f.part(id,{kind:'entablature',x,y,z:projection/2,width,height,depth:projection})
  f.box(x,y,d/2,width,height,d,wall)
  const front=f.elevation(id,face(f,x,projection),{base:bearing,top,width,wall,skin:true})
  return {beam,front,place:{id:id+'-base',x,z,pair:spacing}}
}
