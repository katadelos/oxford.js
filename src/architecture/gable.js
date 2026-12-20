import * as T from 'three'
import {fabric} from './materials.js'
import {facingDepth,panels} from '../core/facade.js'

// Reserve facingDepth at the end of both the wall and the roof prism.
// The leaf at local z=0 takes rectangular apertures below the eaves,
// through the eaves, or entirely in the gable. The window frame fills
// the spandrels between its arched head and the rectangular cut.
export function gableFace(f,{width,base,eaves,rise,wall}){
  const lower=[],upper=[],half=width/2
  f.cut=(x,y,w,h)=>{
    const left=x-w/2,right=x+w/2,bottom=y-h/2,head=y+h/2
    const extent=Math.abs(x)+w/2,roof=eaves+rise*(1-extent/half)
    if(extent>half||bottom<base||head>roof)throw Error('Window outside gable')
    if(head>eaves)upper.push({left,right,bottom,head})
    if(bottom<eaves)lower.push({left,right,bottom,head:Math.min(head,eaves)})
    return -.12
  }
  f.beforeBatch(()=>{
    panels(width,base,eaves,lower,(x,y,w,h)=>f.box(x,y,-facingDepth/2,w,h,facingDepth,wall))
    const g=new T.Shape()
    g.moveTo(-half,eaves)
    upper.sort((a,b)=>a.left-b.left)
    for(const {left,right,bottom,head} of upper){
      if(bottom>eaves){
        const hole=new T.Path()
        hole.moveTo(left,bottom);hole.lineTo(left,head);hole.lineTo(right,head);hole.lineTo(right,bottom)
        hole.closePath()
        g.holes.push(hole)
      }else{
        g.lineTo(left,eaves);g.lineTo(left,head);g.lineTo(right,head);g.lineTo(right,eaves)
      }
    }
    g.lineTo(half,eaves);g.lineTo(0,eaves+rise);g.closePath()
    // Match the courses of the flat panels and the arch spandrels.
    const shape=new T.ExtrudeGeometry(g,{depth:facingDepth,bevelEnabled:false})
    const infill=new T.InstancedMesh(shape,fabric(wall.role,true),1)
    infill.setColorAt(0,new T.Color(wall.tint))
    infill.computeBoundingSphere()
    infill.position.z=-facingDepth
    infill.castShadow=infill.receiveShadow=true
    f.add(infill)
  })
  return f
}
