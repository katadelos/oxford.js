import * as T from 'three'
import {face,pitch,pi,sides,trim} from './range.js'
import {pitchSection} from './roofs/cover.js'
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
  f.cut=(x,y,w,h,through=false)=>{
    const left=x-w/2,right=x+w/2,bottom=y-h/2,head=y+h/2
    const extent=Math.abs(x)+w/2,roof=eaves+rise*(1-extent/half)
    if(extent>width/2||bottom<base||(head>eaves&&head>roof))throw Error('Window outside gable')
    if(head>eaves)upper.push({left,right,bottom,head})
    if(bottom<eaves)lower.push({left,right,bottom,head:Math.min(head,eaves),through})
    return -.12
  }
  f.cut.openings=lower
  f.cut.leaf=thickness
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
function gableEnd(f,id,{x,width,eaves,rise,wall,z=0,base=eaves,coping=trim}){
  const plane=face(f,x,z)
  gableFace(plane,{width,base,eaves,rise,wall})
  for(const k of sides)plane.beam(k*width/2,eaves+.06,.045,0,eaves+rise+.13,.045,.17,coping)
  return f.elevation(id,plane,{width,base,top:eaves+rise,wall})
}

export function crossGable(f,id,spec){
  const {x,width,eaves,rise,depth,wall,cover,z=0}=spec
  const roof=face(f,x,z-depth/2,pi/2)
  pitch(roof,0,eaves,0,depth,width,rise,cover,wall,[])
  return gableEnd(f,id,spec)
}

// A projecting bay or attic gable springing at the main eaves. The
// front controls the projection. Its ridge dies into the parent slope
// and the two valleys stop at the corners of the projection.
export function joinedGable({depth,eaves,roof,wall},{id,x,z=0,width,rise,coping,base=eaves}){
  const {fall,thickness}=pitchSection(depth,roof.rise)
  if(!(rise>0&&rise<=roof.rise&&z>=0))throw Error('Gable outside parent pitch: '+id)
  const run=z+rise/fall
  const wing={x,z:z-run/2,y:eaves+thickness/2,width:run,depth:width,rise,yaw:pi/2}
  return {wing,build:f=>gableEnd(f,id,{x,z,width,eaves,rise,wall,coping,base})}
}
