import * as T from 'three'
import {face,pitch,pi,sides,trim} from './range.js'
import {nearby} from './nearby.js'
import {fabric} from './materials.js'
import {facingDepth,panels} from '../core/facade.js'

export function wallInfill(f,wall){
  return nearby(f,'wall-infill/'+wall.role+'/'+wall.tint,({vertices})=>{
    const shape=new T.BufferGeometry()
    shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    shape.computeVertexNormals()
    const infill=new T.InstancedMesh(shape,fabric(wall.role,true),1)
    infill.setColorAt(0,new T.Color(wall.tint))
    infill.computeBoundingSphere()
    return infill
  })
}

// Use one thickness from the base to the ridge. Some callers pass a
// whole building spec, whose depth measures the length of the range.
// The leaf at local z=0 takes rectangular apertures below the eaves,
// through the eaves, or entirely in the gable. The window frame fills
// the spandrels between its arched head and the rectangular cut.
export function gableFace(f,{width,base,eaves,rise,wall,rakeRun=width/2,thickness=facingDepth}){
  if(!(Number.isFinite(thickness)&&thickness>0))throw Error('Invalid gable thickness')
  if(!(rakeRun>0&&rakeRun<=width/2))throw Error('Gable rake outside wall')
  const lower=[],upper=[],half=rakeRun
  f.cut=(x,y,w,h)=>{
    const left=x-w/2,right=x+w/2,bottom=y-h/2,head=y+h/2
    const extent=Math.abs(x)+w/2,roof=eaves+rise*(1-extent/half)
    if(extent>width/2||bottom<base||(head>eaves&&head>roof))throw Error('Window outside gable')
    if(head>eaves)upper.push({left,right,bottom,head})
    if(bottom<eaves)lower.push({left,right,bottom,head:Math.min(head,eaves)})
    return -.12
  }
  f.beforeBatch(()=>{
    panels(width,base,eaves,lower,(x,y,w,h)=>f.box(x,y,-thickness/2,w,h,thickness,wall))
    if(!upper.length){
      f.gable(0,eaves,-thickness/2,thickness,rise,2*half,wall,Math.PI/2)
      return
    }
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
    const {vertices,pose}=wallInfill(f,wall)
    const panel=new T.ExtrudeGeometry(g,{depth:thickness,bevelEnabled:false})
    panel.translate(0,0,-thickness).applyMatrix4(pose)
    vertices.push(...panel.attributes.position.array)
  })
  return f
}

// A transverse roof with a cut gable facing the street. Set base below
// eaves when an opening spans the spring. The wall below stops at base.
export function crossGable(f,id,{x,width,eaves,rise,depth,wall,cover,z=0,base=eaves,coping=trim}){
  const plane=face(f,x,z)
  gableFace(plane,{width,base,eaves,rise,wall})
  const roof=face(plane,0,-depth/2,pi/2)
  pitch(roof,0,eaves,0,depth,width,rise,cover,wall,[])
  for(const k of sides)plane.beam(k*width/2,eaves+.06,.045,0,eaves+rise+.13,.045,.17,coping)
  return f.elevation(id,plane,{width,base,top:eaves+rise})
}
