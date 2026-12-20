import * as T from 'three'
import {face,sides,pi,cream,trim,pane} from './range.js'

const moulding=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const paint={ornament:cream}

// Project from the wall plane without cutting into it. Carry the head,
// sill and meeting rail through both mitres, clipping each return at z=0.
// Keep the indexed courses together for the static batch.
export function cantedBay(s,{id,x,y,width:w,height:h,projection:depth,frontWidth,
  lights=3,returnLights=2,brackets=false}){
  s.part(id,{kind:'bay',x,y,width:w,height:h,projection:depth,frontWidth,lights,returnLights,brackets})
  const f=face(s,x,0),half=h/2,front=frontWidth/2,cut=w/2-front
  const span=Math.hypot(cut,depth),mitre=depth/(cut+span)
  const vertices=[],colours=[],indices=[]
  function course(tint,profile){
    const colour=new T.Color(tint)
    for(const [j,[offset,height]] of profile.entries()){
      const r=front+offset*mitre,d=depth+offset,end=w/2+offset*span/depth
      const base=vertices.length/3
      for(const [u,v] of [[-end,0],[-r,d],[r,d],[end,0]]){
        vertices.push(u,y+height,v)
        colour.toArray(colours,colours.length)
      }
      if(j)for(let i=base;i<base+3;i++)indices.push(i-4,i-3,i,i-3,i+1,i)
    }
  }
  for(const k of sides){
    course(cream,[[-depth,k*half],[.032,k*half],[.064,k*(half+.067)]])
    course(trim,[[.064,k*(half+.067)],[.071,k*(half+.125)],[.106,k*(half+.125)],[.106,k*(half+.164)]])
    course(k>0?'#615e54':'#bdab8f',[[.106,k*(half+.164)],[.106,k*(half+.19)],[-depth,k*(half+.217)]])
  }
  course(cream,[[-.02,-.036],[.04,-.036],[.04,.036],[-.02,.036]])
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  shape.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  shape.setIndex(indices)
  shape.computeVertexNormals()
  const rim=new T.Mesh(shape,moulding)
  rim.castShadow=rim.receiveShadow=true
  f.add(rim)
  function glazing(b,width,n){
    b.box(0,y,-.045,width,h,.05,{inset:pane})
    for(let i=0;i<=n;i++){
      const u=width*(i/n-.5),jamb=i===0||i===n
      b.box(u,y,0,jamb?.085:.032,h,.096,paint)
      if(jamb)b.box(u,y,.049,.043,h,.028,trim)
    }
    for(const k of sides)b.box(0,y+k*h/4,.005,width,.025,.056,paint)
  }
  glazing(face(f,0,depth),frontWidth,lights)
  for(const k of sides){
    glazing(face(f,k*(front+cut/2),depth/2,k*Math.atan2(depth,cut)),span,returnLights)
    if(brackets){
      const u=k*w*.204
      f.box(u,y-half-.262,.275,.163,.112,.55,trim)
      f.box(u,y-half-.36,.182,.119,.164,.364,{ornament:'#c7b89a'})
      f.cyl(u,y-half-.39,.34,.087,.087,.158,paint,16,pi/2)
      f.box(u,y-half-.48,.103,.11,.095,.206,{ornament:trim})
    }
  }
}
